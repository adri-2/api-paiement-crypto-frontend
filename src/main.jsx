import App from "./App.jsx";
import { Toaster } from "react-hot-toast";
import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { WagmiProvider } from "./providers/WagmiProvider";
import { WalletProvider } from "./contexts/WalletContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>

    
    {/* <BrowserRouter> */}
    <WagmiProvider>
      {/* <WalletProvider> */}
      <Toaster position="top-right" />
      <App />
      {/* </WalletProvider> */}
    </WagmiProvider>
    {/* </BrowserRouter> */}
  </React.StrictMode>,
);
