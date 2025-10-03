import React, { memo, useCallback } from 'react';
import { useWallet } from '../../hooks/useWallet';
import WalletErrorBoundary from '../WalletErrorBoundary';
import WalletDisplay from './WalletDisplay';
import WalletForm from './WalletForm';
import ReceiveSection from './ReceiveSection';
import MessageDisplay from './MessageDisplay';
import './index.css';

/**
 * Main Wallet Component - Meta-level engineering implementation
 * 
 * Features:
 * - Comprehensive error handling with Error Boundaries
 * - Custom hooks for state management
 * - Memoized components for performance
 * - Separation of concerns
 * - Accessibility features
 * - Responsive design
 */
const Wallet = memo(() => {
  const {
    account,
    balance,
    isConnected,
    isLoading,
    error,
    success,
    connectWallet,
    disconnectWallet,
    sendETH,
    copyAddress,
    formatAddress
  } = useWallet();

  // Handle message dismissal
  const handleDismissError = useCallback(() => {
    // Error dismissal is handled in the hook
  }, []);

  const handleDismissSuccess = useCallback(() => {
    // Success dismissal is handled in the hook
  }, []);

  return (
    <WalletErrorBoundary>
      <div className="wallet-container">
        <div className="wallet-card">
          <header className="wallet-header">
            <h1 className="wallet-title">ETH Wallet</h1>
            <p className="wallet-subtitle">Secure Ethereum wallet powered by Web3</p>
          </header>
          
          {!isConnected ? (
            <div className="connect-section">
              <div className="connect-content">
                <div className="connect-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 12c0 1.2-4.03 6-9 6s-9-4.8-9-6c0-1.2 4.03-6 9-6s9 4.8 9 6z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </div>
                <h2>Connect Your Wallet</h2>
                <p>Connect your MetaMask wallet to start managing your ETH</p>
                <button 
                  className="connect-btn"
                  onClick={connectWallet}
                  disabled={isLoading}
                  aria-label="Connect MetaMask wallet"
                >
                  {isLoading ? (
                    <>
                      <div className="spinner"></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 12c0 1.2-4.03 6-9 6s-9-4.8-9-6c0-1.2 4.03-6 9-6s9 4.8 9 6z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                      Connect Wallet
                    </>
                  )}
                </button>
                <div className="connect-note">
                  <p>Don't have MetaMask? <a href="https://metamask.io" target="_blank" rel="noopener noreferrer">Install it here</a></p>
                </div>
              </div>
            </div>
          ) : (
            <div className="wallet-content">
              <WalletDisplay
                account={account}
                balance={balance}
                formatAddress={formatAddress}
                copyAddress={copyAddress}
                disconnectWallet={disconnectWallet}
              />

              <div className="wallet-actions">
                <div className="send-section">
                  <h3>Send ETH</h3>
                  <WalletForm
                    onSendETH={sendETH}
                    isLoading={isLoading}
                    balance={balance}
                    account={account}
                  />
                </div>

                <ReceiveSection
                  account={account}
                  copyAddress={copyAddress}
                />
              </div>
            </div>
          )}

          <MessageDisplay
            message={error}
            type="error"
            onDismiss={handleDismissError}
          />

          <MessageDisplay
            message={success}
            type="success"
            onDismiss={handleDismissSuccess}
          />
        </div>
      </div>
    </WalletErrorBoundary>
  );
});

export default Wallet;
