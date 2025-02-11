import React from 'react';

function TransactionHistory({ transactions = [] }) {
  return (
    <div className="history">
      <h3>Recent Transactions</h3>
      {transactions.map((tx, index) => (
        <div key={index} className="tx-item">
          <p>Hash: {tx.hash}</p>
          <p>Type: {tx.type}</p>
          <p>Status: {tx.status}</p>
        </div>
      ))}
    </div>
  );
}

export default TransactionHistory;