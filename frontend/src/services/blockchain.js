// src/services/blockchain.js
import { ethers } from 'ethers';
import { CONFIG } from '../config';
import GaslessForwarderABI from '../abis/GaslessForwarder.json';
import TestTokenABI from '../abis/TestToken.json';

export const sendGaslessERC20 = async ({ from, to, amount }) => {
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  // Use TestToken ABI instead of ERC20ABI
  const erc20 = new ethers.Contract(
    CONFIG.ERC20_ADDRESS,
    TestTokenABI.abi,
    signer
  );
  
  // Encode ERC20 transfer data
  const data = erc20.interface.encodeFunctionData('transfer', [to, amount]);
  
  // Create forwarder contract instance
  const forwarder = new ethers.Contract(
    CONFIG.FORWARDER_ADDRESS,
    GaslessForwarderABI.abi,
    signer
  );
  
  const req = {
    from: from,
    to: CONFIG.ERC20_ADDRESS,
    value: 0,
    gas: 1e6,
    nonce: await forwarder.nonces(from),
    data: data,
  };

  // Sign the encoded data (using a hash of the ABI-encoded request parameters)
  const signature = await signer.signMessage(
    ethers.getBytes(
      ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(
          ["address", "address", "uint256", "uint256", "uint256", "bytes"],
          [req.from, req.to, req.value, req.gas, req.nonce, req.data]
        )
      )
    )
  );

  return forwarder.execute(req, signature);
};
