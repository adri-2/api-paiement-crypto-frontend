import React, { useState } from 'react';
import { 
  FaEthereum, 
  FaBitcoin, 
  FaDollarSign, 
  FaArrowRight,
  FaNetworkWired
} from 'react-icons/fa';
import { SiBinance, SiSolana, SiPolygon } from 'react-icons/si';
import { GiDiamondRing } from 'react-icons/gi';

const ChoiceWidget = ({ amountXAF, onSelectCrypto, onBack }) => {
  const [selectedNetwork, setSelectedNetwork] = useState(null);
  const [selectedToken, setSelectedToken] = useState(null);

  // Configuration des réseaux disponibles
  const networkOptions = [
    {
      id: 'ethereum',
      name: 'Ethereum',
      icon: <FaEthereum className="text-3xl text-blue-500" />,
      tokens: [
        { id: 'eth', name: 'ETH', icon: <FaEthereum className="text-xl" />, price: 5000000 },
        { id: 'usdc', name: 'USDC', icon: <FaDollarSign className="text-xl text-green-500" />, price: 600 },
        { id: 'usdt', name: 'USDT', icon: <FaDollarSign className="text-xl text-green-400" />, price: 600 },
        { id: 'dai', name: 'DAI', icon: <GiDiamondRing className="text-xl text-yellow-500" />, price: 600 },
      ],
      fee: 0.001
    },
    {
      id: 'polygon',
      name: 'Polygon',
      icon: <SiPolygon className="text-3xl text-purple-600" />,
      tokens: [
        { id: 'matic', name: 'MATIC', icon: <SiPolygon className="text-xl text-purple-500" />, price: 5000 },
        { id: 'usdc', name: 'USDC', icon: <FaDollarSign className="text-xl text-green-500" />, price: 600 },
        { id: 'usdt', name: 'USDT', icon: <FaDollarSign className="text-xl text-green-400" />, price: 600 },
      ],
      fee: 0.0001
    },
    {
      id: 'bnb',
      name: 'BNB Chain',
      icon: <SiBinance className="text-3xl text-yellow-500" />,
      tokens: [
        { id: 'bnb', name: 'BNB', icon: <SiBinance className="text-xl text-yellow-500" />, price: 350000 },
        { id: 'usdc', name: 'USDC', icon: <FaDollarSign className="text-xl text-green-500" />, price: 600 },
        { id: 'usdt', name: 'USDT', icon: <FaDollarSign className="text-xl text-green-400" />, price: 600 },
      ],
      fee: 0.0001
    },
    {
      id: 'base',
      name: 'Base',
      icon: <span className="text-3xl font-bold text-gray-600">⛓️</span>,
      tokens: [
        { id: 'eth', name: 'ETH', icon: <FaEthereum className="text-xl" />, price: 5000000 },
        { id: 'usdc', name: 'USDC', icon: <FaDollarSign className="text-xl text-green-500" />, price: 600 },
      ],
      fee: 0.00005
    },
    {
      id: 'solana',
      name: 'Solana',
      icon: <SiSolana className="text-3xl text-purple-500" />,
      tokens: [
        { id: 'sol', name: 'SOL', icon: <SiSolana className="text-xl text-purple-500" />, price: 150000 },
        { id: 'usdc', name: 'USDC', icon: <FaDollarSign className="text-xl text-green-500" />, price: 600 },
      ],
      fee: 0.00001
    },
    {
      id: 'arbitrum',
      name: 'Arbitrum',
      icon: <span className="text-3xl text-blue-400">🔷</span>,
      tokens: [
        { id: 'eth', name: 'ETH', icon: <FaEthereum className="text-xl" />, price: 5000000 },
        { id: 'usdc', name: 'USDC', icon: <FaDollarSign className="text-xl text-green-500" />, price: 600 },
      ],
      fee: 0.0003
    }
  ];

  const handleNetworkSelect = (network) => {
    setSelectedNetwork(network);
    setSelectedToken(null);
  };

  const handleTokenSelect = (token) => {
    setSelectedToken(token);
  };

  const handleConfirm = () => {
    if (selectedNetwork && selectedToken) {
      const tokenPrice = selectedToken.price;
      const cryptoAmount = amountXAF / tokenPrice;
      const fees = selectedNetwork.fee;
      
      onSelectCrypto({
        network: selectedNetwork,
        token: selectedToken,
        amount: cryptoAmount,
        amountXAF: amountXAF,
        fees: fees,
        total: cryptoAmount + fees
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <h2 className="text-2xl font-bold">💳 Choisissez votre mode de paiement</h2>
        <p className="opacity-80 mt-1">
          Montant à payer: <strong>{amountXAF.toLocaleString()} XAF</strong>
          <span className="block text-sm opacity-60 mt-1">
            ~ {amountXAF.toLocaleString()} XOF (Franc CFA)
          </span>
        </p>
        {onBack && (
          <button 
            onClick={onBack} 
            className="mt-3 text-white/80 hover:text-white text-sm underline flex items-center gap-1"
          >
            ← Retour au panier
          </button>
        )}
      </div>

      <div className="p-6">
        {/* ÉTAPE 1: Choix du réseau */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <FaNetworkWired className="text-blue-600" />
            <label className="text-sm font-medium text-gray-700">
              Étape 1: Choisissez le réseau blockchain
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {networkOptions.map((network) => (
              <button
                key={network.id}
                onClick={() => handleNetworkSelect(network)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedNetwork?.id === network.id
                    ? 'border-blue-600 bg-blue-50 shadow-md ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex justify-center">{network.icon}</div>
                <p className="text-sm font-semibold mt-2">{network.name}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Frais: {network.fee} {network.tokens[0]?.name || ''}
                </p>
                {selectedNetwork?.id === network.id && (
                  <div className="mt-2 text-xs text-blue-600 font-semibold">✓ Sélectionné</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ÉTAPE 2: Choix du token */}
        {selectedNetwork && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span>{selectedNetwork.icon}</span>
              <label className="text-sm font-medium text-gray-700">
                Étape 2: Choisissez la crypto sur <span className="font-bold text-blue-600">{selectedNetwork.name}</span>
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {selectedNetwork.tokens.map((token) => {
                const amountForToken = amountXAF / token.price;
                return (
                  <button
                    key={token.id}
                    onClick={() => handleTokenSelect(token)}
                    className={`p-4 rounded-xl border-2 transition-all text-center ${
                      selectedToken?.id === token.id
                        ? 'border-green-600 bg-green-50 shadow-md ring-2 ring-green-200'
                        : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-center text-2xl">{token.icon}</div>
                    <p className="font-semibold text-sm mt-1">{token.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      ≈ {amountForToken.toFixed(6)} {token.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      1 {token.name} = {token.price.toLocaleString()} XAF
                    </p>
                    {selectedToken?.id === token.id && (
                      <div className="mt-2 text-xs text-green-600 font-semibold">✓ Sélectionné</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Résumé */}
        {selectedNetwork && selectedToken && (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 mb-6 border border-gray-200">
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              📊 Résumé du paiement
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Réseau:</span>
                <span className="font-medium">{selectedNetwork.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Crypto:</span>
                <span className="font-medium">{selectedToken.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Montant en XAF:</span>
                <span className="font-medium">{amountXAF.toLocaleString()} XAF</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Montant en crypto:</span>
                <span className="font-medium text-blue-600">
                  {(amountXAF / selectedToken.price).toFixed(6)} {selectedToken.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Frais de réseau:</span>
                <span className="font-medium text-orange-500">
                  {selectedNetwork.fee} {selectedToken.name}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Total à payer:</span>
                <span className="text-blue-600 text-lg">
                  {(amountXAF / selectedToken.price + selectedNetwork.fee).toFixed(6)} {selectedToken.name}
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleConfirm}
          disabled={!selectedNetwork || !selectedToken}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-3 hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        >
          <span>✅ Procéder au paiement</span>
          <FaArrowRight />
        </button>

        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-400">
          <span>🔒 Sécurisé par blockchain</span>
          <span>•</span>
          <span>⚡ Transaction instantanée</span>
          <span>•</span>
          <span>🌍 Sans frontières</span>
        </div>
      </div>
    </div>
  );
};

export default ChoiceWidget;