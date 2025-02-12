import React, { useState, useContext } from 'react';
import { BlockchainContext } from '../contexts/BlockchainContext';
import Button from './UI/Button';
import AddressInput from './UI/AddressInput';

const ERC721Form = () => {
  const { contractInstances, signer } = useContext(BlockchainContext);
  const [recipient, setRecipient] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleTransfer = async () => {
    if (!recipient || !tokenId) {
      setMessage('Please enter recipient and token ID');
      return;
    }
    try {
      setLoading(true);
      setMessage('');
      // In production, implement proper signing logic for ERC721 transactions
      const signature = "0xVALID_SIGNATURE"; // Placeholder signature

      const tx = await contractInstances.gaslessForwarder.forwardERC721(
        contractInstances.testNFT.address,
        await signer.getAddress(),
        recipient,
        tokenId,
        signature
      );
      await tx.wait();
      setMessage('NFT Transfer successful!');
    } catch (error) {
      console.error(error);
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
