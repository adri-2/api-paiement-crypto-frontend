import React from "react";
import { useWallet } from "../../contexts/WalletContext";
import { FaCopy, FaCheck } from "react-icons/fa";
import { useState } from "react";

const WalletInfo = () => {
  const { account, balance, network } = useWallet();
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await navigator.clipboard.writeText(account);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!account) return null;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Informations Wallet</h3>
      <div className="space-y-3">
        <div>
          <label className="label">Adresse</label>
          <div className="flex items-center space-x-2">
            <code className="flex-1 bg-gray-100 p-2 rounded text-sm overflow-x-auto">
              {account}
            </code>
            <button
              onClick={copyAddress}
              className="p-2 hover:bg-gray-100 rounded"
            >
              {copied ? <FaCheck className="text-green-500" /> : <FaCopy />}
            </button>
          </div>
        </div>

        <div>
          <label className="label">Solde</label>
          <div className="text-2xl font-bold text-blue-600">{balance} ETH</div>
        </div>

        <div>
          <label className="label">Réseau</label>
          <div className="text-sm">
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
              {network || "Unknown"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletInfo;
