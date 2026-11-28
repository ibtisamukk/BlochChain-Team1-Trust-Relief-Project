import React, { useState } from 'react';
import { 
  HeartHandshake, 
  Users, 
  ExternalLink, 
  Search, 
  ArrowUpRight, 
  Activity, 
  ShieldCheck, 
  Sparkles,
  Award
} from 'lucide-react';
import { Campaign, DonationRecord, DisbursementRecord } from '../../types';
import { CampaignCard } from '../CampaignCard';
import { FUJI_NETWORK_CONFIG } from '../../services/web3';

interface PublicExplorerProps {
  campaigns: Campaign[];
  donations: DonationRecord[];
  disbursements: DisbursementRecord[];
  onDonateClick: (campaign: Campaign) => void;
  onOpenRemixGuide: () => void;
}

export const PublicExplorer: React.FC<PublicExplorerProps> = ({
  campaigns,
  donations,
  disbursements,
  onDonateClick,
  onOpenRemixGuide,
}) => {
  const [selectedProvince, setSelectedProvince] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeLedgerTab, setActiveLedgerTab] = useState<'disbursements' | 'donations'>('disbursements');

  const totalDonated = campaigns.reduce((acc, c) => acc + c.totalDonatedAvax, 0);
  const totalDisbursed = campaigns.reduce((acc, c) => acc + c.totalDisbursedAvax, 0);
  const totalBeneficiaries = campaigns.reduce((acc, c) => acc + c.beneficiaryCount, 0);

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesProvince = selectedProvince === 'All' || c.province === selectedProvince;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.province.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProvince && matchesSearch;
  });

  return (
    <div className="space-y-10 sm:space-y-14 pb-16">
      {/* Precious Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ivory-paper via-ivory-paper to-gold-50/70 border border-ivory-border shadow-precious p-6 sm:p-10 lg:p-12">
        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gold-50 border border-gold-200 text-gold-600 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-gold-500" />
            <span>Avalanche Fuji Protocol • Verified Humanitarian Aid</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink-primary tracking-tight leading-[1.15]">
            Every contribution reaches families directly,{' '}
            <span className="italic font-normal text-heritage-700">traced with dignity.</span>
          </h1>

          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-2xl">
            Eliminating ghost beneficiaries and intermediary delays across Pakistan. Powered by <strong className="text-ink-primary font-semibold">Avalanche C-Chain</strong> instant settlement and compassionate <strong className="text-ink-primary font-semibold">AI needs verification</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#campaigns-section"
              className="px-5 py-2.5 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white text-xs sm:text-sm font-semibold transition flex items-center gap-2 shadow-sm hover:shadow"
            >
              <span>Explore Active Appeals</span>
              <ArrowUpRight className="w-4 h-4 text-gold-400" />
            </a>
            <button
              onClick={onOpenRemixGuide}
              className="px-5 py-2.5 rounded-full border border-ivory-border-strong bg-ivory-paper hover:bg-ivory-sand text-ink-primary text-xs sm:text-sm font-medium transition"
            >
              View Smart Contract Audit
            </button>
          </div>
        </div>

        {/* 4 Refined Impact Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 pt-8 mt-8 border-t border-ivory-border">
          <div className="p-4 sm:p-5 rounded-2xl bg-ivory-sand/60 border border-ivory-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-secondary">Total Safeguarded</span>
              <HeartHandshake className="w-4 h-4 text-gold-600" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tabular-nums">
              {totalDonated.toFixed(2)} <span className="text-xs font-sans font-semibold text-ink-muted">AVAX</span>
            </div>
            <span className="text-[11px] text-ink-muted block">Transparent public relief pool</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-ivory-sand/60 border border-ivory-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-secondary">Directly Disbursed</span>
              <ShieldCheck className="w-4 h-4 text-verified" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tabular-nums">
              {totalDisbursed.toFixed(2)} <span className="text-xs font-sans font-semibold text-ink-muted">AVAX</span>
            </div>
            <span className="text-[11px] text-verified font-medium block">Settled directly in ~1.2s</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-ivory-sand/60 border border-ivory-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-secondary">Families Assisted</span>
              <Users className="w-4 h-4 text-heritage-700" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tabular-nums">
              {totalBeneficiaries}
            </div>
            <span className="text-[11px] text-ink-muted block">Privacy-protected CNIC hashes</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-heritage-700 text-white border border-heritage-800 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-heritage-100">Fund Efficiency</span>
              <Award className="w-4 h-4 text-gold-400" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              100%
            </div>
            <span className="text-[11px] text-gold-200 block">0.00% intermediary leakage</span>
          </div>
        </div>
      </section>

      {/* Campaigns Section */}
      <section id="campaigns-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-gold-600 font-semibold block mb-1">
              Verified Field Appeals
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary">
              Active Relief Campaigns
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              Select a district appeal to contribute directly in C-AVAX with your Core Wallet
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-ink-muted" />
            <input
              type="text"
              placeholder="Search district or province..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-ivory-paper border border-ivory-border rounded-full pl-10 pr-4 py-2 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-heritage-600 transition shadow-sm"
            />
          </div>
        </div>

        {/* Province Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Sindh', 'Balochistan', 'Khyber Pakhtunkhwa', 'Punjab'].map((prov) => (
            <button
              key={prov}
              onClick={() => setSelectedProvince(prov)}
              className={`text-xs px-4 py-1.5 rounded-full transition font-medium ${
                selectedProvince === prov
                  ? 'bg-heritage-700 text-white shadow-sm'
                  : 'bg-ivory-paper border border-ivory-border text-ink-secondary hover:text-ink-primary hover:border-ivory-border-strong'
              }`}
            >
              {prov}
            </button>
          ))}
        </div>

        {/* Responsive Campaign Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredCampaigns.map((camp) => (
            <CampaignCard
              key={camp.id}
              campaign={camp}
              onDonateClick={onDonateClick}
            />
          ))}
        </div>
      </section>

      {/* Public Ledger */}
      <section className="trf-card p-5 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ivory-border">
          <div>
            <h3 className="font-serif text-xl font-semibold text-ink-primary flex items-center gap-2">
              <Activity className="w-5 h-5 text-gold-600" />
              Public Accountability Ledger
            </h3>
            <p className="text-xs text-ink-secondary mt-0.5">
              Every rupee contributed and delivered is permanently verifiable on Avalanche Fuji
            </p>
          </div>

          <div className="flex items-center rounded-full bg-ivory-sand border border-ivory-border p-1 text-xs self-start sm:self-auto">
            <button
              onClick={() => setActiveLedgerTab('disbursements')}
              className={`px-4 py-1.5 rounded-full font-medium transition ${
                activeLedgerTab === 'disbursements'
                  ? 'bg-ivory-paper text-heritage-700 shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Aid Delivered ({disbursements.length})
            </button>
            <button
              onClick={() => setActiveLedgerTab('donations')}
              className={`px-4 py-1.5 rounded-full font-medium transition ${
                activeLedgerTab === 'donations'
                  ? 'bg-ivory-paper text-heritage-700 shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Contributions ({donations.length})
            </button>
          </div>
        </div>

        {/* Mobile View: Warm Card List */}
        <div className="block lg:hidden space-y-3">
          {activeLedgerTab === 'disbursements' ? (
            disbursements.map((d) => (
              <div key={d.id} className="p-4 rounded-xl bg-ivory-sand/50 border border-ivory-border space-y-2 text-xs">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-ink-primary">{d.beneficiaryNameMasked}</span>
                  <span className="font-mono font-bold text-verified">{d.amountAvax} AVAX</span>
                </div>
                <div className="flex justify-between text-[11px] text-ink-secondary">
                  <span>{d.district}</span>
                  <span className="font-medium text-heritage-700">Priority {d.aiScore}/100</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-ivory-border text-[11px]">
                  <span className="font-mono text-ink-muted">{d.cnicHashMasked}</span>
                  <a
                    href={`${FUJI_NETWORK_CONFIG.blockExplorerUrls[0]}tx/${d.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-heritage-700 font-semibold hover:underline flex items-center gap-1"
                  >
                    Snowtrace <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          ) : (
            donations.map((don) => (
              <div key={don.id} className="p-4 rounded-xl bg-ivory-sand/50 border border-ivory-border space-y-2 text-xs">
                <div className="flex justify-between items-start">
                  <span className="font-mono text-ink-secondary">{don.donor.slice(0, 6)}...{don.donor.slice(-4)}</span>
                  <span className="font-mono font-bold text-ink-primary">{don.amountAvax} AVAX</span>
                </div>
                <div className="text-[11px] text-ink-secondary italic bg-ivory-paper px-2.5 py-1.5 rounded-lg border border-ivory-border">
                  "{don.donorMessage}"
                </div>
                <div className="flex justify-between items-center pt-1 text-[11px]">
                  <span className="text-ink-secondary font-medium truncate mr-2">{don.campaignTitle}</span>
                  <a
                    href={`${FUJI_NETWORK_CONFIG.blockExplorerUrls[0]}tx/${don.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-heritage-700 font-semibold hover:underline flex items-center gap-1 shrink-0"
                  >
                    Snowtrace <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View: Editorial Ledger Table */}
        <div className="hidden lg:block overflow-x-auto">
          {activeLedgerTab === 'disbursements' ? (
            <table className="w-full text-left text-xs text-ink-secondary">
              <thead className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-ivory-border bg-ivory-sand/40">
                <tr>
                  <th className="py-3 px-4 font-semibold rounded-tl-lg">Recipient Household</th>
                  <th className="py-3 px-4 font-semibold">District</th>
                  <th className="py-3 px-4 font-semibold">Need Assessment</th>
                  <th className="py-3 px-4 font-semibold">Delivered</th>
                  <th className="py-3 px-4 font-semibold">Audit Proof</th>
                  <th className="py-3 px-4 font-semibold text-right rounded-tr-lg">Explorer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {disbursements.map((d) => (
                  <tr key={d.id} className="hover:bg-ivory-sand/40 transition">
                    <td className="py-3.5 px-4 text-ink-primary font-medium">
                      <div>{d.beneficiaryNameMasked}</div>
                      <div className="text-[11px] font-mono text-ink-muted">{d.cnicHashMasked}</div>
                    </td>
                    <td className="py-3.5 px-4">{d.district}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-verified-soft text-verified border border-heritage-200">
                        {d.aiScore}/100 Verified
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-primary font-semibold">
                      {d.amountAvax.toFixed(2)} AVAX
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-muted text-[11px]">{d.aiProofHash}</td>
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={`${FUJI_NETWORK_CONFIG.blockExplorerUrls[0]}tx/${d.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-heritage-700 hover:text-heritage-600 font-semibold inline-flex items-center gap-1"
                      >
                        Verify <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs text-ink-secondary">
              <thead className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-ivory-border bg-ivory-sand/40">
                <tr>
                  <th className="py-3 px-4 font-semibold rounded-tl-lg">Contributor</th>
                  <th className="py-3 px-4 font-semibold">Appeal Supported</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-4 font-semibold">Dedication / Message</th>
                  <th className="py-3 px-4 font-semibold text-right rounded-tr-lg">Explorer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {donations.map((don) => (
                  <tr key={don.id} className="hover:bg-ivory-sand/40 transition">
                    <td className="py-3.5 px-4 font-mono text-ink-muted">
                      {don.donor.slice(0, 6)}...{don.donor.slice(-4)}
                    </td>
                    <td className="py-3.5 px-4 text-ink-primary font-semibold">
                      {don.campaignTitle}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-heritage-700 font-bold">
                      {don.amountAvax.toFixed(2)} AVAX
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary italic">
                      "{don.donorMessage}"
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={`${FUJI_NETWORK_CONFIG.blockExplorerUrls[0]}tx/${don.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-heritage-700 hover:text-heritage-600 font-semibold inline-flex items-center gap-1"
                      >
                        Verify <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
