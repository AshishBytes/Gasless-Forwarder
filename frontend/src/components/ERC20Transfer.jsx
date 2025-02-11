import { useState } from 'react';
import { useAccount, useSignTypedData } from 'wagmi';
import { id, hexlify, concat, parseUnits, AbiCoder } from 'ethers';
import { CONFIG } from '../config';

export default function ERC20Transfer() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const { address } = useAccount();
  const { signTypedDataAsync } = useSignTypedData();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const forwardRequest = {
        from: address,
        to: CONFIG.ERC20_ADDRESS,
        value: '0',
        gas: '1000000',
        nonce: Date.now().toString(),
        data: hexlify(
          concat([
            id('transfer(address,uint256)').slice(0, 10),
            AbiCoder.defaultAbiCoder().encode(
              ['address', 'uint256'],
              [recipient, parseUnits(amount, 18)]
            )
          ])
        )
      };

      const signature = await signTypedDataAsync({
        domain: {
          name: 'GaslessForwarder',
          version: '1',
          chainId: CONFIG.CHAIN_ID,
          verifyingContract: CONFIG.FORWARDER_ADDRESS
        },
        types: {
          ForwardRequest: [
            { name: 'from', type: 'address' },
            { name: 'to', type: 'address' },
            { name: 'value', type: 'uint256' },
            { name: 'gas', type: 'uint256' },
            { name: 'nonce', type: 'uint256' },
            { name: 'data', type: 'bytes' }
          ]
        },
        value: forwardRequest
      });

      const response = await fetch(CONFIG.RELAYER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: forwardRequest, signature })
      });

      if (!response.ok) throw new Error('Relay failed');
      
      alert('Transaction submitted successfully!');
    } catch (error) {
      console.error('Transfer error:', error);
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="p-4 border rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">ERC-20 Transfer</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Recipient Address
          </label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">
            Amount (TST)
          </label>
          <input
            type="number"
            className="w-full p-2 border rounded"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Send Gasless Transfer
        </button>
      </form>
    </div>
  );
}