// src/components/TransactionHistory.jsx
import React, { useState, useEffect, useContext } from 'react';
import { BlockchainContext } from '../contexts/BlockchainContext';

const TransactionHistory = () => {
  const { contractInstances } = useContext(BlockchainContext);
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('txHistory');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (!contractInstances.testToken || !contractInstances.testNFT) return;

    // Set up filters for ERC20 and ERC721 Transfer events
    const erc20Filter = contractInstances.testToken.filters.Transfer();
    const erc721Filter = contractInstances.testNFT.filters.Transfer();

    // Define a common listener to process Transfer events
    const listener = (from, to, value, event) => {
      // Determine type based on the event's address
      const type = event.address.toLowerCase() === contractInstances.testNFT.address.toLowerCase()
        ? "ERC721 Transfer"
        : "ERC20 Transfer";
      
      // Format value appropriately (for ERC20, value is a BigNumber; for ERC721, value might be the token ID)
      const formattedValue = type === "ERC20 Transfer"
        ? value.toString()
        : event.args.tokenId.toString();

      const newTx = {
        type,
        from,
        to,
        value: formattedValue,
        timestamp: new Date().toLocaleString(),
        transactionHash: event.transactionHash
      };
      setTransactions(prev => {
        const updated = [newTx, ...prev];
        localStorage.setItem('txHistory', JSON.stringify(updated));
        return updated;
      });
    };

    // Listen for events on both contracts
    contractInstances.testToken.on(erc20Filter, listener);
    contractInstances.testNFT.on(erc721Filter, listener);

    // Cleanup listeners on unmount
    return () => {
      contractInstances.testToken.off(erc20Filter, listener);
      contractInstances.testNFT.off(erc721Filter, listener);
    };
  }, [contractInstances]);

  return (
    <div className="border p-4 mb-4">
      <h2 className="text-xl font-bold">Transaction History</h2>
      {transactions.length === 0 ? (
        <p>No transactions found.</p>
      ) : (
        <ul>
          {transactions.map((tx, index) => (
            <li key={index} className="mb-2">
              <strong>{tx.type}</strong> – {tx.from} → {tx.to} – Value: {tx.value} – at {tx.timestamp}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TransactionHistory;
