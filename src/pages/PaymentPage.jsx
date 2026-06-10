import React, { useState } from "react";
import { useWallet } from "../contexts/WalletContext";
import {
  FaSpinner,
  FaEthereum,
  FaQrcode,
  FaCopy,
  FaCheck,
} from "react-icons/fa";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";

const PaymentPage = () => {
  const { isConnected, connectWallet, pay, isProcessing, account, balance } =
    useWallet();

  const [formData, setFormData] = useState({
    orderReference: "",
    amount: "",
    merchantApiKey: "",
  });
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isConnected) {
      toast.error("Veuillez connecter votre wallet d'abord");
      return;
    }

    const result = await pay(
      formData.orderReference,
      parseFloat(formData.amount),
      formData.merchantApiKey,
    );

    if (result.success) {
      setFormData({
        orderReference: "",
        amount: "",
        merchantApiKey: "",
      });
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Adresse copiée");
  };

  // QR Code avec l'adresse du wallet
  const qrValue = account
    ? `ethereum:${account}${
        formData.amount ? `?value=${parseFloat(formData.amount) * 1e18}` : ""
      }`
    : "";

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">
        💰 Effectuer un paiement
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Formulaire de paiement */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">
            Informations de paiement
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1">
                Référence commande *
              </label>
              <input
                type="text"
                name="orderReference"
                value={formData.orderReference}
                onChange={handleChange}
                placeholder="Ex: CMD-001"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Référence unique pour identifier votre commande
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Montant (ETH) *
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.1"
                step="0.01"
                min="0.01"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Clé API du commerçant *
              </label>
              <input
                type="text"
                name="merchantApiKey"
                value={formData.merchantApiKey}
                onChange={handleChange}
                placeholder="Entrez votre clé API"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Obtenez votre clé API en vous inscrivant comme commerçant
              </p>
            </div>

            <button
              type="submit"
              disabled={isProcessing || !isConnected}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <FaSpinner className="animate-spin" />
                  <span>Traitement en cours...</span>
                </>
              ) : (
                <>
                  <FaEthereum />
                  <span>Payer maintenant</span>
                </>
              )}
            </button>
          </form>

          {!isConnected && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm text-center">
                ⚠️ Veuillez connecter votre wallet MetaMask pour effectuer un
                paiement
              </p>
              <button
                onClick={connectWallet}
                className="mt-2 w-full bg-yellow-600 text-white py-2 rounded-lg text-sm hover:bg-yellow-700"
              >
                Connecter MetaMask
              </button>
            </div>
          )}
        </div>

        {/* QR Code et infos wallet */}
        <div className="space-y-6">
          {/* Infos wallet */}
          {isConnected && (
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-3">Votre wallet</h3>
              <div className="flex items-center justify-between bg-white/20 rounded-lg p-3">
                <code className="text-sm font-mono">
                  {account?.slice(0, 10)}...{account?.slice(-8)}
                </code>
                <button
                  onClick={copyAddress}
                  className="bg-white/20 p-2 rounded hover:bg-white/30 transition"
                >
                  {copied ? <FaCheck /> : <FaCopy />}
                </button>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span>Solde:</span>
                <span className="font-bold">{balance} ETH</span>
              </div>
            </div>
          )}

          {/* QR Code */}
          {isConnected && (
            <div className="bg-white rounded-xl shadow-md p-6 text-center">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">QR Code de paiement</h3>
                <button
                  onClick={() => setShowQR(!showQR)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <FaQrcode className="text-xl" />
                </button>
              </div>

              {showQR && (
                <div className="flex flex-col items-center">
                  <div className="bg-white p-4 rounded-xl inline-block">
                    <QRCodeSVG value={qrValue} size={200} />
                  </div>
                  <p className="text-sm text-gray-500 mt-3">
                    Scannez ce QR code avec votre wallet mobile
                  </p>
                  {formData.amount && (
                    <p className="text-xs text-gray-400 mt-2">
                      Montant: {formData.amount} ETH
                    </p>
                  )}
                </div>
              )}

              {!showQR && (
                <div className="text-center py-8 text-gray-400">
                  <FaQrcode className="text-5xl mx-auto mb-2 opacity-50" />
                  <p className="text-sm">
                    Cliquez sur l'icône pour afficher le QR code
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold mb-3">📝 Instructions</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
              <li>Connectez votre wallet MetaMask</li>
              <li>Entrez la référence de votre commande</li>
              <li>Indiquez le montant à payer</li>
              <li>Entrez la clé API du commerçant</li>
              <li>Confirmez la transaction dans MetaMask</li>
              <li>Attendez la confirmation blockchain</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
