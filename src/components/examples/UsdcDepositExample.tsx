"use client";

import React, { useState } from "react";
import { useIchiDeposit } from "@/hooks/ichi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, DollarSign, Bitcoin, Coins } from "lucide-react";

// USDC vault addresses from ICHI deployment
const USDC_VAULTS = [
    {
        address: "0x37b9f4994928Ca0A4a98c85ed5Ad5335B2C47B33" as const,
        name: "USDC-WCBTC",
        description: "USDC paired with WCBTC",
        icon: Bitcoin,
    },
    {
        address: "0xf04462C7ce97fF4d38540e3F1ae729113EE88cBc" as const,
        name: "USDC-SUMA",
        description: "USDC paired with SUMA",
        icon: Coins,
    },
    {
        address: "0xDF60dFce3c70929D2DF01F16ECb84F201b3b9CD7" as const,
        name: "ZNT-USDC",
        description: "ZNT paired with USDC",
        icon: Coins,
    },
    {
        address: "0xd861F0Ba11593a208F1Ab1c70B431bCfBF7FDbD3" as const,
        name: "USDC-ZNT",
        description: "USDC paired with ZNT",
        icon: Coins,
    },
    {
        address: "0x4D278C884ff8e45503eF5b7514741e706d80BFa8" as const,
        name: "USDC-NUSD",
        description: "USDC paired with NUSD",
        icon: Coins,
    },
    {
        address: "0xdaeeA4De0e12b9167b220e816911caF1377A256e" as const,
        name: "NUSD-USDC",
        description: "NUSD paired with USDC",
        icon: Coins,
    },
    {
        address: "0xE0f3440679e49320ca3cA140d43362D938b12486" as const,
        name: "wcBTC-NUSD",
        description: "wcBTC paired with NUSD",
        icon: Bitcoin,
    },
    {
        address: "0xCD5729C7278B22F05b3f82c8A398571C05102c3A" as const,
        name: "NUSD-wcBTC",
        description: "NUSD paired with wcBTC",
        icon: Bitcoin,
    },
];

export function UsdcDepositExample() {
    const [selectedVault, setSelectedVault] = useState(USDC_VAULTS[0]);
    const [usdcAmount, setUsdcAmount] = useState("");
    const [token1Amount, setToken1Amount] = useState("");
    const [slippage, setSlippage] = useState("0.5");

    // Use the ICHI deposit hook
    const { deposit, loading, error, vaultInfo } = useIchiDeposit(selectedVault.address);

    const handleDeposit = async () => {
        if (!usdcAmount || parseFloat(usdcAmount) <= 0) {
            alert("Please enter a valid USDC amount");
            return;
        }

        try {
            const result = await deposit(
                usdcAmount, // USDC amount
                token1Amount || "0", // Token1 amount (WBTC or SUMA)
                parseFloat(slippage), // Slippage tolerance
            );

            if (result) {
                alert("Deposit successful! Check your wallet for the transaction.");
                // Reset form
                setUsdcAmount("");
                setToken1Amount("");
            }
        } catch (err) {
            console.error("Deposit failed:", err);
        }
    };

    const isDepositDisabled = !usdcAmount || parseFloat(usdcAmount) <= 0 || loading;

    return (
        <div className="max-w-2xl mx-auto p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        USDC ICHI Vault Deposits
                    </CardTitle>
                    <CardDescription>Deposit USDC into ICHI vaults on Citrea testnet</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Vault Selection */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Select Vault</label>
                        <div className="grid grid-cols-2 gap-2">
                            {USDC_VAULTS.map((vault) => {
                                const Icon = vault.icon;
                                return (
                                    <Button
                                        key={vault.address}
                                        variant={selectedVault.address === vault.address ? "default" : "outline"}
                                        onClick={() => setSelectedVault(vault)}
                                        className="justify-start"
                                    >
                                        <Icon className="h-4 w-4 mr-2" />
                                        {vault.name}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Vault Info */}
                    {vaultInfo && (
                        <Alert>
                            <AlertDescription>
                                <strong>Vault Info:</strong> {selectedVault.description}
                                <br />
                                <strong>Token A:</strong> {vaultInfo.tokenA}
                                <br />
                                <strong>Token B:</strong> {vaultInfo.tokenB}
                                <br />
                                <strong>USDC Deposits:</strong> {vaultInfo.allowTokenA ? "✅ Allowed" : "❌ Not Allowed"}
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* USDC Amount Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">USDC Amount</label>
                        <Input
                            type="number"
                            placeholder="Enter USDC amount (e.g., 100)"
                            value={usdcAmount}
                            onChange={(e) => setUsdcAmount(e.target.value)}
                            step="0.01"
                            min="0"
                        />
                    </div>

                    {/* Token1 Amount Input (Optional) */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            {selectedVault.name === "USDC-WBTC" ? "WBTC Amount (Optional)" : "SUMA Amount (Optional)"}
                        </label>
                        <Input
                            type="number"
                            placeholder={`Enter ${selectedVault.name === "USDC-WBTC" ? "WBTC" : "SUMA"} amount`}
                            value={token1Amount}
                            onChange={(e) => setToken1Amount(e.target.value)}
                            step={selectedVault.name === "USDC-WBTC" ? "0.000001" : "1"}
                            min="0"
                        />
                        <p className="text-xs text-muted-foreground">Leave empty to deposit USDC only</p>
                    </div>

                    {/* Slippage Input */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Slippage Tolerance (%)</label>
                        <Input
                            type="number"
                            placeholder="0.5"
                            value={slippage}
                            onChange={(e) => setSlippage(e.target.value)}
                            step="0.1"
                            min="0.1"
                            max="10"
                        />
                    </div>

                    {/* Error Display */}
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {/* Deposit Button */}
                    <Button onClick={handleDeposit} disabled={isDepositDisabled} className="w-full" size="lg">
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Depositing...
                            </>
                        ) : (
                            <>
                                <DollarSign className="h-4 w-4 mr-2" />
                                Deposit USDC
                            </>
                        )}
                    </Button>

                    {/* Instructions */}
                    <Alert>
                        <AlertDescription>
                            <strong>Instructions:</strong>
                            <br />
                            1. Make sure you have USDC tokens in your wallet
                            <br />
                            2. Connect your wallet to Citrea testnet
                            <br />
                            3. Enter the USDC amount you want to deposit
                            <br />
                            4. Optionally add the paired token for better liquidity
                            <br />
                            5. Click "Deposit USDC" and confirm the transaction
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        </div>
    );
}
