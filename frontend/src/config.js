// import { defineConfig } from "vite";

export const config = {
  network: {
    chainId: process.env.VITE_CHAIN_ID || 31337,
    rpcUrl: process.env.VITE_RPC_URL || "http://localhost:8545",
  },
  contracts: {
    gaslessForwarder:
    process.env.VITE_CONTRACT_FORWARDER_ADDRESS ||
      "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    testToken:
    process.env.VITE_CONTRACT_ERC20_ADDRESS ||
      "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9",
    testNFT:
    process.env.VITE_CONTRACT_ERC721_ADDRESS ||
      "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853",
  },
};
