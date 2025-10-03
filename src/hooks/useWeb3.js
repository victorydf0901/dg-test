import { useState, useEffect, useCallback, useRef } from 'react';
import Web3 from 'web3';

/**
 * Custom hook for Web3 operations with comprehensive error handling
 * and state management following Meta engineering patterns
 */
export const useWeb3 = () => {
  const [web3, setWeb3] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState(null);
  const web3Ref = useRef(null);

  const initializeWeb3 = useCallback(async () => {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask not detected. Please install MetaMask to continue.');
      }

      const web3Instance = new Web3(window.ethereum);
      web3Ref.current = web3Instance;
      setWeb3(web3Instance);
      setIsInitialized(true);
      setError(null);

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        // This will be handled by the wallet hook
        console.log('Accounts changed:', accounts);
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', (chainId) => {
        console.log('Chain changed:', chainId);
        // Reload page to reset state
        window.location.reload();
      });

    } catch (err) {
      console.error('Web3 initialization error:', err);
      setError(err.message);
      setIsInitialized(false);
    }
  }, []);

  const getBalance = useCallback(async (address) => {
    if (!web3Ref.current || !address) {
      throw new Error('Web3 not initialized or address not provided');
    }

    try {
      const balance = await web3Ref.current.eth.getBalance(address);
      return web3Ref.current.utils.fromWei(balance, 'ether');
    } catch (err) {
      console.error('Balance fetch error:', err);
      throw new Error(`Failed to fetch balance: ${err.message}`);
    }
  }, []);

  const sendTransaction = useCallback(async (transaction) => {
    if (!web3Ref.current) {
      throw new Error('Web3 not initialized');
    }

    try {
      // Estimate gas for the transaction
      const gasEstimate = await web3Ref.current.eth.estimateGas(transaction);
      
      // Add 20% buffer to gas estimate
      const gasWithBuffer = Math.floor(gasEstimate * 1.2);
      
      const transactionWithGas = {
        ...transaction,
        gas: gasWithBuffer
      };

      const receipt = await web3Ref.current.eth.sendTransaction(transactionWithGas);
      return receipt;
    } catch (err) {
      console.error('Transaction error:', err);
      throw new Error(`Transaction failed: ${err.message}`);
    }
  }, []);

  useEffect(() => {
    initializeWeb3();
    
    return () => {
      // Cleanup event listeners
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, [initializeWeb3]);

  return {
    web3,
    isInitialized,
    error,
    getBalance,
    sendTransaction,
    initializeWeb3
  };
};
