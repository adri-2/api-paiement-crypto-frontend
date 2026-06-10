import { WagmiProvider as WagmiProviderBase } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config, queryClientConfig } from "../config/wagmi";

const queryClient = new QueryClient(queryClientConfig);

export const WagmiProvider = ({ children }) => {
  return (
    <WagmiProviderBase config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProviderBase>
  );
};
