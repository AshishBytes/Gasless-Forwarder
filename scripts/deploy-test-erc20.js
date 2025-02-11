const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying Test ERC-20 contract with account:", deployer.address);
  
  const TestToken = await ethers.getContractFactory("TestToken");
  const token = await TestToken.deploy(
    "TestToken",   
    "TST",         
    ethers.utils.parseEther("1000000") 
  );

  await token.deployed();
  console.log("TestToken deployed to:", token.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });