import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur pour ajouter l'API key automatiquement
api.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem("merchant_api_key");
  if (apiKey && config.headers) {
    config.headers["X-API-Key"] = apiKey;
  }
  return config;
});

// Services API
export const merchantAPI = {
  register: async (data) => {
    const response = await api.post("/merchants/register", data);
    return response.data;
  },

  getInfo: async (apiKey) => {
    const response = await api.get("/merchants/me", {
      params: { api_key: apiKey },
    });
    return response.data;
  },

  getTransactions: async (merchantId, limit = 50, offset = 0) => {
    const response = await api.get(`/merchants/${merchantId}/transactions`, {
      params: { limit, offset },
    });
    return response.data;
  },
};

export const paymentAPI = {
  initiate: async (data) => {
    const response = await api.post("/payments/initiate", data);
    return response.data;
  },

  getStatus: async (orderReference) => {
    const response = await api.get(`/payments/status/${orderReference}`);
    return response.data;
  },

  getStatusByTransactionId: async (transactionId) => {
    const response = await api.get(`/payments/status/id/${transactionId}`);
    return response.data;
  },

  confirm: async (transactionId, transactionHash) => {
    const response = await api.post(`/payments/confirm/${transactionId}`, {
      transaction_id: transactionId,
      transaction_hash: String(transactionHash),
    });
    return response.data;
  },
};

export const dashboardAPI = {
  getStats: async (merchantId, apiKey) => {
    const response = await api.get(`/dashboard/${merchantId}`, {
      params: { api_key: apiKey },
    });
    return response.data;
  },

  getRevenue: async (merchantId, apiKey) => {
    const response = await api.get(`/dashboard/${merchantId}/revenue`, {
      params: { api_key: apiKey },
    });
    return response.data;
  },
};

export default api;
