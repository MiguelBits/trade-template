import { defineChain } from "@reown/appkit/networks";

export const localhostChain = defineChain({
    id: 5115,
    caipNetworkId: "eip155:5115",
    chainNamespace: "eip155",
    name: "Citrea Testnet",
    nativeCurrency: {
        name: "cBTC",
        symbol: "cBTC",
        decimals: 18,
    },
    rpcUrls: {
        default: {
            http: ["https://rpc.testnet.citrea.xyz"],
            webSocket: ["wss://citrea-testnet.blastapi.io/d7332cca-07aa-408f-ab97-75df81b33188"],
        },
        public: {
            http: ["https://rpc.testnet.citrea.xyz"],
            webSocket: ["wss://citrea-testnet.blastapi.io/d7332cca-07aa-408f-ab97-75df81b33188"],
        },
    },
    blockExplorers: {
        default: {
            name: "Citrea Explorer",
            url: "https://explorer.testnet.citrea.xyz",
        },
    },
    contracts: {
        multicall3: {
            address: "0xcA11bde05977b3631167028862bE2a173976CA11",
            blockCreated: 398033, // Block number where the contract was deployed
        },
    },
});
