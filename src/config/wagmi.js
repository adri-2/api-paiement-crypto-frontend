import { createConfig, http } from "wagmi";
import { mainnet, sepolia, hardhat } from "wagmi/chains";
import {
  injected,
  metaMask,
  walletConnect,
  coinbaseWallet,
} from "wagmi/connectors";

// Configuration des chaînes supportées
const supportedChains = [mainnet, sepolia, hardhat];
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
    [mainnet.id]: http(),
    [sepolia.id]: http(
      "https://sepolia.infura.io/v3/2908eac17cbe4bdc8ae9214bec039bd0",
    ),
    [hardhat.id]: http("http://localhost:8545"),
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
