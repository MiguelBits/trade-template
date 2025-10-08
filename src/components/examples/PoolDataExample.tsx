import React, { useState } from 'react';
import { usePoolData, usePoolsData } from '@/hooks/pools';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RefreshCw, Search } from 'lucide-react';

export const PoolDataExample = () => {
  const [poolId, setPoolId] = useState<string | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Use the pool data hook for a single pool
  const poolData = usePoolData(poolId);
  
  // Use the pools data hook for multiple pools
  const { 
    pools, 
    getPoolData, 
    refreshData, 
    isLoading: isPoolsLoading 
  } = usePoolsData();
  
  // Filter pools based on search term
  const filteredPools = pools.filter(pool => 
    pool.pair.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>Single Pool Data Example</span>
            <Input 
              className="max-w-xs" 
              placeholder="Enter Pool ID"
              value={poolId || ''}
              onChange={(e) => setPoolId(e.target.value || undefined)}
            />
          </CardTitle>
        </CardHeader>
        <CardContent>
          {poolId ? (
            <div>
              {poolData.isLoading ? (
                <p>Loading pool data...</p>
              ) : poolData.error ? (
                <p className="text-red-500">Error: {poolData.error.message}</p>
              ) : (
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">{poolData.pair}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">TVL</p>
                      <p className="text-lg font-medium">{poolData.tvl}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">APR</p>
                      <p className="text-lg font-medium">{poolData.apr}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">24h Volume</p>
                      <p className="text-lg font-medium">{poolData.volume24h}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">24h Fees</p>
                      <p className="text-lg font-medium">{poolData.fees24h}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p>Enter a pool ID to fetch data</p>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>Multiple Pools Data Example</span>
            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <Input 
                  className="pl-10 max-w-xs" 
                  placeholder="Search pools"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button
                variant="outline"
                onClick={() => refreshData()}
                disabled={isPoolsLoading}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${isPoolsLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPoolsLoading ? (
            <p>Loading pools data...</p>
          ) : filteredPools.length === 0 ? (
            <p>No pools found{searchTerm ? ` matching "${searchTerm}"` : ''}</p>
          ) : (
            <div className="grid gap-4">
              <div className="grid grid-cols-5 font-medium text-sm text-gray-500 px-4 py-2">
                <div>Pool</div>
                <div>TVL</div>
                <div>APR</div>
                <div>24h Volume</div>
                <div>24h Fees</div>
              </div>
              {filteredPools.map(pool => (
                <div 
                  key={pool.id} 
                  className="grid grid-cols-5 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg cursor-pointer"
                  onClick={() => setPoolId(pool.id)}
                >
                  <div className="font-medium">{pool.pair}</div>
                  <div>{pool.tvl}</div>
                  <div>{pool.apr}</div>
                  <div>{pool.volume24h}</div>
                  <div>{pool.fees24h}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PoolDataExample; 