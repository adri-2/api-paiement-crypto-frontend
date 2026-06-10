import React from "react";
import { Link } from "react-router-dom";
import {
  FaBolt,
  FaShieldAlt,
  FaWallet,
  FaCode,
  FaShoppingCart,
  FaEthereum,
} from "react-icons/fa";

const HomePage = () => {
  const features = [
    {
      icon: <FaCode className="text-4xl text-blue-600" />,
      title: "Intégration simple",
      description: "2 lignes de code à copier/coller sur votre site",
    },
    {
      icon: <FaBolt className="text-4xl text-blue-600" />,
      title: "Paiement instantané",
      description: "Transactions rapides sur la blockchain Ethereum",
    },
    {
      icon: <FaShieldAlt className="text-4xl text-blue-600" />,
      title: "Sécurisé",
      description: "Paiements vérifiés et immuables",
    },
    {
      icon: <FaWallet className="text-4xl text-blue-600" />,
      title: "MetaMask compatible",
      description: "Vos clients paient avec leur wallet préféré",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-12 mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Acceptez les paiements crypto
        </h1>
        <p className="text-xl mb-6 opacity-90">
          La solution la plus simple pour intégrer les paiements blockchain sur
          votre site e-commerce
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            🚀 Créer mon compte
          </Link>
          <Link
            to="/demo"
            className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
          >
            🎯 Voir la démo
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {features.map((feature, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition"
          >
            <div className="flex justify-center mb-4">{feature.icon}</div>
            <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Comment ça marche */}
      <div className="bg-gray-50 rounded-2xl p-8 mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">
          Comment ça marche ?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">
              1
            </div>
            <h3 className="font-semibold mb-2">Inscription</h3>
            <p className="text-gray-600 text-sm">
              Créez votre compte commerçant et obtenez votre clé API
            </p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">
              2
            </div>
            <h3 className="font-semibold mb-2">Intégration</h3>
            <p className="text-gray-600 text-sm">
              Copiez/collez 2 lignes de code sur votre site
            </p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 font-bold text-xl">
              3
            </div>
            <h3 className="font-semibold mb-2">Paiements</h3>
            <p className="text-gray-600 text-sm">
              Vos clients paient en crypto, vous recevez en ETH
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-3xl font-bold text-blue-600">2 min</div>
          <div className="text-gray-600">d'intégration</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-3xl font-bold text-blue-600">100%</div>
          <div className="text-gray-600">sécurisé blockchain</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-3xl font-bold text-blue-600">0%</div>
          <div className="text-gray-600">frais cachés (pour le MVP)</div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
