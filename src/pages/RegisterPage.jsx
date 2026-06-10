import React, { useState } from "react";
import { merchantAPI } from "../services/api";
import toast from "react-hot-toast";

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    wallet_address: "",
  });
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [apiKey, setApiKey] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await merchantAPI.register(formData);
      setApiKey(response.api_key);
      setRegistered(true);
      toast.success("Inscription réussie !");
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Erreur lors de l'inscription",
      );
    } finally {
      setLoading(false);
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.success("Clé API copiée !");
  };

  if (registered) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-2xl font-bold">Inscription réussie !</h1>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800">
            ✅ Votre compte commerçant a été créé avec succès.
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            🔑 Votre clé API
          </label>
          <div className="flex gap-2">
            <code className="flex-1 bg-gray-100 p-3 rounded-lg text-sm break-all font-mono">
              {apiKey}
            </code>
            <button
              onClick={copyApiKey}
              className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700"
            >
              Copier
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Conservez cette clé précieusement. Elle vous permettra d'intégrer
            les paiements.
          </p>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Prochaines étapes:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Copiez votre clé API ci-dessus</li>
            <li>
              Allez dans la{" "}
              <a href="/docs" className="text-blue-600">
                documentation
              </a>
            </li>
            <li>Copiez/collez le widget sur votre site</li>
            <li>
              Testez avec la{" "}
              <a href="/demo" className="text-blue-600">
                démo interactive
              </a>
            </li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-8">
      <h1 className="text-2xl font-bold text-center mb-6">
        📝 Inscription commerçant
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">
            Nom de l'entreprise *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ma Super Boutique"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="contact@boutique.com"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Adresse wallet (ETH) *
          </label>
          <input
            type="text"
            value={formData.wallet_address}
            onChange={(e) =>
              setFormData({ ...formData, wallet_address: e.target.value })
            }
            className="w-full border rounded-lg px-4 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            C'est l'adresse où vous recevrez les paiements (votre wallet
            MetaMask)
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Création en cours..." : "🚀 Créer mon compte"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Déjà un compte ?{" "}
        <a href="/dashboard" className="text-blue-600">
          Accéder au dashboard
        </a>
      </p>
    </div>
  );
};

export default RegisterPage;
