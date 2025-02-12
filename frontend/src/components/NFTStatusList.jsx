// src/components/NFTStatusList.jsx
import React, { useEffect, useState, useContext } from 'react';
import { BlockchainContext } from '../contexts/BlockchainContext';
import { ethers } from 'ethers';

const NFTStatusList = ({ start = 1, end = 10 }) => {
  const { contractInstances } = useContext(BlockchainContext);
  const [owners, setOwners] = useState([]);

  useEffect(() => {
    const fetchOwners = async () => {
      if (!contractInstances.testNFT) return;
      const newOwners = [];
      for (let tokenId = start; tokenId <= end; tokenId++) {
        try {
          const owner = await contractInstances.testNFT.ownerOf(tokenId);
          newOwners.push({ tokenId, owner });
        } catch (error) {
          // If token does not exist, record it as not minted
          newOwners.push({ tokenId, owner: "Not minted" });
        }
      }
      setOwners(newOwners);
    };

    fetchOwners();
    // Refresh the list every 30 seconds
    const interval = setInterval(fetchOwners, 30000);
    return () => clearInterval(interval);
  }, [contractInstances, start, end]);

  return (
    <div className="mt-4 p-2 border rounded">
      <h2 className="text-xl font-bold">NFT Ownership Status</h2>
      <ul>
        {owners.map(item => (
          <li key={item.tokenId}>
            <strong>Token {item.tokenId}:</strong> {item.owner}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NFTStatusList;
