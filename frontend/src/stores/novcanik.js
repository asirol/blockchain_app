import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { formatUnits, isAddress } from 'ethers'
import {
  contractChainId,
  deploymentBlock,
  getMetaMaskEthereum,
  getHistoryContract,
  getReadOnlyContract,
  resetBrowserProvider,
  tokenZaPisanje,
} from '../blockchain'

export const useNovcanikStore = defineStore('novcanik', () => {
  const adresa = ref('')
  const chainId = ref('')
  const saldo = ref(null)
  const saldoPrikaz = ref('')
  const simbol = ref('DPLC')
  const jeAdmin = ref(false)
  const povijestDodjela = ref([])
  const greskaPovijesti = ref('')
  const greska = ref('')
  const status = ref('')
  const hash = ref('')
  const poruka = ref('')
  const metaMaskInstaliran = ref(Boolean(getMetaMaskEthereum()))
  const spajaSe = ref(false)
  const ucitava = ref(false)
  let osvjeziZahtjev = 0
  let zahtjevTransakcije = 0

  const jePovezan = computed(() => Boolean(adresa.value))
  const jeSepolia = computed(() => chainId.value === contractChainId)

  function ocistiStatusTransakcije() {
    zahtjevTransakcije++
    status.value = ''
    hash.value = ''
    poruka.value = ''
  }

  async function osvjezi() {
    const zahtjev = ++osvjeziZahtjev
    const ethereum = getMetaMaskEthereum()
    metaMaskInstaliran.value = Boolean(ethereum)
    greska.value = ''

    if (!ethereum) {
      if (adresa.value || chainId.value) ocistiStatusTransakcije()
      adresa.value = ''
      chainId.value = ''
      saldo.value = null
      saldoPrikaz.value = ''
      jeAdmin.value = false
      povijestDodjela.value = []
      greskaPovijesti.value = ''
      return
    }

    ucitava.value = true
    try {
      const [mreza, racuni] = await Promise.all([
        ethereum.request({ method: 'eth_chainId' }),
        ethereum.request({ method: 'eth_accounts' }),
      ])
      if (zahtjev !== osvjeziZahtjev) return

      const noviChainId = BigInt(mreza).toString()
      const novaAdresa = racuni[0] || ''
      if (
        chainId.value !== noviChainId
        || adresa.value.toLowerCase() !== novaAdresa.toLowerCase()
      ) {
        ocistiStatusTransakcije()
      }
      chainId.value = noviChainId
      adresa.value = novaAdresa
      saldo.value = null
      saldoPrikaz.value = ''
      jeAdmin.value = false
      povijestDodjela.value = []
      greskaPovijesti.value = ''

      if (!jeSepolia.value) {
        greska.value = `Pogrešna mreža. Očekuje se Sepolia (chainId ${contractChainId}), a MetaMask je na chainId ${chainId.value}.`
        return
      }

      if (!adresa.value) return

      const contract = getReadOnlyContract()
      const [balance, owner, decimals, tokenSymbol] = await Promise.all([
        contract.balanceOf(adresa.value),
        contract.owner(),
        contract.decimals(),
        contract.symbol(),
      ])
      if (zahtjev !== osvjeziZahtjev) return

      saldo.value = balance
      saldoPrikaz.value = formatUnits(balance, Number(decimals))
      simbol.value = tokenSymbol
      jeAdmin.value = adresa.value.toLowerCase() === owner.toLowerCase()

      try {
        const historyContract = getHistoryContract()
        const transfers = await historyContract.queryFilter(
          historyContract.filters.Transfer(),
          deploymentBlock,
          'latest',
        )
        if (zahtjev !== osvjeziZahtjev) return

        povijestDodjela.value = transfers
          .map((event) => ({
            clan: event.args.to,
            posiljatelj: event.args.from,
            iznos: formatUnits(event.args.value, Number(decimals)),
            razlog: 'ERC-20 Transfer (događaj ne sadrži razlog)',
            brojBloka: event.blockNumber,
            hashTransakcije: event.transactionHash,
            redoslijed: event.index,
          }))
          .sort((a, b) => b.brojBloka - a.brojBloka || b.redoslijed - a.redoslijed)
          .map(({ redoslijed, ...transfer }) => transfer)
        greskaPovijesti.value = ''
      } catch (historyError) {
        if (zahtjev !== osvjeziZahtjev) return
        povijestDodjela.value = []
        greskaPovijesti.value =
          historyError.shortMessage
          || historyError.message
          || 'Povijest Transfer događaja nije moguće učitati.'
      }
    } catch (error) {
      if (zahtjev !== osvjeziZahtjev) return
      saldo.value = null
      saldoPrikaz.value = ''
      jeAdmin.value = false
      greska.value = error.shortMessage || error.message || 'Nije moguće osvježiti podatke novčanika.'
    } finally {
      if (zahtjev === osvjeziZahtjev) ucitava.value = false
    }
  }

  async function spoji() {
    const ethereum = getMetaMaskEthereum()
    metaMaskInstaliran.value = Boolean(ethereum)
    if (!ethereum) {
      greska.value = 'MetaMask nije pronađen. Instalirajte ga i ponovno učitajte stranicu.'
      return
    }

    spajaSe.value = true
    greska.value = ''
    try {
      await ethereum.request({ method: 'eth_requestAccounts' })
      await osvjezi()
    } catch (error) {
      greska.value = error.code === 4001
        ? 'Povezivanje je odbijeno u MetaMasku.'
        : error.code === -32002
          ? 'MetaMask već ima otvoren zahtjev. Potvrdite ili zatvorite ga pa pokušajte ponovno.'
          : error.shortMessage || error.message || 'Povezivanje s MetaMaskom nije uspjelo.'
    } finally {
      spajaSe.value = false
    }
  }

  async function posaljiToken(primatelj, iznos, razlog) {
    const trenutniZahtjev = ++zahtjevTransakcije
    // Pocetak: ocisti status i podatke prethodne transakcije.
    status.value = ''
    hash.value = ''
    poruka.value = ''

    try {
      // Provjeri adresu i cijeli iznos prije poziva ugovora.
      if (!isAddress(primatelj)) {
        throw new Error('Adresa primatelja nije valjana.')
      }

      let iznosUJedinicama
      try {
        iznosUJedinicama = BigInt(iznos)
      } catch {
        throw new Error('Iznos mora biti cijeli broj.')
      }
      if (iznosUJedinicama <= 0n) {
        throw new Error('Iznos mora biti veci od nule.')
      }

      // Dohvati signer tek nakon provjere unosa i koristi trenutno odabrani racun.
      const contract = await tokenZaPisanje()
      if (trenutniZahtjev !== zahtjevTransakcije) return

      // Ovaj poziv zatrazi potpis transakcije u MetaMasku.
      status.value = 'potpis'
      const tx = await contract.transfer(primatelj, iznosUJedinicama)
      if (trenutniZahtjev !== zahtjevTransakcije) return

      // Prikazi hash odmah; potvrda jos ceka.
      hash.value = tx.hash
      status.value = 'cekanje'

      // Cekaj potvrdu, osvjezi saldo i povijest, pa prikazi broj bloka.
      const receipt = await tx.wait()
      if (trenutniZahtjev !== zahtjevTransakcije) return
      if (!receipt) {
        throw new Error('Transakcija nije vratila potvrdu bloka.')
      }

      await osvjezi()
      if (trenutniZahtjev !== zahtjevTransakcije) return
      status.value = 'uspjeh'
      poruka.value = `Transakcija je potvrdena u bloku ${receipt.blockNumber}.${razlog ? ` Razlog (lokalna biljeska): ${razlog}` : ''}`
      return receipt
    } catch (error) {
      if (trenutniZahtjev !== zahtjevTransakcije) return
      // Razvrstaj odbijanje, manjak ETH-a, revert ugovora i ostale greske.
      status.value = 'greska'
      if (error.code === 'ACTION_REJECTED') {
        poruka.value = 'Potpisivanje transakcije odbijeno je u MetaMasku.'
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        poruka.value = 'Nema dovoljno Sepolia ETH-a za placanje naknade.'
      } else if (error.reason) {
        poruka.value = error.reason
      } else {
        poruka.value = error.shortMessage || error.message || 'Slanje transakcije nije uspjelo.'
      }
    }
  }

  const ethereum = getMetaMaskEthereum()
  if (ethereum) {
    ethereum.on?.('accountsChanged', () => {
      ocistiStatusTransakcije()
      void osvjezi()
    })
    ethereum.on?.('chainChanged', () => {
      ocistiStatusTransakcije()
      resetBrowserProvider()
      void osvjezi()
    })
  }
  void osvjezi()

  return {
    adresa,
    chainId,
    saldo,
    saldoPrikaz,
    simbol,
    jeAdmin,
    povijestDodjela,
    greskaPovijesti,
    greska,
    status,
    hash,
    poruka,
    metaMaskInstaliran,
    spajaSe,
    ucitava,
    jePovezan,
    jeSepolia,
    spoji,
    osvjezi,
    posaljiToken,
  }
})
