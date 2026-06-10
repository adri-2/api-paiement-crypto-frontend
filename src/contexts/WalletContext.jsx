import React, { createContext, useContext, useEffect, useState } from "react";
import { useCryptoPayment } from "../hooks/useCryptoPayment";
import toast from "react-hot-toast";

const WalletContext = createContext();

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
};

export const WalletProvider = ({ children }) => {
  const {
    address,
    isConnected,
    isConnecting,
    connect,
    connectors,
    disconnect,
    chain,
    balance,
    pay,
    isProcessing,
    isConfirmed,
    transactionHash,
    switchNetwork,
  } = useCryptoPayment();

  const [transactions, setTransactions] = useState([]);

  // Charger les transactions depuis la blockchain
  const loadTransactions = async () => {
    // À implémenter avec readContract
    setTransactions([]);
  };

  // ✅ DEBUG: Afficher les connectors disponibles
  useEffect(() => {
    if (connectors && connectors.length > 0) {
      console.log(
        "Connectors disponibles:",
        connectors.map((c) => ({ id: c.id, name: c.name })),
      );
    } else {
      console.log("Aucun connector disponible");
    }
  }, [connectors]);

  // Gérer les erreurs de connexion
  useEffect(() => {
    if (connectors && connectors[0]?.error) {
      toast.error(connectors[0].error.message);
    }
  }, [connectors]);

  // ✅ Connecter MetaMask - Version corrigée
  const connectMetaMask = () => {
    // Vérifier si MetaMask est installé
    if (!window.ethereum) {
      toast.error("MetaMask non installé! Veuillez installer MetaMask");
      window.open("https://metamask.io/download/", "_blank");
      return;
    }

    // Essayer différents IDs possibles pour MetaMask
    const possibleIds = ["metaMask", "io.metamask", "injected", "metaMaskSDK"];
    let metaMaskConnector = null;

    for (const id of possibleIds) {
      metaMaskConnector = connectors?.find((c) => c.id === id);
      if (metaMaskConnector) break;
    }

    if (metaMaskConnector) {
      console.log("Connecteur trouvé:", metaMaskConnector.id);
      connect({ connector: metaMaskConnector });
    } else {
      console.error("Connectors disponibles:", connectors);
      toast.error("MetaMask non trouvé. Essayez de rafraîchir la page.");
    }
  };

  // Notifications
  useEffect(() => {
    if (isConnected && address) {
      toast.success(
        `Wallet connecté: ${address.slice(0, 6)}...${address.slice(-4)}`,
      );
    }
  }, [isConnected, address]);

  useEffect(() => {
    if (isConfirmed && transactionHash) {
      toast.success(`Paiement confirmé! ${transactionHash.slice(0, 10)}...`);
    }
  }, [isConfirmed, transactionHash]);

  return (
    <WalletContext.Provider
      value={{
        account: address,
        balance,
        isConnected,
        isConnecting,
        chain,
        transactions,
        connectWallet: connectMetaMask,
        disconnectWallet: disconnect,
        refreshBalance: () => {},
        loadTransactions,
        pay,
        isProcessing,
        isConfirmed,
        switchNetwork,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
