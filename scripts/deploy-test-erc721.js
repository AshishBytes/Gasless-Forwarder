const hre = require("hardhat");

async function main() {
  const TestNFT = await hre.ethers.getContractFactory("TestNFT");
  const nft = await TestNFT.deploy();
  await nft.deployed();
  console.log("TestNFT deployed to:", nft.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});