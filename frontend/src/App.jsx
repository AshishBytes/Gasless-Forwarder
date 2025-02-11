import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import ERC20Transfer from './components/ERC20Transfer';
import ERC721Form from './components/ERC721Form';
import TransactionHistory from './components/TransactionHistory';

export default function App() {
  const { address } = useAccount();

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-4">Gasless Forwarder</h1>
      
      {!address ? (
        <ConnectButton />
      ) : (
        <>
          <ERC20Transfer />
          <ERC721Form />
          <TransactionHistory />
        </>
      )}
    </div>
  );
}
