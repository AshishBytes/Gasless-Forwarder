## ⚙️ Prerequisites
- Node.js v18+
- Hardhat
- MetaMask (optional for local testing)

## 🛠️ Installation
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts dotenv
```

## 📜 Contract Addresses (Local)
| Contract           | Address                                      |
|---------------------|---------------------------------------------|
| `GaslessForwarder` | `0x0165878A594ca255338adfa4d48449f69242Eb8F` |
| `TestToken` (ERC20)| `0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9` |
| `TestNFT` (ERC721) | `0xa513E6E4b8f2a923D98304ec87F64353C4D5C853` |

## 🚀 Deployment
### 1. Start Local Network
```bash
npx hardhat node
```

### 2. Deploy Contracts (New Terminal)
```bash
npx hardhat run scripts/deploy.js --network localhost
npx hardhat run scripts/deploy-test-erc20.js --network localhost
npx hardhat run scripts/deploy-test-erc721.js --network localhost
```

### 3. Fund Test Accounts
```bash
npx hardhat run scripts/fund-test-account.js --network localhost
npx hardhat run scripts/mint-test-nft.js --network localhost
```

## 🔍 Testing via CLI
### Check Balances
```bash
npx hardhat console --network localhost

> const token = await ethers.getContractAt("TestToken", "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9")
> await token.balanceOf("0x70997970C51812dc3A010C7d01b50e0d17dc79C8")

> const nft = await ethers.getContractAt("TestNFT", "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853")
> await nft.ownerOf(1)
```

### Simulate Gasless Transfer
1. Get signature from user (off-chain)
2. Use relayer to submit transaction:
```javascript
// In hardhat console
const forwarder = await ethers.getContractAt("GaslessForwarder", "0x0165878A594ca255338adfa4d48449f69242Eb8F")

// ERC-20 Transfer
await forwarder.forwardERC20(
  "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9",
  "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  50,
  "0xVALID_SIGNATURE"
)

// ERC-721 Transfer
await forwarder.forwardERC721(
  "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853",
  "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  1,
  "0xVALID_SIGNATURE"
)
```

## 🔒 Security Features
1. **Nonce Validation**  
   Prevents replay attacks using incrementing nonces.

2. **Signature Verification**  
   EIP-712 typed data signatures for transaction authorization.

3. **Reentrancy Guard**  
   Prevents recursive calls to critical functions.

4. **ERC-721 Receiver Check**  
   Validates NFT transfers to smart contract addresses.

## 📝 Audit
Run security checks with Solidity Shield:
```bash
npm install -g solidity-shield
solidity-shield audit --config solidity-shield.yaml
```

Sample config (`solidity-shield.yaml`):
```yaml
contracts:
  - contracts/GaslessForwarder.sol
checks:
  - reentrancy
  - overflow
  - timestamp-dependence
exclude:
  - TestToken.sol
  - TestNFT.sol
```