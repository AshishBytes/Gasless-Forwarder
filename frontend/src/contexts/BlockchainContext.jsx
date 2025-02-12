import React, { createContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { config } from '../config';
import gaslessForwarderAbi from '../abis/GaslessForwarder.json';
import testTokenAbi from '../abis/TestToken.json';
// Assuming TestNFT uses the same structure as TestToken, otherwise import its ABI.
import testNFTAbi from '../abis/TestToken.json';

export const BlockchainContext = createContext();

export const BlockchainProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contractInstances, setContractInstances] = useState({});

  useEffect(() => {
    const initBlockchain = async () => {
      if (window.ethereum) {
        const _provider = new ethers.providers.Web3Provider(window.ethereum);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const _signer = _provider.getSigner();
        setProvider(_provider);
        setSigner(_signer);

        const gaslessForwarder = new ethers.Contract(
          config.contracts.gaslessForwarder,
          gaslessForwarderAbi.abi || gaslessForwarderAbi,
          _signer
        );
        const testToken = new ethers.Contract(
          config.contracts.testToken,
          testTokenAbi.abi || testTokenAbi,
          _signer
        );
        const testNFT = new ethers.Contract(
          config.contracts.testNFT,
          testNFTAbi.abi || testNFTAbi,
          _signer
        );

        setContractInstances({
          gaslessForwarder,
          testToken,
          testNFT
        });
        console.log("Contract Instances:", { gaslessForwarder, testToken, testNFT });
      } else {
        console.error("Ethereum provider not found. Please install MetaMask.");
      }
    };

    initBlockchain();
  }, []);

  return (
    <BlockchainContext.Provider value={{ provider, signer, contractInstances }}>
      {children}
    </BlockchainContext.Provider>
  );
};

export default BlockchainProvider;
