import { ethers } from 'ethers';
import { config } from '../config';

export const signTx = async (signer, request) => {
  try {
    const domain = {
      name: 'MinimalForwarder',
      version: '0.0.1',
      chainId: await signer.getChainId(),
      verifyingContract: config.contracts.gaslessForwarder
    };

    const types = {
      ForwardRequest: [
        { name: 'from', type: 'address' },
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'gas', type: 'uint256' },
        { name: 'nonce', type: 'uint256' },
        { name: 'data', type: 'bytes' }
      ]
    };

    const signature = await signer._signTypedData(domain, types, request);
    return signature;
  } catch (error) {
    console.error("Error signing transaction:", error);
    throw error;
  }
};
