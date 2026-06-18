
import React, { useState, useEffect, useRef } from "react";
import { dashboardAPI, merchantAPI } from "../services/api";
import {
  FaEthereum,
  FaExchangeAlt,
  FaClock,
  FaCheckCircle,
  FaCopy,
  FaCheck,
  FaSignOutAlt,
  FaBell,
  FaTimes,
  FaArrowDown,
  FaArrowUp,
} from "react-icons/fa";
import toast from "react-hot-toast";

const DashboardPage = () => {
  const [apiKey, setApiKey] = useState("");
  const [merchant, setMerchant] = useState(null);
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // ==================== NOTIFICATIONS ====================
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastCheckedTxId, setLastCheckedTxId] = useState(null);
  const audioRef = useRef(null);

  // Son de notification (optionnel)
  useEffect(() => {
    // Créer un élément audio pour le son
    const audio = new Audio();
    audio.src = "https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3";
    audio.volume = 0.3;
    audioRef.current = audio;
  }, []);

  // Vérifier les nouvelles transactions
  const checkNewTransactions = async () => {
    if (!merchant) return;
    
    try {
      const txs = await merchantAPI.getTransactions(merchant.id, 20);
      const confirmedTxs = txs.filter(tx => tx.status === "confirmed");
      
      // Trouver les nouvelles transactions
      if (lastCheckedTxId) {
        const lastTxId = lastCheckedTxId;
        const newTxs = confirmedTxs.filter(tx => tx.id > lastTxId);
        
        if (newTxs.length > 0) {
          // Ajouter les notifications
          const newNotifications = newTxs.map(tx => ({
            id: tx.id,
            title: "💰 Nouveau paiement reçu !",
            message: `${tx.amount} ETH de ${tx.payer_wallet?.slice(0, 6)}...${tx.payer_wallet?.slice(-4)}`,
            amount: tx.amount,
            payer: tx.payer_wallet,
            orderReference: tx.order_reference,
            timestamp: new Date().toISOString(),
            read: false,
            type: "payment_received"
          }));
          
          setNotifications(prev => [...newNotifications, ...prev]);
          setUnreadCount(prev => prev + newNotifications.length);
          
          // Jouer le son
          if (audioRef.current) {
            audioRef.current.play().catch(e => console.log("Audio non joué"));
          }
          
          // Afficher un toast
          newTxs.forEach(tx => {
            toast.success(`💰 ${tx.amount} ETH reçu - ${tx.order_reference}`, {
              duration: 5000,
              position: "top-right",
              icon: "💰"
            });
          });
        }
      }
      
      // Mettre à jour le dernier ID vérifié
      if (confirmedTxs.length > 0) {
        const maxId = Math.max(...confirmedTxs.map(tx => tx.id));
        setLastCheckedTxId(maxId);
      }
      
      // Mettre à jour les transactions
      setTransactions(txs);
      
    } catch (error) {
      console.error("Erreur vérification transactions:", error);
    }
  };

  // Rafraîchir les stats
  const refreshStats = async () => {
    if (!merchant) return;
    
    try {
      const dashboardData = await dashboardAPI.getStats(merchant.id, apiKey);
      setStats(dashboardData.stats);
    } catch (error) {
      console.error("Erreur refresh stats:", error);
    }
  };

  // Polling toutes les 5 secondes pour les nouvelles transactions
  useEffect(() => {
    if (!merchant) return;
    
    // Vérifier immédiatement
    checkNewTransactions();
    refreshStats();
    
    // Puis toutes les 5 secondes
    const interval = setInterval(() => {
      checkNewTransactions();
      refreshStats();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [merchant]);

  // Marquer une notification comme lue
  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Marquer toutes comme lues
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
    setUnreadCount(0);
  };

  // Supprimer une notification
  const removeNotification = (notificationId) => {
    const notif = notifications.find(n => n.id === notificationId);
    if (notif && !notif.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Effacer toutes les notifications
  const clearAllNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const loadDashboard = async (key) => {
    setLoading(true);
    try {
      const merchantInfo = await merchantAPI.getInfo(key);
      setMerchant(merchantInfo);

      const dashboardData = await dashboardAPI.getStats(merchantInfo.id, key);
      setStats(dashboardData.stats);

      const txs = await merchantAPI.getTransactions(merchantInfo.id);
      setTransactions(txs);
      
      // Initialiser le dernier ID vérifié
      const confirmedTxs = txs.filter(tx => tx.status === "confirmed");
      if (confirmedTxs.length > 0) {
        const maxId = Math.max(...confirmedTxs.map(tx => tx.id));
        setLastCheckedTxId(maxId);
      }

      localStorage.setItem("merchant_id", merchantInfo.id);
      
      // Notification de bienvenue
      toast.success("Bienvenue sur votre dashboard !");
      
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors du chargement du dashboard");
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

  const handleLogout = () => {
    localStorage.removeItem("merchant_api_key");
    localStorage.removeItem("merchant_id");
    setApiKey("");
    setMerchant(null);
    setStats(null);
    setTransactions([]);
    setNotifications([]);
    setUnreadCount(0);
    setCopied(false);
    toast.success("Déconnecté");
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Clé API copiée !");
  };

  useEffect(() => {
    const savedKey = localStorage.getItem("merchant_api_key");
    if (savedKey) {
      setApiKey(savedKey);
      loadDashboard(savedKey);
    }
  }, []);

  // Calculer les revenus récents (7 derniers jours)
  const recentRevenue = transactions
    .filter(tx => tx.status === "confirmed")
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const todayRevenue = transactions
    .filter(tx => {
      const txDate = new Date(tx.timestamp);
      const today = new Date();
      return tx.status === "confirmed" && 
        txDate.toDateString() === today.toDateString();
    })
    .reduce((sum, tx) => sum + tx.amount, 0);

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
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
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
      value: `${stats?.total_revenue?.toFixed(4) || 0} ETH`,
      icon: FaEthereum,
      color: "text-blue-600",
      bg: "bg-blue-100",
      subValue: `~${((stats?.total_revenue || 0) * 3000).toFixed(2)} USD`,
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
      {/* Header avec notifications */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">📊 Dashboard</h1>
        <div className="flex items-center gap-3">
          {/* Revenu du jour */}
          <div className="hidden md:flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
            <FaArrowDown className="text-green-600" />
            <span className="text-sm">
              Aujourd'hui: <strong className="text-green-600">{todayRevenue.toFixed(4)} ETH</strong>
            </span>
          </div>
          
          {/* Bouton notifications */}
          {/* <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FaBell className="text-xl text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button> */}
            
            {/* Panneau notifications */}
            {/* {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border z-50">
                <div className="p-3 border-b flex justify-between items-center">
                  <h3 className="font-semibold">Notifications</h3>
                  <div className="flex gap-2">
                    {notifications.length > 0 && (
                      <>
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Tout marquer lu
                        </button>
                        <button
                          onClick={clearAllNotifications}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Effacer
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <FaTimes />
                    </button>
                  </div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                      <FaBell className="text-3xl mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Aucune notification</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 border-b hover:bg-gray-50 transition cursor-pointer ${
                          !notif.read ? "bg-blue-50" : ""
                        }`}
                        onClick={() => markAsRead(notif.id)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">💰</span>
                              <p className="font-semibold text-sm">{notif.title}</p>
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {notif.orderReference} • {new Date(notif.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeNotification(notif.id);
                            }}
                            className="text-gray-400 hover:text-gray-600 ml-2"
                          >
                            <FaTimes className="text-xs" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
           */}
          {/* API Key */}
          <code className="bg-gray-100 px-3 py-1 rounded text-sm hidden md:block">
            {apiKey.slice(0, 20)}...
          </code>
          <button
            onClick={copyApiKey}
            className="p-2 hover:bg-gray-100 rounded"
            title="Copier la clé API"
          >
            {copied ? <FaCheck className="text-green-500" /> : <FaCopy />}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700"
            title="Déconnexion"
          >
            <FaSignOutAlt />
            <span className="hidden md:inline">Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {statsCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 text-sm">{card.title}</p>
                  <p className="text-2xl font-bold mt-1">{card.value?.toString().slice(0, 12)}</p>
                  {card.subValue && (
                    <p className="text-xs text-gray-400 mt-1">{card.subValue}</p>
                  )}
                </div>
                <div className={`${card.bg} p-3 rounded-full`}>
                  <Icon className={card.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alertes en temps réel */}
      {notifications.slice(0, 3).filter(n => !n.read).length > 0 && (
        <div className="mb-6 space-y-2">
          {notifications.slice(0, 3).filter(n => !n.read).map(notif => (
            <div key={notif.id} className="bg-green-50 border-l-4 border-green-500 rounded-lg p-3 flex justify-between items-center animate-pulse">
              <div className="flex items-center gap-3">
                <div className="text-2xl animate-bounce">💰</div>
                <div>
                  <p className="font-semibold text-green-800">Nouveau paiement reçu !</p>
                  <p className="text-sm text-green-600">{notif.amount} ETH - {notif.orderReference}</p>
                </div>
              </div>
              <button
                onClick={() => removeNotification(notif.id)}
                className="text-green-600 hover:text-green-800"
              >
                <FaTimes />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Code d'intégration */}
      {/* <div className="bg-gray-900 rounded-xl p-6 mb-8">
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
            toast.success("Code copié !");
          }}
          className="mt-4 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          📋 Copier le code
        </button>
      </div> */}

      {/* Transactions récentes */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold">📜 Transactions récentes</h2>
          <div className="text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <FaArrowDown className="text-green-500" />
              Revenu 7j: {recentRevenue.toFixed(4)} ETH
            </span>
          </div>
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
                <th className="p-4">Client ID</th>
                <th className="p-4">Produit</th>
               </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-t hover:bg-gray-50 transition">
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
                    {new Date(tx.timestamp).toLocaleString()}
                   </td>
                   <td className="p-4 text-sm text-gray-500">
                    {tx.customer_email || "N/A"}
                   </td>
                   <td className="p-4 text-sm text-gray-500">
                    {tx.product_name || "N/A"} </td>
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
