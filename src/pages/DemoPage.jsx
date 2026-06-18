import React, { useState } from 'react';
import CryptoPaymentWidget from '../components/CryptoPaymentWidget';
import { useWallet } from '../contexts/WalletContext';
import toast from 'react-hot-toast';
const DemoPage = () => {
  const { isConnected } = useWallet();
  const [amountXAF, setAmountXAF] = useState(5000);
  const [orderRef, setOrderRef] = useState(`DEMO-${Date.now()}`);
  const [apiKey, setApiKey] = useState('kJIFOJvJUa9UsZ9M4-Uj9eoGmf0LXLq3T4osROkVxDw'); //useState(import.meta.env.VITE_MERCHANT_API_KEY || '');
  const [merchantWallet, setMerchantWallet] = useState("0x105BB13429850368a94bE4E184735200E6DE3865"); // useState(import.meta.env.VITE_MERCHANT_WALLET || '0x...');
  const [showWidget, setShowWidget] = useState(false);

  const handleStartPayment = () => {
    if (!apiKey) {
      toast.error('Entrez une clé API');
      return;
    }
    setShowWidget(true);
  };

  const handleReset = () => {
    setShowWidget(false);
    setOrderRef(`DEMO-${Date.now()}`);
    // setMerchantWallet("0x105BB13429850368a94bE4E184735200E6DE3865")
    // setApiKey("kJIFOJvJUa9UsZ9M4-Uj9eoGmf0LXLq3T4osROkVxDw")
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">🎯 Démo du Widget de Paiement</h1>
      
      {!showWidget ? (
        // Formulaire de configuration
        <div className="bg-white rounded-xl shadow-md p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">Configuration du paiement</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Montant (XAF)</label>
              <input
                type="number"
                value={amountXAF}
                onChange={(e) => setAmountXAF(parseFloat(e.target.value))}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Référence commande</label>
              <input
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Clé API marchand</label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Entrez votre clé API"
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Adresse wallet marchand</label>
              <input
                type="text"
                value={merchantWallet}
                onChange={(e) => setMerchantWallet(e.target.value)}
                className="w-full border rounded-lg px-4 py-2 font-mono text-sm"
              />
            </div>
            
            <button
              onClick={handleStartPayment}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              🚀 Démarrer le paiement
            </button>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-sm">
            <p className="text-yellow-800">
              ℹ️ Ce widget simule le paiement. Le client choisit sa crypto, voit le QR code, et le statut est vérifié automatiquement.
            </p>
          </div>
        </div>
      ) : (
        // Widget de paiement
        <div>
          <button
            onClick={handleReset}
            className="mb-4 text-blue-600 hover:underline flex items-center gap-2"
          >
            ← Retour à la configuration
          </button>
          
          <CryptoPaymentWidget
            amountXAF={amountXAF}
            orderReference={orderRef}
            merchantApiKey={apiKey}
            merchantWallet={merchantWallet}
            apiBaseUrl={import.meta.env.VITE_API_URL}
            contractAddress={import.meta.env.VITE_CONTRACT_ADDRESS}
            returnUrl={window.location.href}
            onPaymentInitiated={(data) => {
              console.log('Paiement initié:', data);
            }}
            onPaymentConfirmed={(hash) => {
              console.log('Paiement confirmé:', hash);
              toast.success('🎉 Paiement confirmé !');
              setTimeout(() => handleReset(), 3000);
            }}
            onPaymentFailed={(error) => {
              console.error('Erreur paiement:', error);
            }}
            onCancel={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default DemoPage;