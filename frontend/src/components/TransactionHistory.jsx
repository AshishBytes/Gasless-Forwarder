import React, { useState, useEffect } from 'react';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    // For now, use dummy data; you can later integrate real event listening
    const dummyTransactions = [
      { id: 1, type: 'ERC20 Transfer', status: 'Success', timestamp: new Date().toLocaleString() },
      { id: 2, type: 'ERC721 Transfer', status: 'Success', timestamp: new Date().toLocaleString() }
    ];
    setTransactions(dummyTransactions);
  }, []);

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
