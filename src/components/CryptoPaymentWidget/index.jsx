// src/components/Payment/CryptoPaymentWidget/index.jsx
import React, { useState, useEffect } from 'react';
import ChoiceWidget from './ChoiceWidget';
import PaymentWidget from './PaymentWidget';
import ConfirmationWidget from './ConfirmationWidget';
import './styles.css';
import toast from 'react-hot-toast';

const CryptoPaymentWidget = ({
  amountXAF,
  orderReference,
  merchantApiKey,
  merchantWallet,
  apiBaseUrl = 'http://localhost:8000/api',
  contractAddress,
  returnUrl = '/',
  cancelUrl = '/',
  onPaymentInitiated,
  onPaymentConfirmed,
  onPaymentFailed,
  onCancel,
}) => {
  const [step, setStep] = useState('choice');
  const [paymentData, setPaymentData] = useState(null);
  const [transactionHash, setTransactionHash] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backendTransactionId, setBackendTransactionId] = useState(null);

  // Initier le paiement dans le BACKEND uniquement (pas de blockchain)
  const initiatePayment = async (cryptoData) => {
    // Vérifications
    if (!cryptoData) {
      toast.error('Données de paiement manquantes');
      return;
    }

    if (!cryptoData.token) {
      toast.error('Token non sélectionné');
      return;
    }

    if (!cryptoData.network) {
      toast.error('Réseau non sélectionné');
      return;
    }

    setLoading(true);

    try {
      // 1. Appel au backend pour initier le paiement
      const response = await fetch(`${apiBaseUrl}/payments/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_reference: orderReference,
          amount: cryptoData.total || cryptoData.amount,
          merchant_api_key: merchantApiKey,
          customer_id: localStorage.getItem('customer_id') || 'guest',
          customer_email: localStorage.getItem('customer_email') || 'guest@example.com',
          currency: cryptoData.token.name,
          network: cryptoData.network.name,
          amount_xaf: amountXAF,
          crypto_amount: cryptoData.total || cryptoData.amount,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Erreur lors de l'initiation du paiement");
      }

      // Sauvegarder l'ID transaction backend
      setBackendTransactionId(data.transaction_id);

      // Mettre à jour les données de paiement
      const updatedPaymentData = {
        ...cryptoData,
        transactionId: data.transaction_id,
        orderReference: orderReference,
        returnUrl: returnUrl,
        backendData: data,
      };

      setPaymentData(updatedPaymentData);

      // ✅ PASSER À L'ÉTAPE PAIEMENT (interface style Cryptomus)
      // PAS D'APPEL À LA BLOCKCHAIN ICI !
      setStep('payment');

      if (onPaymentInitiated) {
        onPaymentInitiated(data);
      }

      toast.success('Paiement initié, veuillez suivre les instructions');

    } catch (error) {
      console.error('Erreur:', error);
      toast.error(error.message || "Erreur lors de l'initiation du paiement");
      if (onPaymentFailed) onPaymentFailed(error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Cette fonction est appelée quand le client a payé
  // (soit via QR Code, soit via WalletConnect)
  const handlePaymentSuccess = async (txHash) => {
    setTransactionHash(txHash);
    setStep('confirmation');

    // Confirmer dans le backend
    try {
      await fetch(`${apiBaseUrl}/payments/confirm/${backendTransactionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_hash: txHash,
        }),
      });
    } catch (error) {
      console.error('Erreur confirmation backend:', error);
    }

    if (onPaymentConfirmed) {
      onPaymentConfirmed(txHash);
    }
  };

  // ✅ Le client a annulé ou est revenu en arrière
  const handleCancel = () => {
    if (onCancel) onCancel();
    setStep('choice');
    setPaymentData(null);
    setBackendTransactionId(null);
  };

  // ✅ Retour depuis l'étape paiement
  const handleBack = () => {
    if (step === 'payment') {
      setStep('choice');
      setPaymentData(null);
      setBackendTransactionId(null);
    } else {
      handleCancel();
    }
  };

  // Rendu des étapes
  const renderStep = () => {
    switch (step) {
      case 'choice':
        return (
          <ChoiceWidget
            amountXAF={amountXAF}
            onSelectCrypto={initiatePayment}
            onBack={handleCancel}
          />
        );

      case 'payment':
        return (
          <PaymentWidget
            paymentData={paymentData}
            merchantWallet={merchantWallet}
            contractAddress={contractAddress}
            onBack={handleBack}
            onSuccess={handlePaymentSuccess}
            apiBaseUrl={apiBaseUrl}
            merchantApiKey={merchantApiKey}
            orderReference={orderReference}
            amountXAF={amountXAF}
            transactionId={backendTransactionId}
          />
        );

      case 'confirmation':
        return (
          <ConfirmationWidget
            transactionHash={transactionHash}
            amount={paymentData?.total || paymentData?.amount}
            crypto={paymentData?.token?.name || paymentData?.crypto?.name}
            orderReference={orderReference}
            onComplete={() => {
              if (onPaymentConfirmed) onPaymentConfirmed(transactionHash);
            }}
            redirectUrl={returnUrl}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="crypto-payment-widget">
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-500">Initialisation du paiement...</p>
            <p className="text-sm text-gray-400 mt-2">Veuillez patienter</p>
          </div>
        </div>
      ) : (
        renderStep()
      )}
    </div>
  );
};

export default CryptoPaymentWidget;