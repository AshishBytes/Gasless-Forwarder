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

      // Create token interface to encode transferFrom call
      const tokenInterface = new ethers.utils.Interface(testTokenAbi.abi || testTokenAbi);
      const tokenAmount = ethers.utils.parseEther(amount);
      
      // Query the current nonce from the forwarder contract
      const currentNonce = await contractInstances.gaslessForwarder.getNonce(fromAddress);

      // Build the ForwardRequest with fixed gas value (e.g., 100000)
      const forwardRequest = {
        from: fromAddress,
        to: config.contracts.testToken,
        value: tokenAmount,
        gas: 100000,
        nonce: currentNonce.toNumber(), // ensure it's a number
        data: tokenInterface.encodeFunctionData("transferFrom", [fromAddress, recipient, tokenAmount])
      };

      // Sign the request using EIP-712
      const signature = await signTx(signer, forwardRequest);
      
      // IMPORTANT: Ensure that the user has approved the GaslessForwarder to spend tokens.
      // (For example, using TestToken.approve(forwarderAddress, amount))
      const tx = await contractInstances.gaslessForwarder.forwardERC20(
        config.contracts.testToken,
        fromAddress,
        recipient,
        tokenAmount,
        signature
      );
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