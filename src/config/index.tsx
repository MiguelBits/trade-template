import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { localhostChain } from "./chains.tsx";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { createStorage, cookieStorage } from "wagmi";

// Get projectId from https://cloud.reown.com
export const projectId = import.meta.env.VITE_PROJECT_ID;

if (!projectId) {
    throw new Error("Project ID is not defined");
}

export const metadata = {
    name: "satsuma",
    description: "AppKit Example",
    url: typeof window !== "undefined" ? window.location.origin : "https://reown.com", // Use current origin or fallback
    icons: ["https://avatars.githubusercontent.com/u/179229932"],
};

// for custom networks visit -> https://docs.reown.com/appkit/react/core/custom-networks
export const networks = [localhostChain] as [AppKitNetwork, ...AppKitNetwork[]];

//Set up the Wagmi Adapter (Config) with proper storage for SSR
export const wagmiAdapter = new WagmiAdapter({
    projectId,
    networks,
    storage: createStorage({ storage: cookieStorage }),
    ssr: true,
});

export const config = wagmiAdapter.wagmiConfig;
