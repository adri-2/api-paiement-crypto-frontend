import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";

const PRODUCTS = [
  { id: 1, name: "Crypto Ledger Nano X", price: 0.05, image: "https://via.placeholder.com/150", desc: "Hardware wallet premium" },
  { id: 2, name: "Bitcoin Edition Hoodie", price: 0.015, image: "https://via.placeholder.com/150", desc: "100% Coton bio" },
  { id: 3, name: "Ethereum NFT Art", price: 0.1, image: "https://via.placeholder.com/150", desc: "Oeuvre digitale unique" },
];

const ShopPage = () => {
  const [cart, setCart] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const addToCart = (product) => {
    setCart([...cart, product]);
    toast.success(`${product.name} ajouté au panier`);
  };

  const total = cart.reduce((acc, item) => acc + item.price, 0).toFixed(3);

  const handleCheckout = async () => {
    if (cart.length === 0) return toast.error("Le panier est vide");
    
    setIsProcessing(true);
    try {
      // Note: Dans un vrai test, l'API Key devrait venir de ton profil marchand
      const response = await axios.post("http://localhost:8000/api/payments/initiate", {
        order_reference: `ORDER-${Math.floor(Math.random() * 1000000)}`,
        amount: parseFloat(total),
        merchant_api_key: "TON_API_KEY_ICI" // Remplace par une clé valide de ta DB
      });

      if (response.data.success) {
        toast.success("Redirection vers le paiement...");
        navigate(`/checkout/${response.data.transaction_id}`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'initiation du paiement");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Boutique de Test Crypto</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Liste des produits */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {PRODUCTS.map((product) => (
            <div key={product.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <img src={product.image} alt={product.name} className="w-full h-48 object-cover rounded-lg mb-4" />
              <h3 className="font-bold text-lg">{product.name}</h3>
              <p className="text-gray-500 text-sm mb-4">{product.desc}</p>
              <div className="flex justify-between items-center">
                <span className="text-indigo-600 font-bold">{product.price} ETH</span>
                <button 
                  onClick={() => addToCart(product)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
                >
                  Ajouter
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Panier et UX Paiement */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 h-fit sticky top-4">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            🛒 Panier ({cart.length})
          </h2>
          
          {cart.length === 0 ? (
            <p className="text-gray-400 italic">Votre panier est vide</p>
          ) : (
            <div className="space-y-3 mb-6">
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm border-b pb-2">
                  <span>{item.name}</span>
                  <span className="font-medium">{item.price} ETH</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-lg pt-2 text-indigo-700">
                <span>Total</span>
                <span>{total} ETH</span>
              </div>
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">Moyens de paiement</h3>
            <div className="space-y-2">
              {/* Option Carte Bancaire (Désactivée pour focus test) */}
              <div className="flex items-center p-3 border rounded-lg bg-gray-50 opacity-50 cursor-not-allowed">
                <div className="w-4 h-4 rounded-full border border-gray-300 mr-3"></div>
                <span className="text-sm">Carte Bancaire (Bientôt)</span>
              </div>
              
              {/* Option Crypto (Sélectionnée par défaut pour le test) */}
              <div className="flex items-center p-3 border-2 border-indigo-500 rounded-lg bg-indigo-50 cursor-pointer">
                <div className="w-4 h-4 rounded-full border-4 border-indigo-500 mr-3"></div>
                <div className="flex items-center justify-between w-full">
                  <span className="text-sm font-bold text-indigo-900">Payer en Crypto</span>
                  <div className="flex space-x-1">
                    <span className="text-[10px] bg-white px-1 rounded border border-indigo-200">ETH</span>
                    <span className="text-[10px] bg-white px-1 rounded border border-indigo-200">USDT</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={isProcessing || cart.length === 0}
            className={`w-full mt-6 py-4 rounded-xl font-bold text-white shadow-lg transition
              ${isProcessing || cart.length === 0 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02]"}`}
          >
            {isProcessing ? "Initialisation..." : `Payer ${total} ETH`}
          </button>
          
          <p className="text-[10px] text-center text-gray-400 mt-4">
            Sécurisé par votre Smart Contract de Paiement
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;