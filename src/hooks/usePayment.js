import { useState, useEffect, useCallback } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import toast from 'react-hot-toast';

// ABI de votre smart contract (à adapter)
const CONTRACT_ABI = [
  {
    inputs: [{ internalType: "string", name: "orderReference", type: "string" }],
    name: "pay",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "payable",
    type: "function"
  }
];

export const usePayment = (apiBaseUrl, merchantApiKey, contractAddress) => {
  const { address, isConnected } = useAccount();
  const { writeContract, data: writeData, isPending: isWriting } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: writeData,
  });

  const [paymentState, setPaymentState] = useState({
    step: 'idle', // idle | initiating | pending | confirming | confirmed | failed
    transactionId: null,
    orderReference: null,
    transactionHash: null,
    paymentData: null,
    error: null,
  });

  const [isPolling, setIsPolling] = useState(false);

  // --- 1. Initier le paiement (Backend) ---
  const initiatePayment = useCallback(async (orderReference, amount, paymentData) => {
    if (!isConnected) {
      toast.error('Wallet non connecté');
      return { success: false, error: 'Wallet non connecté' };
    }

    setPaymentState(prev => ({ ...prev, step: 'initiating', error: null }));

    try {
      const response = await fetch(`${apiBaseUrl}/payments/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_reference: orderReference,
          amount: amount,
          merchant_api_key: merchantApiKey,
          customer_id: localStorage.getItem('customer_id') || 'guest',
          customer_email: localStorage.getItem('customer_email') || 'guest@example.com',
          currency: paymentData?.token?.name || 'ETH',
          network: paymentData?.network?.name || 'Ethereum',
          amount_xaf: paymentData?.amountXAF || 0,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Erreur lors de l\'initiation du paiement');
      }

      setPaymentState(prev => ({
        ...prev,
        step: 'pending',
        transactionId: data.transaction_id,
        orderReference: orderReference,
        paymentData: data,
      }));

      return { success: true, data };

    } catch (error) {
      console.error('Erreur initiation paiement:', error);
      setPaymentState(prev => ({
        ...prev,
        step: 'failed',
        error: error.message,
      }));
      toast.error(error.message);
      return { success: false, error: error.message };
    }
  }, [apiBaseUrl, merchantApiKey, isConnected]);

  // --- 2. Confirmer le paiement (Blockchain) ---
  const confirmPayment = useCallback(async (orderReference, amount) => {
    if (!isConnected || !contractAddress) {
      toast.error('Wallet ou contrat non disponible');
      return { success: false, error: 'Wallet ou contrat non disponible' };
    }

    setPaymentState(prev => ({ ...prev, step: 'confirming' }));

    try {
      const amountInWei = parseEther(amount.toString());

      writeContract({
        address: contractAddress,
        abi: CONTRACT_ABI,
        functionName: 'pay',
        args: [orderReference],
        value: amountInWei,
      });

      return { success: true };

    } catch (error) {
      console.error('Erreur confirmation blockchain:', error);
      setPaymentState(prev => ({
        ...prev,
        step: 'failed',
        error: error.message,
      }));
      toast.error(error.message);
      return { success: false, error: error.message };
    }
  }, [isConnected, contractAddress, writeContract]);

  // --- 3. Vérifier le statut du paiement (Backend) ---
  const checkPaymentStatus = useCallback(async (orderReference) => {
    try {
      const response = await fetch(`${apiBaseUrl}/payments/status/${orderReference}`, {
        headers: { 'X-API-Key': merchantApiKey }
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur vérification statut:', error);
      return null;
    }
  }, [apiBaseUrl, merchantApiKey]);

  // --- 4. Confirmer le paiement dans le backend ---
  const confirmBackendPayment = useCallback(async (transactionId, transactionHash) => {
    try {
      const response = await fetch(`${apiBaseUrl}/payments/confirm/${transactionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction_hash: transactionHash }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur confirmation backend:', error);
      return null;
    }
  }, [apiBaseUrl]);

  // --- 5. Polling du statut (Frontend) ---
  const startPolling = useCallback((orderReference, transactionId) => {
    if (isPolling) return;

    setIsPolling(true);

    const poll = async () => {
      try {
        const status = await checkPaymentStatus(orderReference);

        if (status.status === 'confirmed') {
          setPaymentState(prev => ({
            ...prev,
            step: 'confirmed',
            transactionHash: status.transaction_hash,
          }));
          setIsPolling(false);
          toast.success('✅ Paiement confirmé !');
          return;
        }

        if (status.status === 'failed') {
          setPaymentState(prev => ({
            ...prev,
            step: 'failed',
            error: 'Paiement échoué',
          }));
          setIsPolling(false);
          toast.error('❌ Paiement échoué');
          return;
        }

        // Continuer le polling
        setTimeout(poll, 3000);

      } catch (error) {
        console.error('Erreur polling:', error);
        setTimeout(poll, 5000);
      }
    };

    poll();

    return () => setIsPolling(false);
  }, [checkPaymentStatus, isPolling]);

  // --- 6. Effet pour gérer la confirmation de la blockchain ---
  useEffect(() => {
    if (isConfirmed && writeData && paymentState.transactionId) {
      const txHash = writeData;

      // Confirmer dans le backend
      confirmBackendPayment(paymentState.transactionId, txHash)
        .then(() => {
          setPaymentState(prev => ({
            ...prev,
            step: 'confirmed',
            transactionHash: txHash,
          }));
          toast.success('✅ Paiement confirmé sur la blockchain !');
        })
        .catch((error) => {
          console.error('Erreur confirmation backend:', error);
          toast.error('Paiement blockchain réussi mais erreur backend');
        });
    }
  }, [isConfirmed, writeData, paymentState.transactionId, confirmBackendPayment]);

  // --- 7. Fonction de paiement complète (étape 1 + 2) ---
  const processPayment = useCallback(async (orderReference, amount, paymentData) => {
    // Étape 1: Initier dans le backend
    const initiateResult = await initiatePayment(orderReference, amount, paymentData);
    if (!initiateResult.success) {
      return initiateResult;
    }

    // Étape 2: Confirmer sur la blockchain
    const confirmResult = await confirmPayment(orderReference, amount);
    if (!confirmResult.success) {
      return confirmResult;
    }

    // Lancer le polling pour suivre le statut
    startPolling(orderReference, initiateResult.data.transaction_id);

    return { success: true };
  }, [initiatePayment, confirmPayment, startPolling]);

  // --- 8. Réinitialiser l'état ---
  const resetPayment = useCallback(() => {
    setPaymentState({
      step: 'idle',
      transactionId: null,
      orderReference: null,
      transactionHash: null,
      paymentData: null,
      error: null,
    });
    setIsPolling(false);
  }, []);

  return {
    // État
    paymentState,
    isProcessing: paymentState.step === 'initiating' || 
                   paymentState.step === 'pending' || 
                   paymentState.step === 'confirming' || 
                   isWriting || 
                   isConfirming,
    isSuccess: paymentState.step === 'confirmed',
    isError: paymentState.step === 'failed',

    // Méthodes
    processPayment,
    initiatePayment,
    confirmPayment,
    checkPaymentStatus,
    confirmBackendPayment,
    startPolling,
    resetPayment,
  };
};

export default usePayment;