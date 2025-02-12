const { ethers } = require("hardhat");

async function relayTransaction(signedTx) {
  const relayer = new ethers.Wallet(process.env.RELAYER_PRIVATE_KEY);
  const tx = await relayer.sendTransaction({
    to: gaslessForwarderAddress,
    data: signedTx,
    gasLimit: 1000000
  });
  await tx.wait();
}

module.exports = { relayTransaction };
