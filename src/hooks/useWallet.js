import { useState, useEffect, useCallback, useRef } from 'react';
import { useWeb3 } from './useWeb3';

/**
 * Custom hook for wallet operations with comprehensive state management
 * Following Meta engineering patterns for scalability and maintainability
 */
export const useWallet = () => {
  const { web3, isInitialized, getBalance, sendTransaction } = useWeb3();
  
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const balanceIntervalRef = useRef(null);
  const mountedRef = useRef(true);

  // Clear messages after timeout
  const clearMessage = useCallback((type) => {
    const timeout = setTimeout(() => {
      if (mountedRef.current) {
        if (type === 'error') {
          setError(null);
        } else if (type === 'success') {
          setSuccess(null);
        }
      }
    }, 5000);
    
    return timeout;
  }, []);

  // Connect wallet with comprehensive error handling
  const connectWallet = useCallback(async () => {
    if (!isInitialized) {
      setError('Web3 not initialized. Please try again.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);
      
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (accounts.length > 0) {
        const userAccount = accounts[0];
        setAccount(userAccount);
        setIsConnected(true);
        
        // Fetch initial balance
        await refreshBalance(userAccount);
        
        // Start balance polling
        startBalancePolling(userAccount);
        
        setSuccess('Wallet connected successfully!');
        clearMessage('success');
      }
    } catch (err) {
      console.error('Wallet connection error:', err);
      const errorMessage = err.code === 4001 
        ? 'Connection rejected by user' 
        : `Failed to connect wallet: ${err.message}`;
      setError(errorMessage);
      clearMessage('error');
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [isInitialized, clearMessage]);

  // Refresh balance for specific account
  const refreshBalance = useCallback(async (address) => {
    try {
      const balanceInEth = await getBalance(address);
      if (mountedRef.current) {
        setBalance(parseFloat(balanceInEth).toFixed(4));
      }
    } catch (err) {
      console.error('Balance refresh error:', err);
      if (mountedRef.current) {
        setError(`Failed to refresh balance: ${err.message}`);
        clearMessage('error');
      }
    }
  }, [getBalance, clearMessage]);

  // Start balance polling
  const startBalancePolling = useCallback((address) => {
    if (balanceIntervalRef.current) {
      clearInterval(balanceIntervalRef.current);
    }
    
    balanceIntervalRef.current = setInterval(() => {
      if (mountedRef.current && isConnected) {
        refreshBalance(address);
      }
    }, 10000); // Poll every 10 seconds
  }, [isConnected, refreshBalance]);

  // Stop balance polling
  const stopBalancePolling = useCallback(() => {
    if (balanceIntervalRef.current) {
      clearInterval(balanceIntervalRef.current);
      balanceIntervalRef.current = null;
    }
  }, []);

  // Send ETH with comprehensive validation
  const sendETH = useCallback(async (recipientAddress, amount) => {
    if (!isConnected || !account) {
      setError('Please connect your wallet first');
      return false;
    }

    if (!recipientAddress || !amount) {
      setError('Please fill in all fields');
      return false;
    }

    // Validate address format
    if (!web3.utils.isAddress(recipientAddress)) {
      setError('Invalid recipient address');
      return false;
    }

    // Validate amount
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount');
      return false;
    }

    if (amountNum > parseFloat(balance)) {
      setError('Insufficient balance');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      const amountInWei = web3.utils.toWei(amount, 'ether');
      
      const transaction = {
        from: account,
        to: recipientAddress,
        value: amountInWei
      };

      const receipt = await sendTransaction(transaction);
      
      if (mountedRef.current) {
        setSuccess(`Transaction successful! Hash: ${receipt.transactionHash.slice(0, 10)}...`);
        clearMessage('success');
        
        // Refresh balance after successful transaction
        await refreshBalance(account);
      }
      
      return true;
    } catch (err) {
      console.error('Send ETH error:', err);
      if (mountedRef.current) {
        const errorMessage = err.message.includes('User denied')
          ? 'Transaction cancelled by user'
          : `Transaction failed: ${err.message}`;
        setError(errorMessage);
        clearMessage('error');
      }
      return false;
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [isConnected, account, balance, web3, sendTransaction, refreshBalance, clearMessage]);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setIsConnected(false);
    setBalance('0');
    setError(null);
    setSuccess(null);
    stopBalancePolling();
  }, [stopBalancePolling]);

  // Copy address to clipboard
  const copyAddress = useCallback(async () => {
    if (!account) return;
    
    try {
      await navigator.clipboard.writeText(account);
      setSuccess('Address copied to clipboard!');
      clearMessage('success');
    } catch (err) {
      console.error('Copy error:', err);
      setError('Failed to copy address');
      clearMessage('error');
    }
  }, [account, clearMessage]);

  // Format address for display
  const formatAddress = useCallback((address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      stopBalancePolling();
    };
  }, [stopBalancePolling]);

  return {
    // State
    account,
    balance,
    isConnected,
    isLoading,
    error,
    success,
    
    // Actions
    connectWallet,
    disconnectWallet,
    sendETH,
    copyAddress,
    refreshBalance,
    
    // Utilities
    formatAddress
  };
};
