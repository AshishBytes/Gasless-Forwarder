import { useState } from 'react';
import { ethers } from 'ethers';
import { CONFIG } from './config';
import ERC20Form from './components/ERC20Form';
import ERC721Form from './components/ERC721Form';
import TransactionHistory from './components/TransactionHistory';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  const [provider, setProvider] = useState(null);
  const [account, setAccount] = useState('');
  const [transactions, setTransactions] = useState([]);

  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setProvider(provider);
        setAccount(accounts[0]);
        toast.success(`Connected: ${accounts[0].slice(0,6)}...${accounts[0].slice(-4)}`);
      }
    } catch (error) {
      toast.error("Connection failed: " + error.message);
      setAccount('');
    }
  };

  const addTransaction = (tx) => {
    setTransactions([tx, ...transactions]);
  };

  return (
    <div className="app-container">
      <ToastContainer position="bottom-right" />
      
      {!account ? (
        <button className="connect-btn" onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <>
          <div className="account-info">
            Connected: {account.slice(0,6)}...{account.slice(-4)}
          </div>
          
          <div className="transfer-sections">
            <ERC20Form provider={provider} account={account} onSuccess={addTransaction} />
            <ERC721Form provider={provider} account={account} onSuccess={addTransaction} />
          </div>

          <TransactionHistory transactions={transactions} />
        </>
      )}
    </div>
  );
}

export default App;