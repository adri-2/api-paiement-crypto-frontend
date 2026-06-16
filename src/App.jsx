import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WagmiProvider } from "./providers/WagmiProvider";
import { WalletProvider } from "./contexts/WalletContext";
import Layout from "./components/Layout/Layout";
import HomePage from "./pages/HomePage";
import DocsPage from "./pages/DocsPage";
import DemoPage from "./pages/DemoPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import CheckoutPage from "./pages/CheckoutPage";
import PaymentPage from "./pages/PaymentPage";
import ShopPage from "./pages/ShopPage";

function App() {
  return (
    <BrowserRouter>
      <WagmiProvider>
        <WalletProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route path="/demo" element={<DemoPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route
                path="/checkout/:transactionId"
                element={<CheckoutPage />}
              />
            </Routes>
          </Layout>
        </WalletProvider>
      </WagmiProvider>
    </BrowserRouter>
  );
}

export default App;
