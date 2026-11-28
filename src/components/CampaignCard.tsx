import React from 'react';
import { Heart, MapPin, Users, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Campaign } from '../types';

interface CampaignCardProps {
  campaign: Campaign;
  onDonateClick: (campaign: Campaign) => void;
}

export const CampaignCard: React.FC<CampaignCardProps> = ({ campaign, onDonateClick }) => {
  const percentFunded = Math.min(
    Math.round((campaign.totalDonatedAvax / campaign.targetAmountAvax) * 100),
    100
  );

  return (
    <div className="trf-card trf-card-interactive flex flex-col justify-between overflow-hidden group">
      {/* Visual Header */}
      <div>
        <div className="relative h-48 w-full overflow-hidden bg-ivory-sand">
          <img
            src={campaign.imageUrl}
            alt={campaign.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/70 via-ink-primary/15 to-transparent" />

          {/* Clean Ivory Pills */}
          <div className="absolute top-3.5 left-3.5 flex items-center space-x-1.5">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-ivory-paper/95 text-ink-primary backdrop-blur-sm shadow-sm">
              {campaign.disasterType}
            </span>
            {campaign.urgencyLevel === 'Critical' && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-crimson text-white shadow-sm">
                Urgent Appeal
              </span>
            )}
          </div>

          {/* District Location */}
          <div className="absolute bottom-3 left-3.5 flex items-center space-x-1.5 text-xs text-white">
            <MapPin className="w-3.5 h-3.5 text-gold-400" />
            <span className="font-medium drop-shadow-sm">{campaign.district}, {campaign.province}</span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5 space-y-2.5">
          <div className="flex items-center space-x-1.5 text-[11px] text-ink-secondary font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-verified shrink-0" />
            <span className="truncate">{campaign.organizerName}</span>
          </div>
          <h3 className="font-serif text-lg font-semibold text-ink-primary leading-snug line-clamp-1 group-hover:text-heritage-700 transition-colors">
            {campaign.title}
          </h3>
          <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed">
            {campaign.description}
          </p>
        </div>
      </div>

      {/* Progress & CTA */}
      <div className="p-5 pt-0 space-y-4">
        <div className="space-y-2 pt-3 border-t border-ivory-border">
          <div className="flex justify-between items-baseline text-xs">
            <div>
              <span className="font-mono text-sm font-bold text-ink-primary">
                {campaign.totalDonatedAvax.toFixed(2)} AVAX
              </span>
              <span className="text-[11px] text-ink-muted ml-1">raised</span>
            </div>
            <span className="text-[11px] text-ink-muted font-mono">
              Goal: {campaign.targetAmountAvax} AVAX
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-ivory-sand overflow-hidden border border-ivory-border/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-heritage-700 to-heritage-500 transition-all duration-500"
              style={{ width: `${percentFunded}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-[11px] text-ink-muted">
            <span className="font-semibold text-heritage-700">{percentFunded}% funded</span>
            <span className="flex items-center gap-1 text-ink-secondary">
              <Users className="w-3.5 h-3.5 text-gold-600" />
              {campaign.beneficiaryCount} families assisted
            </span>
          </div>
        </div>

        <button
          onClick={() => onDonateClick(campaign)}
          className="w-full py-2.5 px-4 rounded-xl bg-heritage-700 hover:bg-heritage-600 text-white font-semibold text-xs flex items-center justify-center space-x-2 transition-all shadow-sm hover:shadow active:scale-[0.99]"
        >
          <Heart className="w-3.5 h-3.5 text-gold-400 fill-gold-400/30" />
          <span>Donate Now</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-white/80" />
        </button>
      </div>
    </div>
  );
};
