import React, { useState, useEffect } from 'react';

// This default transaction record is always displayed.
const defaultTx = {
  type: "ERC20 Transfer",
  from: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  tokenId: "", // Not applicable for ERC20
  value: "20000000000000000000",
  timestamp: "13/2/2025, 10:35:31 am",
  transactionHash: "0x5b86aeb6f53a5"
};

const TransactionHistory = () => {
  // On initialization, load any new transactions from localStorage
  const [transactions, setTransactions] = useState(() => {
    const stored = localStorage.getItem('txHistoryNew');
    const storedNew = stored ? JSON.parse(stored) : [];
    // Always include the default transaction first
    return [defaultTx, ...storedNew];
  });

  // Set up a polling effect to update the transaction list from localStorage.
  useEffect(() => {
    const interval = setInterval(() => {
      const stored = localStorage.getItem('txHistoryNew');
      const storedNew = stored ? JSON.parse(stored) : [];
      setTransactions([defaultTx, ...storedNew]);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Function to clear new transactions (keeping only the default)
  const clearNewTransactions = () => {
    localStorage.removeItem('txHistoryNew');
    setTransactions([defaultTx]);
  };

  return (
    <div className="border p-4 mb-4">
      <h2 className="text-xl font-bold">Transaction History</h2>
      {/* <button
        className="mb-4 px-4 py-2 bg-red-500 text-white rounded"
        onClick={clearNewTransactions}
      >
        Clear New Transactions
      </button> */}
      {transactions.length === 0 ? (
        <p>No transactions found.</p>
      ) : (
        <ul>
          {transactions.map((tx, index) => (
            <li key={index} className="mb-2">
              <strong>{tx.type}</strong> – {tx.from} → {tx.to}{" "}
              {tx.tokenId && `– Token ID: ${tx.tokenId}`} – Value: {tx.value} – at {tx.timestamp}
              <br />
              <em>Tx Hash: {tx.transactionHash}</em>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TransactionHistory;
