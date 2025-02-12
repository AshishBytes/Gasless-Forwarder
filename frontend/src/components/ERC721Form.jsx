import React, { useState, useContext } from "react";
import { ethers } from "ethers";
import { BlockchainContext } from "../contexts/BlockchainContext";
import Button from "./UI/Button";
import AddressInput from "./UI/AddressInput";

const ERC721Form = () => {
  const { contractInstances, signer } = useContext(BlockchainContext);
  const [recipient, setRecipient] = useState("");
  const [tokenId, setTokenId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleTransfer = async () => {
    if (!recipient || !tokenId) {
      setMessage("Please enter recipient and token ID");
      return;
    }
    try {
      setLoading(true);
      setMessage("");
      const fromAddress = await signer.getAddress();

      // Build an interface for ERC721's safeTransferFrom function
      const erc721Interface = new ethers.utils.Interface([
        "function safeTransferFrom(address from, address to, uint256 tokenId)",
      ]);
      // Encode the call data
      const data = erc721Interface.encodeFunctionData("safeTransferFrom", [
        fromAddress,
        recipient,
        tokenId,
      ]);

      // Query the current nonce from the GaslessForwarder contract
      const currentNonce = await contractInstances.gaslessForwarder.getNonce(
        fromAddress
      );

      // Build the forward request as expected by forwardERC721
      const forwardRequest = {
        from: fromAddress,
        to: contractInstances.testNFT.address,
        value: 0,
        gas: 100000, // fixed gas limit; ensure consistency between frontend and contract
        nonce: currentNonce.toNumber(),
        data: data,
      };

      // Sign the forward request using EIP-712
      const signature = await (async () => {
        // Your signTx utility should generate a proper EIP-712 signature.
        // It uses the forwardRequest and returns a valid signature.
        return await import("../utils/signTx").then((mod) =>
          mod.signTx(signer, forwardRequest)
        );
      })();

      // Call forwardERC721 with the actual signature
      const tx = await contractInstances.gaslessForwarder.forwardERC721(
        contractInstances.testNFT.address,
        fromAddress,
        recipient,
        tokenId,
        signature
      );
      await tx.wait();
      setMessage("NFT Transfer successful!");
    } catch (error) {
      console.error(error);
      setMessage("NFT Transfer failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border p-4 mb-4">
      {" "}
      <h2 className="text-xl font-semibold mb-2">ERC-721 Transfer</h2>{" "}
      <div className="mb-2">
        {" "}
        <label className="block mb-1">Recipient Address:</label>{" "}
        <AddressInput value={recipient} onChange={setRecipient} />{" "}
      </div>{" "}
      <div className="mb-2">
        {" "}
        <label className="block mb-1">Token ID:</label>{" "}
        <input
          type="number"
          className="border rounded p-2 w-full"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          placeholder="Enter NFT token ID"
        />{" "}
      </div>{" "}
      <Button onClick={handleTransfer} disabled={loading}>
        {" "}
        {loading ? "Processing..." : "Transfer NFT"}{" "}
      </Button>{" "}
      {message && <p className="mt-2 text-sm">{message}</p>}{" "}
    </div>
  );
};

export default ERC721Form;
