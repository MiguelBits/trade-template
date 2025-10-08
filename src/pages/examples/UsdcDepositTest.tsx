import { UsdcDepositExample } from "@/components/examples/UsdcDepositExample";

export default function UsdcDepositTestPage() {
    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto py-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">USDC ICHI Vault Deposit Test</h1>
                    <p className="text-muted-foreground">Test depositing USDC into ICHI vaults on Citrea testnet</p>
                </div>

                <UsdcDepositExample />

                <div className="mt-8 p-4 bg-muted rounded-lg">
                    <h3 className="font-semibold mb-2">Test Instructions:</h3>
                    <ol className="list-decimal list-inside space-y-1 text-sm">
                        <li>Make sure your wallet is connected to Citrea testnet (Chain ID: 5115)</li>
                        <li>Ensure you have USDC tokens in your wallet</li>
                        <li>Select a vault (USDC-WBTC or USDC-SUMA)</li>
                        <li>Enter the USDC amount you want to deposit</li>
                        <li>Optionally add the paired token amount</li>
                        <li>Set your preferred slippage tolerance</li>
                        <li>Click "Deposit USDC" and confirm the transaction</li>
                    </ol>
                </div>
            </div>
        </div>
    );
}
