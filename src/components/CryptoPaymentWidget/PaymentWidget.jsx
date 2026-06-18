// src/components/Payment/CryptoPaymentWidget/PaymentWidget.jsx
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  FaCopy, FaCheck, FaQrcode, FaArrowLeft, 
  FaClock, FaSpinner, FaExternalLinkAlt,
  FaWallet, FaMobileAlt, FaRegCopy,
  FaEnvelope, FaCheckCircle, FaEthereum
} from 'react-icons/fa';
import { SiBinance, SiSolana, SiPolygon } from 'react-icons/si';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import toast from 'react-hot-toast';

// ABI du contrat (à adapter)
const CONTRACT_ABI = [
  {
    inputs: [{ internalType: "string", name: "orderReference", type: "string" }],
    name: "pay",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "payable",
    type: "function"
  }
];

const PaymentWidget = ({ 
  paymentData, 
  merchantWallet, 
  contractAddress,
  onBack,
  onSuccess,
  apiBaseUrl,
  merchantApiKey,
  orderReference,
  amountXAF,
  transactionId,
  onCancel
}) => {
  // États Wagmi
  const { address, isConnected } = useAccount();
  const { writeContract, data: writeData, isPending: isWriting } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: writeData,
  });

  // États locaux
  const [showQR, setShowQR] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedContract, setCopiedContract] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [email, setEmail] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [status, setStatus] = useState('waiting');
  const [transactionHash, setTransactionHash] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [manualTxHash, setManualTxHash] = useState('');
  const [isPolling, setIsPolling] = useState(false);

  const { network, token, amount, total, fees } = paymentData || {};

  // Timer d'expiration
  useEffect(() => {
    if (timeLeft <= 0) {
      setStatus('expired');
      toast.error('Le paiement a expiré');
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  // ✅ Confirmer dans le backend
  const confirmBackendPayment = async (txHash) => {
    try {
      const response = await fetch(`${apiBaseUrl}/payments/confirm/${transactionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_hash: txHash,
        }),
      });
      const data = await response.json();
      console.log('Confirmation backend:', data);
      return data;
    } catch (error) {
      console.error('Erreur confirmation backend:', error);
    }
  };

  // ✅ Vérifier le statut du paiement
  const checkPaymentStatus = async (txHash) => {
    if (isPolling) return;
    setIsPolling(true);

    try {
      // Vérifier via le backend
      const response = await fetch(`${apiBaseUrl}/payments/status/${orderReference}`, {
        headers: { 'X-API-Key': merchantApiKey }
      });
      const data = await response.json();

      if (data.status === 'confirmed') {
        setStatus('confirmed');
        setTransactionHash(data.transaction_hash || txHash);
        toast.success('✅ Paiement confirmé !');
        if (onSuccess) onSuccess(data.transaction_hash || txHash);
        setTimeout(() => {
          window.location.href = paymentData?.returnUrl || '/';
        }, 3000);
        setIsPolling(false);
        return;
      }

      // Si pas encore confirmé, réessayer dans 5 secondes
      setTimeout(() => checkPaymentStatus(txHash), 5000);

    } catch (error) {
      console.error('Erreur vérification:', error);
      setTimeout(() => checkPaymentStatus(txHash), 5000);
    } finally {
      setIsPolling(false);
    }
  };

  // ✅ Effet: quand la transaction blockchain est confirmée
  useEffect(() => {
    if (isConfirmed && writeData) {
      const txHash = writeData;
      setTransactionHash(txHash);
      
      // Confirmer dans le backend
      confirmBackendPayment(txHash);
      
      // Lancer le polling pour confirmation finale
      setStatus('processing');
      checkPaymentStatus(txHash);
      
      toast.success('Transaction blockchain confirmée !');
    }
  }, [isConfirmed, writeData]);

  // ✅ PAIEMENT DIRECT VIA WALLET (MetaMask)
  const handleDirectPayment = async () => {
    if (!isConnected) {
      // Si pas connecté, connecter d'abord
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        toast.success('Wallet connecté !');
        // Re-tenter après connexion
        setTimeout(() => handleDirectPayment(), 1000);
        return;
      } catch (error) {
        toast.error('Erreur connexion wallet');
        return;
      }
    }

    if (!contractAddress) {
      toast.error('Adresse du contrat non configurée');
      return;
    }

    const amountToPay = total || amount;

    try {
      const amountInWei = parseEther(amountToPay.toString());

      writeContract({
        address: contractAddress,
        abi: CONTRACT_ABI,
        functionName: 'pay',
        args: [orderReference],
        value: amountInWei,
      });

      toast.loading('Transaction envoyée, confirmation en cours...', { id: 'payment' });

    } catch (error) {
      console.error('Erreur paiement:', error);
      toast.error(error.message || 'Erreur lors du paiement');
    }
  };

  // ✅ PAIEMENT MANUEL (avec hash)
  const handleManualPayment = () => {
    if (!manualTxHash || manualTxHash.length < 10) {
      toast.error('Veuillez entrer un hash de transaction valide');
      return;
    }

    setStatus('processing');
    toast.loading('Vérification du paiement...', { id: 'manual' });

    // Confirmer dans le backend
    confirmBackendPayment(manualTxHash);

    // Lancer le polling
    checkPaymentStatus(manualTxHash);
  };

  // Copier l'adresse
  const copyAddress = () => {
    navigator.clipboard.writeText(merchantWallet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Adresse copiée !');
  };

  // Copier le contrat
  const copyContract = () => {
    navigator.clipboard.writeText(contractAddress || '');
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
    toast.success('Contrat copié !');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getUsdPrice = () => {
    const rates = { ETH: 3000, USDC: 1, USDT: 1, BNB: 600, SOL: 200, MATIC: 0.5 };
    return (total * (rates[token?.name] || 1)).toFixed(2);
  };

  // ✅ STATUS: Confirmé
  if (status === 'confirmed') {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-green-600 p-8 text-center text-white">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-3xl font-bold">Paiement confirmé !</h2>
          <p className="opacity-80 mt-2">Merci pour votre achat</p>
        </div>
        <div className="p-6 text-center">
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-sm text-gray-500">Transaction</p>
            <p className="font-mono text-sm break-all">{transactionHash}</p>
            <a
              href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 text-blue-600 hover:underline text-sm flex items-center gap-1 justify-center"
            >
              Voir sur Etherscan <FaExternalLinkAlt className="text-xs" />
            </a>
          </div>
          <p className="text-sm text-gray-500">Redirection en cours...</p>
          <div className="flex justify-center mt-3">
            <FaSpinner className="animate-spin text-blue-600 text-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // ✅ STATUS: Expiré
  if (status === 'expired') {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-red-600 p-8 text-center text-white">
          <div className="text-6xl mb-4">⏰</div>
          <h2 className="text-3xl font-bold">Paiement expiré</h2>
        </div>
        <div className="p-6 text-center">
          <p className="text-gray-600 mb-4">Le délai de paiement a été dépassé.</p>
          <button
            onClick={onBack}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700"
          >
            🔄 Réessayer
          </button>
        </div>
      </div>
    );
  }

  // ✅ INTERFACE PRINCIPALE
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2">
              {network?.icon || <FaEthereum className="text-xl" />}
              <span className="font-semibold">{network?.name || 'Ethereum'}</span>
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded">
                {token?.name}
              </span>
            </div>
            <div className="text-3xl font-bold mt-2">
              {total?.toFixed(4)} {token?.name}
            </div>
            <div className="text-sm opacity-80">
              ≈ {getUsdPrice()} USD ≈ {amountXAF?.toLocaleString()} XAF
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-sm">
              <FaClock className={timeLeft < 60 ? 'animate-pulse text-red-300' : ''} />
              <span className={timeLeft < 60 ? 'text-red-300 font-bold' : ''}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <div className="text-xs opacity-60 mt-1">Expire dans</div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* ADRESSE DU DESTINATAIRE */}
        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <FaWallet />
            <span>Adresse du destinataire</span>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-lg p-3 border">
            <code className="flex-1 text-sm font-mono break-all text-gray-800">
              {merchantWallet}
            </code>
            <button
              onClick={copyAddress}
              className="p-2 hover:bg-gray-100 rounded-lg transition flex-shrink-0 text-blue-600"
            >
              {copied ? <FaCheck className="text-green-500" /> : <FaRegCopy />}
            </button>
          </div>
          
          <div className="flex justify-between items-center mt-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Montant:</span>
              <span className="font-bold text-blue-600">{total?.toFixed(4)} {token?.name}</span>
            </div>
            {contractAddress && (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>Contrat:</span>
                <code className="bg-gray-200 px-2 py-1 rounded">
                  {contractAddress.slice(0, 6)}...{contractAddress.slice(-4)}
                </code>
                <button onClick={copyContract} className="hover:text-gray-600">
                  {copiedContract ? <FaCheck className="text-green-500" /> : <FaRegCopy />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* QR CODE */}
        <div className="bg-white border-2 border-dashed border-gray-300 rounded-xl p-6 mb-4 text-center">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">
              <FaQrcode className="text-blue-600" />
              Scanner avec votre wallet mobile
            </h3>
            <button
              onClick={() => setShowQR(!showQR)}
              className="text-sm text-blue-600 hover:underline"
            >
              {showQR ? 'Masquer' : 'Afficher'}
            </button>
          </div>
          
          {showQR && (
            <div className="inline-block bg-white p-4 rounded-xl shadow-lg">
              <QRCodeSVG 
                value={`ethereum:${merchantWallet}?value=${total?.toFixed(6)}`}
                size={220}
                level="H"
                includeMargin
              />
            </div>
          )}
          
          <p className="text-xs text-gray-400 mt-3">
            Scannez avec MetaMask, Trust Wallet ou tout autre wallet compatible
          </p>
        </div>

        {/* ⭐ BOUTON PAIEMENT DIRECT (Wallet) */}
        <div className="mb-4">
          <button
            onClick={handleDirectPayment}
            disabled={isWriting || isConfirming}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-xl font-medium hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isWriting || isConfirming ? (
              <>
                <FaSpinner className="animate-spin" />
                <span>{isWriting ? 'Envoi transaction...' : 'Confirmation en cours...'}</span>
              </>
            ) : (
              <>
                <FaWallet />
                <span>{isConnected ? `💰 Payer ${total?.toFixed(4)} ${token?.name}` : '🔌 Connecter MetaMask et payer'}</span>
              </>
            )}
          </button>
          <p className="text-xs text-gray-400 text-center mt-2">
            {isConnected 
              ? `Wallet: ${address?.slice(0, 6)}...${address?.slice(-4)}` 
              : 'Connectez votre wallet MetaMask pour payer directement'}
          </p>
        </div>

        {/* OU (séparateur) */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="text-xs text-gray-400">OU</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        {/* PAIEMENT MANUEL AVEC HASH */}
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <FaRegCopy className="text-blue-500" />
            Vous avez déjà payé ?
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Entrez le hash de la transaction"
              className="flex-1 border rounded-lg px-3 py-2 text-sm font-mono"
              value={manualTxHash}
              onChange={(e) => setManualTxHash(e.target.value)}
            />
            <button
              onClick={handleManualPayment}
              disabled={isPolling}
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
            >
              {isPolling ? <FaSpinner className="animate-spin" /> : 'Vérifier'}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Récupérez le hash sur votre wallet ou sur Etherscan
          </p>
        </div>

        {/* WALLETCONNECT (mobile) */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            onClick={() => {
              const link = `https://metamask.app.link/dapp/${window.location.host}/pay`;
              window.open(link, '_blank');
            }}
            className="bg-gray-200 text-gray-700 p-3 rounded-xl font-medium hover:bg-gray-300 transition flex items-center justify-center gap-2 text-sm"
          >
            <FaMobileAlt />
            <span>WalletConnect</span>
          </button>
          <button
            onClick={() => window.open(`https://sepolia.etherscan.io/address/${merchantWallet}`, '_blank')}
            className="bg-gray-200 text-gray-700 p-3 rounded-xl font-medium hover:bg-gray-300 transition flex items-center justify-center gap-2 text-sm"
          >
            <FaExternalLinkAlt />
            <span>Voir sur Etherscan</span>
          </button>
        </div>

        {/* EMAIL OPTIONNEL */}
        <div className="mb-4">
          <button
            onClick={() => setShowEmailInput(!showEmailInput)}
            className="text-sm text-blue-600 hover:underline flex items-center gap-2"
          >
            <FaEnvelope />
            {showEmailInput ? 'Masquer' : 'Recevoir une notification par email'}
          </button>
          
          {showEmailInput && (
            <div className="mt-2 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Entrez votre email"
                className="flex-1 border rounded-lg px-4 py-2 text-sm"
              />
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                Envoyer
              </button>
            </div>
          )}
        </div>

        {/* STATUS */}
        <div className="text-center mb-4">
          {status === 'waiting' && (
            <div className="flex items-center justify-center gap-3 text-gray-500">
              <span>⏳ En attente de paiement...</span>
            </div>
          )}
          {status === 'processing' && (
            <div className="flex items-center justify-center gap-3 text-yellow-600">
              <FaSpinner className="animate-spin" />
              <span>Vérification du paiement en cours...</span>
            </div>
          )}
        </div>

        {/* BOUTON ANNULER */}
        <button
          onClick={onBack}
          className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition flex items-center justify-center gap-2"
        >
          <FaArrowLeft />
          Annuler
        </button>
        

        {/* FOOTER */}
        <div className="mt-6 pt-4 border-t text-xs text-center text-gray-400 space-x-3">
          <span>🔒 Sécurisé</span>
          <span>•</span>
          <span>⛓️ Sepolia Testnet</span>
          <span>•</span>
          <a href="#" className="hover:text-gray-600">Contact</a>
        </div>
      </div>
    </div>
  );
};

export default PaymentWidget;