import React, { useState } from "react";
import { useWallet } from "../../contexts/WalletContext";
import { FaWallet, FaSpinner, FaEthereum, FaChevronDown } from "react-icons/fa";

const WalletConnector = () => {
  const {
    isConnected,
    isConnecting,
    connectWallet,
    disconnectWallet,
    account,
    balance,
    chain,
  } = useWallet();
  const [showMenu, setShowMenu] = useState(false);

  if (isConnecting) {
    return (
      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 opacity-70">
        <FaSpinner className="animate-spin" />
        <span>Connexion...</span>
      </button>
    );
  }

  if (isConnected) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
        >
          <FaEthereum />
          <span>{parseFloat(balance).toFixed(4)} ETH</span>
          <span className="hidden md:inline ml-1">
            {account?.slice(0, 6)}...{account?.slice(-4)}
          </span>
          <FaChevronDown className="text-sm" />
        </button>

        {showMenu && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border z-50">
            <div className="p-3 border-b">
              <p className="text-xs text-gray-500">Réseau</p>
              <p className="text-sm font-semibold">
                {chain?.name || "Unknown"}
              </p>
            </div>
            <div className="p-3 border-b">
              <p className="text-xs text-gray-500">Wallet</p>
              <p className="text-sm font-mono">
                {account?.slice(0, 6)}...{account?.slice(-4)}
              </p>
            </div>
            <button
              onClick={() => {
                disconnectWallet();
                setShowMenu(false);
              }}
              className="w-full text-left p-3 text-red-600 hover:bg-red-50 rounded-b-lg transition"
            >
              Déconnecter
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
    >
      <FaWallet />
      <span>Connecter Wallet</span>
    </button>
  );
};

export default WalletConnector;
