import React, { useState, useRef, useEffect } from 'react';
import { 
  ShieldCheck, 
  Wallet, 
  AlertCircle, 
  Sparkles, 
  Users, 
  Building2, 
  Globe2, 
  LogOut, 
  Copy, 
  ExternalLink, 
  ChevronDown, 
  Menu, 
  X, 
  FileCheck2,
  RefreshCw
} from 'lucide-react';
import { WalletState, FUJI_NETWORK_CONFIG, switchOrAddFujiNetwork } from '../services/web3';

export type UserRole = 'donor' | 'ngo' | 'beneficiary' | 'ai_auditor';

interface NavbarProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  wallet: WalletState;
  onConnectWallet: () => void;
  onSwitchWallet: () => void;
  onDisconnectWallet: () => void;
  onOpenRemixGuide: () => void;
  simulatedBalance: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onSelectRole,
  wallet,
  onConnectWallet,
  onSwitchWallet,
  onDisconnectWallet,
  onOpenRemixGuide,
}) => {
  const [isWalletMenuOpen, setIsWalletMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsWalletMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyAddress = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const navItems = [
    { role: 'donor' as UserRole, label: 'Transparency Hub', icon: Globe2 },
    { role: 'ngo' as UserRole, label: 'Agency Portal', icon: Building2 },
    { role: 'beneficiary' as UserRole, label: 'Citizen Registry', icon: Users },
    { role: 'ai_auditor' as UserRole, label: 'AI Verification', icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-ivory-border bg-ivory-base/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px] gap-3">
          
          {/* Bespoke Foundation Crest & Wordmark */}
          <div 
            className="flex items-center space-x-3 cursor-pointer select-none group shrink-0" 
            onClick={() => onSelectRole('donor')}
          >
            <div className="w-10 h-10 rounded-xl bg-heritage-700 border border-gold-400/40 flex items-center justify-center shadow-precious group-hover:bg-heritage-600 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2.5L19.5 5.8V11.2C19.5 16 16.3 20.3 12 21.5C7.7 20.3 4.5 16 4.5 11.2V5.8L12 2.5Z"
                  stroke="#D4A349"
                  strokeWidth="1.5"
                  fill="rgba(212, 163, 73, 0.14)"
                />
                <path
                  d="M12 7.8C13.6 7.8 14.9 9.1 14.9 10.7C14.9 12.8 12 15.6 12 15.6C12 15.6 9.1 12.8 9.1 10.7C9.1 9.1 10.4 7.8 12 7.8Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="font-serif text-base sm:text-lg font-semibold text-ink-primary tracking-tight block">
                Trust Relief
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-gold-600 font-semibold block">
                Foundation • Pakistan
              </span>
            </div>
          </div>

          {/* Desktop Editorial Pill Navigation */}
          <nav className="hidden lg:flex items-center p-1 rounded-full bg-ivory-sand border border-ivory-border">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentRole === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => onSelectRole(item.role)}
                  className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-ivory-paper text-heritage-700 shadow-sm border border-ivory-border'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-gold-600' : 'text-ink-muted'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Header CTAs */}
          <div className="flex items-center space-x-2">
            {/* Smart Contract & Remix Guide */}
            <button
              onClick={onOpenRemixGuide}
              className="hidden xl:flex items-center space-x-1.5 px-3 py-2 rounded-full border border-ivory-border bg-ivory-paper hover:border-ivory-border-strong text-ink-secondary hover:text-ink-primary text-xs font-medium transition shadow-sm"
              title="Smart Contract Deployment Guide"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-gold-600" />
              <span>Contract Audit</span>
            </button>

            {/* Core Wallet Auth / Account Switcher */}
            {wallet.isConnected ? (
              <div className="relative" ref={menuRef}>
                {!wallet.isFujiTestnet ? (
                  <button
                    onClick={switchOrAddFujiNetwork}
                    className="flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-gold-100 border border-gold-400/50 text-gold-600 text-xs font-semibold hover:bg-gold-200/70 transition"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Switch to Fuji</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => setIsWalletMenuOpen(!isWalletMenuOpen)}
                      className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-ivory-paper border border-ivory-border hover:border-ivory-border-strong text-xs transition shadow-sm"
                    >
                      <span className="w-2 h-2 rounded-full bg-verified animate-pulse" />
                      <span className="font-mono text-ink-primary font-semibold">
                        {parseFloat(wallet.balanceAvax).toFixed(2)} AVAX
                      </span>
                      <span className="text-ink-muted font-mono hidden sm:inline text-[11px]">
                        ({wallet.address?.slice(0, 5)}...{wallet.address?.slice(-4)})
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-ink-muted" />
                    </button>

                    <button
                      onClick={onDisconnectWallet}
                      title="Disconnect Wallet"
                      className="p-2 rounded-full border border-ivory-border bg-ivory-paper hover:bg-crimson-soft text-ink-muted hover:text-crimson transition shadow-sm"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Wallet Details Dropdown */}
                {isWalletMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-ivory-paper border border-ivory-border shadow-precious-modal p-4 z-50 space-y-3 text-xs">
                    <div className="flex items-center justify-between pb-2.5 border-b border-ivory-border">
                      <span className="text-[11px] font-semibold text-ink-secondary">Avalanche Core Wallet</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-verified-soft text-verified border border-heritage-200 font-mono font-medium">
                        Fuji (43113)
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-ivory-sand border border-ivory-border font-mono text-[11px] text-ink-primary break-all select-all">
                      {wallet.address}
                    </div>

                    {wallet.isAuthenticated && (
                      <div className="p-2.5 rounded-xl bg-verified-soft border border-heritage-200 space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-verified font-semibold flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>EIP-191 Verified Session</span>
                          </span>
                          <span className="text-verified font-medium">Signed In</span>
                        </div>
                        {wallet.authSignature && (
                          <div className="font-mono text-[9px] text-ink-secondary truncate">
                            Proof: {wallet.authSignature.slice(0, 16)}...{wallet.authSignature.slice(-8)}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-1 pt-0.5">
                      <button
                        onClick={handleCopyAddress}
                        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-ivory-sand text-ink-primary text-xs transition"
                      >
                        <span className="flex items-center gap-2">
                          <Copy className="w-3.5 h-3.5 text-ink-muted" />
                          <span>Copy Wallet Address</span>
                        </span>
                        {copiedAddress && <span className="text-[10px] font-semibold text-verified">Copied!</span>}
                      </button>

                      <a
                        href={`${FUJI_NETWORK_CONFIG.blockExplorerUrls[0]}address/${wallet.address}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-ivory-sand text-ink-primary text-xs transition"
                      >
                        <span className="flex items-center gap-2">
                          <ExternalLink className="w-3.5 h-3.5 text-ink-muted" />
                          <span>View on Snowtrace</span>
                        </span>
                      </a>

                      <button
                        onClick={() => {
                          setIsWalletMenuOpen(false);
                          onSwitchWallet();
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-heritage-50 text-heritage-700 font-medium text-xs transition"
                      >
                        <span className="flex items-center gap-2">
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Switch Account / Other Wallet</span>
                        </span>
                      </button>
                    </div>

                    <div className="pt-2 border-t border-ivory-border">
                      <button
                        onClick={() => {
                          setIsWalletMenuOpen(false);
                          onDisconnectWallet();
                        }}
                        className="w-full py-2 rounded-xl text-crimson hover:bg-crimson-soft text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Disconnect Wallet</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onConnectWallet}
                className="flex items-center space-x-2 px-4 py-2 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white text-xs font-semibold transition shadow-sm hover:shadow"
              >
                <Wallet className="w-3.5 h-3.5 text-gold-400" />
                <span>Sign In with Core Wallet</span>
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="p-2 rounded-full border border-ivory-border bg-ivory-paper text-ink-secondary hover:text-ink-primary lg:hidden"
              aria-label="Toggle Menu"
            >
              {isMobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileNavOpen && (
          <div className="lg:hidden border-t border-ivory-border py-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentRole === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => {
                    onSelectRole(item.role);
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-heritage-700 text-white shadow-sm'
                      : 'text-ink-secondary hover:text-ink-primary hover:bg-ivory-sand'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-gold-400' : 'text-ink-muted'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Mobile Wallet Controls */}
            <div className="pt-3 border-t border-ivory-border space-y-2">
              {wallet.isConnected ? (
                <div className="p-3.5 rounded-xl bg-ivory-sand border border-ivory-border space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-secondary font-medium">Core Wallet</span>
                    <span className="font-mono font-bold text-ink-primary">
                      {parseFloat(wallet.balanceAvax).toFixed(3)} C-AVAX
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-ink-muted truncate">
                    {wallet.address}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        setIsMobileNavOpen(false);
                        onSwitchWallet();
                      }}
                      className="flex-1 py-2 rounded-lg bg-ivory-paper border border-ivory-border text-ink-primary text-xs flex items-center justify-center gap-1.5 font-medium"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-heritage-700" />
                      <span>Switch Account</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsMobileNavOpen(false);
                        onDisconnectWallet();
                      }}
                      className="flex-1 py-2 rounded-lg bg-crimson-soft text-crimson border border-red-200 text-xs flex items-center justify-center gap-1.5 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Disconnect</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    onConnectWallet();
                  }}
                  className="w-full py-2.5 rounded-full bg-heritage-700 hover:bg-heritage-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Wallet className="w-3.5 h-3.5 text-gold-400" />
                  <span>Sign In with Core Wallet</span>
                </button>
              )}

              <button
                onClick={() => {
                  onOpenRemixGuide();
                  setIsMobileNavOpen(false);
                }}
                className="w-full flex items-center space-x-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-ink-secondary hover:text-ink-primary hover:bg-ivory-sand"
              >
                <FileCheck2 className="w-4 h-4 text-gold-600" />
                <span>Smart Contract Audit Guide</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
