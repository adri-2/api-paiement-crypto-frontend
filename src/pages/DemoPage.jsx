import React, { useState } from "react";
import { useWallet } from "../contexts/WalletContext";
import toast from "react-hot-toast";

const DemoPage = () => {
  const [amount, setAmount] = useState(0.001);
  const [orderRef, setOrderRef] = useState(`DEMO-${Date.now()}`);
  const [apiKey, setApiKey] = useState("");
  const { isConnected, connectWallet, pay, isProcessing } = useWallet();

  const handleTestPayment = async () => {
    // Validation
    if (!apiKey) {
      toast.error("Entrez une clé API");
      return;
    }

    if (!amount || amount <= 0) {
      toast.error("Montant invalide");
      return;
    }

    if (!orderRef) {
      toast.error("Référence commande requise");
      return;
    }

    if (!isConnected) {
      await connectWallet();
      // Petite attente pour la connexion
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    const result = await pay(orderRef, amount, apiKey);

    if (result.success) {
      console.log("Paiement réussi:", result);
    }
  };

  // Pour tester sans clé API, on peut utiliser une clé de démo
  const useDemoKey = () => {
    setApiKey("demo_key_123");
    toast.success("Clé de démo ajoutée");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🎯 Testez le widget</h1>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <p className="text-yellow-800 text-sm">
          ⚠️ Pour tester, vous devez d'abord créer un compte commerçant et
          obtenir une clé API.
          <br />
          <a href="/register" className="text-blue-600 underline">
            → Créer un compte gratuitement
          </a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Formulaire de test */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">🛒 Test de paiement</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Montant (ETH)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value))}
                step="0.001"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Référence commande
              </label>
              <input
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Clé API</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Votre clé API"
                  className="flex-1 border rounded-lg px-3 py-2 font-mono text-sm"
                />
                <button
                  onClick={useDemoKey}
                  type="button"
                  className="bg-gray-200 px-3 rounded-lg text-sm hover:bg-gray-300"
                >
                  Demo
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <button
              onClick={handleTestPayment}
              disabled={isProcessing}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isProcessing ? "⌛ Traitement..." : "💰 Tester le paiement"}
            </button>
          </div>

          <div className="mt-4 text-center text-xs text-gray-500">
            <p>
              État wallet: {isConnected ? "✅ Connecté" : "❌ Non connecté"}
            </p>
          </div>
        </div>

        {/* Code d'intégration */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">📋 Code à copier</h2>
          <pre className="text-green-400 text-sm overflow-x-auto">
            <code>
              {`<script src="https://votreplateforme.com/widget.js"></script>
<div id="crypto-payment-btn"></div>
<script>
  CryptoPayment.init({
    apiKey: "${apiKey || "VOTRE_API_KEY"}",
    amount: ${amount},
    orderReference: "${orderRef}",
    buttonText: "Acheter en Crypto",
    buttonColor: "#3B82F6"
  }, "crypto-payment-btn");
</script>`}
            </code>
          </pre>
          <button
            onClick={() => {
              navigator.clipboard.writeText(
                `<script src="https://votreplateforme.com/widget.js"></script>\n<div id="crypto-payment-btn"></div>\n<script>\n  CryptoPayment.init({\n    apiKey: "${
                  apiKey || "VOTRE_API_KEY"
                }",\n    amount: ${amount},\n    orderReference: "${orderRef}",\n    buttonText: "Acheter en Crypto",\n    buttonColor: "#3B82F6"\n  }, "crypto-payment-btn");\n</script>`,
              );
              toast.success("Code copié !");
            }}
            className="mt-4 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
          >
            📋 Copier le code
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoPage;
