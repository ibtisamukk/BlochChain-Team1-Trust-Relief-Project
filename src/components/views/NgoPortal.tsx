import React, { useState } from 'react';
import { 
  Building2, 
  PlusCircle, 
  Sparkles 
} from 'lucide-react';
import { Campaign, Beneficiary, DisasterType, Province } from '../../types';
import { PAKISTAN_DISTRICTS } from '../../data/pakistanData';
import { WalletState } from '../../services/web3';
import confetti from 'canvas-confetti';

interface NgoPortalProps {
  campaigns: Campaign[];
  beneficiaries: Beneficiary[];
  wallet: WalletState;
  onCreateCampaign: (newCampaign: Partial<Campaign>) => void;
  onDisburseAid: (campaignId: number, beneficiary: Beneficiary, amountAvax: number, txHash: string) => void;
  onBatchDisburse: (campaignId: number, beneficiariesToPay: Beneficiary[]) => void;
}

export const NgoPortal: React.FC<NgoPortalProps> = ({
  campaigns,
  beneficiaries,
  wallet,
  onCreateCampaign,
  onDisburseAid,
  onBatchDisburse,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number>(campaigns[0]?.id || 1);
  const [isProcessingDisburse, setIsProcessingDisburse] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDisaster, setNewDisaster] = useState<DisasterType>('Flood');
  const [newProvince, setNewProvince] = useState<Province>('Sindh');
  const [newDistrict, setNewDistrict] = useState('Dadu');
  const [newTargetAvax, setNewTargetAvax] = useState('15.0');

  const approvedQueue = beneficiaries.filter(b => b.status === 'ApprovedByAI');
  const selectedCampaign = campaigns.find(c => c.id === selectedCampaignId) || campaigns[0];
  const availableFunds = selectedCampaign ? Math.max(0, selectedCampaign.totalDonatedAvax - selectedCampaign.totalDisbursedAvax) : 0;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onCreateCampaign({
      title: newTitle,
      description: newDesc,
      disasterType: newDisaster,
      province: newProvince,
      district: newDistrict,
      targetAmountAvax: parseFloat(newTargetAvax) || 10,
      totalDonatedAvax: 0,
      totalDisbursedAvax: 0,
      beneficiaryCount: 0,
      organizer: wallet.address || '0x3A219b128Fe1B898863f6C636d108E2f54B511d7',
      organizerName: 'Saylani Welfare / Edhi TRF Partner',
      isActive: true,
      imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80',
      urgencyLevel: 'Critical'
    });

    setShowCreateModal(false);
    setNewTitle('');
    setNewDesc('');
  };

  const handleSingleDisburse = async (b: Beneficiary) => {
    if (!selectedCampaign) return;
    if (availableFunds < b.aiRecommendedAvax) {
      alert(`Insufficient campaign pool! Available: ${availableFunds.toFixed(2)} AVAX, Required: ${b.aiRecommendedAvax} AVAX`);
      return;
    }

    setIsProcessingDisburse(b.id);
    try {
      await new Promise(r => setTimeout(r, 700));
      const simulatedTx = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      
      confetti({
        particleCount: 55,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#0E3A2C', '#D4A349', '#166534']
      });

      onDisburseAid(selectedCampaign.id, b, b.aiRecommendedAvax, simulatedTx);
    } finally {
      setIsProcessingDisburse(null);
    }
  };

  const handleBatchClick = () => {
    if (!selectedCampaign || approvedQueue.length === 0) return;
    const totalRequired = approvedQueue.reduce((acc, curr) => acc + curr.aiRecommendedAvax, 0);
    if (availableFunds < totalRequired) {
      alert(`Batch payout requires ${totalRequired.toFixed(2)} AVAX, but this campaign has ${availableFunds.toFixed(2)} AVAX unallocated.`);
      return;
    }

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0E3A2C', '#D4A349', '#166534']
    });

    onBatchDisburse(selectedCampaign.id, approvedQueue);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Header Card */}
      <div className="trf-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-ink-primary">
              Relief Agency Coordination
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Steward campaign pools and execute verified disbursements to awaiting families
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-sm shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-gold-400" />
          <span>New Appeal</span>
        </button>
      </div>

      {/* Campaign Selector & Pool Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 trf-card p-5 sm:p-6 space-y-4">
          <div>
            <label className="text-xs text-ink-secondary block mb-1.5 font-semibold">
              Select Active Relief Appeal
            </label>
            <select
              value={selectedCampaignId}
              onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
              className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2.5 text-xs font-medium text-ink-primary focus:outline-none focus:border-heritage-700"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id}: {c.title} ({c.district})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-ivory-border text-xs">
            <div className="p-3 rounded-xl bg-ivory-sand/60 border border-ivory-border">
              <span className="text-ink-muted block text-[11px]">Total Raised</span>
              <span className="font-bold text-ink-primary font-mono text-sm">
                {selectedCampaign?.totalDonatedAvax.toFixed(2)} AVAX
              </span>
            </div>
            <div className="p-3 rounded-xl bg-ivory-sand/60 border border-ivory-border">
              <span className="text-ink-muted block text-[11px]">Delivered</span>
              <span className="font-bold text-ink-secondary font-mono text-sm">
                {selectedCampaign?.totalDisbursedAvax.toFixed(2)} AVAX
              </span>
            </div>
            <div className="p-3 rounded-xl bg-verified-soft border border-heritage-200">
              <span className="text-verified block text-[11px] font-medium">Available</span>
              <span className="font-bold text-verified font-mono text-sm">
                {availableFunds.toFixed(2)} AVAX
              </span>
            </div>
          </div>
        </div>

        {/* Approval Queue Card */}
        <div className="trf-card p-5 sm:p-6 flex flex-col justify-between space-y-4 bg-gradient-to-br from-ivory-paper to-gold-50/40">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-serif text-base font-semibold text-ink-primary">Ready for Relief</span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-verified-soft text-verified border border-heritage-200">
                {approvedQueue.length} Ready
              </span>
            </div>
            <p className="text-xs text-ink-secondary mt-2 leading-relaxed">
              {approvedQueue.length} vetted Pakistani families have completed privacy checks and await C-AVAX settlement.
            </p>
          </div>

          <button
            onClick={handleBatchClick}
            disabled={approvedQueue.length === 0 || availableFunds <= 0}
            className="w-full py-2.5 px-4 rounded-xl bg-heritage-700 hover:bg-heritage-600 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span>Disburse Batch ({approvedQueue.length})</span>
          </button>
        </div>
      </div>

      {/* Beneficiaries Queue */}
      <div className="trf-card p-5 sm:p-7 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-ivory-border">
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink-primary">Household Evaluation Queue</h3>
            <p className="text-xs text-ink-secondary">Prioritized by verified vulnerability score</p>
          </div>
          <span className="text-xs text-ink-secondary font-mono bg-ivory-sand px-3 py-1 rounded-full border border-ivory-border">
            Total: <strong className="text-ink-primary">{beneficiaries.length}</strong>
          </span>
        </div>

        {/* Mobile View */}
        <div className="block lg:hidden space-y-3">
          {beneficiaries.map((b) => (
            <div key={b.id} className="p-4 rounded-2xl bg-ivory-sand/50 border border-ivory-border space-y-2.5 text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-ink-primary">{b.fullName}</div>
                  <div className="text-[11px] text-ink-secondary">{b.district}, {b.province}</div>
                </div>
                <span className="text-xs font-bold font-mono text-heritage-700">
                  {b.aiRecommendedAvax} AVAX
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px] pt-2 border-t border-ivory-border">
                <span className="text-ink-muted">
                  Damage: <span className="text-ink-primary font-medium">{b.housingDamage}</span>
                </span>
                <span className="font-mono font-semibold text-gold-600">
                  Score: {b.aiVulnerabilityScore}/100
                </span>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                  b.status === 'Disbursed'
                    ? 'bg-verified-soft text-verified border border-heritage-200'
                    : b.status === 'ApprovedByAI'
                    ? 'bg-gold-50 text-gold-600 border border-gold-200'
                    : 'bg-ivory-paper text-ink-muted border border-ivory-border'
                }`}>
                  {b.status}
                </span>

                {b.status === 'ApprovedByAI' && (
                  <button
                    onClick={() => handleSingleDisburse(b)}
                    disabled={isProcessingDisburse === b.id}
                    className="px-3.5 py-1.5 rounded-lg bg-heritage-700 hover:bg-heritage-600 text-white font-semibold text-[11px] transition"
                  >
                    {isProcessingDisburse === b.id ? 'Sending...' : 'Disburse'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-xs text-ink-secondary">
            <thead className="text-[11px] uppercase tracking-wider text-ink-muted border-b border-ivory-border bg-ivory-sand/40">
              <tr>
                <th className="py-3 px-4 font-semibold rounded-tl-lg">Applicant</th>
                <th className="py-3 px-4 font-semibold">District</th>
                <th className="py-3 px-4 font-semibold">Housing Condition</th>
                <th className="py-3 px-4 font-semibold">Priority</th>
                <th className="py-3 px-4 font-semibold">Grant</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right rounded-tr-lg">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {beneficiaries.map((b) => (
                <tr key={b.id} className="hover:bg-ivory-sand/40 transition">
                  <td className="py-3.5 px-4 text-ink-primary font-semibold">
                    <div>{b.fullName}</div>
                    <div className="text-[11px] font-mono font-normal text-ink-muted">{b.cnicHash.slice(0, 10)}...</div>
                  </td>
                  <td className="py-3.5 px-4">{b.district}</td>
                  <td className="py-3.5 px-4">{b.housingDamage}</td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-ink-primary">
                    {b.aiVulnerabilityScore}/100
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-heritage-700">
                    {b.aiRecommendedAvax} AVAX
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`text-[11px] px-2.5 py-1 rounded-full font-semibold ${
                      b.status === 'Disbursed'
                        ? 'bg-verified-soft text-verified border border-heritage-200'
                        : b.status === 'ApprovedByAI'
                        ? 'bg-gold-50 text-gold-600 border border-gold-200'
                        : 'bg-ivory-sand text-ink-muted border border-ivory-border'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {b.status === 'ApprovedByAI' ? (
                      <button
                        onClick={() => handleSingleDisburse(b)}
                        disabled={isProcessingDisburse === b.id}
                        className="px-3.5 py-1.5 rounded-lg bg-heritage-700 hover:bg-heritage-600 text-white font-semibold text-xs transition"
                      >
                        {isProcessingDisburse === b.id ? '...' : 'Disburse'}
                      </button>
                    ) : (
                      <span className="text-ink-muted text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-primary/45 backdrop-blur-sm">
          <div className="trf-card p-6 sm:p-7 w-full max-w-lg space-y-5 shadow-precious-modal">
            <h3 className="font-serif text-xl font-semibold text-ink-primary">Launch New Relief Appeal</h3>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-ink-secondary font-semibold mb-1">Appeal Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Swat Winter Disaster Rapid Response"
                  className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2.5 text-ink-primary focus:outline-none focus:border-heritage-700"
                />
              </div>

              <div>
                <label className="block text-ink-secondary font-semibold mb-1">Appeal Description</label>
                <textarea
                  rows={2}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe relief ration specs and affected communities..."
                  className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2.5 text-ink-primary focus:outline-none focus:border-heritage-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-semibold mb-1">Crisis Type</label>
                  <select
                    value={newDisaster}
                    onChange={(e) => setNewDisaster(e.target.value as DisasterType)}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2.5 text-ink-primary"
                  >
                    <option value="Flood">Flood</option>
                    <option value="Earthquake">Earthquake</option>
                    <option value="Drought">Drought</option>
                    <option value="WinterRelief">Winter Relief</option>
                  </select>
                </div>

                <div>
                  <label className="block text-ink-secondary font-semibold mb-1">Goal (C-AVAX)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={newTargetAvax}
                    onChange={(e) => setNewTargetAvax(e.target.value)}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2.5 text-ink-primary font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-semibold mb-1">Province</label>
                  <select
                    value={newProvince}
                    onChange={(e) => {
                      const p = e.target.value as Province;
                      setNewProvince(p);
                      const districts = PAKISTAN_DISTRICTS[p] || ['General'];
                      setNewDistrict(districts[0]);
                    }}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2.5 text-ink-primary"
                  >
                    <option value="Sindh">Sindh</option>
                    <option value="Balochistan">Balochistan</option>
                    <option value="Khyber Pakhtunkhwa">KPK</option>
                    <option value="Punjab">Punjab</option>
                  </select>
                </div>

                <div>
                  <label className="block text-ink-secondary font-semibold mb-1">District</label>
                  <select
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2.5 text-ink-primary"
                  >
                    {(PAKISTAN_DISTRICTS[newProvince] || []).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-ivory-border">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-full border border-ivory-border text-ink-secondary hover:text-ink-primary font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white font-semibold"
                >
                  Publish Appeal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
