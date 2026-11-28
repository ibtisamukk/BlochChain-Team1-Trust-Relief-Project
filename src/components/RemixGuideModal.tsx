import React, { useState } from 'react';
import { X, Copy, Check, ExternalLink, Award, Cpu, ArrowRight } from 'lucide-react';
import { FUJI_NETWORK_CONFIG, DEFAULT_CONTRACT_ADDRESS } from '../services/web3';

interface RemixGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  customContractAddress: string;
  onUpdateContractAddress: (addr: string) => void;
}

export const RemixGuideModal: React.FC<RemixGuideModalProps> = ({
  isOpen,
  onClose,
  customContractAddress,
  onUpdateContractAddress,
}) => {
  const [copiedChainId, setCopiedChainId] = useState(false);
  const [inputAddress, setInputAddress] = useState(customContractAddress || DEFAULT_CONTRACT_ADDRESS);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSaveAddress = () => {
    if (inputAddress.trim().startsWith('0x') && inputAddress.trim().length === 42) {
      onUpdateContractAddress(inputAddress.trim());
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-ink-primary/45 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-ivory-paper border border-ivory-border rounded-3xl shadow-precious-modal p-5 sm:p-7 max-h-[90vh] overflow-y-auto text-ink-primary my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-ivory-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-ink-primary">
                  Smart Contract Audit & Deployment
                </h2>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-gold-50 text-gold-600 border border-gold-200 font-mono font-medium">
                  Fuji C-AVAX
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Verified deployment architecture for Team1 Pakistan Basecamp
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-ink-muted hover:text-ink-primary hover:bg-ivory-sand transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-5 mt-5">
          {/* Quick Fuji Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-ivory-sand/70 border border-ivory-border">
              <span className="text-xs text-ink-muted block mb-0.5">Network Specification</span>
              <span className="font-semibold text-ink-primary text-xs sm:text-sm">Avalanche Fuji C-Chain</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-ivory-sand/70 border border-ivory-border flex items-center justify-between">
              <div>
                <span className="text-xs text-ink-muted block mb-0.5">Chain ID</span>
                <span className="font-mono font-semibold text-ink-primary text-xs sm:text-sm">43113 (0xa869)</span>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText('43113');
                  setCopiedChainId(true);
                  setTimeout(() => setCopiedChainId(false), 2000);
                }}
                className="text-xs p-1.5 rounded-lg hover:bg-ivory-paper text-ink-muted hover:text-heritage-700"
              >
                {copiedChainId ? <Check className="w-4 h-4 text-verified" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="p-3.5 rounded-2xl bg-ivory-sand/70 border border-ivory-border flex items-center justify-between">
              <div>
                <span className="text-xs text-ink-muted block mb-0.5">Gas Currency</span>
                <span className="font-semibold text-gold-600 text-xs sm:text-sm">AVAX (C-AVAX)</span>
              </div>
              <a
                href={FUJI_NETWORK_CONFIG.faucetUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs px-2.5 py-1 rounded-full bg-gold-50 border border-gold-200 text-gold-600 hover:bg-gold-100 flex items-center gap-1 font-semibold"
              >
                Faucet <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Steps 1 to 4 */}
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-ivory-sand/50 border border-ivory-border flex gap-3.5">
              <div className="w-7 h-7 rounded-full bg-heritage-700 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                1
              </div>
              <div className="flex-1 text-xs">
                <h3 className="font-semibold text-ink-primary">Get Testnet C-AVAX to your Core Wallet</h3>
                <p className="text-ink-secondary mt-1">
                  Ensure your Core Wallet is connected to Avalanche Fuji Testnet. Visit the official Avalanche Faucet to request test tokens for gas.
                </p>
                <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                  <a
                    href="https://faucet.avax.network/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white font-medium transition"
                  >
                    Open Avalanche Faucet <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://testnet.snowtrace.io/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full bg-ivory-paper hover:bg-ivory-mist text-ink-primary font-medium transition border border-ivory-border-strong"
                  >
                    Snowtrace Explorer <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory-sand/50 border border-ivory-border flex gap-3.5">
              <div className="w-7 h-7 rounded-full bg-heritage-700 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                2
              </div>
              <div className="flex-1 text-xs">
                <h3 className="font-semibold text-ink-primary">Open Remix IDE & Paste ReliefLedger.sol</h3>
                <p className="text-ink-secondary mt-1">
                  Open Remix IDE, create <code className="text-heritage-700 font-mono font-semibold">ReliefLedger.sol</code> and paste the audited smart contract from <code className="text-ink-primary font-mono">contracts/ReliefLedger.sol</code>.
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <a
                    href="https://remix.ethereum.org"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full bg-ivory-paper hover:bg-ivory-mist text-ink-primary border border-ivory-border-strong font-medium transition"
                  >
                    Open Remix IDE <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory-sand/50 border border-ivory-border flex gap-3.5">
              <div className="w-7 h-7 rounded-full bg-heritage-700 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                3
              </div>
              <div className="flex-1 text-xs">
                <h3 className="font-semibold text-ink-primary">Compile with Solidity 0.8.20+</h3>
                <p className="text-ink-secondary mt-1">
                  Select compiler version <span className="text-heritage-700 font-mono font-semibold">0.8.20</span>. Stack-too-deep protection is engineered into the contract getters and compiles with 0 warnings.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-ivory-sand/50 border border-ivory-border flex gap-3.5">
              <div className="w-7 h-7 rounded-full bg-heritage-700 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                4
              </div>
              <div className="flex-1 text-xs">
                <h3 className="font-semibold text-ink-primary">Deploy via Injected Provider (Core Wallet)</h3>
                <p className="text-ink-secondary mt-1">
                  Under <strong>Deploy & Run Transactions</strong>, select <strong>Injected Provider - Core</strong>, verify Chain ID <strong>43113</strong>, and click <strong>Deploy</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Active Contract Address Sync */}
          <div className="p-4 rounded-2xl bg-gold-50/70 border border-gold-200">
            <h4 className="text-xs font-semibold text-ink-primary flex items-center gap-2">
              <Cpu className="w-4 h-4 text-gold-600" /> Link Deployed Foundation Contract
            </h4>
            <p className="text-xs text-ink-secondary mt-1">
              Paste your deployed Remix contract address below to bind all dashboard interactions to your live smart contract:
            </p>
            <div className="mt-3 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={inputAddress}
                onChange={(e) => setInputAddress(e.target.value)}
                placeholder="0x..."
                className="flex-1 bg-ivory-paper border border-ivory-border rounded-xl px-3.5 py-2 text-xs font-mono text-ink-primary focus:outline-none focus:border-heritage-700"
              />
              <button
                onClick={handleSaveAddress}
                className="px-4 py-2 bg-heritage-700 hover:bg-heritage-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition shrink-0"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-gold-400" /> Linked!
                  </>
                ) : (
                  <>
                    Save Contract Address <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-ivory-border flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-ivory-sand hover:bg-ivory-mist text-ink-primary text-xs font-semibold transition border border-ivory-border"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
