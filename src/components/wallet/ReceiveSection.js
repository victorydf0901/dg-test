import React, { memo, useState, useCallback } from 'react';

/**
 * Receive section component for displaying wallet address
 * Following Meta engineering patterns with memoization
 */
const ReceiveSection = memo(({ account, copyAddress }) => {
  const [showFullAddress, setShowFullAddress] = useState(false);

  const toggleAddressDisplay = useCallback(() => {
    setShowFullAddress(prev => !prev);
  }, []);

  const handleCopyAddress = useCallback(() => {
    copyAddress();
  }, [copyAddress]);

  return (
    <div className="receive-section">
      <h3>Receive ETH</h3>
      <div className="receive-content">
        <div className="address-display">
          <div className="address-container">
            <span className="address-text">
              {showFullAddress ? account : `${account.slice(0, 6)}...${account.slice(-4)}`}
            </span>
            <button 
              className="toggle-btn"
              onClick={toggleAddressDisplay}
              title={showFullAddress ? 'Show shortened address' : 'Show full address'}
            >
              {showFullAddress ? 'Hide' : 'Show'}
            </button>
          </div>
          
          <button 
            className="copy-address-btn"
            onClick={handleCopyAddress}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            Copy Address
          </button>
        </div>
        
        <div className="receive-instructions">
          <p>Share this address to receive ETH payments</p>
          <div className="security-note">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>Only send ETH to this address</span>
          </div>
        </div>
      </div>
    </div>
  );
});

ReceiveSection.displayName = 'ReceiveSection';

export default ReceiveSection;
