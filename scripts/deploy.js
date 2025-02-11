const hre = require("hardhat");

async function main() {
  const GaslessForwarder = await hre.ethers.getContractFactory("GaslessForwarder");
  const gaslessForwarder = await GaslessForwarder.deploy();

  await gaslessForwarder.deployed();

  console.log("GaslessForwarder deployed to:", gaslessForwarder.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });