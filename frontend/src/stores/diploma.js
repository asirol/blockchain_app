import { defineStore } from 'pinia'
import { decodeDiplomaError, getContract, getReadOnlyProvider, hashPdf } from '../contracts/diplomaChain'

export const useDiplomaStore = defineStore('diplomas', () => {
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

  return { verifyDiplomaPdf }
})
