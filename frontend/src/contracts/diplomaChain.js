import { Contract, JsonRpcProvider, keccak256 } from 'ethers'
import { AbiCoder, Interface } from 'ethers'
import deployment from '../ugovori/DiplomaChain.json'

export const DIPLOMA_CHAIN_RPC_URL =
  import.meta.env.VITE_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com'
const DIPLOMA_CHAIN_HISTORY_RPC_URL =
  import.meta.env.VITE_HISTORY_RPC_URL || 'https://eth-sepolia.blockscout.com/api/eth-rpc'

export function getContract(provider) {
  return new Contract(deployment.adresa, deployment.abi, provider)
}

export function getReadOnlyProvider() {
  return new JsonRpcProvider(DIPLOMA_CHAIN_RPC_URL, deployment.chainId)
}

export function getHistoryProvider() {
  return new JsonRpcProvider(DIPLOMA_CHAIN_HISTORY_RPC_URL, deployment.chainId)
}

export async function hashPdf(file) {
  const contents = await file.arrayBuffer()
  return keccak256(new Uint8Array(contents))
}

export function decodeDiplomaError(error) {
  const candidates = []
  const visited = new WeakSet()

  function collect(value, depth = 0) {
    if (depth > 6 || value == null) return
    if (typeof value === 'string') {
      if (/^0x[0-9a-f]{8,}$/i.test(value)) candidates.push(value)
      if (/^\s*[{[]/.test(value)) {
        try {
          collect(JSON.parse(value), depth + 1)
        } catch {
          return
        }
      }
      return
    }
    if (typeof value !== 'object' || visited.has(value)) return

    visited.add(value)
    for (const key of ['data', 'error', 'info', 'cause', 'result', 'body', 'response']) {
      if (key in value) collect(value[key], depth + 1)
    }
  }

  collect(error)

  for (const data of candidates) {
    if (data.startsWith('0x08c379a0')) {
      try {
        return AbiCoder.defaultAbiCoder().decode(['string'], `0x${data.slice(10)}`)[0]
      } catch {
        continue
      }
    }

    try {
      const parsedError = new Interface(deployment.abi).parseError(data)
      if (parsedError) return parsedError.name
    } catch {
      continue
    }
  }
  return ''
}
