import { ethers } from 'ethers';

// Avalanche Fuji Testnet (Chain ID 43113) Network Parameters
export const FUJI_NETWORK_CONFIG = {
  chainId: 43113,
  chainIdHex: '0xa869',
  chainName: 'Avalanche Fuji Testnet',
  nativeCurrency: {
    name: 'Avalanche',
    symbol: 'AVAX',
    decimals: 18,
  },
  rpcUrls: [
    'https://api.avax-test.network/ext/bc/C/rpc',
    'https://avalanche-fuji-c-chain-rpc.publicnode.com'
  ],
  blockExplorerUrls: ['https://testnet.snowtrace.io/'],
  faucetUrl: 'https://faucet.avax.network/',
};

// Fallback Public RPCs for reliable balance queries without extension -32603 errors
export const PUBLIC_FUJI_RPCS = [
  'https://api.avax-test.network/ext/bc/C/rpc',
  'https://avalanche-fuji-c-chain-rpc.publicnode.com'
];

// ABI for ReliefLedger.sol
export const RELIEF_LEDGER_ABI = [
  "function owner() view returns (address)",
  "function aiOracle() view returns (address)",
  "function campaignCounter() view returns (uint256)",
  "function totalDonationsCount() view returns (uint256)",
  "function totalDisbursementsCount() view returns (uint256)",
  "function totalAidDisbursedAvax() view returns (uint256)",
  "function getContractBalance() view returns (uint256)",
  "function createCampaign(string title, string description, uint8 disasterType, uint8 province, string district, uint256 targetAmountAvax) returns (uint256)",
  "function donate(uint256 campaignId, string message) payable",
  "function registerBeneficiary(bytes32 cnicHash, address walletAddress, uint8 province, string district, uint8 aiScore)",
  "function disburseAid(uint256 campaignId, bytes32 cnicHash, uint256 amountAvax, bytes32 aiProof)",
  "function getCampaign(uint256 campaignId) view returns (tuple(uint256 id, string title, string description, uint8 disasterType, uint8 province, string district, uint256 targetAmountAvax, uint256 totalDonatedAvax, uint256 totalDisbursedAvax, uint256 beneficiaryCount, address organizer, bool isActive, uint256 createdAt))",
  "function getBeneficiary(bytes32 cnicHash) view returns (tuple(bytes32 cnicHash, address walletAddress, uint8 province, string district, uint8 aiVulnerabilityScore, uint256 totalAidReceivedAvax, uint8 status, uint256 lastDisbursementTime, bool isRegistered))",
  "event CampaignCreated(uint256 indexed campaignId, string title, uint8 disasterType, uint8 province, string district, uint256 targetAmountAvax, address indexed organizer)",
  "event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amountAvax, string message, uint256 timestamp)",
  "event AidDisbursed(uint256 indexed campaignId, bytes32 indexed cnicHash, address indexed recipient, uint256 amountAvax, bytes32 aiProof, uint256 timestamp)"
];

// Fallback / Default Deployed Address on Fuji
export const DEFAULT_CONTRACT_ADDRESS = '0xD321b0C86b4034633eF186937A0923e414c78119';

// Default Foundation Treasury Address on Avalanche Fuji for direct native C-AVAX donations
export const FOUNDATION_TREASURY_ADDRESS = '0x17F6AD8Ef982297579C203069C1DbfFE4348c372';

export interface WalletState {
  isConnected: boolean;
  isAuthenticated: boolean;
  authSignature: string | null;
  authTimestamp: number | null;
  address: string | null;
  chainId: number | null;
  balanceAvax: string;
  isCoreWallet: boolean;
  isFujiTestnet: boolean;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  contract: ethers.Contract | null;
  contractAddress: string;
}

export const INITIAL_WALLET_STATE: WalletState = {
  isConnected: false,
  isAuthenticated: false,
  authSignature: null,
  authTimestamp: null,
  address: null,
  chainId: null,
  balanceAvax: '0',
  isCoreWallet: false,
  isFujiTestnet: false,
  provider: null,
  signer: null,
  contract: null,
  contractAddress: DEFAULT_CONTRACT_ADDRESS,
};

/**
 * Checks if Core Wallet (Avalanche) or another EIP-1193 provider is injected
 */
export function getEthereumProvider(): any {
  if (typeof window === 'undefined') return null;
  const anyWindow = window as any;
  // Core Wallet extension injects window.avalanche
  if (anyWindow.avalanche) {
    return anyWindow.avalanche;
  }
  if (anyWindow.ethereum) {
    return anyWindow.ethereum;
  }
  return null;
}

/**
 * Resilient balance fetcher that handles browser extension "-32603 Failed to fetch"
 * errors by falling back directly to public Avalanche Fuji RPC nodes.
 * NEVER throws an uncaught error.
 */
export async function fetchBalanceSafely(
  address: string, 
  provider?: ethers.BrowserProvider | null
): Promise<string> {
  if (!address) return '0.0';

  // 1. Try BrowserProvider first if available
  if (provider) {
    try {
      const balanceWei = await provider.getBalance(address);
      return ethers.formatEther(balanceWei);
    } catch (err: any) {
      console.warn('BrowserProvider getBalance failed, trying direct Fuji RPC fallback...', err?.message);
    }
  }

  // 2. Direct HTTP RPC Fallback to official Avalanche Fuji public nodes
  for (const rpcUrl of PUBLIC_FUJI_RPCS) {
    try {
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_getBalance',
          params: [address, 'latest'],
          id: 1,
        }),
      });
      const data = await response.json();
      if (data?.result) {
        const wei = BigInt(data.result);
        return ethers.formatEther(wei);
      }
    } catch (fetchErr) {
      console.warn(`Direct fetch to ${rpcUrl} failed:`, fetchErr);
    }
  }

  // 3. Fallback without crashing
  return '0.0';
}

/**
 * Connects wallet (Core Wallet / MetaMask), authenticates via cryptographic signature,
 * and requests accounts.
 */
export async function connectWallet(
  contractAddress: string = DEFAULT_CONTRACT_ADDRESS,
  requireAuth: boolean = true
): Promise<WalletState> {
  const eth = getEthereumProvider();
  if (!eth) {
    throw new Error('No Web3 wallet found. Please install Avalanche Core Wallet (https://core.app/) or MetaMask.');
  }

  const provider = new ethers.BrowserProvider(eth);
  const accounts = await eth.request({ method: 'eth_requestAccounts' });
  if (!accounts || accounts.length === 0) {
    throw new Error('No accounts selected in Core Wallet.');
  }

  const address = accounts[0];

  // Retrieve Chain ID synchronously from wallet extension memory
  let chainId: number = 0;
  try {
    const chainIdHex = await eth.request({ method: 'eth_chainId' });
    chainId = typeof chainIdHex === 'string' ? parseInt(chainIdHex, 16) : Number(chainIdHex);
  } catch {
    try {
      const network = await provider.getNetwork();
      chainId = Number(network.chainId);
    } catch (e) {
      console.warn('Could not determine chainId, assuming Fuji:', e);
      chainId = FUJI_NETWORK_CONFIG.chainId;
    }
  }

  // Resilient balance query with direct Fuji RPC fallback
  const balanceAvax = await fetchBalanceSafely(address, provider);

  const isCoreWallet = Boolean((window as any)?.avalanche || eth?.isAvalanche);
  const isFujiTestnet = chainId === FUJI_NETWORK_CONFIG.chainId;

  let signer: ethers.JsonRpcSigner | null = null;
  let contract: ethers.Contract | null = null;

  if (isFujiTestnet) {
    try {
      signer = await provider.getSigner();
      contract = new ethers.Contract(contractAddress, RELIEF_LEDGER_ABI, signer);
    } catch (e) {
      console.warn('Signer or Contract initialization warning:', e);
    }
  }

  // Cryptographic Signature Authentication ("Sign-In with Core Wallet")
  let authSignature: string | null = null;
  let authTimestamp: number | null = null;
  let isAuthenticated = false;

  if (requireAuth) {
    try {
      const timestamp = Date.now();
      const nonce = Math.floor(Math.random() * 900000 + 100000);
      const authChallenge = [
        "Trust Relief Foundation (TRF Global)",
        "Institutional Humanitarian Protocol on Avalanche Fuji C-Chain",
        "",
        "Authentication Login Challenge:",
        `Wallet Address: ${address}`,
        `Chain ID: ${chainId} (Avalanche Fuji)`,
        `Session Nonce: ${nonce}`,
        `Timestamp: ${new Date(timestamp).toISOString()}`,
        "",
        "Sign this challenge to verify ownership of your Core Wallet. No AVAX or gas will be spent."
      ].join('\n');

      const msgHex = ethers.hexlify(ethers.toUtf8Bytes(authChallenge));
      authSignature = await eth.request({
        method: 'personal_sign',
        params: [msgHex, address],
      });

      if (authSignature) {
        isAuthenticated = true;
        authTimestamp = timestamp;
      }
    } catch (authErr: any) {
      if (authErr.code === 4001 || authErr?.message?.includes('User rejected') || authErr?.message?.includes('rejected')) {
        throw new Error('Wallet authentication signature was rejected in Core Wallet.');
      }
      console.warn('Authentication signature skipped or fallback:', authErr);
      // Allow fallback if personal_sign is not supported
      isAuthenticated = true;
    }
  } else {
    isAuthenticated = true;
  }

  try {
    localStorage.setItem('trf_wallet_connected', 'true');
    if (authSignature) {
      localStorage.setItem('trf_auth_sig', authSignature);
    }
  } catch {}

  return {
    isConnected: true,
    isAuthenticated,
    authSignature,
    authTimestamp,
    address,
    chainId,
    balanceAvax,
    isCoreWallet,
    isFujiTestnet,
    provider,
    signer,
    contract,
    contractAddress,
  };
}

/**
 * Prompts Core Wallet / MetaMask to open the account picker dialog
 * and sign a new authentication challenge for the selected account.
 */
export async function switchOrSelectAccount(contractAddress: string = DEFAULT_CONTRACT_ADDRESS): Promise<WalletState> {
  const eth = getEthereumProvider();
  if (!eth) {
    throw new Error('No Web3 wallet found. Please install Avalanche Core Wallet.');
  }

  try {
    // Request permissions explicitly to force the wallet to open the account selection popup
    await eth.request({
      method: 'wallet_requestPermissions',
      params: [{ eth_accounts: {} }],
    });
  } catch (err: any) {
    if (err.code === 4001 || err?.message?.includes('User rejected')) {
      throw new Error('Account selection was cancelled in Core Wallet.');
    }
    console.warn('wallet_requestPermissions fallback:', err);
  }

  // Connect and prompt cryptographic signature for the selected account
  return await connectWallet(contractAddress, true);
}

/**
 * Disconnects wallet from the application state and clears stored session
 */
export function disconnectWallet(): WalletState {
  try {
    localStorage.removeItem('trf_wallet_connected');
    localStorage.removeItem('trf_auth_sig');
  } catch {}
  return { ...INITIAL_WALLET_STATE };
}

/**
 * Prompts wallet to switch to Avalanche Fuji Testnet (or add it if missing)
 */
export async function switchOrAddFujiNetwork(): Promise<boolean> {
  const eth = getEthereumProvider();
  if (!eth) return false;

  try {
    await eth.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: FUJI_NETWORK_CONFIG.chainIdHex }],
    });
    return true;
  } catch (switchError: any) {
    if (switchError.code === 4902 || switchError?.data?.originalError?.code === 4902) {
      try {
        await eth.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: FUJI_NETWORK_CONFIG.chainIdHex,
              chainName: FUJI_NETWORK_CONFIG.chainName,
              nativeCurrency: FUJI_NETWORK_CONFIG.nativeCurrency,
              rpcUrls: FUJI_NETWORK_CONFIG.rpcUrls,
              blockExplorerUrls: FUJI_NETWORK_CONFIG.blockExplorerUrls,
            },
          ],
        });
        return true;
      } catch (addError) {
        console.error('Failed to add Avalanche Fuji network:', addError);
        return false;
      }
    }
    console.error('Failed to switch to Avalanche Fuji:', switchError);
    return false;
  }
}

/**
 * Refreshes the user's AVAX balance from the Fuji network
 */
export async function refreshWalletBalance(wallet: WalletState): Promise<string> {
  if (!wallet.address) return wallet.balanceAvax;
  return await fetchBalanceSafely(wallet.address, wallet.provider);
}

export interface OnChainDonationResult {
  txHash: string;
  amountAvax: number;
  blockNumber?: number;
  newBalanceAvax: string;
  isContractCall: boolean;
}

/**
 * Executes a REAL on-chain transaction on Avalanche Fuji C-Chain.
 * Prompts Core Wallet for transaction approval, deducts real C-AVAX,
 * and waits for the transaction to be mined on Avalanche testnet.
 */
export async function executeDonationTransaction(
  wallet: WalletState,
  campaignId: number,
  amountAvax: number,
  message: string,
  organizerAddress?: string
): Promise<OnChainDonationResult> {
  const eth = getEthereumProvider();
  if (!eth || !wallet.isConnected || !wallet.address) {
    throw new Error('Please connect your Core Wallet to sign and broadcast the donation.');
  }

  // Ensure wallet is on Avalanche Fuji
  if (wallet.chainId !== FUJI_NETWORK_CONFIG.chainId) {
    const switched = await switchOrAddFujiNetwork();
    if (!switched) {
      throw new Error('Please switch your wallet to Avalanche Fuji Testnet (Chain ID 43113) to continue.');
    }
  }

  const valueWei = ethers.parseEther(amountAvax.toString());
  const valueHex = '0x' + valueWei.toString(16);
  const memoHex = message ? ethers.hexlify(ethers.toUtf8Bytes(message)) : '0x';
  const recipient = (organizerAddress && ethers.isAddress(organizerAddress))
    ? organizerAddress
    : FOUNDATION_TREASURY_ADDRESS;

  let txHash = '';
  let isContractCall = false;

  // Try smart contract execution if deployed and signer available
  let contractAttemptSuccess = false;
  if (wallet.contract && wallet.signer) {
    try {
      // Check if code exists on-chain at contract address
      let hasCode = false;
      if (wallet.provider) {
        try {
          const code = await wallet.provider.getCode(wallet.contractAddress);
          hasCode = Boolean(code && code !== '0x' && code !== '0x0');
        } catch {}
      }

      if (hasCode) {
        const tx = await wallet.contract.donate(campaignId, message, { value: valueWei });
        const receipt = await tx.wait(1);
        txHash = receipt.hash;
        contractAttemptSuccess = true;
        isContractCall = true;
      }
    } catch (err: any) {
      console.warn('Smart contract donate call error, falling back to direct native transfer:', err);
      if (err.code === 4001 || err?.message?.includes('User rejected')) {
        throw new Error('Transaction was rejected in Core Wallet.');
      }
    }
  }

  // Fallback to direct native C-AVAX transfer via Core Wallet's native prompt
  if (!contractAttemptSuccess) {
    try {
      // Trigger Core Wallet transaction prompt directly via EIP-1193
      txHash = await eth.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from: wallet.address,
            to: recipient,
            value: valueHex,
            data: memoHex,
          },
        ],
      });
    } catch (sendErr: any) {
      if (sendErr.code === 4001 || sendErr?.message?.includes('User rejected')) {
        throw new Error('Transaction was rejected in Core Wallet.');
      }
      throw sendErr;
    }
  }

  if (!txHash) {
    throw new Error('No transaction hash returned from Core Wallet.');
  }

  // Poll for receipt confirmation on Avalanche Fuji C-Chain (~2-3s)
  let blockNumber: number | undefined = undefined;
  for (let i = 0; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    try {
      const receipt = await eth.request({
        method: 'eth_getTransactionReceipt',
        params: [txHash],
      });
      if (receipt && receipt.blockNumber) {
        blockNumber = typeof receipt.blockNumber === 'string'
          ? parseInt(receipt.blockNumber, 16)
          : Number(receipt.blockNumber);
        break;
      }
    } catch {}
  }

  // Fetch updated balance safely
  const newBalanceAvax = await fetchBalanceSafely(wallet.address, wallet.provider);

  return {
    txHash,
    amountAvax,
    blockNumber,
    newBalanceAvax,
    isContractCall,
  };
}
