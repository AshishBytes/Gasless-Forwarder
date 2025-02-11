const { ethers } = require("hardhat");

async function main() {
  
  const TOKEN_ADDRESS = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9"; 
  const RECIPIENT = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; 
  
  const token = await ethers.getContractAt("TestToken", TOKEN_ADDRESS);
  await token.transfer(RECIPIENT, ethers.utils.parseEther("100"));
  console.log("Transferred 100 TST to Account #1");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });