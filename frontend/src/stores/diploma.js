import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  contractAddress,
  deploymentBlock,
  getWritableContract,
} from '../blockchain'
import {
  decodeDiplomaError,
  getContract,
  getHistoryProvider,
  getReadOnlyProvider,
  hashPdf,
} from '../contracts/diplomaChain'

export const useDiplomaStore = defineStore('diplomas', () => {
  const status = ref('')
  const transactionHash = ref('')
  const message = ref('')
  const diplomaId = ref('')
  const issuedPdfHash = ref('')
  const issuedDiplomas = ref([])
  const issuedDiplomasLoading = ref(false)
  const issuedDiplomasError = ref('')
  let issueRequest = 0
  let historyRequest = 0

  async function loadIssuedDiplomas() {
    const request = ++historyRequest
    issuedDiplomasLoading.value = true
    issuedDiplomasError.value = ''

    try {
      const contract = getContract(getHistoryProvider())
      const events = await contract.queryFilter(
        contract.filters.DiplomaIssued(),
        deploymentBlock,
        'latest',
      )
      const diplomas = await Promise.all(events.map(async (event) => {
        const transaction = await event.getTransaction()
        return {
          id: event.args.diplomaId.toString(),
          student: event.args.studentName,
          study: event.args.studyName,
          issueDate: new Date(Number(event.args.issueDate) * 1000).toISOString().slice(0, 10),
          transactionHash: event.transactionHash,
          blockNumber: event.blockNumber,
          from: transaction.from,
          to: transaction.to || contractAddress,
          logIndex: event.index,
        }
      }))
      if (request !== historyRequest) return

      issuedDiplomas.value = diplomas
        .sort((left, right) => right.blockNumber - left.blockNumber || right.logIndex - left.logIndex)
        .map(({ logIndex, ...diploma }) => diploma)
    } catch (error) {
      if (request !== historyRequest) return
      issuedDiplomas.value = []
      issuedDiplomasError.value =
        error.shortMessage
        || error.message
        || 'Povijest izdanih diploma nije moguce ucitati.'
    } finally {
      if (request === historyRequest) issuedDiplomasLoading.value = false
    }
  }

  function resetIssueStatus() {
    issueRequest++
    status.value = ''
    transactionHash.value = ''
    message.value = ''
    diplomaId.value = ''
    issuedPdfHash.value = ''
  }

  function issueErrorMessage(error) {
    if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
      return 'Potpisivanje transakcije odbijeno je u MetaMasku.'
    }
    if (error.code === 'INSUFFICIENT_FUNDS') {
      return 'Nema dovoljno Sepolia ETH-a za placanje naknade.'
    }

    const decoded = decodeDiplomaError(error)
    if (decoded === 'InvalidStudentName') {
      return 'Ime studenta ne smije biti prazno.'
    }
    if (decoded === 'InvalidStudyNameFormat') {
      return 'Studij mora biti u formatu KRATICA (Naziv studija) - kratica stecenog naziva.'
    }
    if (decoded === 'InvalidIssueDate') {
      return 'Datum izdavanja nije valjan ili je u buducnosti.'
    }
    if (decoded === 'InvalidPdfHash') {
      return 'PDF hash nije valjan.'
    }
    return error.reason
      || decoded
      || error.shortMessage
      || error.message
      || 'Izdavanje diplome nije uspjelo.'
  }

  function parseIssueDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new Error('Unesite valjan datum izdavanja.')
    }

    const date = new Date(`${value}T00:00:00.000Z`)
    if (
      Number.isNaN(date.getTime())
      || date.getTime() <= 0
      || date.toISOString().slice(0, 10) !== value
      || date.getTime() > Date.now()
    ) {
      throw new Error('Datum izdavanja nije valjan ili je u buducnosti.')
    }

    return BigInt(Math.floor(date.getTime() / 1000))
  }

  async function issueDiploma({ studentName, studyName, issueDate, file }) {
    const request = ++issueRequest
    status.value = ''
    transactionHash.value = ''
    message.value = ''
    diplomaId.value = ''
    issuedPdfHash.value = ''

    try {
      const normalizedStudentName = studentName.trim()
      const normalizedStudyName = studyName.trim()
      if (!normalizedStudentName) {
        throw new Error('Unesite ime i prezime studenta.')
      }
      if (!normalizedStudyName) {
        throw new Error('Unesite naziv studija i stecenog naziva.')
      }
      if (!file || file.type !== 'application/pdf') {
        throw new Error('Odaberite PDF datoteku diplome.')
      }
      const issueTimestamp = parseIssueDate(issueDate)

      status.value = 'priprema'
      const pdfHash = await hashPdf(file)
      if (request !== issueRequest) return
      issuedPdfHash.value = pdfHash

      const readContract = getContract(getReadOnlyProvider())
      let diplomaAlreadyExists = false
      try {
        await readContract.getDiplomaByHash(pdfHash)
        diplomaAlreadyExists = true
      } catch (error) {
        const decoded = decodeDiplomaError(error)
        if (decoded !== 'Diploma s tim hashom ne postoji.') {
          throw error
        }
      }
      if (diplomaAlreadyExists) {
        throw new Error('Diploma s tim hashom vec postoji. Nije moguce izdati duplikat.')
      }
      if (request !== issueRequest) return

      status.value = 'potpis'
      const contract = await getWritableContract()
      if (request !== issueRequest) return
      const transaction = await contract.issueDiploma(
        normalizedStudentName,
        normalizedStudyName,
        issueTimestamp,
        pdfHash,
      )
      if (request !== issueRequest) return

      transactionHash.value = transaction.hash
      status.value = 'cekanje'
      const receipt = await transaction.wait()
      if (request !== issueRequest) return
      if (!receipt) {
        throw new Error('Transakcija nije vratila potvrdu bloka.')
      }

      const issuedEvent = receipt.logs
        .map((log) => contract.interface.parseLog(log))
        .find((event) => event?.name === 'DiplomaIssued')
      if (!issuedEvent) {
        throw new Error('Potvrda transakcije ne sadrzi DiplomaIssued dogadaj.')
      }

      diplomaId.value = issuedEvent.args.diplomaId.toString()
      await loadIssuedDiplomas()
      if (request !== issueRequest) return
      status.value = 'uspjeh'
      message.value = `Diploma je izdana s ID-em ${diplomaId.value} u bloku ${receipt.blockNumber}.`
    } catch (error) {
      if (request !== issueRequest) return
      status.value = 'greska'
      message.value = issueErrorMessage(error)
    }
  }

  async function verifyDiplomaPdf(file) {
    if (!file || file.type !== 'application/pdf') {
      throw new Error('Odaberite PDF datoteku za provjeru.')
    }

    const pdfHash = await hashPdf(file)
    const contract = getContract(getReadOnlyProvider())
    try {
      const [id, studentName, studyName, issueDate, storedPdfHash] =
        await contract.getDiplomaByHash(pdfHash)

      return {
        id: id.toString(),
        student: studentName,
        program: studyName,
        issued: new Date(Number(issueDate) * 1000).toISOString().slice(0, 10),
        hash: storedPdfHash,
      }
    } catch (error) {
      const decodedError = decodeDiplomaError(error)
      if (decodedError === 'Diploma s tim hashom ne postoji.') {
        return { invalid: true }
      }
      if (decodedError) {
        throw new Error(decodedError, { cause: error })
      }
      throw error
    }
  }

  return {
    status,
    transactionHash,
    message,
    diplomaId,
    issuedPdfHash,
    issuedDiplomas,
    issuedDiplomasLoading,
    issuedDiplomasError,
    issueDiploma,
    loadIssuedDiplomas,
    resetIssueStatus,
    verifyDiplomaPdf,
  }
})
