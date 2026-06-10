import React, { useState } from "react";
import { useWallet } from "../../contexts/WalletContext";
import { FaSpinner } from "react-icons/fa";
import toast from "react-hot-toast";

const PaymentForm = () => {
  const { isConnected, pay, isProcessing } = useWallet();

  const [formData, setFormData] = useState({
    orderReference: "",
    amount: "",
    merchantApiKey: "",
  });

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
      toast.success("Paiement envoyé! En attente de confirmation...");
      setFormData({
        orderReference: "",
        amount: "",
        merchantApiKey: "",
      });
    } else {
      toast.error(result.error || "Erreur lors du paiement");
    }
  };

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Effectuer un paiement
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label">Référence commande *</label>
          <input
            type="text"
            name="orderReference"
            value={formData.orderReference}
            onChange={handleChange}
            placeholder="Ex: CMD-001"
            className="input"
            required
          />
        </div>

        <div>
          <label className="label">Montant (ETH) *</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.001"
            step="0.001"
            min="0.0001"
            className="input"
            required
          />
        </div>

        <div>
          <label className="label">Clé API du commerçant *</label>
          <input
            type="text"
            name="merchantApiKey"
            value={formData.merchantApiKey}
            onChange={handleChange}
            placeholder="Entrez votre clé API"
            className="input"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isProcessing || !isConnected}
          className="btn-primary w-full flex items-center justify-center space-x-2"
        >
          {isProcessing ? (
            <>
              <FaSpinner className="animate-spin" />
              <span>Traitement en cours...</span>
            </>
          ) : (
            <span>Payer maintenant</span>
          )}
        </button>
      </form>

      {!isConnected && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm text-center">
            ⚠️ Veuillez connecter votre wallet pour effectuer un paiement
          </p>
        </div>
      )}
    </div>
  );
};

export default PaymentForm;
