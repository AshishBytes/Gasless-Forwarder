import { ethers } from 'ethers';
import { CONFIG } from '../config';

export const submitTx = async (signedTx) => {
  try {
    const provider = new ethers.providers.JsonRpcProvider(CONFIG.RELAYER_URL);
    const relayer = new ethers.Wallet(CONFIG.RELAYER_PRIVATE_KEY, provider);
    
    const tx = await relayer.sendTransaction({
      to: signedTx.to,
      data: signedTx.data,
      gasLimit: 300000
    });

    return tx.hash;
  } catch (error) {
    throw new Error(`Relayer error: ${error.message}`);
  }
};