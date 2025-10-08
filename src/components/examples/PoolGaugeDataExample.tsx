import React, { useState } from 'react';
import { Address } from 'viem';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { usePoolGaugeData } from '@/hooks/vote';

/**
 * Example component showing how to use the usePoolGaugeData hook
 */
export const PoolGaugeDataExample = () => {
  const [gaugeAddress, setGaugeAddress] = useState<Address | undefined>(undefined);

  // Use the poolGaugeData hook to fetch data for the gauge
  const { 
    data, 
    isLoading, 
    error, 
    refreshData 
  } = usePoolGaugeData(gaugeAddress);

  // Handle address input
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only set the address if it's a valid Ethereum address
    if (!value || value.match(/^0x[a-fA-F0-9]{40}$/)) {
      setGaugeAddress(value as Address);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <Input
          placeholder="Enter gauge address (0x...)"
          value={gaugeAddress || ''}
          onChange={handleAddressChange}
          className="flex-1"
        />
        <Button
          variant="outline"
          onClick={() => refreshData()}
          disabled={isLoading || !gaugeAddress}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pool & Gauge Data</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <p>Loading pool data...</p>
              <div className="h-4 bg-gray-200 animate-pulse rounded" />
              <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
              <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2" />
            </div>
          ) : error ? (
            <div className="text-red-500">
              <p>Error: {error.message}</p>
            </div>
          ) : !data ? (
            <p>Enter a gauge address to view pool data</p>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold">{data.pair}</h3>
                <div className="text-sm text-gray-500">
                  <div>Pool: {data.poolAddress}</div>
                  <div>Gauge: {data.gaugeAddress}</div>
                  <div>Status: {data.isAlive ? 'Active' : 'Inactive'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-100 p-3 rounded dark:bg-gray-800">
                  <p className="text-sm text-gray-500">TVL</p>
                  <p className="text-lg font-medium">{data.tvl}</p>
                </div>
                <div className="bg-gray-100 p-3 rounded dark:bg-gray-800">
                  <p className="text-sm text-gray-500">APR</p>
                  <p className="text-lg font-medium">{data.apr}</p>
                </div>
                {data.maxApr && (
                  <div className="bg-gray-100 p-3 rounded dark:bg-gray-800">
                    <p className="text-sm text-gray-500">Max APR</p>
                    <p className="text-lg font-medium">{data.maxApr}</p>
                  </div>
                )}
                {data.farmApr && (
                  <div className="bg-gray-100 p-3 rounded dark:bg-gray-800">
                    <p className="text-sm text-gray-500">Farm APR</p>
                    <p className="text-lg font-medium">{data.farmApr}</p>
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-medium mb-2">Token Pair</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-100 p-3 rounded dark:bg-gray-800">
                    <p className="text-sm text-gray-500">{data.token0.symbol}</p>
                    <p className="text-xs text-gray-400 truncate">{data.token0.address}</p>
                  </div>
                  <div className="bg-gray-100 p-3 rounded dark:bg-gray-800">
                    <p className="text-sm text-gray-500">{data.token1.symbol}</p>
                    <p className="text-xs text-gray-400 truncate">{data.token1.address}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PoolGaugeDataExample; 