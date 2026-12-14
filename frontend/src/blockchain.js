import { BrowserProvider, Contract } from 'ethers'
import deployment from './ugovori/DiplomaChain.json'

export const contractAddress = deployment.adresa
export const contractChainId = String(deployment.chainId)
export const deploymentBlock = deployment.blokObjave
let browserProvider = null

export function getMetaMaskEthereum() {
  if (typeof window === 'undefined' || !window.ethereum) return null
  if (window.ethereum.isMetaMask) return window.ethereum
  return window.ethereum.providers?.find((provider) => provider.isMetaMask) || null
}

export function getBrowserProvider() {
  const ethereum = getMetaMaskEthereum()
  if (!ethereum) {
    throw new Error('MetaMask nije pronađen. Instalirajte ga i ponovno učitajte stranicu.')
  }

  if (!browserProvider) {
    browserProvider = new BrowserProvider(ethereum)
  }

  return browserProvider
}

export function getReadOnlyContract() {
  return new Contract(contractAddress, deployment.abi, getBrowserProvider())
}

export async function getWritableContract() {
  const signer = await getBrowserProvider().getSigner()
  return new Contract(contractAddress, deployment.abi, signer)
}

export function resetBrowserProvider() {
  browserProvider = null
}
