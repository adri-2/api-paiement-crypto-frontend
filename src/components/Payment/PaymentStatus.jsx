import React, { useEffect, useState } from "react";
import { paymentAPI } from "../../services/api";
import { FaCheckCircle, FaTimesCircle, FaSpinner } from "react-icons/fa";

const PaymentStatus = ({ orderReference }) => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderReference) {
      checkStatus();
      const interval = setInterval(checkStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [orderReference]);

  const checkStatus = async () => {
    try {
      const data = await paymentAPI.getStatus(orderReference);
      setStatus(data);
    } catch (error) {
      console.error("Erreur vérification statut:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <FaSpinner className="animate-spin text-blue-600 text-3xl" />
      </div>
    );
  }

  if (!status) {
    return (
      <div className="card text-center">
        <p className="text-gray-500">Aucune transaction trouvée</p>
      </div>
    );
  }

  const getStatusConfig = () => {
    switch (status.status) {
      case "confirmed":
        return {
          icon: FaCheckCircle,
          color: "text-green-500",
          text: "Confirmé",
        };
      case "pending":
        return {
          icon: FaSpinner,
          color: "text-yellow-500",
          text: "En attente",
        };
      case "failed":
        return { icon: FaTimesCircle, color: "text-red-500", text: "Échoué" };
      default:
        return { icon: FaSpinner, color: "text-gray-500", text: "Inconnu" };
    }
  };

  const StatusIcon = getStatusConfig().icon;

  return (
    <div className="card">
      <div className="text-center">
        <StatusIcon
          className={`${getStatusConfig().color} text-5xl mx-auto mb-4 ${
            status.status === "pending" ? "animate-spin" : ""
          }`}
        />
        <h3 className="text-xl font-semibold mb-2">
          Statut: {getStatusConfig().text}
        </h3>

        <div className="mt-4 space-y-2 text-left">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Référence:</span>
            <span className="font-mono">{status.order_reference}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Montant:</span>
            <span className="font-bold text-blue-600">{status.amount} ETH</span>
          </div>
          {status.payer_wallet && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Payeur:</span>
              <span className="font-mono text-sm">
                {status.payer_wallet.slice(0, 10)}...
              </span>
            </div>
          )}
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Date:</span>
            <span>{new Date(status.timestamp).toLocaleString()}</span>
          </div>
          {status.confirmed_at && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Confirmé le:</span>
              <span>{new Date(status.confirmed_at).toLocaleString()}</span>
            </div>
          )}
          {status.transaction_hash && (
            <div className="py-2">
              <span className="text-gray-600">Hash Tx:</span>
              <code className="block mt-1 bg-gray-100 p-2 rounded text-xs break-all">
                {status.transaction_hash}
              </code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;
