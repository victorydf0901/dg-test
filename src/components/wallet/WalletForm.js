import React, { useState, useCallback, memo } from 'react';

/**
 * Reusable form component for sending ETH
 * Following Meta engineering patterns with memoization and validation
 */
const WalletForm = memo(({ 
  onSendETH, 
  isLoading, 
  balance, 
  account 
}) => {
  const [formData, setFormData] = useState({
    recipientAddress: '',
    amount: ''
  });
  const [errors, setErrors] = useState({});

  // Validate form inputs
  const validateForm = useCallback(() => {
    const newErrors = {};
    
    if (!formData.recipientAddress.trim()) {
      newErrors.recipientAddress = 'Recipient address is required';
    } else if (!/^0x[a-fA-F0-9]{40}$/.test(formData.recipientAddress)) {
      newErrors.recipientAddress = 'Invalid Ethereum address format';
    }
    
    if (!formData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'Please enter a valid amount';
      } else if (amount > parseFloat(balance)) {
        newErrors.amount = 'Insufficient balance';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, balance]);

  // Handle input changes
  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  }, [errors]);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const success = await onSendETH(formData.recipientAddress, formData.amount);
    
    if (success) {
      setFormData({
        recipientAddress: '',
        amount: ''
      });
      setErrors({});
    }
  }, [formData, validateForm, onSendETH]);

  // Handle max amount click
  const handleMaxAmount = useCallback(() => {
    const maxAmount = Math.max(0, parseFloat(balance) - 0.001); // Leave some for gas
    setFormData(prev => ({
      ...prev,
      amount: maxAmount.toString()
    }));
  }, [balance]);

  return (
    <form className="wallet-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="recipientAddress" className="form-label">
          Recipient Address
        </label>
        <input
          id="recipientAddress"
          type="text"
          placeholder="0x..."
          value={formData.recipientAddress}
          onChange={(e) => handleInputChange('recipientAddress', e.target.value)}
          className={`form-input ${errors.recipientAddress ? 'error' : ''}`}
          disabled={isLoading}
        />
        {errors.recipientAddress && (
          <span className="error-message">{errors.recipientAddress}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="amount" className="form-label">
          Amount (ETH)
        </label>
        <div className="amount-input-container">
          <input
            id="amount"
            type="number"
            placeholder="0.0"
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            className={`form-input ${errors.amount ? 'error' : ''}`}
            step="0.0001"
            min="0"
            max={balance}
            disabled={isLoading}
          />
          <button
            type="button"
            className="max-btn"
            onClick={handleMaxAmount}
            disabled={isLoading || !balance || parseFloat(balance) <= 0}
          >
            MAX
          </button>
        </div>
        {errors.amount && (
          <span className="error-message">{errors.amount}</span>
        )}
        <div className="balance-info">
          Available: {balance} ETH
        </div>
      </div>

      <button
        type="submit"
        className="send-btn"
        disabled={isLoading || !formData.recipientAddress || !formData.amount}
      >
        {isLoading ? 'Sending...' : 'Send ETH'}
      </button>
    </form>
  );
});

WalletForm.displayName = 'WalletForm';

export default WalletForm;
