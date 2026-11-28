import React, { useState } from 'react';
import { 
  X, 
  Heart, 
  ExternalLink, 
  Check, 
  Wallet, 
  AlertTriangle, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Campaign } from '../types';
import { 
  WalletState, 
  FUJI_NETWORK_CONFIG, 
  executeDonationTransaction, 
  switchOrAddFujiNetwork 
} from '../services/web3';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: Campaign | null;
  wallet: WalletState;
  onDonateSuccess: (campaignId: number, amountAvax: number, message: string, txHash: string, newBalanceAvax?: string) => void;
  onConnectWallet: () => void;
}

const PRESET_AMOUNTS = [0.1, 0.25, 0.5, 1.0, 2.5];

const PRESET_MESSAGES = [
  'Emergency Rations Grant',
  'Flood Relief Zakat 2026',
  'Winter Shelter Support',
  'Medical Relief Package'
];

export const DonationModal: React.FC<DonationModalProps> = ({
  isOpen,
  onClose,
  campaign,
  wallet,
  onDonateSuccess,
  onConnectWallet,
}) => {
  const [amount, setAmount] = useState<string>('0.5');
  const [message, setMessage] = useState<string>('Emergency Rations Grant');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [txReceipt, setTxReceipt] = useState<{ txHash: string; amount: number; message: string; blockNumber?: number } | null>(null);

  if (!isOpen || !campaign) return null;

  const numericAmount = parseFloat(amount);
  const currentBalance = parseFloat(wallet.balanceAvax || '0');
  const hasInsufficientBalance = wallet.isConnected && !isNaN(numericAmount) && numericAmount > 0 && currentBalance > 0 && currentBalance < numericAmount;

  const handleDonate = async () => {
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Please enter a valid donation amount.');
      return;
    }

    if (!wallet.isConnected) {
      onConnectWallet();
      return;
    }

    if (!wallet.isFujiTestnet) {
      const switched = await switchOrAddFujiNetwork();
      if (!switched) {
        setErrorMessage('Please switch to Avalanche Fuji Testnet (Chain ID 43113) in your Core Wallet.');
        return;
      }
    }

    if (hasInsufficientBalance) {
      setErrorMessage(`Insufficient C-AVAX balance. You have ${currentBalance.toFixed(4)} AVAX, but need ${numericAmount} AVAX.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage('Please confirm this contribution in your Core Wallet popup...');

    try {
      const result = await executeDonationTransaction(
        wallet,
        campaign.id,
        numericAmount,
        message,
        campaign.organizer
      );

      setStatusMessage('Contribution verified on Avalanche Fuji.');

      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#0E3A2C', '#D4A349', '#166534', '#F8EDD2']
      });

      setTxReceipt({
        txHash: result.txHash,
        amount: numericAmount,
        message,
        blockNumber: result.blockNumber
      });

      onDonateSuccess(campaign.id, numericAmount, message, result.txHash, result.newBalanceAvax);
    } catch (err: any) {
      console.error('Real on-chain donation error:', err);
      if (err.code === 4001 || err?.message?.includes('User rejected') || err?.message?.includes('rejected')) {
        setErrorMessage('Transaction was cancelled in Core Wallet.');
      } else if (err?.message?.includes('Insufficient C-AVAX balance') || err?.code === 'INSUFFICIENT_FUNDS') {
        setErrorMessage('Insufficient C-AVAX balance to cover amount and gas. You can request test AVAX from the Avalanche Faucet.');
      } else {
        setErrorMessage(err.message || 'Transaction failed on Avalanche Fuji C-Chain.');
      }
    } finally {
      setIsSubmitting(false);
      setStatusMessage('');
    }
  };

  const handleClose = () => {
    setTxReceipt(null);
    setErrorMessage(null);
    setStatusMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-ink-primary/45 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-ivory-paper border border-ivory-border rounded-3xl shadow-precious-modal p-5 sm:p-7 text-ink-primary max-h-[92vh] overflow-y-auto my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-ivory-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 text-gold-600 flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 fill-gold-400/30 text-gold-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-ink-primary">
                  Direct Relief Gift
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-verified-soft text-verified border border-heritage-200 font-medium">
                  Avalanche Fuji
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">100% goes straight to verified families</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-ink-muted hover:text-ink-primary hover:bg-ivory-sand transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {txReceipt ? (
          /* Commemorative Certificate Receipt */
          <div className="py-6 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-verified-soft border-2 border-gold-400/60 text-verified flex items-center justify-center shadow-sm">
              <Check className="w-8 h-8 stroke-[2.25]" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-gold-600 font-semibold block mb-1">
                Verified Certificate of Impact
              </span>
              <h3 className="font-serif text-2xl font-semibold text-ink-primary">Thank You for Giving</h3>
              <p className="text-xs sm:text-sm text-ink-secondary mt-1.5">
                Your gift of <span className="text-heritage-700 font-mono font-bold">{txReceipt.amount} C-AVAX</span> has been recorded on-chain for:
              </p>
              <p className="text-xs font-semibold text-ink-primary mt-1">{campaign.title}</p>
              {txReceipt.blockNumber && (
                <span className="inline-block text-[11px] text-ink-muted font-mono mt-2 bg-ivory-sand px-3 py-0.5 rounded-full border border-ivory-border">
                  Confirmed in Block #{txReceipt.blockNumber}
                </span>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-ivory-sand/70 border border-ivory-border text-left space-y-3 text-xs">
              <div>
                <span className="text-[11px] text-ink-muted block mb-1 font-medium">Your Dedication Message:</span>
                <span className="text-ink-primary italic text-xs bg-ivory-paper px-3 py-2 rounded-xl block border border-ivory-border">
                  "{txReceipt.message}"
                </span>
              </div>
              <div className="pt-2 border-t border-ivory-border">
                <span className="text-[11px] text-ink-muted block mb-1 font-medium">Avalanche Transaction Hash:</span>
                <span className="text-[11px] text-heritage-700 break-all select-all font-mono block bg-ivory-paper p-2.5 rounded-xl border border-ivory-border">
                  {txReceipt.txHash}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={`${FUJI_NETWORK_CONFIG.blockExplorerUrls[0]}tx/${txReceipt.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 px-4 rounded-xl bg-ivory-paper hover:bg-ivory-sand text-ink-primary text-xs font-semibold flex items-center justify-center gap-2 transition border border-ivory-border-strong"
              >
                <span>View on Snowtrace</span>
                <ExternalLink className="w-3.5 h-3.5 text-gold-600" />
              </a>
              <button
                onClick={handleClose}
                className="py-3 px-7 rounded-xl bg-heritage-700 hover:bg-heritage-600 text-white text-xs font-semibold transition shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Clean Warm Donation Form */
          <div className="space-y-4 sm:space-y-5 mt-5 text-xs">
            {/* Recipient Appeal Card */}
            <div className="p-3.5 rounded-2xl bg-ivory-sand/70 border border-ivory-border flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] text-gold-600 uppercase tracking-wider font-semibold block">
                  Supporting Appeal
                </span>
                <span className="font-serif font-semibold text-ink-primary text-sm sm:text-base truncate block">
                  {campaign.title}
                </span>
                <span className="text-[11px] text-ink-secondary mt-0.5 block">
                  {campaign.district}, {campaign.province}
                </span>
              </div>
              <span className="shrink-0 text-right font-mono text-xs text-heritage-700 font-semibold bg-ivory-paper px-3 py-1.5 rounded-xl border border-ivory-border">
                Goal: {campaign.targetAmountAvax} AVAX
              </span>
            </div>

            {/* Wallet Authentication Status */}
            {wallet.isConnected ? (
              <div className="p-3 rounded-xl bg-verified-soft/80 border border-heritage-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-verified shrink-0" />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-ink-primary font-mono font-semibold">
                      {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-ivory-paper text-verified border border-heritage-200 font-semibold">
                      Signed In
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-ink-secondary text-[11px]">Balance: </span>
                  <span className="font-mono font-bold text-ink-primary">
                    {parseFloat(wallet.balanceAvax).toFixed(3)} C-AVAX
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-ivory-sand border border-ivory-border flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-ink-secondary">
                  <span className="w-2 h-2 rounded-full bg-gold-500 shrink-0" />
                  <span>Wallet Status: <strong className="text-ink-primary">Not Signed In</strong></span>
                </div>
                <span className="text-[11px] text-gold-600 font-semibold">Core Wallet Ready</span>
              </div>
            )}

            {/* Quick Amount Pills */}
            <div>
              <label className="block text-xs font-semibold text-ink-primary mb-2">
                Select Contribution Amount
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {PRESET_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val.toString())}
                    className={`h-12 rounded-xl text-xs font-semibold border transition-all duration-150 flex flex-col items-center justify-center active:scale-95 ${
                      amount === val.toString()
                        ? 'bg-heritage-700 border-heritage-800 text-white shadow-sm scale-[1.02]'
                        : 'bg-ivory-paper border-ivory-border text-ink-primary hover:border-heritage-500 hover:bg-ivory-sand/50'
                    }`}
                  >
                    <span className="text-sm font-mono font-bold">{val}</span>
                    <span className={`text-[9px] font-medium ${amount === val.toString() ? 'text-gold-200' : 'text-ink-muted'}`}>
                      C-AVAX
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input */}
            <div>
              <label className="block text-xs font-semibold text-ink-primary mb-1.5">
                Or Enter Custom Amount
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.5"
                  className="w-full h-12 bg-ivory-base border border-ivory-border rounded-xl px-4 text-sm font-mono font-semibold text-ink-primary focus:outline-none focus:border-heritage-700 focus:ring-2 focus:ring-heritage-700/10 transition"
                />
                <span className="absolute right-4 top-3.5 text-xs font-mono font-semibold text-gold-600">
                  C-AVAX
                </span>
              </div>
            </div>

            {/* Message to Wallet */}
            <div>
              <label className="block text-xs font-semibold text-ink-primary mb-1.5">
                Message to Include With Donation
              </label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={90}
                placeholder="e.g. Winter emergency rations grant"
                className="w-full h-11 bg-ivory-base border border-ivory-border rounded-xl px-4 text-xs text-ink-primary focus:outline-none focus:border-heritage-700 focus:ring-2 focus:ring-heritage-700/10 transition"
              />

              <div className="flex flex-wrap gap-1.5 mt-2">
                {PRESET_MESSAGES.map((msgChip) => (
                  <button
                    key={msgChip}
                    type="button"
                    onClick={() => setMessage(msgChip)}
                    className={`px-2.5 py-1 rounded-full border text-[10px] font-medium transition ${
                      message === msgChip
                        ? 'bg-gold-50 border-gold-400 text-gold-600'
                        : 'bg-ivory-sand/70 border-ivory-border text-ink-secondary hover:text-ink-primary hover:border-ivory-border-strong'
                    }`}
                  >
                    {msgChip}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-crimson-soft border border-red-200 text-crimson text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 text-[11px] leading-relaxed font-medium">{errorMessage}</div>
              </div>
            )}

            {/* Status Progress */}
            {statusMessage && (
              <div className="p-3 rounded-xl bg-heritage-50 border border-heritage-200 text-heritage-700 text-xs flex items-center gap-2.5">
                <span className="w-4 h-4 border-2 border-heritage-200 border-t-heritage-700 rounded-full animate-spin shrink-0" />
                <span className="text-[11px] font-semibold">{statusMessage}</span>
              </div>
            )}

            {/* Clear State-Aware CTA Button */}
            <div className="pt-1">
              {!wallet.isConnected ? (
                <button
                  type="button"
                  onClick={onConnectWallet}
                  className="w-full h-12 py-3 px-6 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 bg-heritage-700 hover:bg-heritage-600 text-white shadow-precious hover:shadow-precious-hover hover:scale-[1.01] active:scale-[0.98] transition-all"
                >
                  <Wallet className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Sign In with Core Wallet</span>
                  <ArrowRight className="w-4 h-4 text-gold-200 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDonate}
                  disabled={isSubmitting || hasInsufficientBalance || !amount || parseFloat(amount) <= 0}
                  className={`w-full h-12 py-3 px-6 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-all duration-200 ${
                    isSubmitting
                      ? 'bg-heritage-600/80 text-white cursor-wait animate-pulse'
                      : hasInsufficientBalance
                      ? 'bg-ivory-sand text-ink-muted border border-ivory-border cursor-not-allowed'
                      : 'bg-gradient-to-r from-heritage-700 to-heritage-600 hover:from-heritage-600 hover:to-heritage-500 text-white shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-[0.98] border border-gold-400/30'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                      <span>Confirming in Core Wallet...</span>
                    </>
                  ) : hasInsufficientBalance ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-gold-600 shrink-0" />
                      <span>Insufficient C-AVAX Balance</span>
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4 text-gold-400 fill-gold-400 shrink-0" />
                      <span>Donate {amount} AVAX</span>
                      <ArrowRight className="w-4 h-4 text-gold-200 shrink-0" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
