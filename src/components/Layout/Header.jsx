import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useWallet } from "../../contexts/WalletContext";
import WalletConnector from "../Wallet/WalletConnector";
import {
  FaEthereum,
  FaHome,
  FaChartBar,
  FaHistory,
  FaMoneyBillWaveAlt,
} from "react-icons/fa";

const Header = () => {
  const { isConnected, account, balance } = useWallet();
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Accueil", icon: <FaHome /> },
    { path: "/payment", label: "Payer", icon: <FaMoneyBillWaveAlt /> },
    { path: "/history", label: "Historique", icon: <FaHistory /> },
    { path: "/dashboard", label: "Dashboard", icon: <FaChartBar /> },
  ];

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <FaEthereum className="text-blue-600 text-2xl" />
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              CryptoPay MVP
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-6">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 ${
                  location.pathname === item.path
                    ? "bg-blue-50 text-blue-600 font-medium"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Wallet Info */}
          <div className="flex items-center space-x-4">
            {/* {isConnected && (
              <div className="hidden md:block text-right">
                <div className="text-sm text-gray-500">
                  {account?.slice(0, 6)}...{account?.slice(-4)}
                </div>
                <div className="text-sm font-medium text-blue-600">
                  {balance} ETH
                </div>
              </div>
            )} */}
            <WalletConnector />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
