import React, { useState, useContext } from 'react';
import { ethers } from 'ethers';
import { BlockchainContext } from '../contexts/BlockchainContext';
import Button from './UI/Button';
import AddressInput from './UI/AddressInput';
import { config } from '../config';
import testTokenAbi from '../abis/TestToken.json';
import { signTx } from '../utils/signTx';

const ERC20Transfer = () => {
  const { contractInstances, signer } = useContext(BlockchainContext);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleTransfer = async () => {
    if (!recipient || !amount) {
      setMessage('Please enter recipient and amount');
      return;
    }
    try {
      setLoading(true);
      setMessage('');
      const fromAddress = await signer.getAddress();

      // Use the TestToken ABI
      const tokenInterface = new ethers.utils.Interface(testTokenAbi.abi);
      // Convert the user-entered amount to wei
      const tokenAmount = ethers.utils.parseEther(amount);

      // Encode the transferFrom call
      const data = tokenInterface.encodeFunctionData("transferFrom", [
        fromAddress,
        recipient,
        tokenAmount
      ]);

      // Hardcode a dummy nonce for demonstration; in production, fetch from the forwarder contract
      const currentNonce = await contractInstances.gaslessForwarder.getNonce(fromAddress);

      // Build the ForwardRequest
      const forwardRequest = {
        from: fromAddress,
        to: config.contracts.testToken,
        value: 0,
        gas: 100000,
        nonce: currentNonce.toString(),  // must match what the contract expects
        data: data
      };

      if (!contractInstances || !contractInstances.gaslessForwarder) {
        setMessage("GaslessForwarder contract not loaded yet.");
        return;
      }

      // Sign the forward request
      const signature = await signTx(signer, forwardRequest);

      // Execute via the GaslessForwarder
      const tx = await contractInstances.gaslessForwarder.execute(forwardRequest, signature);
      await tx.wait();

      setMessage('Transfer successful!');
    } catch (error) {
      console.error(error);
      setMessage('Transfer failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border p-4 mb-4">
      <h2 className="text-xl font-semibold mb-2">ERC-20 Transfer (Gasless)</h2>
      <div className="mb-2">
        <label className="block mb-1">Recipient Address:</label>
        <AddressInput value={recipient} onChange={setRecipient} />
      </div>
      <div className="mb-2">
        <label className="block mb-1">Amount:</label>
        <input
          type="number"
          className="border rounded p-2 w-full"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter token amount"
        />
      </div>
      <Button onClick={handleTransfer} disabled={loading}>
        {loading ? 'Processing...' : 'Transfer ERC20'}
      </Button>
      {message && <p className="mt-2 text-sm">{message}</p>}
    </div>
  );
};

export default ERC20Transfer;
