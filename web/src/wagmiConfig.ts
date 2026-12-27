// Blockchain access: Base Sepolia is the only network.
import { createConfig } from '@privy-io/wagmi'
import { http } from 'viem'
import { baseSepolia } from 'viem/chains'

// Without an address, http() uses the public endpoint of the network.
export const wagmiConfig = createConfig({
  chains: [baseSepolia],
  transports: { [baseSepolia.id]: http(import.meta.env.VITE_BASE_SEPOLIA_RPC_URL || undefined) },
})
