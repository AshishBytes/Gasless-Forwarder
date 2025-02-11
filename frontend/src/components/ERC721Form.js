import React, { useState } from "react";
import { useWalletClient } from "wagmi"; 
import { submitTx } from "../../../server/relayer";

function ERC721Form({ contractAddress }) {
  const [to, setTo] = useState("");
  const [tokenId, setTokenId] = useState("");
  const { data: walletClient } = useWalletClient(); 

  const handleSubmit = async () => {
    if (!walletClient) {
      console.error("No wallet client available. Connect your wallet.");
      return;
    }

    const address = await walletClient.getAddresses().then((addresses) => addresses[0]);
    const txData = {
      to: contractAddress,
      from: address,
      data: {
        recipient: to,
        tokenId: tokenId,
      },
    };

    try {
      const txHash = await submitTx(txData);
      console.log("Transaction Hash:", txHash);
    } catch (error) {
      console.error("Error submitting transaction:", error);
    }
  };

  return (
    <div className="form">
      <h3>Gasless ERC-721 Transfer</h3>
      <input
        placeholder="Recipient Address"
        onChange={(e) => setTo(e.target.value)}
      />
      <input
        placeholder="Token ID"
        type="number"
        onChange={(e) => setTokenId(e.target.value)}
      />
      <button onClick={handleSubmit}>Send</button>
    </div>
  );
}

export default ERC721Form;
