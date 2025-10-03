import React, { memo, useEffect, useState } from 'react';

/**
 * Message display component for showing success/error messages
 * Following Meta engineering patterns with auto-dismiss functionality
 */
const MessageDisplay = memo(({ message, type, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onDismiss && onDismiss(), 300); // Wait for animation
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => onDismiss && onDismiss(), 300);
  };

  if (!message || !isVisible) {
    return null;
  }

  return (
    <div className={`message ${type} ${isVisible ? 'visible' : 'hidden'}`}>
      <div className="message-content">
        <div className="message-icon">
          {type === 'error' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22,4 12,14.01 9,11.01"></polyline>
            </svg>
          )}
        </div>
        <div className="message-text">
          {message}
        </div>
        <button 
          className="message-close"
          onClick={handleDismiss}
          aria-label="Close message"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
  );
});

MessageDisplay.displayName = 'MessageDisplay';

export default MessageDisplay;
