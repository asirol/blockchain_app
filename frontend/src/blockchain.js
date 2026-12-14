import { BrowserProvider, Contract, JsonRpcProvider } from 'ethers'
import deployment from './ugovori/DiplomaChain.json'

export const contractAddress = deployment.adresa
export const contractChainId = String(deployment.chainId)
export const deploymentBlock = deployment.blokObjave
const historyRpcUrl =
  import.meta.env.VITE_HISTORY_RPC_URL || 'https://eth-sepolia.blockscout.com/api/eth-rpc'

let browserProvider = null
let historyProvider = null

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

export async function tokenZaPisanje() {
  const signer = await getBrowserProvider().getSigner()
  return new Contract(contractAddress, deployment.abi, signer)
}

export function getHistoryContract() {
  if (!historyProvider) {
    historyProvider = new JsonRpcProvider(
      historyRpcUrl,
      Number(contractChainId),
      { staticNetwork: true },
    )
  }
  return new Contract(contractAddress, deployment.abi, historyProvider)
}

export function resetBrowserProvider() {
  browserProvider = null
}
