import React, { useState, useEffect, useContext } from 'react';
import { BlockchainContext } from '../contexts/BlockchainContext';

const TransactionHistory = () => {
  const { contractInstances } = useContext(BlockchainContext);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const addTransaction = (tx) => {
      setTransactions(prev => [tx, ...prev]);
    };

    if (contractInstances && contractInstances.testToken) {
      contractInstances.testToken.on("Transfer", (from, to, value, event) => {
        addTransaction({
          id: event.transactionHash,
          type: 'ERC20 Transfer',
          status: 'Success',
          timestamp: new Date().toLocaleString()
        });
      });
    }

    if (contractInstances && contractInstances.testNFT) {
      contractInstances.testNFT.on("Transfer", (from, to, tokenId, event) => {
        addTransaction({
          id: event.transactionHash,
          type: 'ERC721 Transfer',
          status: 'Success',
          timestamp: new Date().toLocaleString()
        });
      });
    }

    return () => {
      if (contractInstances && contractInstances.testToken) {
        contractInstances.testToken.removeAllListeners("Transfer");
      }
      if (contractInstances && contractInstances.testNFT) {
        contractInstances.testNFT.removeAllListeners("Transfer");
      }
    };
  }, [contractInstances]);

  return (
    <div className="border p-4 mb-4">
      <h2 className="text-xl font-semibold mb-2">Transaction History</h2>
      {transactions.length === 0 ? (
        <p>No transactions found.</p>
      ) : (
        <ul>
          {transactions.map(tx => (
            <li key={tx.id} className="mb-2">
              <strong>{tx.type}</strong> – {tx.status} at {tx.timestamp}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TransactionHistory;
