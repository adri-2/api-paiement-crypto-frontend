// Service pour interagir avec l'API Etherscan
const ETHERSCAN_API_KEY =
  import.meta.env.VITE_ETHERSCAN_API_KEY || "YourApiKeyToken";
const ETHERSCAN_BASE_URL = "https://api-sepolia.etherscan.io/api";
import { ethers } from "ethers";

class EtherscanService {
  constructor() {
    this.apiKey = ETHERSCAN_API_KEY;
    this.baseUrl = ETHERSCAN_BASE_URL;
  }

  // Récupérer les transactions d'une adresse
  async getTransactions(
    address,
    startBlock = 0,
    endBlock = 99999999,
    sort = "desc",
  ) {
    try {
      const response = await fetch(
        `${this.baseUrl}?module=account&action=txlist&address=${address}&startblock=${startBlock}&endblock=${endBlock}&sort=${sort}&apikey=${this.apiKey}`,
      );
      const data = await response.json();

      if (data.status === "1") {
        return data.result.map((tx) => ({
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          value: parseFloat(ethers.formatEther(tx.value)),
          gasUsed: parseInt(tx.gasUsed),
          gasPrice: parseFloat(ethers.formatEther(tx.gasPrice)),
          timestamp: new Date(parseInt(tx.timeStamp) * 1000),
          status: tx.txreceipt_status === "1" ? "success" : "failed",
          blockNumber: parseInt(tx.blockNumber),
          confirmations: parseInt(tx.confirmations),
        }));
      }
      return [];
    } catch (error) {
      console.error("Erreur Etherscan:", error);
      return [];
    }
  }

  // Récupérer les transactions ERC20 (tokens)
  async getTokenTransactions(address, contractAddress, sort = "desc") {
    try {
      const response = await fetch(
        `${this.baseUrl}?module=account&action=tokentx&address=${address}&contractaddress=${contractAddress}&sort=${sort}&apikey=${this.apiKey}`,
      );
      const data = await response.json();

      if (data.status === "1") {
        return data.result.map((tx) => ({
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          tokenName: tx.tokenName,
          tokenSymbol: tx.tokenSymbol,
          value: parseFloat(tx.value) / Math.pow(10, parseInt(tx.tokenDecimal)),
          timestamp: new Date(parseInt(tx.timeStamp) * 1000),
          status: "success",
        }));
      }
      return [];
    } catch (error) {
      console.error("Erreur Etherscan tokens:", error);
      return [];
    }
  }

  // Récupérer le solde d'une adresse
  async getBalance(address) {
    try {
      const response = await fetch(
        `${this.baseUrl}?module=account&action=balance&address=${address}&tag=latest&apikey=${this.apiKey}`,
      );
      const data = await response.json();

      if (data.status === "1") {
        return parseFloat(ethers.formatEther(data.result));
      }
      return 0;
    } catch (error) {
      console.error("Erreur solde Etherscan:", error);
      return 0;
    }
  }

  // Obtenir le prix actuel de l'ETH
  async getEthPrice() {
    try {
      const response = await fetch(
        `${this.baseUrl}?module=stats&action=ethprice&apikey=${this.apiKey}`,
      );
      const data = await response.json();

      if (data.status === "1") {
        return {
          usd: parseFloat(data.result.ethusd),
          btc: parseFloat(data.result.ethbtc),
        };
      }
      return { usd: 0, btc: 0 };
    } catch (error) {
      console.error("Erreur prix ETH:", error);
      return { usd: 0, btc: 0 };
    }
  }

  // Générer le lien Etherscan pour une transaction
  getTransactionUrl(txHash, network = "sepolia") {
    const baseUrl =
      network === "mainnet"
        ? "https://etherscan.io"
        : `https://${network}.etherscan.io`;
    return `${baseUrl}/tx/${txHash}`;
  }

  // Générer le lien Etherscan pour une adresse
  getAddressUrl(address, network = "sepolia") {
    const baseUrl =
      network === "mainnet"
        ? "https://etherscan.io"
        : `https://${network}.etherscan.io`;
    return `${baseUrl}/address/${address}`;
  }
}

export default new EtherscanService();
