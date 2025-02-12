import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ERC20Transfer from './components/ERC20Transfer';
import ERC721Form from './components/ERC721Form';
import TransactionHistory from './components/TransactionHistory';
import { BlockchainProvider } from './contexts/BlockchainContext';
import ErrorBoundary from './ErrorBoundary';

function App() {
  return (
    <BlockchainProvider>
      <ErrorBoundary>
        <div className="container mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">Gasless Forwarder DApp</h1>
          <Router>
            <Routes>
              <Route
                path="/"
                element={
                  <div>
                    <ERC20Transfer />
                    <ERC721Form />
                    <TransactionHistory />
                  </div>
                }
              />
            </Routes>
          </Router>
        </div>
      </ErrorBoundary>
    </BlockchainProvider>
  );
}

export default App;
