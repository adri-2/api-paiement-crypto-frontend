import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaSpinner, FaCopy, FaExternalLinkAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ConfirmationWidget = ({ 
  transactionHash, 
  amount, 
  crypto, 
  orderReference,
  onComplete,
  redirectUrl
}) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setTimeout(() => {
        if (redirectUrl) {
          window.location.href = redirectUrl;
        }
        if (onComplete) {
          onComplete();
        }
      }, 1000);
    }
  }, [countdown, redirectUrl]);

  const copyHash = () => {
    navigator.clipboard.writeText(transactionHash);
    toast.success('Hash copié !');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-8 text-center text-white">
        <div className="text-6xl mb-4">
          <FaCheckCircle className="mx-auto" />
        </div>
        <h2 className="text-3xl font-bold">✅ Paiement confirmé !</h2>
        <p className="opacity-80 mt-2">Votre transaction a été validée sur la blockchain</p>
      </div>

      <div className="p-6">
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500">Référence</p>
              <p className="font-mono text-xs font-semibold">{orderReference}</p>
            </div>
            <div>
              <p className="text-gray-500">Montant</p>
              <p className="font-bold text-blue-600">{amount} {crypto?.toUpperCase() || 'ETH'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-gray-500">Hash transaction</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono bg-gray-100 p-2 rounded break-all">
                  {transactionHash}
                </code>
                <button
                  onClick={copyHash}
                  className="p-2 hover:bg-gray-200 rounded-lg transition"
                >
                  <FaCopy className="text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <a
            href={`https://etherscan.io/tx/${transactionHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            <FaExternalLinkAlt />
            Voir sur Etherscan
          </a>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-3 text-gray-500">
            <FaSpinner className="animate-spin text-blue-600" />
            <span>Redirection dans {countdown} secondes...</span>
          </div>
          <button
            onClick={() => {
              if (redirectUrl) window.location.href = redirectUrl;
            }}
            className="mt-3 text-blue-600 hover:underline text-sm"
          >
            Cliquez ici si vous n'êtes pas redirigé
          </button>
        </div>

        <div className="mt-6 text-center text-sm text-green-600">
          <p>🎉 Merci pour votre achat ! Un email de confirmation vous a été envoyé.</p>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationWidget;