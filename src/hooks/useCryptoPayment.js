import { useState, useEffect } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useBalance,
  useSwitchChain,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { useMutation } from "@tanstack/react-query";
import { parseEther, formatEther } from "viem";
import { paymentAPI } from "../services/api";
import contractABI from "../services/contractABI.json";
import toast from "react-hot-toast";
import { sepolia } from "wagmi/chains";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

export const useCryptoPayment = () => {
  // États Wagmi
  const { address, isConnected, isConnecting, chainId } = useAccount();
  const {
    connect,
    connectors,
    error: connectError,
    isPending: isConnectPending,
  } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync } = useSwitchChain();
  const { data: balance } = useBalance({ address });

  // État local
  const [currentPayment, setCurrentPayment] = useState(null);
  const [transactionHash, setTransactionHash] = useState(null);

  // ✅ CORRECTION: useWriteContract SANS gas limit
  const {
    data: writeData,
    error: writeError,
    isPending: isWriting,
    writeContract,
  } = useWriteContract();

  // useWaitForTransactionReceipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: transactionHash,
    });

  // Mutation pour initier le paiement backend
  const initiatePaymentMutation = useMutation({
    mutationFn: async ({ orderReference, amount, merchantApiKey }) => {
      // Validation des données avant envoi
      if (!orderReference || orderReference.trim() === "") {
        throw new Error("Référence commande requise");
      }
      if (!amount || amount <= 0) {
        throw new Error("Montant invalide");
      }
      if (!merchantApiKey || merchantApiKey.trim() === "") {
        throw new Error("Clé API requise");
      }

      const payload = {
        order_reference: orderReference,
        amount: parseFloat(amount),
        merchant_api_key: merchantApiKey,
      };

      console.log("🔵 Initiation paiement:", payload);

      const response = await paymentAPI.initiate(payload);

      if (!response || !response.success) {
        throw new Error(response?.message || "Erreur d'initiation");
      }

      return response;
    },
    onError: (error) => {
      console.error("Erreur mutation:", error);
      toast.error(error.message || "Erreur d'initiation du paiement");
    },
  });

  // ✅ Fonction de paiement CORRIGÉE - Pas de gas limit
  const pay = async (orderReference, amount, merchantApiKey) => {
    if (!isConnected) {
      toast.error("Wallet non connecté");
      throw new Error("Wallet non connecté");
    }

    try {
      if (chainId !== sepolia.id) {
        toast.loading("Passage sur Sepolia...", { id: "payment" });
        await switchChainAsync({ chainId: sepolia.id });
      }

      // 1. Initier dans le backend
      toast.loading("Initiation du paiement...", { id: "payment" });

      const backendPayment = await initiatePaymentMutation.mutateAsync({
        orderReference,
        amount,
        merchantApiKey,
      });

      setCurrentPayment(backendPayment);
      toast.success("Paiement initié, confirmez dans MetaMask", {
        id: "payment",
      });

      // 2. Initier la transaction blockchain
      const amountInWei = parseEther(amount.toString());

      // ✅ CORRECTION: Ne PAS spécifier gas manuellement
      // Laissez wagmi/viem calculer automatiquement
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: contractABI,
        chainId: sepolia.id,
        functionName: "pay",
        args: [orderReference],
        value: amountInWei,
      });

      return { success: true, backendPayment };
    } catch (error) {
      console.error("Erreur paiement:", error);
      toast.error(error.message || "Erreur lors du paiement", {
        id: "payment",
      });
      return { success: false, error: error.message };
    }
  };

  // Surveiller le hash de transaction
  useEffect(() => {
    if (writeData) {
      setTransactionHash(writeData);
      toast.loading("Transaction envoyée, confirmation en cours...", {
        id: "payment",
      });
    }
  }, [writeData]);

  // Gérer la confirmation
  useEffect(() => {
    if (isConfirmed && transactionHash && currentPayment) {
      const confirmPayment = async () => {
        try {
          toast.loading("Confirmation backend...", { id: "payment" });
          await paymentAPI.confirm(
            currentPayment.transaction_id,
            transactionHash,
          );
          console.log("currentPayment Bon:", currentPayment);
          console.log("currentPayment: Erre", transactionHash);
          toast.success("✅ Paiement confirmé avec succès!", { id: "payment" });
          setCurrentPayment(null);
        } catch (error) {
          console.error("Erreur confirmation backend:", error);
          console.log("currentPayment: Erre", currentPayment);
          toast.error("Paiement blockchain réussi mais erreur backend", {
            id: "payment",
          });
        }
      };
      confirmPayment();
    }
  }, [isConfirmed, transactionHash, currentPayment]);

  // Connexion MetaMask simplifiée
  const connectMetaMask = () => {
    if (!window.ethereum) {
      toast.error("MetaMask non installé");
      window.open("https://metamask.io/download/", "_blank");
      return;
    }

    const metaMaskConnector = connectors?.find(
      (c) => c.id === "metaMask" || c.id === "injected",
    );

    if (metaMaskConnector) {
      connect({ connector: metaMaskConnector });
    } else {
      toast.error("Connecteur MetaMask non trouvé");
    }
  };

  return {
    // Connexion
    address,
    isConnected,
    isConnecting: isConnecting || isConnectPending,
    connect: connectMetaMask,
    connectors,
    connectError,
    disconnect,

    // Wallet
    balance: balance ? formatEther(balance.value) : "0",
    balanceSymbol: balance?.symbol,

    // Paiement
    pay,
    isProcessing:
      isWriting || isConfirming || initiatePaymentMutation.isPending,
    isConfirmed,
    transactionHash,
    writeError,
    currentPayment,
    initiatePaymentMutation,
  };
};
