import { useState, useEffect, useCallback } from "react";
import etherscanService from "../services/etherscan";
import { useWallet } from "../contexts/WalletContext";
import toast from "react-hot-toast";

export const useEtherscan = () => {
  const { account } = useWallet();
  const [transactions, setTransactions] = useState([]);
  const [tokenTransactions, setTokenTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ethPrice, setEthPrice] = useState({ usd: 0, btc: 0 });
  const [balance, setBalance] = useState(0);

  // Charger les transactions
  const loadTransactions = useCallback(async (address) => {
    if (!address) return;

    setLoading(true);
    try {
      const txs = await etherscanService.getTransactions(address);
      setTransactions(txs);
      return txs;
    } catch (error) {
      console.error("Erreur chargement transactions:", error);
      toast.error("Erreur lors du chargement des transactions");
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger les transactions de tokens
  const loadTokenTransactions = useCallback(
    async (address, contractAddress) => {
      if (!address) return;

      try {
        const txs = await etherscanService.getTokenTransactions(
          address,
          contractAddress,
        );
        setTokenTransactions(txs);
        return txs;
      } catch (error) {
        console.error("Erreur chargement tokens:", error);
        return [];
      }
    },
    [],
  );

  // Charger le solde
  const loadBalance = useCallback(async (address) => {
    if (!address) return 0;

    try {
      const bal = await etherscanService.getBalance(address);
      setBalance(bal);
      return bal;
    } catch (error) {
      console.error("Erreur chargement solde:", error);
      return 0;
    }
  }, []);

  // Charger le prix ETH
  const loadEthPrice = useCallback(async () => {
    try {
      const price = await etherscanService.getEthPrice();
      setEthPrice(price);
      return price;
    } catch (error) {
      console.error("Erreur chargement prix:", error);
      return { usd: 0, btc: 0 };
    }
  }, []);

  // Charger toutes les données
  const loadAllData = useCallback(
    async (address) => {
      if (!address) return;

      setLoading(true);
      try {
        await Promise.all([
          loadTransactions(address),
          loadBalance(address),
          loadEthPrice(),
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loadTransactions, loadBalance, loadEthPrice],
  );

  // Auto-chargement quand le compte change
  useEffect(() => {
    if (account) {
      loadAllData(account);
    } else {
      setTransactions([]);
      setTokenTransactions([]);
      setBalance(0);
    }
  }, [account, loadAllData]);

  // Rafraîchir les données
  const refresh = () => {
    if (account) {
      loadAllData(account);
    }
  };

  // Obtenir le lien Etherscan
  const getTxLink = (txHash) => etherscanService.getTransactionUrl(txHash);
  const getAddressLink = (address) => etherscanService.getAddressUrl(address);

  return {
    transactions,
    tokenTransactions,
    loading,
    ethPrice,
    balance,
    loadTransactions,
    loadTokenTransactions,
    loadBalance,
    loadEthPrice,
    refresh,
    getTxLink,
    getAddressLink,
  };
};
