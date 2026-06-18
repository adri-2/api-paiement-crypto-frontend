import { ethers } from "ethers";
import contractABI from "./contractABI.json";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const SEPOLIA_CHAIN_ID = 11155111;

class BlockchainService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
  }

  // Initialiser avec MetaMask
  async initWallet() {
    if (!window.ethereum) {
      throw new Error("MetaMask non installé!");
    }

    try {
      // Demander l'accès au wallet
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      // ✅ CORRECTION: ethers v6 utilise BrowserProvider
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();

      // ✅ CORRECTION: Créer le contrat avec la nouvelle syntaxe
      this.contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        contractABI,
        this.signer,
      );

      // Récupérer les infos
      const network = await this.provider.getNetwork();
      if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
        throw new Error("Veuillez utiliser le reseau Sepolia");
      }

      const address = await this.signer.getAddress();
      const balance = await this.provider.getBalance(address);

      return {
        address: address,
        network: network.name,
        chainId: Number(network.chainId),
        balance: ethers.formatEther(balance),
      };
    } catch (error) {
      console.error("Erreur connexion wallet:", error);
      throw error;
    }
  }

  // Effectuer un paiement
  async sendPayment(orderReference, amountInETH) {
    if (!this.contract) {
      throw new Error("Wallet non connecté");
    }

    try {
      const amountInWei = ethers.parseEther(amountInETH.toString());

      // Appeler la fonction pay du smart contract
      const tx = await this.contract.pay(orderReference, {
        value: amountInWei,
        gasLimit: 300000,
      });

      // Attendre la confirmation
      const receipt = await tx.wait();

      // Parser l'événement pour obtenir le transactionId
      const event = receipt.logs?.find((log) => {
        try {
          const parsed = this.contract.interface.parseLog(log);
          return parsed?.name === "PaymentReceived";
        } catch {
          return false;
        }
      });

      let transactionId = null;
      if (event) {
        const parsed = this.contract.interface.parseLog(event);
        transactionId = Number(parsed.args.transactionId);
      }

      return {
        success: true,
        transactionHash: tx.hash,
        transactionId: transactionId,
        receipt: receipt,
      };
    } catch (error) {
      console.error("Erreur paiement:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Vérifier une transaction
  async getTransaction(transactionId) {
    if (!this.contract) {
      throw new Error("Wallet non connecté");
    }

    try {
      const tx = await this.contract.getTransaction(transactionId);
      return {
        id: Number(tx.id),
        payer: tx.payer,
        amount: ethers.formatEther(tx.amount),
        timestamp: new Date(Number(tx.timestamp) * 1000),
        orderReference: tx.orderReference,
        completed: tx.completed,
      };
    } catch (error) {
      console.error("Erreur récupération transaction:", error);
      return null;
    }
  }

  // Récupérer toutes les transactions
  async getAllTransactions() {
    if (!this.contract) {
      throw new Error("Wallet non connecté");
    }

    try {
      const transactions = await this.contract.getAllTransactions();
      return transactions.map((tx) => ({
        id: Number(tx.id),
        payer: tx.payer,
        amount: ethers.formatEther(tx.amount),
        timestamp: new Date(Number(tx.timestamp) * 1000),
        orderReference: tx.orderReference,
        completed: tx.completed,
      }));
    } catch (error) {
      console.error("Erreur récupération transactions:", error);
      return [];
    }
  }

  // Écouter les événements de paiement
  listenToPaymentEvents(callback) {
    if (!this.contract) {
      throw new Error("Wallet non connecté");
    }

    this.contract.on(
      "PaymentReceived",
      (transactionId, payer, amount, orderReference, timestamp) => {
        callback({
          transactionId: Number(transactionId),
          payer: payer,
          amount: ethers.formatEther(amount),
          orderReference: orderReference,
          timestamp: new Date(Number(timestamp) * 1000),
        });
      },
    );
  }

  // Arrêter d'écouter
  stopListening() {
    if (this.contract) {
      this.contract.removeAllListeners();
    }
  }

  // Rafraîchir le solde
  async refreshBalance() {
    if (this.signer) {
      const address = await this.signer.getAddress();
      const balance = await this.provider.getBalance(address);
      return ethers.formatEther(balance);
    }
    return null;
  }
}

export default new BlockchainService();
