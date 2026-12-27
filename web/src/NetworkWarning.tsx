// Shown when the connected wallet uses another network than Base Sepolia.
import { baseSepolia } from 'viem/chains'
import { useConnection } from 'wagmi'
import { switchChain } from 'wagmi/actions'
import { ActionButton } from './ActionButton'
import { wagmiConfig } from './wagmiConfig'

export function NetworkWarning() {
  const { address, chainId } = useConnection()
  if (!address || chainId === baseSepolia.id) {
    return null
  }

  return (
    <div className="notice" role="alert">
      <p>Your wallet uses the wrong network. Switch to Base Sepolia to continue.</p>
      <ActionButton
        label="Switch to Base Sepolia"
        busyLabel="Waiting for your wallet…"
        action={() => switchChain(wagmiConfig, { chainId: baseSepolia.id })}
      />
    </div>
  )
}
