import express from 'express';
import { ethers } from 'ethers';

const app = express();
app.use(express.json()); // No need for body-parser in Express 4.16+


const provider = new ethers.providers.JsonRpcProvider('http://localhost:8545');
const relayer = new ethers.Wallet(
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', // Hardhat account #0 private key
  provider
);

app.post('/relay', async (req, res) => {
  try {
    const forwarder = new ethers.Contract(
      req.body.request.to,
      ['function execute(tuple(address from,address to,uint256 value,uint256 gas,uint256 nonce,bytes data) req, bytes signature)'],
      relayer
    );

    const tx = await forwarder.execute(req.body.request, req.body.signature);
    await tx.wait();
    res.status(200).json({ success: true, txHash: tx.hash });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => console.log('Relayer running on port 3001'));