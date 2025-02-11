const hre = require("hardhat");

async function main() {
  const nft = await hre.ethers.getContractAt(
    "TestNFT",
    "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853"
  );
  
  
  await nft.mint("0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
  await nft.mint("0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
  await nft.mint("0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
  console.log("Minted 3 NFTs to Account #1");
}

main();