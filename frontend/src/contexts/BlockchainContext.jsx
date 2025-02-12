import React, { createContext, useState, useEffect, useRef } from 'react';
import { ethers } from 'ethers';
import { config } from '../config';
import gaslessForwarderAbi from '../abis/GaslessForwarder.json';
import testTokenAbi from '../abis/TestToken.json';
import testNFTAbi from '../abis/TestNFT.json'; // Ensure this ABI matches your TestNFT contract

export const BlockchainContext = createContext();

export const BlockchainProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contractInstances, setContractInstances] = useState({});
  // Use a ref plus localStorage flag to ensure auto‑initialization runs only once per session.
  const autoInitDone = useRef(false);

  useEffect(() => {
    const initBlockchain = async () => {
      if (!window.ethereum) {
        console.error("Ethereum provider not found. Please install MetaMask.");
        return;
      }
      try {
        const _provider = new ethers.providers.Web3Provider(window.ethereum);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const _signer = _provider.getSigner();
        setProvider(_provider);
        setSigner(_signer);

        // Create contract instances using addresses from config
        const gaslessForwarder = new ethers.Contract(
          config.contracts.gaslessForwarder,
          gaslessForwarderAbi.abi || gaslessForwarderAbi,
          _signer
        );
        const testToken = new ethers.Contract(
          config.contracts.testToken,
          testTokenAbi.abi || testTokenAbi,
          _signer
        );
        const testNFT = new ethers.Contract(
          config.contracts.testNFT,
          testNFTAbi.abi || testNFTAbi,
          _signer
        );
        setContractInstances({ gaslessForwarder, testToken, testNFT });
        console.log("Contract Instances:", { gaslessForwarder, testToken, testNFT });

        // AUTO‑INIT: run only once per session.
        if (!autoInitDone.current && !localStorage.getItem("autoInitDone")) {
          autoInitDone.current = true;
          const fromAddress = await _signer.getAddress();
          try {
            // Check NFT token 1 existence using callStatic (which doesn’t revert the transaction)
            let tokenOwner;
            try {
              tokenOwner = await testNFT.callStatic.ownerOf(1);
            } catch (err) {
              console.log("Token 1 does not exist. Proceeding to auto-mint NFT token 1.");
            }
            if (!tokenOwner || tokenOwner.toLowerCase() !== fromAddress.toLowerCase()) {
              console.log("Minting NFT for token 1...");
              const mintTx = await testNFT.mint(fromAddress);
              const mintReceipt = await mintTx.wait();
              const event = mintReceipt.events.find(e => e.event === "Transfer");
              const mintedTokenId = event.args.tokenId;
              console.log("Minted token id:", mintedTokenId.toString());
            } else {
              console.log("Token 1 already exists. Owner:", tokenOwner);
            }
            // Approve forwarder for NFT token 1 if not already approved
            let approvedNFT;
            try {
              approvedNFT = await testNFT.getApproved(1);
            } catch (err) {
              console.error("Error checking NFT approval for token 1:", err);
            }
            if (!approvedNFT || approvedNFT.toLowerCase() !== config.contracts.gaslessForwarder.toLowerCase()) {
              console.log("Approving forwarder for NFT token 1...");
              const approveNFTTx = await testNFT.approve(config.contracts.gaslessForwarder, 1);
              await approveNFTTx.wait();
              const newApprovedNFT = await testNFT.getApproved(1);
              console.log("Forwarder approved for NFT token 1:", newApprovedNFT);
            } else {
              console.log("Forwarder is already approved for NFT token 1.");
            }
            // Auto-approve ERC20 spending if allowance is low
            const currentAllowance = await testToken.allowance(fromAddress, config.contracts.gaslessForwarder);
            if (currentAllowance.lt(ethers.utils.parseEther("1000"))) {
              console.log("Approving forwarder to spend ERC20 tokens...");
              const erc20ApproveTx = await testToken.approve(config.contracts.gaslessForwarder, ethers.utils.parseEther("1000"));
              await erc20ApproveTx.wait();
              console.log("ERC20 allowance set for forwarder.");
            } else {
              console.log("ERC20 allowance is sufficient.");
            }
            // Mark auto-init as done for this session.
            localStorage.setItem("autoInitDone", "true");
          } catch (autoErr) {
            console.error("Auto-initialization error:", autoErr);
          }
        }
      } catch (error) {
        console.error("Error initializing blockchain:", error);
      }
    };

    initBlockchain();
  }, []);

  return (
    <BlockchainContext.Provider value={{ provider, signer, contractInstances }}>
      {children}
    </BlockchainContext.Provider>
  );
};

export default BlockchainProvider;
