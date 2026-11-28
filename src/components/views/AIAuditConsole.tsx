import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Satellite, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  RefreshCw,
  Sparkles,
  Bot,
  Send,
  Camera,
  Lock
} from 'lucide-react';
import { AIAnomalyAlert, Beneficiary } from '../../types';
import { INITIAL_ANOMALIES } from '../../data/pakistanData';
import { 
  analyzeFieldDamagePhoto, 
  runAgenticAuditPipeline, 
  queryReliefAgent, 
  AgentStepLog, 
  MultiModalDamageResult 
} from '../../services/aiEngine';

interface AIAuditConsoleProps {
  beneficiaries: Beneficiary[];
}

export const AIAuditConsole: React.FC<AIAuditConsoleProps> = ({ beneficiaries }) => {
  const [anomalies] = useState<AIAnomalyAlert[]>(INITIAL_ANOMALIES);
  
  const [selectedPhotoPreset, setSelectedPhotoPreset] = useState<'dadu_flooded_home' | 'lasbela_mudbrick' | 'swat_landslide' | 'rajanpur_crops'>('dadu_flooded_home');
  const [visionAnalysis, setVisionAnalysis] = useState<MultiModalDamageResult>(analyzeFieldDamagePhoto('dadu_flooded_home'));
  const [, setIsAnalyzingPhoto] = useState(false);

  const [candidateProfile, setCandidateProfile] = useState<'legitimate_dadu' | 'duplicate_sybil' | 'rural_lasbela'>('legitimate_dadu');
  const [isAgentSwarmRunning, setIsAgentSwarmRunning] = useState(false);
  const [agentLogs, setAgentLogs] = useState<AgentStepLog[]>([]);
  const [swarmDecision, setSwarmDecision] = useState<{ decision: string; score: number; recommendedAvax: number; proofHash: string } | null>(null);

  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'agent'; text: string; artifacts?: string[] }>>([
    {
      sender: 'agent',
      text: 'Salam! I am your Relief Assistant for Trust Relief Foundation. Ask me about protected beneficiary records, flood impact across Pakistani districts, or how donations are verified.',
      artifacts: ['Verification Active', 'Avalanche Fuji']
    }
  ]);

  const handleRunPhotoAnalysis = async (preset: 'dadu_flooded_home' | 'lasbela_mudbrick' | 'swat_landslide' | 'rajanpur_crops') => {
    setSelectedPhotoPreset(preset);
    setIsAnalyzingPhoto(true);
    await new Promise(r => setTimeout(r, 550));
    setVisionAnalysis(analyzeFieldDamagePhoto(preset));
    setIsAnalyzingPhoto(false);
  };

  const handleRunAgentSwarm = async () => {
    setIsAgentSwarmRunning(true);
    setAgentLogs([]);
    setSwarmDecision(null);

    const candidateData = candidateProfile === 'legitimate_dadu'
      ? {
          fullName: 'Khadim Hussain Baloch',
          cnic: '32403-1092847-5',
          province: 'Punjab' as const,
          district: 'Rajanpur',
          housingDamage: 'Total Destruction',
          familySize: 8,
          monthlyIncomePkr: 14000
        }
      : candidateProfile === 'duplicate_sybil'
      ? {
          fullName: 'Ghulam Rasool (Duplicate Test)',
          cnic: '41201-8392019-3',
          province: 'Sindh' as const,
          district: 'Dadu',
          housingDamage: 'Total Destruction',
          familySize: 8,
          monthlyIncomePkr: 14000
        }
      : {
          fullName: 'Bibi Shahzadi Mengal',
          cnic: '54401-9281740-9',
          province: 'Balochistan' as const,
          district: 'Lasbela',
          housingDamage: 'Total Destruction',
          familySize: 7,
          monthlyIncomePkr: 11000
        };

    const res = await runAgenticAuditPipeline(
      candidateData,
      beneficiaries,
      (newStep) => {
        setAgentLogs(prev => {
          const index = prev.findIndex(item => item.agent === newStep.agent);
          if (index >= 0) {
            const copy = [...prev];
            copy[index] = newStep;
            return copy;
          }
          return [...prev, newStep];
        });
      }
    );

    setSwarmDecision({
      decision: res.finalDecision,
      score: res.score,
      recommendedAvax: res.recommendedAvax,
      proofHash: res.proofHash
    });
    setIsAgentSwarmRunning(false);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    setChatInput('');

    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);

    setTimeout(() => {
      const response = queryReliefAgent(userText, beneficiaries);
      setChatMessages(prev => [
        ...prev,
        {
          sender: 'agent',
          text: response.response,
          artifacts: response.relatedArtifacts
        }
      ]);
    }, 450);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Warm Header */}
      <div className="trf-card p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gold-50 border border-gold-200 text-gold-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif text-xl sm:text-2xl font-semibold text-ink-primary">
                  Impact & Fraud Verification Studio
                </h1>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-verified-soft text-verified border border-heritage-200 font-semibold">
                  ReliefAgent 2.0
                </span>
              </div>
              <p className="text-xs text-ink-secondary mt-0.5">
                Multi-step humanitarian vetting, field photo analysis, and natural-language transparency assistant
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-verified font-medium">
            <span className="w-2 h-2 rounded-full bg-verified animate-pulse" />
            <span>Fuji Verification Online</span>
          </div>
        </div>
      </div>

      {/* 4 Verification Pillars */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="trf-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-ink-primary">
              <Satellite className="w-4 h-4 text-heritage-700" /> Satellite Mapping
            </span>
            <span className="w-2 h-2 rounded-full bg-verified" />
          </div>
          <div className="font-serif text-lg font-semibold text-ink-primary">Sentinel-1 Radar</div>
          <span className="text-[11px] text-ink-muted block">Flood depth cross-checks</span>
        </div>

        <div className="trf-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-ink-primary">
              <ShieldAlert className="w-4 h-4 text-crimson" /> Fraud Protection
            </span>
            <span className="w-2 h-2 rounded-full bg-verified" />
          </div>
          <div className="font-serif text-lg font-semibold text-crimson">148 Stopped</div>
          <span className="text-[11px] text-ink-muted block">Duplicate claim screening</span>
        </div>

        <div className="trf-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-ink-primary">
              <TrendingUp className="w-4 h-4 text-gold-600" /> Fair Prioritization
            </span>
            <span className="w-2 h-2 rounded-full bg-verified" />
          </div>
          <div className="font-serif text-lg font-semibold text-gold-600">Needs Index</div>
          <span className="text-[11px] text-ink-muted block">Vulnerability weighting</span>
        </div>

        <div className="trf-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-ink-primary">
              <Lock className="w-4 h-4 text-heritage-700" /> Direct Settlement
            </span>
            <span className="w-2 h-2 rounded-full bg-verified" />
          </div>
          <div className="font-serif text-lg font-semibold text-heritage-700">Fuji C-AVAX</div>
          <span className="text-[11px] text-ink-muted block">~1.2s public finality</span>
        </div>
      </div>

      {/* SECTION 1: Interactive Vetting Pipeline */}
      <section className="trf-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-gold-600 font-semibold block mb-1">
              Live Demonstration
            </span>
            <h2 className="font-serif text-xl font-semibold text-ink-primary">
              Household Vetting Walkthrough
            </h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Choose a sample case to see how our 4 verification checks safeguard relief funds
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <select
              value={candidateProfile}
              onChange={(e) => setCandidateProfile(e.target.value as any)}
              disabled={isAgentSwarmRunning}
              className="bg-ivory-base border border-ivory-border rounded-xl px-3.5 py-2 text-xs text-ink-primary font-medium focus:outline-none focus:border-heritage-700"
            >
              <option value="legitimate_dadu">Case A: Flood-Affected Family (Rajanpur)</option>
              <option value="duplicate_sybil">Case B: Duplicate Claim Attempt (Dadu)</option>
              <option value="rural_lasbela">Case C: Flash Flood Emergency (Lasbela)</option>
            </select>

            <button
              onClick={handleRunAgentSwarm}
              disabled={isAgentSwarmRunning}
              className="px-5 py-2.5 rounded-full bg-heritage-700 hover:bg-heritage-600 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shrink-0 shadow-sm"
            >
              {isAgentSwarmRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying Case...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                  <span>Run Verification</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {['SentinelVision', 'FraudGuard', 'VulnerabilityScorer', 'OnChainDispatcher'].map((agentName, idx) => {
            const log = agentLogs.find(l => l.agent === agentName);
            const isCurrentRunning = isAgentSwarmRunning && (!log || log.status === 'running');
            
            return (
              <div
                key={agentName}
                className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-3 ${
                  log?.status === 'flagged'
                    ? 'bg-crimson-soft border-red-200'
                    : log?.status === 'success'
                    ? 'bg-verified-soft border-heritage-200'
                    : isCurrentRunning
                    ? 'bg-gold-50 border-gold-200 animate-pulse'
                    : 'bg-ivory-sand/50 border-ivory-border'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-mono text-[10px] text-ink-muted">Step #{idx + 1}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      log?.status === 'flagged'
                        ? 'bg-ivory-paper text-crimson border border-red-200'
                        : log?.status === 'success'
                        ? 'bg-ivory-paper text-verified border border-heritage-200'
                        : isCurrentRunning
                        ? 'bg-ivory-paper text-gold-600 border border-gold-200'
                        : 'bg-ivory-paper text-ink-muted border border-ivory-border'
                    }`}>
                      {log ? log.status.toUpperCase() : 'READY'}
                    </span>
                  </div>

                  <h3 className="font-semibold text-ink-primary text-xs">{agentName}</h3>
                  <p className="text-[11px] text-ink-secondary mt-1 leading-relaxed">
                    {log ? log.thought : 'Waiting for case verification to begin...'}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-ivory-paper border border-ivory-border text-[11px] font-mono">
                  <span className="text-ink-muted font-sans block text-[10px]">Outcome:</span>
                  <span className={log?.status === 'flagged' ? 'text-crimson font-semibold' : 'text-ink-primary'}>
                    {log ? log.outputData : 'Standby'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Decision Banner */}
        {swarmDecision && (
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
            swarmDecision.decision === 'FLAGGED'
              ? 'bg-crimson-soft border-red-200 text-crimson'
              : 'bg-verified-soft border-heritage-200 text-verified'
          }`}>
            <div className="flex items-center gap-3">
              {swarmDecision.decision === 'FLAGGED' ? (
                <AlertTriangle className="w-5 h-5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              )}
              <div>
                <span className="font-bold uppercase tracking-wider block">
                  Verification Result: {swarmDecision.decision}
                </span>
                <span className="text-[11px] text-ink-secondary">
                  {swarmDecision.decision === 'FLAGGED'
                    ? 'Duplicate claim intercepted before any public funds left the pool.'
                    : `Priority Score: ${swarmDecision.score}/100 • Recommended Grant: ${swarmDecision.recommendedAvax} C-AVAX.`}
                </span>
              </div>
            </div>

            <div className="font-mono text-[11px] text-ink-muted truncate max-w-xs">
              Proof: {swarmDecision.proofHash}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: Field Damage Photo Studio */}
      <section className="trf-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-gold-600" />
              <h2 className="font-serif text-xl font-semibold text-ink-primary">
                Field Damage Verification Gallery
              </h2>
            </div>
            <p className="text-xs text-ink-secondary mt-0.5">
              Computer-vision inspection assessing structural damage and flood depth from field submissions
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {[
              { id: 'dadu_flooded_home', label: 'Dadu Flooded Home' },
              { id: 'lasbela_mudbrick', label: 'Lasbela Flash Washout' },
              { id: 'swat_landslide', label: 'Swat Landslide' },
              { id: 'rajanpur_crops', label: 'Rajanpur Crop Loss' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => handleRunPhotoAnalysis(item.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  selectedPhotoPreset === item.id
                    ? 'bg-heritage-700 border-heritage-800 text-white shadow-sm'
                    : 'bg-ivory-sand/70 border-ivory-border text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-ivory-sand border border-ivory-border">
            <img
              src={
                selectedPhotoPreset === 'dadu_flooded_home'
                  ? 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80'
                  : selectedPhotoPreset === 'lasbela_mudbrick'
                  ? 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80'
                  : selectedPhotoPreset === 'swat_landslide'
                  ? 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1200&q=80'
                  : 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80'
              }
              alt={visionAnalysis.imageTitle}
              className="w-full h-full object-cover"
            />

            <div className="absolute inset-3 border-2 border-dashed border-gold-400 rounded-xl pointer-events-none flex flex-col justify-between p-3">
              <div className="self-start px-2.5 py-1 rounded-full bg-ivory-paper/95 text-ink-primary text-[10px] font-semibold shadow-sm">
                {visionAnalysis.detectedDamage} ({visionAnalysis.confidenceScore}%)
              </div>
              <div className="self-end px-2.5 py-1 rounded-full bg-heritage-700/95 text-white text-[10px] font-semibold shadow-sm">
                Water Depth: {visionAnalysis.waterLevelDepthMeters}m
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-5 rounded-2xl bg-ivory-sand/60 border border-ivory-border space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-ivory-border">
              <div>
                <span className="text-[10px] uppercase font-semibold text-gold-600">Assessed Location</span>
                <h3 className="font-serif font-semibold text-ink-primary text-base">{visionAnalysis.imageTitle}</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-verified-soft text-verified border border-heritage-200 font-semibold font-mono">
                {visionAnalysis.confidenceScore}% Match
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-ivory-paper border border-ivory-border">
                <span className="text-ink-muted text-[11px] block">Standing Water Level</span>
                <span className="text-base font-bold text-heritage-700 font-mono">
                  {visionAnalysis.waterLevelDepthMeters} meters
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-ivory-paper border border-ivory-border">
                <span className="text-ink-muted text-[11px] block">Structural Risk</span>
                <span className="text-base font-bold text-crimson font-mono">
                  {visionAnalysis.structuralFailureRisk}%
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-ink-primary text-[11px] font-semibold block">Observed Evidence:</span>
              {visionAnalysis.visualHighlights.map((hl, i) => (
                <div key={i} className="flex items-center gap-2 text-ink-secondary text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-verified shrink-0" />
                  <span>{hl}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-ivory-border">
              <span className="text-ink-muted block text-[10px] mb-1">Anchored Verification Hash:</span>
              <span className="font-mono text-heritage-700 text-[10px] break-all select-all bg-ivory-paper px-2.5 py-1.5 rounded-lg border border-ivory-border block">
                {visionAnalysis.aiProofHash}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Relief Assistant & Fraud Prevention Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 trf-card p-5 sm:p-7 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-ivory-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gold-50 border border-gold-200 text-gold-600 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-semibold text-ink-primary text-base">Relief Assistant</h3>
                  <span className="text-[11px] text-verified font-medium">Humanitarian & Transparency Guide</span>
                </div>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-verified-soft text-verified border border-heritage-200 font-medium">
                Online
              </span>
            </div>

            <div className="h-64 overflow-y-auto space-y-3 py-4 pr-1 text-xs">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-heritage-700 text-white rounded-br-none shadow-sm'
                        : 'bg-ivory-sand/80 border border-ivory-border text-ink-primary rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.artifacts && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {msg.artifacts.map((art, aIdx) => (
                        <span key={aIdx} className="text-[10px] px-2 py-0.5 rounded-full bg-ivory-paper text-heritage-700 border border-ivory-border font-medium">
                          {art}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-ivory-border">
              {[
                'Why was CNIC 41201 flagged?',
                'Show flood severity for Dadu & Lasbela',
                'Explain Fuji C-AVAX gas policy'
              ].map(chip => (
                <button
                  key={chip}
                  onClick={() => setChatInput(chip)}
                  className="px-3 py-1 rounded-full bg-ivory-sand hover:bg-ivory-mist text-ink-secondary hover:text-ink-primary border border-ivory-border text-[10px] font-medium transition"
                >
                  "{chip}"
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-2 pt-1">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about district relief, flagged claims, or Avalanche finality..."
              className="flex-1 bg-ivory-base border border-ivory-border rounded-xl px-4 py-2.5 text-xs text-ink-primary focus:outline-none focus:border-heritage-700"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-heritage-700 hover:bg-heritage-600 text-white text-xs font-semibold transition flex items-center justify-center shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>

        <section className="lg:col-span-5 trf-card p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-ivory-border">
            <h3 className="font-serif font-semibold text-ink-primary text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-crimson" />
              Safeguarded Claims
            </h3>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-crimson-soft text-crimson border border-red-200 font-semibold">
              Blocked Automatically
            </span>
          </div>

          <div className="space-y-3">
            {anomalies.map(a => (
              <div key={a.id} className="p-4 rounded-2xl bg-ivory-sand/60 border border-ivory-border space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink-primary flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full bg-crimson" />
                    {a.title}
                  </span>
                  <span className="text-[10px] font-medium text-ink-muted">{a.district}</span>
                </div>
                <p className="text-[11px] text-ink-secondary leading-relaxed">{a.description}</p>
                <div className="p-2.5 rounded-xl bg-ivory-paper text-[10px] flex justify-between items-center text-ink-muted border border-ivory-border">
                  <span>Action Taken:</span>
                  <span className="font-semibold text-verified">{a.actionTaken}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
