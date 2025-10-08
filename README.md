# Web3 DApp Template

A production-ready template for building Web3 decentralized applications with React, TypeScript, and modern wallet connectivity. This template was derived from a full-featured DeFi application and maintains the same architectural patterns.

## Quick Navigation

- [Quick Start](#quick-start)
- [Features](#features)
- [Project Structure](#project-structure)
- [Building Your DApp](#building-your-dapp)
- [Architecture Reference](#architecture-reference) - **Complete patterns from original DeFi app**
- [What Was Removed](#what-was-removed) - Understand what was cleaned
- [Tech Stack](#tech-stack)

---

## Features

- ✅ **Wallet Connection** - Reown AppKit (WalletConnect) + Wagmi v2
- ✅ **Smart Contract Integration** - Viem for Ethereum interactions
- ✅ **UI Components** - Radix UI + Tailwind CSS + shadcn/ui
- ✅ **Routing** - React Router v6
- ✅ **Data Fetching** - TanStack Query (React Query)
- ✅ **State Management** - Zustand
- ✅ **Charts** - TradingView Charting Library integration
- ✅ **Transaction Tracking** - Built-in pending transaction management
- ✅ **TypeScript** - Full type safety
- ✅ **Error Handling** - Error boundaries and toast notifications
- ✅ **Responsive Design** - Mobile-friendly

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file:

```env
VITE_PROJECT_ID=your_reown_project_id
```

Get your Project ID from [Reown Cloud](https://cloud.reown.com)

### 3. Configure Network

Edit `src/config/chains.tsx`:

```typescript
import { mainnet, polygon, arbitrum } from "@reown/appkit/networks";
export const networks = [mainnet, polygon, arbitrum];
```

### 4. Start Development

```bash
npm run dev
```

Visit http://localhost:5173

---

## Project Structure

```
src/
├── abis/                    # Smart contract ABIs (empty, ready for your contracts)
├── charting_library/        # TradingView charts (~1700 files)
├── components/
│   ├── common/              # Reusable components (~60 files)
│   ├── ui/                  # UI library components (~45 files)
│   └── examples/            # Example components
├── config/
│   ├── index.tsx            # Wagmi & AppKit configuration
│   └── chains.tsx           # Network configurations
├── hooks/
│   └── common/              # Reusable hooks (~20 files)
├── pages/
│   ├── Home/                # Landing page
│   ├── About.tsx
│   ├── PrivacyPolicy.tsx
│   ├── TermsOfService.tsx
│   └── Page404/
├── state/
│   └── pendingTransactionsStore.ts  # Transaction tracking
├── types/                   # Empty, ready for your types
├── utils/
│   └── common/              # Utility functions
├── App.tsx                  # Root app with providers
└── main.tsx                 # Entry point & routing
```

---

## Building Your DApp

### Quick Example: Adding a Staking Feature

#### 1. Add Contract ABI

```typescript
// src/abis/stakingContract.ts
export const stakingAbi = [
    {
        inputs: [{ name: "amount", type: "uint256" }],
        name: "stake",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ name: "account", type: "address" }],
        name: "balanceOf",
        outputs: [{ name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function",
    },
] as const;
```

#### 2. Add Contract Address

```typescript
// src/constants/addresses.ts
export const STAKING_CONTRACT = "0x..." as const;
```

#### 3. Create Hooks

```typescript
// src/hooks/staking/useStakedBalance.ts
import { useReadContract } from "wagmi";
import { stakingAbi } from "@/abis/stakingContract";
import { STAKING_CONTRACT } from "@/constants/addresses";

export function useStakedBalance(userAddress?: Address) {
    const { data: balance, isLoading } = useReadContract({
        address: STAKING_CONTRACT,
        abi: stakingAbi,
        functionName: "balanceOf",
        args: userAddress ? [userAddress] : undefined,
        query: {
            enabled: !!userAddress,
            refetchInterval: 10000,
        },
    });

    return { balance, isLoading };
}

// src/hooks/staking/useStake.ts
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";

export function useStake() {
    const { writeContract, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const stake = async (amount: bigint) => {
        await writeContract({
            address: STAKING_CONTRACT,
            abi: stakingAbi,
            functionName: "stake",
            args: [amount],
        });
    };

    return { stake, isPending: isPending || isConfirming, isSuccess, hash };
}
```

#### 4. Create Component

```typescript
// src/components/staking/StakeWidget.tsx
import { useState } from "react";
import { parseUnits, formatUnits } from "viem";
import { useAccount } from "wagmi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStakedBalance } from "@/hooks/staking/useStakedBalance";
import { useStake } from "@/hooks/staking/useStake";

export function StakeWidget() {
    const [amount, setAmount] = useState("");
    const { address } = useAccount();
    const { balance: stakedBalance } = useStakedBalance(address);
    const { stake, isPending } = useStake();

    const handleStake = async () => {
        if (!amount) return;
        await stake(parseUnits(amount, 18));
        setAmount("");
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Stake Tokens</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Input
                    type="number"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />
                <Button onClick={handleStake} disabled={isPending} className="w-full">
                    {isPending ? "Staking..." : "Stake"}
                </Button>
                <div>
                    <p className="text-sm text-muted-foreground">Your Staked</p>
                    <p className="text-lg font-semibold">
                        {stakedBalance ? formatUnits(stakedBalance, 18) : "0"}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
```

#### 5. Create Page & Add Route

```typescript
// src/pages/Staking/StakingPage.tsx
import PageContainer from "@/components/common/PageContainer";
import { StakeWidget } from "@/components/staking/StakeWidget";

export default function StakingPage() {
    return (
        <PageContainer>
            <h1 className="text-4xl font-bold">Stake Tokens</h1>
            <StakeWidget />
        </PageContainer>
    );
}

// Add to src/main.tsx:
import StakingPage from "@/pages/Staking/StakingPage";

const router = createBrowserRouter([
    // ... existing routes
    {
        path: "/staking",
        element: (
            <App>
                <StakingPage />
            </App>
        ),
    },
]);
```

#### 6. Add Navigation

```typescript
// src/components/common/Navigation/index.tsx
const menuItems = [
    { title: "Home", link: "/", active: ["/"] },
    { title: "Staking", link: "/staking", active: ["/staking"] },
    { title: "About", link: "/about", active: ["/about"] },
];
```

---

## Architecture Reference

This template follows the same patterns as a production DeFi application. Use these patterns when building similar features.

### Original App Overview

The original application had:

- **Swap** - DEX trading with routing
- **Pools** - Liquidity pool management
- **Positions** - User position tracking
- **Farming** - Liquidity mining/staking
- **Voting** - Governance with vote escrow
- **Rewards** - Fee distribution and claiming
- **Charts** - TradingView price charts

### Core Architectural Patterns

#### 1. **Contract ABI Organization**

```typescript
// src/abis/index.ts
export { stakingAbi } from "./stakingContract";
export { tokenAbi } from "./token";
export { poolAbi } from "./pool";

// src/constants/addresses.ts
export const CONTRACTS = {
    STAKING: "0x..." as const,
    POOL_FACTORY: "0x..." as const,
    ROUTER: "0x..." as const,
} as const;
```

#### 2. **Hook Pattern - Read Data**

```typescript
// Pattern: useRead[Feature].ts
export function usePoolData(poolAddress: Address) {
    const { data: token0 } = useReadContract({
        address: poolAddress,
        abi: poolAbi,
        functionName: "token0",
    });

    const { data: token1 } = useReadContract({
        address: poolAddress,
        abi: poolAbi,
        functionName: "token1",
    });

    const { data: reserves } = useReadContract({
        address: poolAddress,
        abi: poolAbi,
        functionName: "getReserves",
    });

    return { token0, token1, reserves };
}
```

#### 3. **Hook Pattern - Write Data**

```typescript
// Pattern: use[Action].ts
export function useAddLiquidity() {
    const { writeContract, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    const addLiquidity = async (params: LiquidityParams) => {
        await writeContract({
            address: ROUTER_ADDRESS,
            abi: routerAbi,
            functionName: "addLiquidity",
            args: [
                {
                    token0: params.token0,
                    token1: params.token1,
                    amount0: params.amount0,
                    amount1: params.amount1,
                    recipient: params.recipient,
                    deadline: params.deadline,
                },
            ],
        });
    };

    return {
        addLiquidity,
        isPending: isPending || isConfirming,
        isSuccess,
        hash,
    };
}
```

#### 4. **Hook Composition Pattern**

Complex features compose multiple hooks:

```typescript
// Fetch user's positions with all data
export function useUserPositionsWithData(userAddress: Address) {
    // Get position IDs
    const { data: positionIds } = useReadContract({
        address: POSITION_MANAGER,
        abi: positionManagerAbi,
        functionName: "tokensOfOwner",
        args: [userAddress],
    });

    // Fetch each position's data
    const positions = positionIds?.map((id) => usePosition(id));

    // Fetch pool data for each position
    const positionsWithPools = positions?.map((pos) => {
        const pool = usePoolData(pos.poolAddress);
        return { ...pos, pool };
    });

    // Fetch unclaimed fees
    const positionsWithFees = positionsWithPools?.map((pos) => {
        const fees = usePositionFees(pos.id);
        return { ...pos, fees };
    });

    return positionsWithFees;
}
```

#### 5. **Component Pattern - Feature Widget**

```typescript
// Pattern: [Feature]Widget.tsx
export function SwapWidget() {
    // Local state
    const [inputAmount, setInputAmount] = useState("");
    const [outputAmount, setOutputAmount] = useState("");

    // Store state (if needed)
    const { inputToken, outputToken } = useSwapStore();

    // Read data
    const quote = useBestQuote(inputToken, outputToken, parseUnits(inputAmount, 18));

    // Write functions
    const { swap, isPending } = useSwap();

    // Update output when quote changes
    useEffect(() => {
        if (quote) {
            setOutputAmount(formatUnits(quote.outputAmount, outputToken.decimals));
        }
    }, [quote]);

    const handleSwap = async () => {
        await swap({
            tokenIn: inputToken.address,
            tokenOut: outputToken.address,
            amountIn: parseUnits(inputAmount, inputToken.decimals),
            amountOutMin: quote.minOutput,
        });
    };

    return (
        <Card>
            <TokenInput token={inputToken} amount={inputAmount} onChange={setInputAmount} />
            <Button onClick={handleSwap} disabled={isPending}>
                {isPending ? "Swapping..." : "Swap"}
            </Button>
            <TokenInput token={outputToken} amount={outputAmount} readOnly />
        </Card>
    );
}
```

#### 6. **State Management Pattern**

```typescript
// Pattern: [feature]Store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SwapState {
    inputToken: Token | null;
    outputToken: Token | null;
    slippage: number;
    setInputToken: (token: Token | null) => void;
    setOutputToken: (token: Token | null) => void;
    setSlippage: (slippage: number) => void;
    swapTokens: () => void;
}

export const useSwapStore = create<SwapState>()(
    persist(
        (set) => ({
            inputToken: null,
            outputToken: null,
            slippage: 0.5,
            setInputToken: (token) => set({ inputToken: token }),
            setOutputToken: (token) => set({ outputToken: token }),
            setSlippage: (slippage) => set({ slippage }),
            swapTokens: () =>
                set((state) => ({
                    inputToken: state.outputToken,
                    outputToken: state.inputToken,
                })),
        }),
        { name: "swap-settings" },
    ),
);
```

#### 7. **Type Definitions Pattern**

```typescript
// Pattern: src/types/[feature].ts
export interface Token {
    address: Address;
    symbol: string;
    name: string;
    decimals: number;
    logoURI?: string;
}

export interface Pool {
    address: Address;
    token0: Token;
    token1: Token;
    fee: number;
    liquidity: bigint;
    sqrtPriceX96: bigint;
    tick: number;
}

export interface Position {
    id: bigint;
    owner: Address;
    pool: Address;
    token0: Token;
    token1: Token;
    liquidity: bigint;
    tickLower: number;
    tickUpper: number;
    inRange: boolean;
    unclaimedFees: {
        token0: bigint;
        token1: bigint;
    };
}
```

#### 8. **Utility Functions Pattern**

```typescript
// Pattern: src/utils/common/formatters.ts
import { formatUnits } from "viem";

export function formatTokenAmount(amount: bigint, decimals: number, maxDecimals = 4): string {
    const formatted = formatUnits(amount, decimals);
    const num = parseFloat(formatted);

    if (num === 0) return "0";
    if (num < 0.0001) return "< 0.0001";

    return num.toFixed(maxDecimals).replace(/\.?0+$/, "");
}

export function formatUSD(amount: number): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount);
}

export function formatPercent(value: number, decimals = 2): string {
    return `${value.toFixed(decimals)}%`;
}

export function formatAddress(address: Address): string {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
```

#### 9. **Multi-Step Transaction Pattern**

```typescript
// Example: Approve + Stake flow
export function useStakeFlow() {
    const { approve } = useApprove(TOKEN_ADDRESS, STAKING_CONTRACT);
    const { stake } = useStake();
    const { checkAllowance } = useCheckAllowance();

    const stakeWithApproval = async (amount: bigint) => {
        // Step 1: Check if approval needed
        const allowance = await checkAllowance(TOKEN_ADDRESS, STAKING_CONTRACT);

        if (allowance < amount) {
            // Step 2: Approve tokens
            await approve(amount);
        }

        // Step 3: Stake tokens
        await stake(amount);
    };

    return { stakeWithApproval };
}
```

#### 10. **Chart Integration Pattern**

```typescript
// Pattern: Using TradingView charts
import { widget } from "@/charting_library";

export function useSwapChart(containerRef: RefObject<HTMLDivElement>, symbol: string) {
    useEffect(() => {
        if (!containerRef.current) return;

        const chartWidget = new widget({
            symbol: symbol,
            datafeed: customDatafeed, // Your price data provider
            interval: "15" as ResolutionString,
            container: containerRef.current,
            library_path: "/charting_library/",
            locale: "en",
            theme: "Dark",
            autosize: true,
        });

        return () => chartWidget.remove();
    }, [symbol]);
}

// Custom datafeed for price data
export const customDatafeed = {
    onReady: (callback) => {
        setTimeout(() =>
            callback({
                supported_resolutions: ["1", "5", "15", "30", "60", "240", "1D"],
            }),
        );
    },

    resolveSymbol: async (symbolName, onSymbolResolvedCallback) => {
        const symbolInfo = {
            name: symbolName,
            ticker: symbolName,
            type: "crypto",
            session: "24x7",
            timezone: "Etc/UTC",
            pricescale: 100,
            minmov: 1,
            has_intraday: true,
            supported_resolutions: ["1", "5", "15", "30", "60", "240", "1D"],
        };
        onSymbolResolvedCallback(symbolInfo);
    },

    getBars: async (symbolInfo, resolution, periodParams, onHistoryCallback) => {
        const bars = await fetchPriceHistory(symbolInfo.name, resolution, periodParams);
        onHistoryCallback(bars, { noData: bars.length === 0 });
    },

    subscribeBars: (symbolInfo, resolution, onRealtimeCallback) => {
        // Subscribe to real-time price updates
    },
};
```

### Advanced Patterns

#### Farming/Staking Pattern

```typescript
// 1. Stake position in farming
export function useFarmStake() {
    const { writeContract } = useWriteContract();

    const stakePosition = async (positionId: bigint, incentiveKey: IncentiveKey) => {
        await writeContract({
            address: FARMING_CENTER,
            abi: farmingCenterAbi,
            functionName: "enterFarming",
            args: [incentiveKey, positionId],
        });
    };

    return { stakePosition };
}

// 2. Read farming rewards
export function useFarmingRewards(positionId: bigint, incentiveId: string) {
    const { data: rewards } = useReadContract({
        address: FARMING_CENTER,
        abi: farmingCenterAbi,
        functionName: "getRewardInfo",
        args: [incentiveId, positionId],
    });

    return rewards;
}
```

#### Vote Escrow (Governance) Pattern

```typescript
// 1. Lock tokens for voting power
export function useCreateLock() {
    const { writeContract } = useWriteContract();

    const createLock = async (amount: bigint, lockTime: number) => {
        await writeContract({
            address: VE_TOKEN_ADDRESS,
            abi: veTokenAbi,
            functionName: "createLock",
            args: [amount, lockTime],
        });
    };

    return { createLock };
}

// 2. Vote on gauges
export function useVote() {
    const { writeContract } = useWriteContract();

    const vote = async (gaugeAddresses: Address[], weights: bigint[]) => {
        await writeContract({
            address: VOTER_ADDRESS,
            abi: voterAbi,
            functionName: "vote",
            args: [gaugeAddresses, weights],
        });
    };

    return { vote };
}
```

#### Rewards Claiming Pattern

```typescript
// Claim rewards from multiple pools
export function useClaimRewards() {
    const { writeContract } = useWriteContract();

    const claimRewards = async (poolAddresses: Address[]) => {
        await writeContract({
            address: FEE_DISTRIBUTOR,
            abi: feeDistributorAbi,
            functionName: "claimMany",
            args: [poolAddresses],
        });
    };

    return { claimRewards };
}

// Read unclaimed rewards
export function useUnclaimedRewards(userAddress: Address) {
    const pools = useUserPools(userAddress);

    const rewards = pools.map((pool) => {
        const { data: amount } = useReadContract({
            address: FEE_DISTRIBUTOR,
            abi: feeDistributorAbi,
            functionName: "claimable",
            args: [userAddress, pool.address],
        });
        return { pool, amount };
    });

    return rewards;
}
```

### Best Practices

#### 1. Always Check Wallet Connection

```typescript
function MyComponent() {
    const { address, isConnected } = useAccount();

    if (!isConnected) {
        return (
            <Card>
                <CardContent>
                    <p>Please connect wallet</p>
                    <appkit-button />
                </CardContent>
            </Card>
        );
    }

    return <YourFeature />;
}
```

#### 2. Handle All States

```typescript
function DataComponent() {
    const { data, isLoading, error } = useReadContract({...});

    if (isLoading) return <Skeleton />;
    if (error) return <ErrorMessage error={error} />;
    if (!data) return <EmptyState />;

    return <DisplayData data={data} />;
}
```

#### 3. Track Transactions

```typescript
function TransactionButton() {
    const { writeContract, data: hash } = useWriteContract();
    const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash });
    const { addTransaction } = usePendingTransactionsStore();

    const handleClick = async () => {
        const hash = await writeContract({...});
        addTransaction(address!, hash, {
            description: "Staking tokens",
            timestamp: Date.now(),
            loading: true,
        });
    };

    return <Button onClick={handleClick}>Submit</Button>;
}
```

#### 4. Optimize Re-renders

```typescript
const memoizedValue = useMemo(() => expensiveCalculation(data), [data]);
const memoizedCallback = useCallback(() => handleAction(), [dependency]);
```

#### 5. Use Error Boundaries

```typescript
<ErrorBoundary fallback={<ErrorFallback />}>
    <YourComponent />
</ErrorBoundary>
```

---

## What Was Removed

### Removed (~400 files)

- **Hooks** (~110 files): farming, ichi, pools, positions, rewards, stake, swap, vote
- **Pages** (~90 files): Bridge, CreatePool, Dashboard, Docs, Earn, Incentives, LaunchBapp, Pools, Stake, Swap, Vote
- **Components** (~80 files): create-pool, create-position, farming, pool, position, swap, vote
- **ABIs** (~30 files): All DeFi protocol ABIs (ready for your contracts)
- **State** (7 files): DeFi-specific stores (kept transaction store)
- **Utils** (~20 files): DeFi-specific utilities
- **Types** (15 files): DeFi-specific types (ready for your types)
- **Constants** (6 files): DeFi addresses and configs
- **Documentation** (60+ files): Old guides and dev logs

### Kept (~300 core files + 3400 chart files)

- ✅ Wallet connection infrastructure
- ✅ UI component library (~45 components)
- ✅ Common components (~60 components)
- ✅ Common hooks (~20 hooks)
- ✅ TradingView charts (full library)
- ✅ Transaction tracking
- ✅ Error boundaries & toast notifications
- ✅ All utilities (formatters, calculations, type guards)

---

## Building Complex Features

### Example: DEX Trading Platform

To build a DEX similar to the original app:

1. **Add Router Contract ABI**

    ```typescript
    // src/abis/router.ts
    export const routerAbi = [...]
    ```

2. **Create Swap Hooks**

    ```typescript
    // src/hooks/swap/useBestTrade.ts - Find best route
    // src/hooks/swap/useSwap.ts - Execute swap
    // src/hooks/swap/useSwapQuote.ts - Get quote
    ```

3. **Create Token Selection**

    ```typescript
    // src/components/swap/TokenSelect.tsx
    // src/hooks/tokens/useTokenList.ts
    ```

4. **Create Swap Widget**

    ```typescript
    // src/components/swap/SwapWidget.tsx
    ```

5. **Add Swap Page**

    ```typescript
    // src/pages/Swap/SwapPage.tsx
    ```

6. **Add Chart Integration**
    ```typescript
    // src/components/swap/SwapChart.tsx - TradingView integration
    ```

### Example: Liquidity Pool Management

1. **Add Pool Factory & Position Manager ABIs**
2. **Create Pool Hooks**
    - `usePoolsList.ts` - List all pools
    - `usePoolData.ts` - Get pool details
    - `usePoolAPR.ts` - Calculate APR
3. **Create Position Hooks**
    - `usePositions.ts` - User positions
    - `useAddLiquidity.ts` - Add liquidity
    - `useRemoveLiquidity.ts` - Remove liquidity
    - `useCollectFees.ts` - Collect fees
4. **Create Components**
    - `PoolCard.tsx` - Display pool
    - `PositionCard.tsx` - Display position
    - `AddLiquidityForm.tsx` - Add liquidity UI
5. **Create Pages**
    - `PoolsPage.tsx` - List pools
    - `PoolPage.tsx` - Pool details
    - `AddLiquidityPage.tsx` - Add liquidity

---

## Prompting Guide for AI

To rebuild similar features using AI prompts, structure your requests like this:

### Pattern 1: Adding a Contract Feature

```
Create a staking feature with:
1. Contract ABI in src/abis/stakingContract.ts with stake(), unstake(), balanceOf(), earned() functions
2. Contract address constant in src/constants/addresses.ts
3. Read hooks in src/hooks/staking/:
   - useStakedBalance.ts (read balanceOf)
   - useEarnedRewards.ts (read earned)
4. Write hooks in src/hooks/staking/:
   - useStake.ts (stake tokens)
   - useUnstake.ts (unstake tokens)
5. Component src/components/staking/StakeWidget.tsx with input, stake button, stats
6. Page src/pages/Staking/StakingPage.tsx
7. Add route in src/main.tsx
8. Add navigation link in src/components/common/Navigation/index.tsx

Use the patterns from this README's Architecture Reference section.
```

### Pattern 2: Adding Complex Multi-Step Features

```
Create a liquidity provision feature following the Architecture Reference:
1. ABIs for PoolFactory and PositionManager
2. Addresses in constants
3. Hooks pattern:
   - Read: usePoolData, useUserPositions, usePositionFees
   - Write: useAddLiquidity, useRemoveLiquidity, useCollectFees
   - Composed: usePositionsWithData (combines multiple hooks)
4. Components:
   - PoolCard (display pool with APR)
   - PositionCard (display position with fees)
   - AddLiquidityForm (multi-step with approval)
5. State management with Zustand for liquidity form state
6. Types for Pool, Position, LiquidityParams
7. Pages for pools list, pool details, add liquidity
8. Routing and navigation

Follow the multi-step transaction pattern for approve + addLiquidity flow.
```

### Pattern 3: Migration from Similar Projects

```
I have a DeFi app with these features: [list features]

Migrate it to this template by:
1. Extracting all contract ABIs to src/abis/
2. Moving addresses to src/constants/addresses.ts
3. Converting hooks to follow the patterns in Architecture Reference:
   - useRead[Feature] for reading data
   - use[Action] for writing data
   - Composed hooks for complex data fetching
4. Converting components to use template's UI library
5. Creating pages following the template structure
6. Setting up routing and navigation
7. Using pendingTransactionsStore for transaction tracking

Maintain the same folder structure as shown in Architecture Reference.
```

---

## Available Scripts

```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

---

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Wagmi v2** - Ethereum React hooks
- **Viem** - Ethereum interactions
- **Reown AppKit** - Wallet connection
- **TanStack Query** - Data fetching & caching
- **Zustand** - State management
- **React Router v6** - Routing
- **Tailwind CSS** - Styling
- **Radix UI** - UI primitives
- **TradingView** - Chart library

---

## Additional Resources

- **QUICKSTART.md** - 5-minute setup guide
- **SETUP_COMMANDS.md** - All commands reference
- Example route: `/examples/wallet` - Interactive wallet examples

---

## Can This README Build a Project from Scratch?

**Yes**, this README contains everything needed to rebuild a DeFi app from scratch:

### ✅ What's Covered

1. **Exact Folder Structure** - Shows where every file goes
2. **ABI Organization** - How to structure contract ABIs
3. **Address Constants** - How to organize contract addresses
4. **Hook Patterns** - Read, write, and composed hooks
5. **Component Patterns** - Feature widgets and cards
6. **State Management** - Zustand patterns
7. **Type Definitions** - Interface patterns
8. **Utilities** - Formatter and helper patterns
9. **Multi-Step Transactions** - Approve + action flows
10. **Chart Integration** - TradingView setup
11. **Advanced Patterns** - Farming, voting, rewards
12. **Best Practices** - Error handling, loading states, wallet checks
13. **Prompt Templates** - How to ask AI to build features

### 📋 To Build a DeFi App from This Template

1. **Copy the patterns** from Architecture Reference
2. **Use the prompting guide** to ask AI to implement features
3. **Follow the exact structure** shown in examples
4. **Reference original patterns** for complex features

The README now serves as a complete specification that can be used with AI prompts to recreate a full DeFi application while maintaining the same structure and patterns as the original.

---

**Built for the Web3 community** - Ready to build!
