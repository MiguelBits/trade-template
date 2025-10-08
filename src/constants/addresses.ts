import { Address } from "viem";
import { DEFAULT_CHAIN_ID } from "./default-chain-id";

// Base chain addresses
const BASE_ADDRESSES = {
    WETH: "0x4200000000000000000000000000000000000006" as Address,
    USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as Address,
    ALGEBRA_ROUTER: "0x0000000000000000000000000000000000000000" as Address, // Replace with actual
    VOTER: "0x0000000000000000000000000000000000000000" as Address, // Replace with actual
};

// Citrea Localhost addresses (testnet)
const CITREA_ADDRESSES = {
    WETH: "0x8d0c9d1c17aE5e40ffF9bE350f57840E9E66Cd93" as Address, // WCBTC
    USDC: "0x0000000000000000000000000000000000000000" as Address, // Replace with actual
    ALGEBRA_ROUTER: "0x0000000000000000000000000000000000000000" as Address, // Replace with actual
    VOTER: "0x0000000000000000000000000000000000000000" as Address, // Replace with actual
};

// Select addresses based on chain
const ADDRESSES = DEFAULT_CHAIN_ID === 5115 ? CITREA_ADDRESSES : BASE_ADDRESSES;

// Export addresses
export const WETH = ADDRESSES.WETH;
export const newWETH = ADDRESSES.WETH;
export const USDC = ADDRESSES.USDC;
export const ALGEBRA_ROUTER = ADDRESSES.ALGEBRA_ROUTER;
export const VOTER = ADDRESSES.VOTER;

// Additional token addresses (placeholder - update with actual addresses)
export const TFY = "0x0000000000000000000000000000000000000000" as Address;
export const TFY_SEPOLIA = "0x0000000000000000000000000000000000000000" as Address;
export const O33 = "0x0000000000000000000000000000000000000000" as Address;
export const ZNT = "0x0000000000000000000000000000000000000000" as Address;
export const ZNT_TOKEN_SEPOLIA = "0x0000000000000000000000000000000000000000" as Address;
export const NUSD_TOKEN_SEPOLIA = "0x0000000000000000000000000000000000000000" as Address;
