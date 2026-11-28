import React, { useState } from 'react';
import { 
  Users, 
  Lock, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  FileCheck, 
  Info,
  Camera
} from 'lucide-react';
import { Province, Beneficiary } from '../../types';
import { PAKISTAN_DISTRICTS } from '../../data/pakistanData';
import { 
  hashCNIC, 
  validateCNICFormat, 
  formatCNICDisplay, 
  calculateVulnerabilityScore, 
  detectAnomalies,
  analyzeFieldDamagePhoto,
  VulnerabilityResult,
  MultiModalDamageResult
} from '../../services/aiEngine';
import { WalletState } from '../../services/web3';
import confetti from 'canvas-confetti';

interface BeneficiaryPortalProps {
  beneficiaries: Beneficiary[];
  wallet: WalletState;
  onRegisterBeneficiary: (newBeneficiary: Beneficiary) => void;
}

export const BeneficiaryPortal: React.FC<BeneficiaryPortalProps> = ({
  beneficiaries,
  wallet,
  onRegisterBeneficiary,
}) => {
  const [fullName, setFullName] = useState('');
  const [cnicRaw, setCnicRaw] = useState('');
  const [phone] = useState('');
  const [customWallet] = useState('');
  const [province, setProvince] = useState<Province>('Sindh');
  const [district, setDistrict] = useState('Dadu');
  const [familySize, setFamilySize] = useState(6);
  const [children, setChildren] = useState(4);
  const [elderly, setElderly] = useState(1);
  const [housingDamage, setHousingDamage] = useState<'Total Destruction' | 'Partial Damage' | 'Minor Damage' | 'Intact'>('Total Destruction');
  const [monthlyIncomePkr, setMonthlyIncomePkr] = useState(15000);
  const [hasDisabledMember, setHasDisabledMember] = useState(false);
  const [lostLivelihood, setLostLivelihood] = useState(true);

  const [selectedPhotoType, setSelectedPhotoType] = useState<'dadu_flooded_home' | 'lasbela_mudbrick' | 'swat_landslide' | 'none'>('dadu_flooded_home');
  const [photoAnalysisResult, setPhotoAnalysisResult] = useState<MultiModalDamageResult | null>(analyzeFieldDamagePhoto('dadu_flooded_home'));

  const [liveCnicHash, setLiveCnicHash] = useState<string>('');
  const [cnicError, setCnicError] = useState<string>('');
  const [evalResult, setEvalResult] = useState<VulnerabilityResult | null>(null);
  const [anomalyError, setAnomalyError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState<Beneficiary | null>(null);

  const handleCnicChange = (val: string) => {
    setCnicRaw(val);
    const clean = val.replace(/[^0-9]/g, '');
    if (clean.length === 13) {
      const validCheck = validateCNICFormat(clean);
      if (validCheck.valid) {
        setCnicError('');
        try {
          const hash = hashCNIC(clean);
          setLiveCnicHash(hash);
        } catch (e: any) {
          setCnicError(e.message);
        }
      } else {
        setCnicError(validCheck.message || 'Invalid CNIC format');
        setLiveCnicHash('');
      }
    } else {
      setLiveCnicHash('');
      setCnicError(clean.length > 13 ? 'CNIC cannot exceed 13 digits' : '');
    }
  };

  const handlePhotoSelect = (type: 'dadu_flooded_home' | 'lasbela_mudbrick' | 'swat_landslide' | 'none') => {
    setSelectedPhotoType(type);
    if (type !== 'none') {
      const res = analyzeFieldDamagePhoto(type);
      setPhotoAnalysisResult(res);
    } else {
      setPhotoAnalysisResult(null);
    }
  };

  const handleRunAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveCnicHash) {
      setCnicError('Please enter a valid 13-digit Pakistani CNIC first.');
      return;
    }

    const targetWallet = wallet.address || customWallet || '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const anomalyCheck = detectAnomalies(
      {
        cnic: cnicRaw,
        walletAddress: targetWallet,
        district,
        monthlyIncomePkr
      },
      beneficiaries
    );

    if (anomalyCheck.isAnomaly) {
      setAnomalyError(anomalyCheck.reason || 'Duplicate claim detected across relief registries.');
      setEvalResult(null);
      return;
    }

    setAnomalyError(null);

    const result = calculateVulnerabilityScore({
      province,
      district,
      familySize,
      dependentsChildren: children,
      dependentsElderly: elderly,
      housingDamage,
      monthlyIncomePkr,
      hasDisabledFamilyMember: hasDisabledMember,
      lostLivelihood: lostLivelihood,
      photoDamageLevel: photoAnalysisResult ? photoAnalysisResult.structuralFailureRisk : undefined
    });

    setEvalResult(result);
  };

  const handleSubmitRegistration = async () => {
    if (!evalResult || !liveCnicHash) return;

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));

    const finalBeneficiary: Beneficiary = {
      id: `BEN-${Date.now().toString().slice(-4)}`,
      cnic: cnicRaw,
      cnicHash: liveCnicHash,
      fullName: fullName || 'Verified Citizen',
      phone: phone || '+92 300 0000000',
      walletAddress: wallet.address || customWallet || '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      province,
      district,
      familySize,
      dependentsChildren: children,
      dependentsElderly: elderly,
      housingDamage,
      monthlyIncomePkr,
      aiVulnerabilityScore: evalResult.score,
      aiRecommendedAvax: evalResult.recommendedAvax,
      status: evalResult.score >= 50 ? 'ApprovedByAI' : 'PendingVerification',
      totalAidReceivedAvax: 0,
      aiVerificationProof: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    };

    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#0E3A2C', '#D4A349', '#166534']
    });

    onRegisterBeneficiary(finalBeneficiary);
    setRegisteredSuccess(finalBeneficiary);
    setIsSubmitting(false);
  };

  const handleReset = () => {
    setRegisteredSuccess(null);
    setEvalResult(null);
    setCnicRaw('');
    setLiveCnicHash('');
    setFullName('');
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Header */}
      <div className="trf-card p-5 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-ink-primary">
                Citizen Aid Registry
              </h1>
              <p className="text-xs text-ink-secondary mt-0.5">
                Privacy-first CNIC verification and compassionate disaster grant eligibility
              </p>
            </div>
          </div>
          <span className="font-urdu text-lg text-heritage-700 font-bold self-start sm:self-center">
            امدادی پورٹل
          </span>
        </div>

        {/* Privacy Strip */}
        <div className="p-3.5 rounded-2xl bg-ivory-sand/70 border border-ivory-border flex items-start space-x-3 text-xs text-ink-secondary">
          <Lock className="w-4 h-4 text-heritage-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Your 13-digit CNIC is cryptographically sealed on your own device using <code className="text-heritage-700 font-semibold font-mono">Keccak-256</code> before submission. Personal identity is never exposed publicly on-chain.
          </p>
        </div>
      </div>

      {registeredSuccess ? (
        /* Commemorative Registration Confirmation */
        <div className="trf-card p-7 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-verified-soft border-2 border-gold-400/50 text-verified flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[11px] uppercase font-semibold text-gold-600 tracking-[0.16em]">Application Approved</span>
            <h2 className="font-serif text-2xl font-semibold text-ink-primary mt-1">Household Registered for Aid</h2>
            <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 max-w-md mx-auto">
              {registeredSuccess.fullName} in {registeredSuccess.district}, {registeredSuccess.province} received a verified priority score of <strong className="text-heritage-700">{registeredSuccess.aiVulnerabilityScore}/100</strong>.
            </p>
          </div>

          <div className="max-w-md mx-auto p-4 rounded-2xl bg-ivory-sand/70 border border-ivory-border text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-muted">Recommended Grant:</span>
              <span className="font-mono font-bold text-heritage-700">{registeredSuccess.aiRecommendedAvax} C-AVAX</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Status:</span>
              <span className="font-semibold text-verified">{registeredSuccess.status}</span>
            </div>
            <div className="pt-2 border-t border-ivory-border">
              <span className="text-ink-muted block text-[10px] mb-1">Privacy-Sealed CNIC Hash:</span>
              <span className="text-[10px] font-mono text-ink-primary break-all bg-ivory-paper p-2 rounded-lg border border-ivory-border block">
                {registeredSuccess.cnicHash}
              </span>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="px-6 py-2.5 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white text-xs font-semibold transition shadow-sm"
          >
            Submit Another Household Claim
          </button>
        </div>
      ) : (
        /* Form & Assessment Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Side (7 cols) */}
          <div className="lg:col-span-7 trf-card p-5 sm:p-7 space-y-5">
            <h2 className="font-serif text-lg font-semibold text-ink-primary">Household Information</h2>

            <form onSubmit={handleRunAssessment} className="space-y-4 text-xs">
              <div>
                <label className="block text-ink-secondary mb-1.5 font-semibold">Head of Household Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ghulam Rasool Brohi"
                  className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2.5 text-xs text-ink-primary focus:outline-none focus:border-heritage-700"
                />
              </div>

              {/* CNIC with live hash */}
              <div>
                <div className="flex justify-between text-ink-secondary mb-1.5">
                  <label className="font-semibold">Pakistani CNIC (13 digits)</label>
                  <span className="text-[11px] font-mono text-ink-muted">XXXXX-XXXXXXX-X</span>
                </div>
                <input
                  type="text"
                  required
                  maxLength={15}
                  value={formatCNICDisplay(cnicRaw)}
                  onChange={(e) => handleCnicChange(e.target.value)}
                  placeholder="41201-8392019-3"
                  className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2.5 text-xs font-mono text-ink-primary focus:outline-none focus:border-heritage-700"
                />
                {cnicError && <p className="text-[11px] text-crimson mt-1 font-medium">{cnicError}</p>}

                {liveCnicHash && (
                  <div className="mt-2 p-2.5 rounded-xl bg-verified-soft border border-heritage-200 text-[10px] font-mono">
                    <span className="text-verified font-semibold font-sans">Local Privacy Seal (Keccak-256): </span>
                    <span className="text-ink-primary break-all select-all">{liveCnicHash}</span>
                  </div>
                )}
              </div>

              {/* Province & District */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-ink-secondary mb-1.5 font-semibold">Province</label>
                  <select
                    value={province}
                    onChange={(e) => {
                      const p = e.target.value as Province;
                      setProvince(p);
                      const d = PAKISTAN_DISTRICTS[p] || ['General'];
                      setDistrict(d[0]);
                    }}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2.5 text-xs text-ink-primary"
                  >
                    <option value="Sindh">Sindh</option>
                    <option value="Balochistan">Balochistan</option>
                    <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
                    <option value="Azad Kashmir">Azad Kashmir</option>
                  </select>
                </div>

                <div>
                  <label className="block text-ink-secondary mb-1.5 font-semibold">District</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2.5 text-xs text-ink-primary"
                  >
                    {(PAKISTAN_DISTRICTS[province] || []).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Housing Damage */}
              <div>
                <label className="block text-ink-secondary mb-1.5 font-semibold">Home Condition</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Total Destruction', 'Partial Damage', 'Minor Damage', 'Intact'] as const).map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setHousingDamage(lvl)}
                      className={`p-2.5 rounded-xl text-[11px] font-semibold border transition ${
                        housingDamage === lvl
                          ? 'bg-heritage-700 border-heritage-800 text-white shadow-sm'
                          : 'bg-ivory-base border-ivory-border text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Verification */}
              <div>
                <label className="block text-ink-secondary mb-1.5 font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-gold-600" />
                    Field Photo Inspection
                  </span>
                  <span className="text-[10px] text-ink-muted font-normal">Optional evidence</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'dadu_flooded_home', label: 'Indus Inundation' },
                    { id: 'lasbela_mudbrick', label: 'Flash Washout' },
                    { id: 'none', label: 'No Photo' }
                  ].map(opt => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => handlePhotoSelect(opt.id as any)}
                      className={`p-2 rounded-xl text-[11px] font-medium border transition ${
                        selectedPhotoType === opt.id
                          ? 'bg-gold-50 border-gold-400 text-gold-600 font-semibold'
                          : 'bg-ivory-base border-ivory-border text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Family Breakdown */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-ink-secondary mb-1 font-semibold">Family Size</label>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    value={familySize}
                    onChange={(e) => setFamilySize(Number(e.target.value))}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2 text-xs text-ink-primary font-mono"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary mb-1 font-semibold">Children (&lt;10y)</label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2 text-xs text-ink-primary font-mono"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary mb-1 font-semibold">Elderly (&gt;65y)</label>
                  <input
                    type="number"
                    min="0"
                    max="8"
                    value={elderly}
                    onChange={(e) => setElderly(Number(e.target.value))}
                    className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3 py-2 text-xs text-ink-primary font-mono"
                  />
                </div>
              </div>

              {/* Monthly Income */}
              <div>
                <label className="block text-ink-secondary mb-1 font-semibold">Monthly Income (PKR)</label>
                <input
                  type="number"
                  step="1000"
                  min="0"
                  value={monthlyIncomePkr}
                  onChange={(e) => setMonthlyIncomePkr(Number(e.target.value))}
                  className="w-full bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2 text-xs text-ink-primary font-mono"
                />
              </div>

              <div className="space-y-2 pt-1 text-ink-secondary">
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lostLivelihood}
                    onChange={(e) => setLostLivelihood(e.target.checked)}
                    className="rounded border-ivory-border-strong text-heritage-700 focus:ring-heritage-700"
                  />
                  <span>Lost crops, livestock, or primary daily livelihood</span>
                </label>
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasDisabledMember}
                    onChange={(e) => setHasDisabledMember(e.target.checked)}
                    className="rounded border-ivory-border-strong text-heritage-700 focus:ring-heritage-700"
                  />
                  <span>Family includes a disabled or chronically ill member</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-heritage-700 hover:bg-heritage-600 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-gold-400" />
                <span>Assess Household Eligibility</span>
              </button>
            </form>
          </div>

          {/* Scorecard Side (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="trf-card p-5 sm:p-7 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-ink-primary">Vulnerability Assessment</h2>

              {anomalyError ? (
                <div className="p-4 rounded-2xl bg-crimson-soft border border-red-200 text-crimson space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Duplicate Entry Prevented</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">{anomalyError}</p>
                </div>
              ) : evalResult ? (
                <div className="space-y-4 text-xs">
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-ivory-sand to-gold-50/60 border border-ivory-border text-center space-y-1">
                    <span className="text-[10px] text-gold-600 uppercase tracking-widest font-semibold block">
                      Assessed Need Score
                    </span>
                    <div className="font-serif text-4xl font-semibold text-ink-primary tabular-nums">
                      {evalResult.score} <span className="text-sm font-sans text-ink-muted font-normal">/ 100</span>
                    </div>
                    <span className="text-xs text-verified font-semibold block">
                      {evalResult.tier}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-ivory-sand/50 border border-ivory-border space-y-1.5 text-[11px] text-ink-secondary">
                    <span className="font-semibold text-ink-primary block mb-1">Key Contributing Factors</span>
                    <div className="flex justify-between">
                      <span>Housing Structural Impact:</span>
                      <span className="text-ink-primary font-mono font-semibold">+{evalResult.breakdown.housingScore} pts</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Household Dependency:</span>
                      <span className="text-ink-primary font-mono font-semibold">+{evalResult.breakdown.dependencyScore} pts</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Economic Hardship:</span>
                      <span className="text-ink-primary font-mono font-semibold">+{evalResult.breakdown.economicScore} pts</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Regional Risk ({district}):</span>
                      <span className="text-ink-primary font-mono font-semibold">+{evalResult.breakdown.geographicRiskScore} pts</span>
                    </div>
                    {evalResult.breakdown.visionAIModifier > 0 && (
                      <div className="flex justify-between text-verified font-semibold">
                        <span>Field Photo Verification:</span>
                        <span className="font-mono">+{evalResult.breakdown.visionAIModifier} pts</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-verified-soft border border-heritage-200 flex items-center justify-between">
                    <span className="text-xs font-medium text-verified">Recommended Grant:</span>
                    <span className="text-base font-bold text-heritage-700 font-mono">
                      {evalResult.recommendedAvax} C-AVAX
                    </span>
                  </div>

                  <button
                    onClick={handleSubmitRegistration}
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl bg-heritage-700 hover:bg-heritage-600 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    {isSubmitting ? (
                      <span>Recording on Avalanche Fuji...</span>
                    ) : (
                      <>
                        <FileCheck className="w-4 h-4 text-gold-400" />
                        <span>Register Household for Aid</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center text-ink-muted space-y-2.5 bg-ivory-sand/40 rounded-2xl border border-ivory-border">
                  <Info className="w-6 h-6 mx-auto text-gold-600" />
                  <p className="text-xs leading-relaxed">
                    Complete household details and click <strong>Assess Household Eligibility</strong> to view a transparent breakdown.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
