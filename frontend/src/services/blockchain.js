import { config } from '../config';

export const sendGaslessERC20Transfer = async (contract, from, recipient, amount, signature) => {
  const tx = await contract.forwardERC20(
    config.contracts.testToken,
    from,
    recipient,
    amount,
    signature
  );
  return tx;
};

export const sendGaslessERC721Transfer = async (contract, from, recipient, tokenId, signature) => {
  const tx = await contract.forwardERC721(
    config.contracts.testNFT,
    from,
    recipient,
    tokenId,
    signature
  );
  return tx;
};
