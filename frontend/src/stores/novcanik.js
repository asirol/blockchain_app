import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { formatUnits } from 'ethers'
import {
  contractChainId,
  deploymentBlock,
  getMetaMaskEthereum,
  getHistoryContract,
  getReadOnlyContract,
  resetBrowserProvider,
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
  const metaMaskInstaliran = ref(Boolean(getMetaMaskEthereum()))
  const spajaSe = ref(false)
  const ucitava = ref(false)
  let osvjeziZahtjev = 0

  const jePovezan = computed(() => Boolean(adresa.value))
  const jeSepolia = computed(() => chainId.value === contractChainId)

  async function osvjezi() {
    const zahtjev = ++osvjeziZahtjev
    const ethereum = getMetaMaskEthereum()
    metaMaskInstaliran.value = Boolean(ethereum)
    greska.value = ''

    if (!ethereum) {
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

      chainId.value = BigInt(mreza).toString()
      adresa.value = racuni[0] || ''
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

  const ethereum = getMetaMaskEthereum()
  if (ethereum) {
    ethereum.on?.('accountsChanged', () => { void osvjezi() })
    ethereum.on?.('chainChanged', () => {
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
    metaMaskInstaliran,
    spajaSe,
    ucitava,
    jePovezan,
    jeSepolia,
    spoji,
    osvjezi,
  }
})
