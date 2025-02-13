// scripts/transferERC721.js
async function main() {
  const [deployer] = await ethers.getSigners();
  const fromAddress = await deployer.getAddress();
  console.log("NFT owner (from):", fromAddress);

  // Replace these addresses with the ones from your deployment logs:
  const nftAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"; // TestNFT contract address
  const forwarderAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // GaslessForwarder address
  // Set a recipient (must be different from the current owner)
  const recipient = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  const tokenId = 1;

  // Attach to the NFT and forwarder contracts.
  const NFT = await ethers.getContractAt("TestNFT", nftAddress);
  const GF = await ethers.getContractAt("GaslessForwarder", forwarderAddress);

  // 1. Check if token 1 exists (mint if needed)
  let tokenExists = true;
  try {
    await NFT.ownerOf(tokenId);
  } catch (err) {
    tokenExists = false;
  }
  if (!tokenExists) {
    console.log(`Token ID ${tokenId} does not exist. Minting NFT token ${tokenId}...`);
    const mintTx = await NFT.mint(fromAddress);
    const mintReceipt = await mintTx.wait();
    const event = mintReceipt.events.find(e => e.event === "Transfer");
    const mintedTokenId = event.args.tokenId;
    console.log("Minted token id:", mintedTokenId.toString());
  } else {
    console.log(`Token ${tokenId} already exists.`);
  }

  // 2. Approve the forwarder for token 1 if not already approved.
  let approvedNFT;
  try {
    approvedNFT = await NFT.getApproved(tokenId);
  } catch (err) {
    console.error("Error checking NFT approval for token", tokenId, ":", err);
    process.exit(1);
  }
  if (approvedNFT.toLowerCase() !== forwarderAddress.toLowerCase()) {
    console.log("Approving forwarder for NFT token", tokenId, "...");
    const approveTx = await NFT.approve(forwarderAddress, tokenId);
    await approveTx.wait();
    const newApproved = await NFT.getApproved(tokenId);
    console.log("Forwarder approved for token", tokenId, ":", newApproved);
  } else {
    console.log("Forwarder is already approved for token", tokenId);
  }

  // 3. Build the forward request for the ERC721 transfer.
  // For NFT transfers, no Ether is sent, so value must be 0.
  const nonce = await GF.getNonce(fromAddress);
  // Use the fully-qualified function signature to avoid ambiguity:
  const data = NFT.interface.encodeFunctionData("safeTransferFrom(address,address,uint256)", [
    fromAddress,
    recipient,
    tokenId
  ]);
  const forwardRequest = {
    from: fromAddress,
    to: nftAddress,
    value: ethers.BigNumber.from(0),  // Always 0 for NFT transfers
    gas: 100000,
    nonce: nonce.toNumber(),
    data: data
  };

  // 4. Generate the EIP-712 signature for the forward request.
  const domain = {
    name: "MinimalForwarder",
    version: "0.0.1",
    chainId: (await ethers.provider.getNetwork()).chainId,
    verifyingContract: forwarderAddress
  };
  const types = {
    ForwardRequest: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "gas", type: "uint256" },
      { name: "nonce", type: "uint256" },
      { name: "data", type: "bytes" }
    ]
  };
  const signature = await deployer._signTypedData(domain, types, forwardRequest);
  console.log("Signature generated:", signature);

  // 5. Execute the NFT transfer through the forwarder.
  console.log("Initiating ERC721 transfer via forwarder...");
  const txTransfer = await GF.forwardERC721(nftAddress, fromAddress, recipient, tokenId, signature);
  await txTransfer.wait();
  console.log("ERC721 Transfer successful!");

  // 6. Verify the new owner.
  const newOwner = await NFT.ownerOf(tokenId);
  console.log("New owner of token", tokenId, "is:", newOwner);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error in ERC721 transfer script:", error);
    process.exit(1);
  });
