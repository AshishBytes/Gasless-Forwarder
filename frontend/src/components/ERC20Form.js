import React, { useState } from 'react';
import { ethers } from 'ethers';

export default function ERC20Form({ provider, account, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const signer = provider.getSigner();
      const erc20 = new ethers.Contract(
        CONFIG.ERC20_ADDRESS,
        ['function transfer(address to, uint256 amount) returns (bool)'],
        signer
      );
      
      const tx = await erc20.transfer(
        recipient,
        ethers.utils.parseUnits(amount, 18)
      );
      
      onSuccess({
        hash: tx.hash,
        type: 'ERC-20',
        status: 'Pending'
      });
      
    } catch (error) {
      console.error('Transfer failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Recipient Address"
        value={recipient}
        onChange={(e) => setRecipient(e.target.value)}
      />
      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button type="submit">Send Gasless ERC-20</button>
    </form>
  );
}