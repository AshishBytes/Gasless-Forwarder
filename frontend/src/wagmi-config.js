import { createConfig, http } from 'wagmi'
import { mainnet } from 'wagmi/chains'
import { metaMask } from 'wagmi/connectors'

// Hardhat configuration
const hardhatChain = {
  id: 31337,
  name: 'Hardhat',
  network: 'hardhat',
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: { http: ['http://localhost:8545'] },
  },
}

export const config = createConfig({
  autoConnect: true,
  connectors: [metaMask()], // Only MetaMask connector
  chains: [hardhatChain],
  transports: {
    [hardhatChain.id]: http(),
  },
})