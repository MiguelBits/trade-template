import { useAccount } from "wagmi";
import { useUserSubscriptionStatus } from "@/hooks/subscription/useUserSubscriptionStatus";

// Debug logging function specific to this hook
function debug(...args: any[]) {
    if (process.env.NODE_ENV === "development") {
        console.log("[useSponsoredTransactionOptions]", ...args);
    }
}

// Structure for Pimlico paymaster context, confirmed from Pimlico team conversation
// interface PimlicoPaymasterContext { // No longer directly constructing this here
//     sponsorshipPolicyId: string;
// }

interface UseSponsoredTransactionOptionsArgs {
    sponsorshipPolicyId?: string;
    // entryPointAddress?: Hex; // No longer preparing EIP-7702 auth here
}

// Eip7702AuthSignature is removed as this hook will no longer generate it.
// export interface Eip7702AuthSignature { ... }

interface UseSponsoredTransactionOptionsOutput {
    sponsorshipPolicyIdToUse?: string;
    // eip7702Auth?: Eip7702AuthSignature; // Removed
    // isLoadingEip7702Auth: boolean; // Removed
    isLoadingSubscription: boolean;
    // eip7702AuthError: Error | null; // Removed
    subscriptionError: Error | null;
}

export const useSponsoredTransactionOptions = () => {
    const { address, isConnected } = useAccount();
    const { data: subscriptionStatus, isLoading: isLoadingSubscription, error: subscriptionError } = useUserSubscriptionStatus();

    // const [eip7702Auth, setEip7702Auth] = useState<Eip7702AuthSignature | undefined>(undefined); // Removed
    // const [isLoadingEip7702Auth, setIsLoadingEip7702Auth] = useState(false); // Removed
    // const [eip7702AuthError, setEip7702AuthError] = useState<Error | null>(null); // Removed

    const sponsorshipPolicyIdToUse = subscriptionStatus?.sponsorshipPolicyId;

    // The entire useEffect for prepareEip7702Auth is removed as this hook's
    // responsibility is now only to determine the sponsorshipPolicyId.

    return {
        sponsorshipPolicyIdToUse,
        // eip7702Auth: undefined, // Explicitly undefined or remove property
        // isLoadingEip7702Auth: false,
        isLoadingSubscription,
        // eip7702AuthError: null,
        subscriptionError,
    };
};
