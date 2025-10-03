import React, { memo } from 'react';

/**
 * Display component for wallet information
 * Following Meta engineering patterns with memoization
 */
const WalletDisplay = memo(({ 
  account, 
  balance, 
  formatAddress, 
  copyAddress, 
  disconnectWallet 
}) => {
  return (
    <div className="wallet-display">
      <div className="account-section">
        <h3>Account</h3>
        <div className="account-info">
          <div className="address-container">
            <span className="address" title={account}>
              {formatAddress(account)}
            </span>
            <button 
              className="copy-btn"
              onClick={copyAddress}
              title="Copy full address"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
          <button 
            className="disconnect-btn"
            onClick={disconnectWallet}
          >
            Disconnect
          </button>
        </div>
      </div>

      <div className="balance-section">
        <h3>Balance</h3>
        <div className="balance-display">
          <span className="balance-amount">{balance}</span>
          <span className="balance-currency">ETH</span>
        </div>
        <div className="balance-usd">
          ≈ $0.00 USD
        </div>
      </div>
    </div>
  );
});

WalletDisplay.displayName = 'WalletDisplay';

export default WalletDisplay;
