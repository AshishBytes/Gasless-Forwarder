// src/components/TokenBalance.jsx
import React, { useEffect, useState, useContext } from 'react';
import { BlockchainContext } from '../contexts/BlockchainContext';
import { ethers } from 'ethers';

const TokenBalance = () => {
  const { signer, contractInstances } = useContext(BlockchainContext);
  const [balance, setBalance] = useState("0");

  useEffect(() => {
    const fetchBalance = async () => {
      if (signer && contractInstances.testToken) {
        const address = await signer.getAddress();
        const balanceBN = await contractInstances.testToken.balanceOf(address);
        setBalance(ethers.utils.formatEther(balanceBN));
      }
    };
    fetchBalance();
    // Optionally refresh every minute:
    const interval = setInterval(fetchBalance, 60000);
    return () => clearInterval(interval);
  }, [signer, contractInstances]);

  return (
    <div className="mt-4 p-2 border rounded">
      <strong>Remaining Token Balance:</strong> {balance} TST
    </div>
  );
};

export default TokenBalance;
