export type DisasterType = 
  | 'Flood'
  | 'Earthquake'
  | 'Drought'
  | 'MonsoonEmergency'
  | 'WinterRelief'
  | 'MedicalCrisis';

export type Province = 
  | 'Sindh'
  | 'Balochistan'
  | 'Khyber Pakhtunkhwa'
  | 'Punjab'
  | 'Gilgit-Baltistan'
  | 'Azad Kashmir'
  | 'Islamabad';

export type AidStatus = 
  | 'PendingVerification'
  | 'ApprovedByAI'
  | 'Disbursed'
  | 'Rejected'
  | 'FlaggedAnomaly';

export interface Campaign {
  id: number;
  title: string;
  description: string;
  disasterType: DisasterType;
  province: Province;
  district: string;
  targetAmountAvax: number;
  totalDonatedAvax: number;
  totalDisbursedAvax: number;
  beneficiaryCount: number;
  organizer: string;
  organizerName: string;
  isActive: boolean;
  createdAt: number;
  imageUrl: string;
  urgencyLevel: 'Critical' | 'High' | 'Medium';
}

export interface Beneficiary {
  id: string;
  cnic: string; // Plaintext (kept local only)
  cnicHash: string; // Keccak256 hash sent on-chain
  fullName: string;
  phone: string;
  walletAddress: string;
  province: Province;
  district: string;
  familySize: number;
  dependentsChildren: number;
  dependentsElderly: number;
  housingDamage: 'Total Destruction' | 'Partial Damage' | 'Minor Damage' | 'Intact';
  monthlyIncomePkr: number;
  aiVulnerabilityScore: number; // 0 - 100
  aiRecommendedAvax: number;
  status: AidStatus;
  totalAidReceivedAvax: number;
  lastDisbursementTime?: number;
  aiVerificationProof?: string;
  anomalyReason?: string;
}

export interface DonationRecord {
  id: string;
  campaignId: number;
  campaignTitle: string;
  donor: string;
  amountAvax: number;
  donorMessage: string;
  timestamp: number;
  txHash: string;
}

export interface DisbursementRecord {
  id: string;
  campaignId: number;
  campaignTitle: string;
  cnicHashMasked: string;
  beneficiaryNameMasked: string;
  recipientWallet: string;
  amountAvax: number;
  aiScore: number;
  aiProofHash: string;
  timestamp: number;
  txHash: string;
  district: string;
}

export interface AIAnomalyAlert {
  id: string;
  cnicHash: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  district: string;
  timestamp: number;
  actionTaken: string;
}
