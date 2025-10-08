/**
 * Cache utilities for the application
 * Provides functions to manage and clear caches used throughout the app
 */

/**
 * Clear all application caches
 * This should be called when a user logs out or disconnects their wallet
 */
export const clearAllCaches = () => {
  try {
    // Clear dashboard cache
    localStorage.removeItem('dashboardCache');
    
    // Clear positions cache
    localStorage.removeItem('positionDetailsCache');
    
    // Add any other caches that need to be cleared here
    
    console.log('All application caches cleared successfully');
    return true;
  } catch (error) {
    console.error('Error clearing application caches:', error);
    return false;
  }
};

/**
 * Clear only the dashboard cache
 */
export const clearDashboardCache = () => {
  try {
    localStorage.removeItem('dashboardCache');
    console.log('Dashboard cache cleared successfully');
    return true;
  } catch (error) {
    console.error('Error clearing dashboard cache:', error);
    return false;
  }
};

/**
 * Clear only the positions cache
 */
export const clearPositionsCache = () => {
  try {
    localStorage.removeItem('positionDetailsCache');
    console.log('Positions cache cleared successfully');
    return true;
  } catch (error) {
    console.error('Error clearing positions cache:', error);
    return false;
  }
};

// Track if a wallet disconnect operation is already in progress
let walletDisconnectInProgress = false;

/**
 * Force disconnect from wallet providers (Metamask, etc.)
 * This attempts various methods to disconnect from different wallet providers
 * NOTE: This function is often unnecessary when using Privy, as privy.logout()
 * should handle most of the necessary cleanup.
 * Overly aggressive manual clearing might interfere with Privy's state management.
 */
export const forceWalletDisconnect = async () => {
  // Prevent multiple simultaneous disconnect attempts
  if (walletDisconnectInProgress) {
    console.log('Wallet disconnect already in progress, skipping duplicate call');
    return true;
  }

  try {
    walletDisconnectInProgress = true;
    
    // // First clear all local storage wallet connection data - **COMMENTED OUT**
    // // This is where web3 libraries often store connection state
    // const walletItemsToRemove = [
    //   // Wagmi
    //   'wagmi.store',
    //   'wagmi.connected',
    //   'wagmi.wallet',
    //   'wagmi.accounts',
    //   'wagmi.chainId',
    //   'wagmi.network',
    //   // WalletConnect
    //   'walletconnect',
    //   'WALLETCONNECT_DEEPLINK_CHOICE',
    //   'WALLET_CONNECT_V2_INDEXED_DB',
    //   'wc@2:client:0.3',
    //   'wc@2:core:0.3',
    //   // Privy
    //   'privy:auth', // Best handled by privy.logout()
    //   'privy:embedded-wallet',
    //   'privy:session', // Best handled by privy.logout()
    //   'privy:last-wallet-used',
    //   'privy:login',
    //   'privy:last-connected-address',
    //   'privy:appId',
    //   'privy:user', // Best handled by privy.logout()
    //   'privy:authenticated' // Best handled by privy.logout()
    // ];
    
    // // Clear all items from localStorage - **COMMENTED OUT**
    // walletItemsToRemove.forEach(item => {
    //   try {
    //     localStorage.removeItem(item);
    //   } catch (e) {
    //     // Ignore individual item removal errors
    //   }
    // });
    
    // Try all possible disconnect methods for various providers
    // This might still be useful for non-Privy managed wallets, but use with caution.
    if (window.ethereum) {
      try {
        console.log('Attempting to disconnect from Ethereum provider (if available and not handled by Privy)...');
        
        // Different providers have different disconnect methods
        if (typeof window.ethereum.disconnect === 'function') {
          // Check if this is a Privy-injected provider first
          if (!(window.ethereum as any).isPrivy) { 
             await window.ethereum.disconnect();
             await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
          } else {
            console.log('Skipping disconnect() on Privy provider.');
          }
        }
        
        // // For Metamask and similar providers - **COMMENTED OUT - Risky permission request**
        // if (typeof window.ethereum.request === 'function') {
        //   try {
        //     const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        //     if (accounts && accounts.length > 0) {
        //       // Avoid requesting permissions if possible, rely on logout/disconnect
        //       console.log('Wallet still shows accounts after disconnect attempt.');
        //       // Consider removing the following risky request:
        //       // await window.ethereum.request({ 
        //       //   method: 'wallet_requestPermissions', 
        //       //   params: [{ eth_accounts: {} }] 
        //       // });
        //     }
        //   } catch (e) {
        //     console.warn('Error checking/requesting accounts:', e);
        //   }
        // }
        
        // // If provider exposes connected property, try to set it to false - **COMMENTED OUT**
        // if (window.ethereum.hasOwnProperty('connected')) {
        //   try {
        //     window.ethereum.connected = false;
        //   } catch (e) {
        //     // Ignore errors if property is read-only
        //   }
        // }
        
      } catch (providerError) {
        console.error("Provider-specific disconnect failed:", providerError);
        // Continue with other methods even if this fails
      }
    }
    
    // // Check for WalletConnect specific global objects and try to disconnect - **COMMENTED OUT**
    // // Privy manages its WalletConnect instance internally.
    // if (typeof (window as any).WalletConnect !== 'undefined' || typeof (window as any).WalletConnectClient !== 'undefined') {
    //   try {
    //     if ((window as any).WalletConnect?.disconnect) {
    //       await (window as any).WalletConnect.disconnect();
    //     }
    //     if ((window as any).WalletConnectClient?.disconnect) {
    //       await (window as any).WalletConnectClient.disconnect();
    //     }
    //   } catch (e) {
    //     console.error("WalletConnect disconnect failed:", e);
    //   }
    // }

    // Setting this flag might still be useful as a signal for UI state,
    // but rely on privy.logout() for the actual session clearing.
    sessionStorage.setItem('manual_wallet_disconnect', 'true');
    
    console.log('Completed simplified wallet disconnect attempts. Relying on privy.logout() for primary cleanup.');
    return true;
  } catch (error) {
    console.error('Error during simplified wallet disconnect:', error);
    return false;
  } finally {
    // Always reset the in-progress flag, even if there's an error
    setTimeout(() => {
      walletDisconnectInProgress = false;
    }, 500); // Shorter delay okay now
  }
}; 