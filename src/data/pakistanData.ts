import { Campaign, Beneficiary, DonationRecord, DisbursementRecord, AIAnomalyAlert } from '../types';

export const PAKISTAN_DISTRICTS: Record<string, string[]> = {
  'Sindh': ['Dadu', 'Khairpur', 'Larkana', 'Sukkur', 'Badin', 'Mirpurkhas', 'Jacobabad', 'Thatta'],
  'Balochistan': ['Lasbela', 'Jaffarabad', 'Naseerabad', 'Gwadar', 'Quetta', 'Kohlu', 'Sibi', 'Washuk'],
  'Khyber Pakhtunkhwa': ['Swat', 'Nowshera', 'Dera Ismail Khan', 'Charsadda', 'Kohistan', 'Dir Lower', 'Tank'],
  'Punjab': ['Rajanpur', 'Dera Ghazi Khan', 'Muzaffargarh', 'Layyah', 'Bahawalpur', 'Mianwali'],
  'Gilgit-Baltistan': ['Gilgit', 'Hunza', 'Skardu', 'Ghizer', 'Astore', 'Diamer'],
  'Azad Kashmir': ['Muzaffarabad', 'Mirpur', 'Neelum', 'Rawalakot', 'Bagh'],
  'Islamabad': ['Islamabad Capital Territory']
};

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 1,
    title: 'Sindh Indus Basin Flood Emergency Relief 2026',
    description: 'Emergency ration kits, solar water purifiers, and direct cash assistance for 1,200 stranded families along the inundated Indus River basin in Dadu and Johi districts.',
    disasterType: 'Flood',
    province: 'Sindh',
    district: 'Dadu',
    targetAmountAvax: 25.0,
    totalDonatedAvax: 18.75,
    totalDisbursedAvax: 14.50,
    beneficiaryCount: 840,
    organizer: '0x3A219b128Fe1B898863f6C636d108E2f54B511d7',
    organizerName: 'Edhi Relief Foundation Pakistan',
    isActive: true,
    createdAt: Date.now() - 86400000 * 5,
    imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80',
    urgencyLevel: 'Critical'
  },
  {
    id: 2,
    title: 'Balochistan Flash Flood & Clean Water Initiative',
    description: 'Providing medical kits, water purification units, and immediate direct financial aid to remote pastoralist settlements cut off by flash floods in Lasbela and Hub valleys.',
    disasterType: 'Flood',
    province: 'Balochistan',
    district: 'Lasbela',
    targetAmountAvax: 20.0,
    totalDonatedAvax: 15.2,
    totalDisbursedAvax: 11.8,
    beneficiaryCount: 620,
    organizer: '0x71C840A61f95a4f7831dC488F3c368D8a5624701',
    organizerName: 'Saylani Welfare International Trust',
    isActive: true,
    createdAt: Date.now() - 86400000 * 8,
    imageUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
    urgencyLevel: 'Critical'
  },
  {
    id: 3,
    title: 'Swat & Kohistan Winter Shelter Relief',
    description: 'Sub-zero temperature winter survival kits, insulated tent linings, and heating fuel vouchers for earthquake and landslide displaced households in upper Swat.',
    disasterType: 'WinterRelief',
    province: 'Khyber Pakhtunkhwa',
    district: 'Swat',
    targetAmountAvax: 15.0,
    totalDonatedAvax: 12.0,
    totalDisbursedAvax: 9.0,
    beneficiaryCount: 450,
    organizer: '0x9E263dF92eF23cA870dD2B7E1541065c71Ab6537',
    organizerName: 'Al-Khidmat Foundation Disaster Management',
    isActive: true,
    createdAt: Date.now() - 86400000 * 12,
    imageUrl: 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1200&q=80',
    urgencyLevel: 'High'
  },
  {
    id: 4,
    title: 'South Punjab Flood Rehabilitation & Agro-Seeds',
    description: 'Direct C-AVAX micro-grants to smallholder farmers whose cotton and wheat crops were submerged in Rajanpur and DG Khan canal breaches.',
    disasterType: 'MonsoonEmergency',
    province: 'Punjab',
    district: 'Rajanpur',
    targetAmountAvax: 18.0,
    totalDonatedAvax: 9.5,
    totalDisbursedAvax: 6.2,
    beneficiaryCount: 310,
    organizer: '0x42Bb85b67B7807b19Ac49a1C97d195537e2D4666',
    organizerName: 'Pakistan Red Crescent Society (PRCS)',
    isActive: true,
    createdAt: Date.now() - 86400000 * 3,
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    urgencyLevel: 'Medium'
  }
];

export const INITIAL_BENEFICIARIES: Beneficiary[] = [
  {
    id: 'BEN-001',
    cnic: '41201-8392019-3',
    cnicHash: '0x9a3c7f12e84d63ba8120e7b41b99c72d56a29df1936c63b4f6279f182643a19b',
    fullName: 'Ghulam Rasool Brohi',
    phone: '+92 301 8291032',
    walletAddress: '0x8b32e18bF3320f3C31A7Eb9542a9a7B8c1872124',
    province: 'Sindh',
    district: 'Dadu',
    familySize: 8,
    dependentsChildren: 5,
    dependentsElderly: 1,
    housingDamage: 'Total Destruction',
    monthlyIncomePkr: 14000,
    aiVulnerabilityScore: 94,
    aiRecommendedAvax: 0.85,
    status: 'Disbursed',
    totalAidReceivedAvax: 0.85,
    lastDisbursementTime: Date.now() - 86400000 * 1,
    aiVerificationProof: '0x7f481c9e9b864a27bc521f70e7e1329d2b8b9816cdbf926b01061f034d68249a'
  },
  {
    id: 'BEN-002',
    cnic: '54401-4920183-7',
    cnicHash: '0x41b8f0923ce75d84ab61284fa98d2491b72e90c8291fb4638da029b37c152a81',
    fullName: 'Bibi Zainab Mengal',
    phone: '+92 333 7291048',
    walletAddress: '0x49f1C97A13B0145c381c8183B7E9F45009D18291',
    province: 'Balochistan',
    district: 'Lasbela',
    familySize: 6,
    dependentsChildren: 4,
    dependentsElderly: 1,
    housingDamage: 'Total Destruction',
    monthlyIncomePkr: 11000,
    aiVulnerabilityScore: 92,
    aiRecommendedAvax: 0.80,
    status: 'Disbursed',
    totalAidReceivedAvax: 0.80,
    lastDisbursementTime: Date.now() - 86400000 * 2,
    aiVerificationProof: '0x81920ca31bfe4819d40b92e76f9b28a1c937105b4c1072948e6538d10b7f6310'
  },
  {
    id: 'BEN-003',
    cnic: '15602-9182047-1',
    cnicHash: '0x27b40d68f763bc1849a90710cb2349e871d3a49f620817c76391d84b65287f39',
    fullName: 'Fazal-ur-Rehman Yousafzai',
    phone: '+92 345 8192049',
    walletAddress: '0x76A93F67a920b12C91b01289Ac275001C6B4a091',
    province: 'Khyber Pakhtunkhwa',
    district: 'Swat',
    familySize: 7,
    dependentsChildren: 4,
    dependentsElderly: 2,
    housingDamage: 'Partial Damage',
    monthlyIncomePkr: 18000,
    aiVulnerabilityScore: 86,
    aiRecommendedAvax: 0.65,
    status: 'ApprovedByAI',
    totalAidReceivedAvax: 0,
    aiVerificationProof: '0x12a9bf48019cdfe87293b610c4983021f478b8120e98a3910c764bf092305a41'
  },
  {
    id: 'BEN-004',
    cnic: '32403-1092847-5',
    cnicHash: '0x6e902b174ca982d634981bf0972b647183e91024bd8726359014631ca7819034',
    fullName: 'Khadim Hussain Baloch',
    phone: '+92 306 9182736',
    walletAddress: '0x9183B7E2091A8bF49281a1796c9138407B4190c1',
    province: 'Punjab',
    district: 'Rajanpur',
    familySize: 9,
    dependentsChildren: 6,
    dependentsElderly: 1,
    housingDamage: 'Total Destruction',
    monthlyIncomePkr: 16000,
    aiVulnerabilityScore: 89,
    aiRecommendedAvax: 0.75,
    status: 'ApprovedByAI',
    totalAidReceivedAvax: 0,
    aiVerificationProof: '0x38b720acb492810f6390a82716380941bc479103e91b4872910e64810239bca7'
  },
  {
    id: 'BEN-005',
    cnic: '41201-9988776-5',
    cnicHash: '0x88bb77aa66cc55dd44ee33ff22aa11bb00cc99dd88ee77ff66aa55bb44cc33dd',
    fullName: 'Shazia Parveen Mahar',
    phone: '+92 300 1234567',
    walletAddress: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    province: 'Sindh',
    district: 'Dadu',
    familySize: 5,
    dependentsChildren: 3,
    dependentsElderly: 0,
    housingDamage: 'Minor Damage',
    monthlyIncomePkr: 22000,
    aiVulnerabilityScore: 48,
    aiRecommendedAvax: 0.35,
    status: 'PendingVerification',
    totalAidReceivedAvax: 0
  },
  {
    id: 'BEN-006',
    cnic: '41201-8392019-3', // Intentional duplicate CNIC across another NGO to show AI fraud detection!
    cnicHash: '0x9a3c7f12e84d63ba8120e7b41b99c72d56a29df1936c63b4f6279f182643a19b',
    fullName: 'Ghulam Rasool (Duplicate Attempt)',
    phone: '+92 301 9999999',
    walletAddress: '0x1234567890123456789012345678901234567890',
    province: 'Sindh',
    district: 'Dadu',
    familySize: 8,
    dependentsChildren: 5,
    dependentsElderly: 1,
    housingDamage: 'Total Destruction',
    monthlyIncomePkr: 14000,
    aiVulnerabilityScore: 0,
    aiRecommendedAvax: 0,
    status: 'FlaggedAnomaly',
    totalAidReceivedAvax: 0,
    anomalyReason: 'AI Anomaly Detected: Duplicate CNIC Hash already submitted under Edhi Foundation claim.'
  }
];

export const INITIAL_DONATIONS: DonationRecord[] = [
  {
    id: 'DON-101',
    campaignId: 1,
    campaignTitle: 'Sindh Indus Basin Flood Emergency Relief 2026',
    donor: '0x98124C28190Ac281729b182049e71b290184b912',
    amountAvax: 5.0,
    donorMessage: 'Prayers for our brothers and sisters in Sindh. Stay strong!',
    timestamp: Date.now() - 86400000 * 2,
    txHash: '0x8f2b7a91823c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e'
  },
  {
    id: 'DON-102',
    campaignId: 2,
    campaignTitle: 'Balochistan Flash Flood & Clean Water Initiative',
    donor: '0x71C9482910AcFe291058291b84920bC482910Ac1',
    amountAvax: 4.5,
    donorMessage: 'From Overseas Pakistani community in UAE for Balochistan.',
    timestamp: Date.now() - 86400000 * 3,
    txHash: '0x3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b'
  },
  {
    id: 'DON-103',
    campaignId: 3,
    campaignTitle: 'Swat & Kohistan Winter Shelter Relief',
    donor: '0x6291a0B49182bC3810294871bAc9281b6720918B',
    amountAvax: 3.0,
    donorMessage: 'Emergency winter shelter support.',
    timestamp: Date.now() - 86400000 * 4,
    txHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d'
  },
  {
    id: 'DON-104',
    campaignId: 1,
    campaignTitle: 'Sindh Indus Basin Flood Emergency Relief 2026',
    donor: '0x481029bAc72910Ac92810bC482910Ac82910Ac17',
    amountAvax: 2.25,
    donorMessage: 'Zakat contribution for flood relief rations.',
    timestamp: Date.now() - 86400000 * 1,
    txHash: '0x7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f'
  }
];

export const INITIAL_DISBURSEMENTS: DisbursementRecord[] = [
  {
    id: 'DISB-201',
    campaignId: 1,
    campaignTitle: 'Sindh Indus Basin Flood Emergency Relief 2026',
    cnicHashMasked: '0x9a3c...a19b',
    beneficiaryNameMasked: 'Ghulam R. (41201-*******-3)',
    recipientWallet: '0x8b32e18bF3320f3C31A7Eb9542a9a7B8c1872124',
    amountAvax: 0.85,
    aiScore: 94,
    aiProofHash: '0x7f48...249a',
    timestamp: Date.now() - 86400000 * 1,
    txHash: '0x5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
    district: 'Dadu, Sindh'
  },
  {
    id: 'DISB-202',
    campaignId: 2,
    campaignTitle: 'Balochistan Flash Flood & Clean Water Initiative',
    cnicHashMasked: '0x41b8...2a81',
    beneficiaryNameMasked: 'Bibi Z. (54401-*******-7)',
    recipientWallet: '0x49f1C97A13B0145c381c8183B7E9F45009D18291',
    amountAvax: 0.80,
    aiScore: 92,
    aiProofHash: '0x8192...6310',
    timestamp: Date.now() - 86400000 * 2,
    txHash: '0x9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
    district: 'Lasbela, Balochistan'
  }
];

export const INITIAL_ANOMALIES: AIAnomalyAlert[] = [
  {
    id: 'ANOM-01',
    cnicHash: '0x9a3c7f12e84d63ba8120e7b41b99c72d56a29df1936c63b4f6279f182643a19b',
    title: 'Duplicate Aid Claim Cross-NGO Intercepted',
    severity: 'Critical',
    description: 'Beneficiary CNIC hash 0x9a3c...a19b attempted registration under Saylani while already receiving 0.85 C-AVAX under Edhi Foundation campaign in Dadu.',
    district: 'Dadu, Sindh',
    timestamp: Date.now() - 3600000 * 4,
    actionTaken: 'Auto-frozen on-chain by ReliefAI Oracle. Flagged for local field verification.'
  },
  {
    id: 'ANOM-02',
    cnicHash: '0x3f82019ab7612c8e9014b7289104c8192074b182049182b81048b10294b19283',
    title: 'Geolocation Risk Mismatch (Urban IP claiming Remote Flood Aid)',
    severity: 'High',
    description: 'Claim originating from Karachi commercial IP subnet claiming rural riverine emergency grant in Rajanpur with non-matching telecom BTS tower metadata.',
    district: 'Rajanpur, Punjab',
    timestamp: Date.now() - 3600000 * 14,
    actionTaken: 'Flagged for biometrics or on-ground verification coordinator review.'
  },
  {
    id: 'ANOM-03',
    cnicHash: '0x55cc77bb44aa11dd88ee22ff66aa00cc99dd33ee44ff77aa88bb99cc11dd22ee',
    title: 'Synthetic CNIC Algorithmic Checksum Invalidation',
    severity: 'Medium',
    description: 'NADRA 13th check-digit verification algorithm failed for submitted format pattern.',
    district: 'Quetta, Balochistan',
    timestamp: Date.now() - 3600000 * 26,
    actionTaken: 'Registration rejected prior to hashing.'
  }
];
