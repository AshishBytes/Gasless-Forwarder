export const CONFIG = {
  RPC_URL: process.env.RPC_URL || "http://localhost:8545",
  FORWARDER_ADDRESS: process.env.FORWARDER_ADDRESS,
  ERC20_ADDRESS: process.env.ERC20_ADDRESS,
  ERC721_ADDRESS: process.env.ERC721_ADDRESS,
  CHAIN_ID: 31337, // Hardhat's chain ID
  RELAYER_URL: "http://localhost:3001"
};