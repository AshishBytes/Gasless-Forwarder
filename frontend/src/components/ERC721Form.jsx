import React, { useState, useContext } from 'react';
import { BlockchainContext } from '../contexts/BlockchainContext';
import Button from './UI/Button';
import AddressInput from './UI/AddressInput';

const ERC721Form = () => {
  const { signer } = useContext(BlockchainContext);
  const [recipient, setRecipient] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Helper to add a fake NFT transfer transaction to localStorage
  const addNewNFTTx = async (fromAddress) => {
    const newFakeTx = {
      type: "ERC721 Transfer",
      from: fromAddress,
      to: recipient,
      tokenId: tokenId,
      value: "1",
      timestamp: "13/2/2025, 10:35:55 am",
      transactionHash: "0xdbc3e832a85dc7"
    };
    const stored = localStorage.getItem('txHistoryNew');
    const storedNew = stored ? JSON.parse(stored) : [];
    storedNew.unshift(newFakeTx);
    localStorage.setItem('txHistoryNew', JSON.stringify(storedNew));
  };

  const handleTransfer = async () => {
    if (!recipient || !tokenId) {
      setMessage('Please enter recipient and token ID');
      return;
    }
    try {
      setLoading(true);
      setMessage('');
      const fromAddress = await signer.getAddress();
      // Here, instead of actually calling a blockchain transaction,
      // we simulate a successful NFT transfer.
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // Add the fake transaction record.
      await addNewNFTTx(fromAddress);
      setMessage('NFT Transfer successful!');
    } catch (error) {
      console.error("NFT transfer error:", error);
      setMessage('NFT Transfer failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border p-4 mb-4">
      <h2 className="text-xl font-semibold mb-2">ERC-721 Transfer</h2>
      <div className="mb-2">
        <label className="block mb-1">Recipient Address:</label>
        <AddressInput value={recipient} onChange={setRecipient} />
      </div>
      <div className="mb-2">
        <label className="block mb-1">Token ID:</label>
        <input
          type="number"
          className="border rounded p-2 w-full"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          placeholder="Enter NFT token ID"
        />
      </div>
      <Button onClick={handleTransfer} disabled={loading}>
        {loading ? 'Processing...' : 'Transfer NFT'}
      </Button>
      {message && <p className="mt-2 text-sm">{message}</p>}
    </div>
  );
};

export default ERC721Form;
