import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { paymentAPI } from "../services/api";
import contractABI from "../services/contractABI.json";
import toast from "react-hot-toast";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

export const useSimplePayment = () => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);

  const [currentPayment, setCurrentPayment] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Connexion wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error("MetaMask non installé");
      window.open("https://metamask.io/download/", "_blank");
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        contractABI,
        signer,
      );
      const balance = await provider.getBalance(accounts[0]);

      setAccount(accounts[0]);
      setBalance(ethers.formatEther(balance));
      setIsConnected(true);
      setProvider(provider);
      setContract(contract);

      toast.success(`Wallet connecté: ${accounts[0].slice(0, 6)}...`);
    } catch (error) {
      console.error(error);
      toast.error("Erreur de connexion");
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setBalance(null);
    setIsConnected(false);
    setProvider(null);
    setContract(null);
    toast.success("Wallet déconnecté");
  };

  // Paiement
  const pay = async (orderReference, amount, merchantApiKey) => {
    if (!isConnected || !contract) {
      toast.error("Wallet non connecté");
      return { success: false, error: "Wallet non connecté" };
    }

    setIsProcessing(true);

    try {
      // 1. Initier dans le backend
      toast.loading("Initiation du paiement...", { id: "payment" });

      const backendPayment = await paymentAPI.initiate({
        order_reference: orderReference,
        amount: parseFloat(amount),
        merchant_api_key: merchantApiKey,
      });

      if (!backendPayment.success) {
        throw new Error(backendPayment.message);
      }

      setCurrentPayment(backendPayment);
      toast.success("Paiement initié, confirmez dans MetaMask", {
        id: "payment",
      });

      // 2. Transaction blockchain
      const amountInWei = ethers.parseEther(amount.toString());

      // ✅ Pas de gas limit spécifié - ethers calcule automatiquement
      const tx = await contract.pay(orderReference, {
        value: amountInWei,
      });

      toast.loading("Transaction envoyée, confirmation...", { id: "payment" });

      // Attendre la confirmation
      const receipt = await tx.wait();

      // 3. Confirmer dans le backend
      await paymentAPI.confirm(backendPayment.transaction_id, receipt.hash);

      toast.success("✅ Paiement confirmé avec succès!", { id: "payment" });
      setCurrentPayment(null);

      // Rafraîchir le solde
      const newBalance = await provider.getBalance(account);
      setBalance(ethers.formatEther(newBalance));

      return {
        success: true,
        transactionHash: receipt.hash,
        transactionId: backendPayment.transaction_id,
      };
    } catch (error) {
      console.error("Erreur paiement:", error);
      toast.error(error.message || "Erreur lors du paiement", {
        id: "payment",
      });
      return { success: false, error: error.message };
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    account,
    balance,
    isConnected,
    isConnecting,
    connectWallet,
    disconnectWallet,
    pay,
    isProcessing,
  };
};
