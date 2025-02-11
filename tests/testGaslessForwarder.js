const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GaslessForwarder", function () {
  let GaslessForwarder, gaslessForwarder, owner, user;

  beforeEach(async () => {
    [owner, user] = await ethers.getSigners();
    GaslessForwarder = await ethers.getContractFactory("GaslessForwarder");
    gaslessForwarder = await GaslessForwarder.deploy();
    await gaslessForwarder.deployed();
  });

  it("Should deploy the contract", async function () {
    expect(await gaslessForwarder.address).to.not.equal(0);
  });
});