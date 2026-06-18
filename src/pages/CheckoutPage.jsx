import React, { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ethers } from "ethers";
import { paymentAPI } from "../services/api";
import contractABI from "../services/contractABI.json";
import toast from "react-hot-toast";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const SEPOLIA_CHAIN_ID = "0xaa36a7";

const CheckoutPage = () => {
  const { transactionId } = useParams();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("return_url");
  const cancelUrl = searchParams.get("cancel_url");

  const [transaction, setTransaction] = useState(null);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("pending");

  useEffect(() => {
    loadTransaction();
  }, []);

  const loadTransaction = async () => {
    const data = await paymentAPI.getStatusByTransactionId(transactionId);
    setTransaction(data);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error("MetaMask non installé");
      window.open("https://metamask.io/download/", "_blank");
      return;
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const chainId = await window.ethereum.request({ method: "eth_chainId" });
    if (chainId !== SEPOLIA_CHAIN_ID) {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
    }

    setAccount(accounts[0]);
  };

  const handlePayment = async () => {
    if (!account) {
      toast.error("Connectez votre wallet");
      return;
    }

    setLoading(true);

    try {
      // Connexion à la blockchain
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      if (Number(network.chainId) !== 11155111) {
        toast.error("Veuillez utiliser le reseau Sepolia");
        return;
      }

      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        contractABI,
        signer,
      );

      // Envoi du paiement
      const amountInWei = ethers.parseEther(transaction.amount.toString());
      const tx = await contract.pay(transaction.order_reference, {
        value: amountInWei,
      });

      await tx.wait();

      // Confirmation au backend
      await paymentAPI.confirm(transactionId, tx.hash);

      setStatus("confirmed");
      toast.success("Paiement réussi!");

      // Redirection après 3 secondes
      setTimeout(() => {
        window.location.href = returnUrl || "/";
      }, 3000);
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors du paiement");
      setStatus("failed");
    } finally {
      setLoading(false);
    }
  };

  if (!transaction) {
    return <div className="text-center p-8">Chargement...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">💰</div>
          <h1 className="text-2xl font-bold">Paiement Crypto</h1>
          <p className="text-gray-500 text-sm">
            Commande #{transaction.order_reference}
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <span>Montant à payer:</span>
            <span className="text-xl font-bold text-blue-600">
              {transaction.amount} ETH
            </span>
          </div>
        </div>

        {status === "confirmed" && (
          <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-6 text-center">
            ✅ Paiement confirmé! Redirection...
          </div>
        )}

        {!account ? (
          <button
            onClick={connectWallet}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold"
          >
            🔌 Connecter MetaMask
          </button>
        ) : (
          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Traitement..." : `Payer ${transaction.amount} ETH`}
          </button>
        )}

        {status === "failed" && (
          <a
            href={cancelUrl}
            className="block text-center mt-4 text-gray-500 underline"
          >
            Annuler et retourner
          </a>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
