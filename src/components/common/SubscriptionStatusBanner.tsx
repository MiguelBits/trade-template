import { ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UserSubscriptionStatus } from '@/types/api'; // Assuming this type is correct

interface SubscriptionStatusBannerProps {
  subscriptionStatus: UserSubscriptionStatus | null | undefined;
  isLoading: boolean;
  error: Error | null;
  isAuthenticated: boolean;
}

const SubscriptionStatusBanner = ({
  subscriptionStatus,
  isLoading,
  error,
  isAuthenticated,
}: SubscriptionStatusBannerProps) => {
  return (
    <Card className="mb-6 bg-zinc-900 border-zinc-800/60 shadow-md max-w-lg"> {/* Made it narrower with max-w-lg, and adjusted mb */}
      <CardContent className="p-3">
        <div className="flex items-center space-x-3">
          <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0" />
          {isLoading ? (
            <Skeleton className="h-5 w-48" />
          ) : error ? (
            <p className="text-sm text-red-400">Error loading subscription status</p>
          ) : !isAuthenticated ? (
            <p className="text-sm text-zinc-400">Connect wallet to view status</p>
          ) : (
            <p className="text-sm text-zinc-200">
              Current Plan:{' '}
              <span className="font-semibold text-white">
                {subscriptionStatus?.currentTier?.name || 'Free Tier'}
              </span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SubscriptionStatusBanner; 