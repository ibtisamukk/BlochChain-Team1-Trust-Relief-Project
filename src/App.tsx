import React, { useState, useEffect } from 'react';
import { Navbar, UserRole } from './components/Navbar';
import { PublicExplorer } from './components/views/PublicExplorer';
import { NgoPortal } from './components/views/NgoPortal';
import { BeneficiaryPortal } from './components/views/BeneficiaryPortal';
import { AIAuditConsole } from './components/views/AIAuditConsole';
import { DonationModal } from './components/DonationModal';
import { RemixGuideModal } from './components/RemixGuideModal';
import { 
  Campaign, 
  Beneficiary, 
  DonationRecord, 
  DisbursementRecord 
} from './types';
import { 
  INITIAL_CAMPAIGNS, 
  INITIAL_BENEFICIARIES, 
  INITIAL_DONATIONS, 
  INITIAL_DISBURSEMENTS 
} from './data/pakistanData';
import { 
  connectWallet, 
  disconnectWallet,
  switchOrSelectAccount,
  WalletState, 
  INITIAL_WALLET_STATE,
  DEFAULT_CONTRACT_ADDRESS, 
  getEthereumProvider,
  FUJI_NETWORK_CONFIG
} from './services/web3';
import { ExternalLink, ShieldCheck, Heart } from 'lucide-react';

export function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('donor');
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(INITIAL_BENEFICIARIES);
  const [donations, setDonations] = useState<DonationRecord[]>(INITIAL_DONATIONS);
  const [disbursements, setDisbursements] = useState<DisbursementRecord[]>(INITIAL_DISBURSEMENTS);

  // Web3 & Contract State
  const [customContractAddress, setCustomContractAddress] = useState<string>(DEFAULT_CONTRACT_ADDRESS);
  const [wallet, setWallet] = useState<WalletState>(INITIAL_WALLET_STATE);

  const [simulatedBalance] = useState<number>(18.5);
  const [selectedDonationCampaign, setSelectedDonationCampaign] = useState<Campaign | null>(null);
  const [isRemixGuideOpen, setIsRemixGuideOpen] = useState<boolean>(false);

  // Auto-listen to account/chain changes when active
  useEffect(() => {
    const eth = getEthereumProvider();

    if (eth && eth.on) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0 && wallet.isConnected) {
          connectWallet(customContractAddress)
            .then(setWallet)
            .catch(console.error);
        } else if (accounts.length === 0) {
          setWallet(INITIAL_WALLET_STATE);
          localStorage.removeItem('trf_wallet_connected');
        }
      };

      const handleChainChanged = () => {
        if (wallet.isConnected) {
          connectWallet(customContractAddress)
            .then(setWallet)
            .catch(console.error);
        }
      };

      eth.on('accountsChanged', handleAccountsChanged);
      eth.on('chainChanged', handleChainChanged);

      return () => {
        if (eth.removeListener) {
          eth.removeListener('accountsChanged', handleAccountsChanged);
          eth.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, [customContractAddress, wallet.isConnected]);

  const handleConnectWallet = async () => {
    try {
      const state = await connectWallet(customContractAddress, true);
      setWallet(state);
    } catch (err: any) {
      if (err.message && !err.message.includes('rejected') && !err.message.includes('cancelled')) {
        alert(err.message || 'Failed to authenticate Core Wallet');
      }
    }
  };

  const handleSwitchWallet = async () => {
    try {
      const state = await switchOrSelectAccount(customContractAddress);
      setWallet(state);
    } catch (err: any) {
      if (err.message && !err.message.includes('cancelled')) {
        alert(err.message || 'Failed to switch Core Wallet account');
      }
    }
  };

  const handleDisconnectWallet = () => {
    const cleared = disconnectWallet();
    setWallet(cleared);
  };

  const handleDonateSuccess = (
    campaignId: number,
    amountAvax: number,
    message: string,
    txHash: string,
    newBalanceAvax?: string
  ) => {
    if (newBalanceAvax) {
      setWallet((prev) => ({
        ...prev,
        balanceAvax: newBalanceAvax,
      }));
    }

    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, totalDonatedAvax: c.totalDonatedAvax + amountAvax }
          : c
      )
    );

    const targetCamp = campaigns.find((c) => c.id === campaignId);
    const newDonation: DonationRecord = {
      id: `DON-${Date.now().toString().slice(-4)}`,
      campaignId,
      campaignTitle: targetCamp ? targetCamp.title : 'Relief Campaign',
      donor: wallet.address || '0x98124C28190Ac281729b182049e71b290184b912',
      amountAvax,
      donorMessage: message,
      timestamp: Date.now(),
      txHash,
    };

    setDonations((prev) => [newDonation, ...prev]);
  };

  const handleCreateCampaign = (newCamp: Partial<Campaign>) => {
    const newId = campaigns.length + 1;
    const fullCamp: Campaign = {
      id: newId,
      title: newCamp.title || 'Emergency Disaster Fund',
      description: newCamp.description || '',
      disasterType: newCamp.disasterType || 'Flood',
      province: newCamp.province || 'Sindh',
      district: newCamp.district || 'Dadu',
      targetAmountAvax: newCamp.targetAmountAvax || 10,
      totalDonatedAvax: 0,
      totalDisbursedAvax: 0,
      beneficiaryCount: 0,
      organizer: newCamp.organizer || '0x3A219b128Fe1B898863f6C636d108E2f54B511d7',
      organizerName: newCamp.organizerName || 'TRF Partner Agency',
      isActive: true,
      createdAt: Date.now(),
      imageUrl: newCamp.imageUrl || 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80',
      urgencyLevel: 'Critical',
    };

    setCampaigns((prev) => [fullCamp, ...prev]);
  };

  const handleDisburseAid = (
    campaignId: number,
    b: Beneficiary,
    amountAvax: number,
    txHash: string
  ) => {
    setBeneficiaries((prev) =>
      prev.map((item) =>
        item.id === b.id
          ? {
              ...item,
              status: 'Disbursed',
              totalAidReceivedAvax: item.totalAidReceivedAvax + amountAvax,
              lastDisbursementTime: Date.now(),
            }
          : item
      )
    );

    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              totalDisbursedAvax: c.totalDisbursedAvax + amountAvax,
              beneficiaryCount: c.beneficiaryCount + 1,
            }
          : c
      )
    );

    const camp = campaigns.find((c) => c.id === campaignId);
    const newRecord: DisbursementRecord = {
      id: `DISB-${Date.now().toString().slice(-4)}`,
      campaignId,
      campaignTitle: camp ? camp.title : 'Relief Campaign',
      cnicHashMasked: `${b.cnicHash.slice(0, 8)}...${b.cnicHash.slice(-6)}`,
      beneficiaryNameMasked: `${b.fullName.slice(0, 8)} (${b.cnic.slice(0, 5)}-*******-${b.cnic.slice(-1)})`,
      recipientWallet: b.walletAddress,
      amountAvax,
      aiScore: b.aiVulnerabilityScore,
      aiProofHash: `${b.aiVerificationProof?.slice(0, 8) || '0x7f48'}...${b.aiVerificationProof?.slice(-6) || '249a'}`,
      timestamp: Date.now(),
      txHash,
      district: `${b.district}, ${b.province}`,
    };

    setDisbursements((prev) => [newRecord, ...prev]);
  };

  const handleBatchDisburse = (campaignId: number, beneficiariesToPay: Beneficiary[]) => {
    const idsToPay = new Set(beneficiariesToPay.map((b) => b.id));
    const totalAvax = beneficiariesToPay.reduce((acc, curr) => acc + curr.aiRecommendedAvax, 0);

    setBeneficiaries((prev) =>
      prev.map((b) =>
        idsToPay.has(b.id)
          ? {
              ...b,
              status: 'Disbursed',
              totalAidReceivedAvax: b.totalAidReceivedAvax + b.aiRecommendedAvax,
              lastDisbursementTime: Date.now(),
            }
          : b
      )
    );

    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              totalDisbursedAvax: c.totalDisbursedAvax + totalAvax,
              beneficiaryCount: c.beneficiaryCount + beneficiariesToPay.length,
            }
          : c
      )
    );

    const camp = campaigns.find((c) => c.id === campaignId);
    const batchRecords: DisbursementRecord[] = beneficiariesToPay.map((b) => ({
      id: `DISB-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 900 + 100)}`,
      campaignId,
      campaignTitle: camp ? camp.title : 'Relief Campaign',
      cnicHashMasked: `${b.cnicHash.slice(0, 8)}...${b.cnicHash.slice(-6)}`,
      beneficiaryNameMasked: `${b.fullName.slice(0, 8)} (${b.cnic.slice(0, 5)}-*******-${b.cnic.slice(-1)})`,
      recipientWallet: b.walletAddress,
      amountAvax: b.aiRecommendedAvax,
      aiScore: b.aiVulnerabilityScore,
      aiProofHash: `0x${Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}...fuji`,
      timestamp: Date.now(),
      txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      district: `${b.district}, ${b.province}`,
    }));

    setDisbursements((prev) => [...batchRecords, ...prev]);
  };

  const handleRegisterBeneficiary = (newB: Beneficiary) => {
    setBeneficiaries((prev) => [newB, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-base text-ink-primary selection:bg-heritage-700 selection:text-white">
      {/* Navigation */}
      <Navbar
        currentRole={currentRole}
        onSelectRole={setCurrentRole}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
        onSwitchWallet={handleSwitchWallet}
        onDisconnectWallet={handleDisconnectWallet}
        onOpenRemixGuide={() => setIsRemixGuideOpen(true)}
        simulatedBalance={simulatedBalance}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full">
        {currentRole === 'donor' && (
          <PublicExplorer
            campaigns={campaigns}
            donations={donations}
            disbursements={disbursements}
            onDonateClick={(c) => setSelectedDonationCampaign(c)}
            onOpenRemixGuide={() => setIsRemixGuideOpen(true)}
          />
        )}

        {currentRole === 'ngo' && (
          <NgoPortal
            campaigns={campaigns}
            beneficiaries={beneficiaries}
            wallet={wallet}
            onCreateCampaign={handleCreateCampaign}
            onDisburseAid={handleDisburseAid}
            onBatchDisburse={handleBatchDisburse}
          />
        )}

        {currentRole === 'beneficiary' && (
          <BeneficiaryPortal
            beneficiaries={beneficiaries}
            wallet={wallet}
            onRegisterBeneficiary={handleRegisterBeneficiary}
          />
        )}

        {currentRole === 'ai_auditor' && (
          <AIAuditConsole beneficiaries={beneficiaries} />
        )}
      </main>

      {/* Modals */}
      <DonationModal
        isOpen={Boolean(selectedDonationCampaign)}
        onClose={() => setSelectedDonationCampaign(null)}
        campaign={selectedDonationCampaign}
        wallet={wallet}
        onDonateSuccess={handleDonateSuccess}
        onConnectWallet={handleConnectWallet}
      />

      <RemixGuideModal
        isOpen={isRemixGuideOpen}
        onClose={() => setIsRemixGuideOpen(false)}
        customContractAddress={customContractAddress}
        onUpdateContractAddress={(addr) => {
          setCustomContractAddress(addr);
          if (wallet.isConnected) {
            connectWallet(addr).then(setWallet).catch(console.error);
          }
        }}
      />

      {/* Warm Editorial Foundation Footer */}
      <footer className="border-t border-ivory-border bg-ivory-paper/90 py-10 mt-16 text-xs text-ink-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-heritage-700 border border-gold-400/40 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-4 h-4 text-gold-400" />
            </div>
            <div>
              <span className="font-serif font-semibold text-ink-primary text-sm block">
                Trust Relief Foundation
              </span>
              <p className="text-[11px] text-ink-muted">
                Humanitarian Transparency Protocol • Avalanche Fuji C-Chain (43113)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a
              href="https://faucet.avax.network/"
              target="_blank"
              rel="noreferrer"
              className="text-ink-secondary hover:text-heritage-700 transition flex items-center gap-1 font-medium"
            >
              Avalanche Faucet <ExternalLink className="w-3 h-3 text-gold-600" />
            </a>
            <a
              href="https://testnet.snowtrace.io/"
              target="_blank"
              rel="noreferrer"
              className="text-ink-secondary hover:text-heritage-700 transition flex items-center gap-1 font-medium"
            >
              Snowtrace Explorer <ExternalLink className="w-3 h-3 text-gold-600" />
            </a>
            <button
              onClick={() => setIsRemixGuideOpen(true)}
              className="text-ink-secondary hover:text-heritage-700 transition flex items-center gap-1 font-medium"
            >
              Smart Contract Audit <ExternalLink className="w-3 h-3 text-gold-600" />
            </button>
          </div>

          <div className="text-center md:text-right text-[11px] text-ink-muted">
            <span>Crafted for <strong className="text-ink-primary">Team1 Pakistan Basecamp</strong> @ GIKI</span>
            <span className="block mt-0.5 text-ink-muted">
              Core Wallet • Fuji C-AVAX • ReliefAgent 2.0
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
