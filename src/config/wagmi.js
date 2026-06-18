import { createConfig, http } from "wagmi";
import { sepolia } from "wagmi/chains";
import {
  injected,
  metaMask,
  walletConnect,
  coinbaseWallet,
} from "wagmi/connectors";

// Configuration des chaînes supportées
const supportedChains = [sepolia];
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;

// Créer la configuration
export const config = createConfig({
  chains: supportedChains,
  connectors: [
    injected({ target: "metaMask" }), // ✅ Alternative pour MetaMask
    metaMask(), // ✅ Connecteur MetaMask officiel
    walletConnect({
      projectId: projectId,
    }),
    coinbaseWallet({
      appName: "CryptoPayment",
    }),
  ],
  transports: {
    [sepolia.id]: http(
      import.meta.env.VITE_SEPOLIA_RPC_URL ||
        import.meta.env.VITE_RPC_URL ||
        "https://ethereum-sepolia-rpc.publicnode.com",
    ),
  },
});

export const queryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
};
