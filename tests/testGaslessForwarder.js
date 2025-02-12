const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GaslessForwarder", function () {
  let gaslessForwarder, owner, user;

  beforeEach(async () => {
    [owner, user] = await ethers.getSigners();
    const GaslessForwarder = await ethers.getContractFactory("GaslessForwarder");
    gaslessForwarder = await GaslessForwarder.deploy();
    await gaslessForwarder.deployed();
  });

  it("Should deploy the GaslessForwarder contract", async function () {
    expect(gaslessForwarder.address).to.not.equal(0);
  });

  it("Should correctly update nonce after forwardERC20", async function () {
    // This test requires an approval and then a call to forwardERC20
    // (Implement further tests as needed)
  });
});
