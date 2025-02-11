import { ethers } from "ethers";
import { CONFIG } from "../config";

export const signGaslessTransaction = async (
  userAddress,
  tokenAddress,
  recipient,
  amountOrTokenId,
  isERC20
) => {
  const provider = new ethers.providers.JsonRpcProvider(CONFIG.RPC_URL);
  const signer = provider.getSigner(userAddress);

  const forwarderInterface = new ethers.utils.Interface([
    "function forwardERC20(address,address,address,uint256,bytes)",
    "function forwardERC721(address,address,address,uint256,bytes)",
  ]);

  const data = forwarderInterface.encodeFunctionData(
    isERC20 ? "forwardERC20" : "forwardERC721",
    [tokenAddress, userAddress, recipient, amountOrTokenId, "0x"]
  );

  return signer.signTransaction({
    to: CONFIG.FORWARDER_ADDRESS,
    data: data,
    gasLimit: 500000,
  });
};
