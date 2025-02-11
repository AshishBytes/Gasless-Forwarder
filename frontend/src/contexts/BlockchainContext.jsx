// src/contexts/BlockchainContext.jsx
import { createContext, useContext } from 'react'
import { useAccount, useConnect } from 'wagmi'
import { metaMask } from 'wagmi/connectors'

const BlockchainContext = createContext()

export const BlockchainProvider = ({ children }) => {
  const { connect } = useConnect({
    connector: metaMask()
  })
  
  const { address, isConnected } = useAccount()

  return (
    <BlockchainContext.Provider value={{
      address,
      isConnected,
      connect
    }}>
      {children}
    </BlockchainContext.Provider>
  )
}

export const useBlockchain = () => useContext(BlockchainContext)