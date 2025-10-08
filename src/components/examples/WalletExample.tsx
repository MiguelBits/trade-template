import { useAccount, useBalance, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther } from "viem";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";

/**
 * Example component showing how to interact with wallets and smart contracts
 * This demonstrates common patterns for Web3 development
 */
export default function WalletExample() {
    const { address, isConnected, chain } = useAccount();
    const { data: balance } = useBalance({ address });
    const [recipientAddress, setRecipientAddress] = useState("");

    // Example: Reading from a smart contract
    // Uncomment and replace with your contract details
    /*
    const { data: contractData, isLoading: isReading } = useReadContract({
        address: '0xYourContractAddress',
        abi: yourContractAbi,
        functionName: 'balanceOf',
        args: [address],
    });
    */

    // Example: Writing to a smart contract
    const { writeContract, data: hash, isPending } = useWriteContract();

    // Wait for transaction confirmation
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    // Example function to send native token
    const handleSendTransaction = () => {
        if (!recipientAddress) {
            alert("Please enter a recipient address");
            return;
        }

        try {
            // Example: Sending 0.001 ETH
            writeContract({
                address: recipientAddress as `0x${string}`,
                abi: [], // For native transfers, no ABI needed
                functionName: "transfer",
                value: parseEther("0.001"),
            });
        } catch (error) {
            console.error("Transaction error:", error);
        }
    };

    // Example: Calling a smart contract function
    /*
    const handleContractWrite = () => {
        writeContract({
            address: '0xYourContractAddress',
            abi: yourContractAbi,
            functionName: 'yourFunction',
            args: [arg1, arg2],
        });
    };
    */

    if (!isConnected) {
        return (
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Wallet Not Connected</CardTitle>
                    <CardDescription>Please connect your wallet to see this example</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-center">
                        <appkit-button />
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Account Information */}
            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>Your connected wallet details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4">
                        <div className="flex justify-between items-center p-3 bg-zinc-900 rounded-lg">
                            <span className="text-sm text-muted-foreground">Address:</span>
                            <span className="text-sm font-mono">
                                {address?.slice(0, 6)}...{address?.slice(-4)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-zinc-900 rounded-lg">
                            <span className="text-sm text-muted-foreground">Chain:</span>
                            <span className="text-sm">{chain?.name || "Unknown"}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-zinc-900 rounded-lg">
                            <span className="text-sm text-muted-foreground">Balance:</span>
                            <span className="text-sm">
                                {balance ? `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}` : "Loading..."}
                            </span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Reading Contract Example */}
            <Card>
                <CardHeader>
                    <CardTitle>Reading from Smart Contracts</CardTitle>
                    <CardDescription>Example of reading data from a smart contract</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            To read from a smart contract, uncomment the useReadContract hook above and provide:
                        </p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2">
                            <li>Contract address</li>
                            <li>Contract ABI</li>
                            <li>Function name to call</li>
                            <li>Arguments (if any)</li>
                        </ul>
                        <pre className="bg-zinc-900 p-4 rounded-lg text-xs overflow-x-auto">
                            {`const { data } = useReadContract({
  address: '0x...',
  abi: contractAbi,
  functionName: 'balanceOf',
  args: [address],
})`}
                        </pre>
                    </div>
                </CardContent>
            </Card>

            {/* Writing to Contract Example */}
            <Card>
                <CardHeader>
                    <CardTitle>Writing to Smart Contracts</CardTitle>
                    <CardDescription>Example of sending transactions to a smart contract</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Recipient Address (for demo):</label>
                            <input
                                type="text"
                                value={recipientAddress}
                                onChange={(e) => setRecipientAddress(e.target.value)}
                                placeholder="0x..."
                                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm"
                            />
                        </div>

                        <Button onClick={handleSendTransaction} disabled={isPending || isConfirming} className="w-full">
                            {isPending ? "Requesting..." : isConfirming ? "Confirming..." : isSuccess ? "Success!" : "Send 0.001 ETH (Demo)"}
                        </Button>

                        {hash && (
                            <div className="p-3 bg-zinc-900 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Transaction Hash:</p>
                                <p className="text-xs font-mono break-all">{hash}</p>
                            </div>
                        )}

                        <div className="mt-6">
                            <p className="text-sm text-muted-foreground mb-2">To interact with your own smart contracts:</p>
                            <pre className="bg-zinc-900 p-4 rounded-lg text-xs overflow-x-auto">
                                {`const { writeContract } = useWriteContract()

writeContract({
  address: '0x...',
  abi: contractAbi,
  functionName: 'transfer',
  args: [recipient, amount],
})`}
                            </pre>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Useful Hooks Reference */}
            <Card>
                <CardHeader>
                    <CardTitle>Useful Wagmi Hooks</CardTitle>
                    <CardDescription>Common hooks for Web3 development</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3 text-sm">
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useAccount()</code>
                            <p className="text-muted-foreground mt-1">Get connected wallet address and connection status</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useBalance()</code>
                            <p className="text-muted-foreground mt-1">Get native token balance of an address</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useReadContract()</code>
                            <p className="text-muted-foreground mt-1">Read data from smart contracts</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useWriteContract()</code>
                            <p className="text-muted-foreground mt-1">Write data to smart contracts</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useWaitForTransactionReceipt()</code>
                            <p className="text-muted-foreground mt-1">Wait for transaction confirmation</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useBlockNumber()</code>
                            <p className="text-muted-foreground mt-1">Get current block number</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useChainId()</code>
                            <p className="text-muted-foreground mt-1">Get current chain ID</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded-lg">
                            <code className="text-primary">useSwitchChain()</code>
                            <p className="text-muted-foreground mt-1">Switch between networks</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
