import React, { useState, useEffect } from "react";
import { dashboardAPI, merchantAPI } from "../services/api";
import {
  FaEthereum,
  FaExchangeAlt,
  FaClock,
  FaCheckCircle,
  FaCopy,
  FaCheck,
} from "react-icons/fa";

const DashboardPage = () => {
  const [apiKey, setApiKey] = useState("");
  const [merchant, setMerchant] = useState(null);
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadDashboard = async (key) => {
    setLoading(true);
    try {
      const merchantInfo = await merchantAPI.getInfo(key);
      setMerchant(merchantInfo);

      const dashboardData = await dashboardAPI.getStats(merchantInfo.id, key);
      setStats(dashboardData.stats);

      const txs = await merchantAPI.getTransactions(merchantInfo.id);
      setTransactions(txs);

      localStorage.setItem("merchant_id", merchantInfo.id);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (apiKey) {
      localStorage.setItem("merchant_api_key", apiKey);
      loadDashboard(apiKey);
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const savedKey = localStorage.getItem("merchant_api_key");
    if (savedKey) {
      setApiKey(savedKey);
      loadDashboard(savedKey);
    }
  }, []);
  if (!merchant && !loading) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-bold text-center mb-6">🔐 Dashboard</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Clé API</label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Entrez votre clé API"
              className="w-full border rounded-lg px-4 py-2"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg"
          >
            Accéder
          </button>
        </form>
        <p className="text-center text-sm mt-4">
          Pas de compte ?{" "}
          <a href="/register" className="text-blue-600">
            Inscrivez-vous
          </a>
        </p>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-12">Chargement...</div>;
  }

  const statsCards = [
    {
      title: "Revenu total",
      value: `${stats?.total_revenue || 0} ETH`,
      icon: FaEthereum,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Transactions",
      value: stats?.total_transactions || 0,
      icon: FaExchangeAlt,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "En attente",
      value: stats?.pending_transactions || 0,
      icon: FaClock,
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
    {
      title: "Confirmées",
      value: stats?.confirmed_transactions || 0,
      icon: FaCheckCircle,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">📊 Dashboard</h1>
        <div className="flex items-center gap-2">
          <code className="bg-gray-100 px-3 py-1 rounded text-sm">
            {apiKey.slice(0, 20)}...
          </code>
          <button
            onClick={copyApiKey}
            className="p-2 hover:bg-gray-100 rounded"
          >
            {copied ? <FaCheck className="text-green-500" /> : <FaCopy />}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {statsCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 text-sm">{card.title}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`${card.bg} p-3 rounded-full`}>
                  <Icon className={card.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Code d'intégration */}
      <div className="bg-gray-900 rounded-xl p-6 mb-8">
        <h2 className="text-white font-semibold mb-3">
          📋 Code à copier sur votre site
        </h2>
        <pre className="text-green-400 text-sm overflow-x-auto">
          <code>{`<script src="https://api.votreplateforme.com/widget.js"></script>
<div id="crypto-payment-btn"></div>
<script>
  CryptoPayment.init({
    apiKey: "${apiKey}",
    amount: 0.1,
    orderReference: "CMD-" + Date.now(),
    buttonText: "Payer en Crypto",
    buttonColor: "#3B82F6"
  }, "crypto-payment-btn");
</script>`}</code>
        </pre>
        <button
          onClick={() => {
            navigator.clipboard.writeText(
              `<script src="https://api.votreplateforme.com/widget.js"></script>\n<div id="crypto-payment-btn"></div>\n<script>\n  CryptoPayment.init({\n    apiKey: "${apiKey}",\n    amount: 0.1,\n    orderReference: "CMD-" + Date.now(),\n    buttonText: "Payer en Crypto",\n    buttonColor: "#3B82F6"\n  }, "crypto-payment-btn");\n</script>`,
            );
            alert("Code copié !");
          }}
          className="mt-4 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          📋 Copier le code
        </button>
      </div>

      {/* Transactions récentes */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">📜 Transactions récentes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="text-left">
                <th className="p-4">Référence</th>
                <th className="p-4">Montant</th>
                <th className="p-4">Payeur</th>
                <th className="p-4">Statut</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-t">
                  <td className="p-4 font-mono text-sm">
                    {tx.order_reference}
                  </td>
                  <td className="p-4 font-semibold text-blue-600">
                    {tx.amount} ETH
                  </td>
                  <td className="p-4 text-sm font-mono">
                    {tx.payer_wallet?.slice(0, 6)}...
                    {tx.payer_wallet?.slice(-4)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        tx.status === "confirmed"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {tx.status === "confirmed"
                        ? "✅ Confirmé"
                        : "⏳ En attente"}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500">
                    {new Date(tx.timestamp).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    Aucune transaction pour le moment
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
