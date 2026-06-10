import React, { useState } from "react";
import { FaCopy, FaCheck } from "react-icons/fa";

const DocsPage = () => {
  const [copied, setCopied] = useState(false);

  const widgetCode = `<script src="https://api.votreplateforme.com/widget.js"></script>
<div id="crypto-payment-btn"></div>
<script>
  CryptoPayment.init({
    apiKey: "VOTRE_API_KEY",
    amount: 0.1,
    orderReference: "CMD-" + Date.now(),
    buttonText: "Payer en Crypto",
    buttonColor: "#3B82F6",
    successUrl: window.location.href + "?success=true"
  }, "crypto-payment-btn");
</script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(widgetCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">📚 Documentation</h1>

      {/* Étape 1 */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          1. Créez votre compte commerçant
        </h2>
        <p className="text-gray-600 mb-3">
          Inscrivez-vous pour obtenir votre clé API:
        </p>
        <a href="/register" className="text-blue-600 hover:underline">
          → Créer mon compte
        </a>
      </div>

      {/* Étape 2 */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          2. Intégrez le widget sur votre site
        </h2>
        <p className="text-gray-600 mb-3">
          Ajoutez ce code HTML là où vous voulez que le bouton apparaisse:
        </p>

        <div className="relative">
          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
            <code>{widgetCode}</code>
          </pre>
          <button
            onClick={copyToClipboard}
            className="absolute top-2 right-2 bg-gray-700 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
          >
            {copied ? (
              <FaCheck className="inline mr-1" />
            ) : (
              <FaCopy className="inline mr-1" />
            )}
            {copied ? "Copié !" : "Copier"}
          </button>
        </div>

        <div className="mt-4 bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">📝 Paramètres disponibles:</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Paramètre</th>
                <th className="text-left py-2">Description</th>
                <th className="text-left py-2">Requis</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">
                  <code>apiKey</code>
                </td>
                <td>Votre clé API</td>
                <td>✅ Oui</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">
                  <code>amount</code>
                </td>
                <td>Montant en ETH</td>
                <td>✅ Oui</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">
                  <code>orderReference</code>
                </td>
                <td>Référence commande unique</td>
                <td>✅ Oui</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">
                  <code>buttonText</code>
                </td>
                <td>Texte du bouton</td>
                <td>❌ Non (défaut: "Payer en Crypto")</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">
                  <code>buttonColor</code>
                </td>
                <td>Couleur du bouton</td>
                <td>❌ Non (défaut: #3B82F6)</td>
              </tr>
              <tr>
                <td className="py-2">
                  <code>successUrl</code>
                </td>
                <td>URL après paiement réussi</td>
                <td>❌ Non</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Étape 3 - Webhook */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          3. Recevez les notifications (webhook)
        </h2>
        <p className="text-gray-600 mb-3">
          Configurez une URL sur votre serveur pour recevoir les confirmations:
        </p>
        {/* <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm"> */}
        {/* <code>POST https://votre-site.com/webhook */}
        {/* { */}
        <p>
          "event": "payment.confirmed", "data": "order_reference": "CMD-001",
          "amount": 0.1, "transaction_hash": "0x...", "payer": "0x...",
          "status": "confirmed"
        </p>

        {/* }</code> */}
        {/* </pre> */}
        <a
          href="/dashboard"
          className="text-blue-600 hover:underline mt-3 inline-block"
        >
          → Configurer mon webhook
        </a>
      </div>

      {/* Étape 4 */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-2">✅ C'est tout !</h2>
        <p className="text-gray-700">
          Vos clients peuvent maintenant payer en crypto. Vous recevez les
          paiements directement sur votre wallet.
        </p>
      </div>
    </div>
  );
};

export default DocsPage;
