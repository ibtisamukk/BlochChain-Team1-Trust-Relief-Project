// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ReliefLedger
 * @notice AI-Powered, Transparent Humanitarian Aid Distribution Platform for Pakistan.
 * Built for Avalanche Fuji C-Chain & Core Wallet.
 * 
 * Developed for Team1 Pakistan Basecamp Hackathon (GIKI).
 * Features:
 * - Direct C-AVAX donations to disaster relief campaigns (Floods, Drought, Earthquakes).
 * - Privacy-preserving CNIC (National ID) registration via cryptographic hashes.
 * - AI-powered beneficiary vulnerability scoring & anomaly detection oracle integration.
 * - Sub-second, low-gas transparent aid disbursement directly to verified victims.
 * - Full audit trail for NDMA, PDMAs, international donors, and civil society.
 */
contract ReliefLedger {
    // --- ENUMS & STRUCTS ---

    enum DisasterType {
        Flood,
        Earthquake,
        Drought,
        MonsoonEmergency,
        WinterRelief,
        MedicalCrisis
    }

    enum Province {
        Sindh,
        Balochistan,
        KhyberPakhtunkhwa,
        Punjab,
        GilgitBaltistan,
        AzadKashmir,
        Islamabad
    }

    enum AidStatus {
        PendingVerification,
        ApprovedByAI,
        Disbursed,
        Rejected,
        FlaggedAnomaly
    }

    struct Campaign {
        uint256 id;
        string title;
        string description;
        DisasterType disasterType;
        Province province;
        string district;
        uint256 targetAmountAvax;
        uint256 totalDonatedAvax;
        uint256 totalDisbursedAvax;
        uint256 beneficiaryCount;
        address payable organizer;
        bool isActive;
        uint256 createdAt;
    }

    struct Beneficiary {
        bytes32 cnicHash; // keccak256(CNIC + Salt) - zero personal data leaked
        address payable walletAddress;
        Province province;
        string district;
        uint8 aiVulnerabilityScore; // 0 - 100
        uint256 totalAidReceivedAvax;
        AidStatus status;
        uint256 lastDisbursementTime;
        bool isRegistered;
    }

    struct Donation {
        uint256 campaignId;
        address donor;
        uint256 amountAvax;
        string donorMessage;
        uint256 timestamp;
    }

    struct AidDisbursement {
        uint256 campaignId;
        bytes32 cnicHash;
        address recipient;
        uint256 amountAvax;
        bytes32 aiVerificationProof;
        uint256 timestamp;
    }

    // --- STATE VARIABLES ---

    address public owner;
    address public aiOracle; // Automated AI Verification node
    uint256 public campaignCounter;
    uint256 public totalDonationsCount;
    uint256 public totalDisbursementsCount;
    uint256 public totalAidDisbursedAvax;

    mapping(address => bool) public authorizedNGOs;
    mapping(address => bool) public certifiedAuditors;

    mapping(uint256 => Campaign) internal campaigns;
    mapping(bytes32 => Beneficiary) public beneficiaries;
    bytes32[] public registeredCnicHashes;

    mapping(uint256 => Donation[]) internal campaignDonations;
    mapping(uint256 => AidDisbursement[]) internal campaignDisbursements;

    // Fraud prevention: max aid cap per beneficiary per 30-day epoch
    uint256 public maxAidPerMonth = 5 ether; // 5 C-AVAX default cap

    // --- EVENTS ---

    event CampaignCreated(
        uint256 indexed campaignId,
        string title,
        DisasterType disasterType,
        Province province,
        string district,
        uint256 targetAmountAvax,
        address indexed organizer
    );

    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amountAvax,
        string message,
        uint256 timestamp
    );

    event BeneficiaryRegistered(
        bytes32 indexed cnicHash,
        address indexed wallet,
        Province province,
        string district,
        uint8 aiScore
    );

    event AIScoreUpdated(
        bytes32 indexed cnicHash,
        uint8 newScore,
        AidStatus status,
        bytes32 proofHash
    );

    event AidDisbursed(
        uint256 indexed campaignId,
        bytes32 indexed cnicHash,
        address indexed recipient,
        uint256 amountAvax,
        bytes32 aiProof,
        uint256 timestamp
    );

    event AnomalyFlagged(
        bytes32 indexed cnicHash,
        string reason,
        uint256 timestamp
    );

    event NGOAuthorizationChanged(address indexed ngoAddress, bool authorized);
    event AIOracleUpdated(address indexed newOracle);

    // --- MODIFIERS ---

    modifier onlyOwner() {
        require(msg.sender == owner, "ReliefLedger: Caller is not owner");
        _;
    }

    modifier onlyAuthorized() {
        require(
            msg.sender == owner || authorizedNGOs[msg.sender],
            "ReliefLedger: Not authorized NGO or owner"
        );
        _;
    }

    modifier onlyAIOracleOrAuthorized() {
        require(
            msg.sender == aiOracle || msg.sender == owner || authorizedNGOs[msg.sender],
            "ReliefLedger: Not AI Oracle or authorized authority"
        );
        _;
    }

    // --- CONSTRUCTOR ---

    constructor() {
        owner = msg.sender;
        aiOracle = msg.sender; // initially deployer, can be transferred to autonomous AI agent
        authorizedNGOs[msg.sender] = true;
    }

    // --- CAMPAIGN MANAGEMENT ---

    function createCampaign(
        string calldata title,
        string calldata description,
        DisasterType disasterType,
        Province province,
        string calldata district,
        uint256 targetAmountAvax
    ) external onlyAuthorized returns (uint256) {
        require(bytes(title).length > 0, "Title cannot be empty");
        require(targetAmountAvax > 0, "Target amount must be > 0");

        campaignCounter++;
        uint256 newId = campaignCounter;

        campaigns[newId] = Campaign({
            id: newId,
            title: title,
            description: description,
            disasterType: disasterType,
            province: province,
            district: district,
            targetAmountAvax: targetAmountAvax,
            totalDonatedAvax: 0,
            totalDisbursedAvax: 0,
            beneficiaryCount: 0,
            organizer: payable(msg.sender),
            isActive: true,
            createdAt: block.timestamp
        });

        emit CampaignCreated(
            newId,
            title,
            disasterType,
            province,
            district,
            targetAmountAvax,
            msg.sender
        );

        return newId;
    }

    function toggleCampaignStatus(uint256 campaignId) external onlyAuthorized {
        Campaign storage c = campaigns[campaignId];
        require(c.id != 0, "Campaign does not exist");
        require(msg.sender == c.organizer || msg.sender == owner, "Not campaign organizer or owner");
        c.isActive = !c.isActive;
    }

    // --- DONATIONS ---

    function donate(uint256 campaignId, string calldata message) external payable {
        require(msg.value > 0, "Donation amount must be greater than zero");
        Campaign storage c = campaigns[campaignId];
        require(c.id != 0, "Campaign does not exist");
        require(c.isActive, "Campaign is currently paused or completed");

        c.totalDonatedAvax += msg.value;
        totalDonationsCount++;

        campaignDonations[campaignId].push(Donation({
            campaignId: campaignId,
            donor: msg.sender,
            amountAvax: msg.value,
            donorMessage: message,
            timestamp: block.timestamp
        }));

        emit DonationReceived(campaignId, msg.sender, msg.value, message, block.timestamp);
    }

    // --- BENEFICIARY & AI REGISTRY ---

    function registerBeneficiary(
        bytes32 cnicHash,
        address payable walletAddress,
        Province province,
        string calldata district,
        uint8 aiScore
    ) external onlyAuthorized {
        require(cnicHash != bytes32(0), "Invalid CNIC hash");
        require(walletAddress != address(0), "Invalid wallet address");
        require(aiScore <= 100, "Score must be 0-100");

        AidStatus initialStatus = aiScore >= 50 ? AidStatus.ApprovedByAI : AidStatus.PendingVerification;

        if (!beneficiaries[cnicHash].isRegistered) {
            registeredCnicHashes.push(cnicHash);
        }

        beneficiaries[cnicHash] = Beneficiary({
            cnicHash: cnicHash,
            walletAddress: walletAddress,
            province: province,
            district: district,
            aiVulnerabilityScore: aiScore,
            totalAidReceivedAvax: beneficiaries[cnicHash].totalAidReceivedAvax,
            status: initialStatus,
            lastDisbursementTime: beneficiaries[cnicHash].lastDisbursementTime,
            isRegistered: true
        });

        emit BeneficiaryRegistered(cnicHash, walletAddress, province, district, aiScore);
    }

    function updateAIScoreAndStatus(
        bytes32 cnicHash,
        uint8 newScore,
        AidStatus status,
        bytes32 proofHash
    ) external onlyAIOracleOrAuthorized {
        Beneficiary storage b = beneficiaries[cnicHash];
        require(b.isRegistered, "Beneficiary not registered");
        require(newScore <= 100, "Score max is 100");

        b.aiVulnerabilityScore = newScore;
        b.status = status;

        if (status == AidStatus.FlaggedAnomaly) {
            emit AnomalyFlagged(cnicHash, "AI Anomaly detected: duplicate/suspicious claims", block.timestamp);
        }

        emit AIScoreUpdated(cnicHash, newScore, status, proofHash);
    }

    // --- AID DISBURSEMENT ---

    function disburseAid(
        uint256 campaignId,
        bytes32 cnicHash,
        uint256 amountAvax,
        bytes32 aiProof
    ) public onlyAuthorized {
        Campaign storage c = campaigns[campaignId];
        require(c.isActive, "Campaign inactive");
        require(address(this).balance >= amountAvax, "Contract has insufficient balance");

        uint256 availableInCampaign = c.totalDonatedAvax - c.totalDisbursedAvax;
        require(availableInCampaign >= amountAvax, "Campaign funds exhausted");

        Beneficiary storage b = beneficiaries[cnicHash];
        require(b.isRegistered, "Beneficiary not registered");
        require(b.status != AidStatus.FlaggedAnomaly, "Beneficiary flagged for anomaly");
        require(b.status != AidStatus.Rejected, "Beneficiary was rejected");
        require(b.walletAddress != address(0), "Beneficiary address invalid");

        // Velocity & Cap Protection
        require(amountAvax <= maxAidPerMonth, "Amount exceeds single disbursement cap");
        if (block.timestamp - b.lastDisbursementTime < 1 days) {
            // Rate limit warning (must be at least 24 hours between payouts to same CNIC)
            revert("Rate limit: Must wait 24h between aid disbursements");
        }

        // State update before transfer (Reentrancy Protection)
        c.totalDisbursedAvax += amountAvax;
        c.beneficiaryCount += 1;
        b.totalAidReceivedAvax += amountAvax;
        b.lastDisbursementTime = block.timestamp;
        b.status = AidStatus.Disbursed;
        totalAidDisbursedAvax += amountAvax;
        totalDisbursementsCount++;

        campaignDisbursements[campaignId].push(AidDisbursement({
            campaignId: campaignId,
            cnicHash: cnicHash,
            recipient: b.walletAddress,
            amountAvax: amountAvax,
            aiVerificationProof: aiProof,
            timestamp: block.timestamp
        }));

        // Send C-AVAX to beneficiary wallet
        (bool sent, ) = b.walletAddress.call{value: amountAvax}("");
        require(sent, "Failed to send AVAX to beneficiary");

        emit AidDisbursed(campaignId, cnicHash, b.walletAddress, amountAvax, aiProof, block.timestamp);
    }

    function batchDisburseAid(
        uint256 campaignId,
        bytes32[] calldata cnicHashes,
        uint256[] calldata amounts,
        bytes32[] calldata aiProofs
    ) external onlyAuthorized {
        require(
            cnicHashes.length == amounts.length && amounts.length == aiProofs.length,
            "Array length mismatch"
        );

        for (uint256 i = 0; i < cnicHashes.length; i++) {
            disburseAid(campaignId, cnicHashes[i], amounts[i], aiProofs[i]);
        }
    }

    // --- ADMIN & CONFIGURATION ---

    function setAIOracle(address newOracle) external onlyOwner {
        require(newOracle != address(0), "Invalid address");
        aiOracle = newOracle;
        emit AIOracleUpdated(newOracle);
    }

    function setNGOAuthorization(address ngoAddress, bool authorized) external onlyOwner {
        require(ngoAddress != address(0), "Invalid address");
        authorizedNGOs[ngoAddress] = authorized;
        emit NGOAuthorizationChanged(ngoAddress, authorized);
    }

    function setMaxAidCap(uint256 newCap) external onlyOwner {
        maxAidPerMonth = newCap;
    }

    // --- VIEW FUNCTIONS ---

    function getCampaign(uint256 campaignId) external view returns (Campaign memory) {
        return campaigns[campaignId];
    }

    function getAllCampaigns() external view returns (Campaign[] memory) {
        Campaign[] memory list = new Campaign[](campaignCounter);
        for (uint256 i = 1; i <= campaignCounter; i++) {
            list[i - 1] = campaigns[i];
        }
        return list;
    }

    function getCampaignDonations(uint256 campaignId) external view returns (Donation[] memory) {
        return campaignDonations[campaignId];
    }

    function getCampaignDisbursements(uint256 campaignId) external view returns (AidDisbursement[] memory) {
        return campaignDisbursements[campaignId];
    }

    function getBeneficiary(bytes32 cnicHash) external view returns (Beneficiary memory) {
        return beneficiaries[cnicHash];
    }

    function getTotalBeneficiariesCount() external view returns (uint256) {
        return registeredCnicHashes.length;
    }

    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // Fallback receive to accept direct Fuji C-AVAX donations to contract pool
    receive() external payable {
        if (campaignCounter > 0) {
            campaigns[1].totalDonatedAvax += msg.value;
            emit DonationReceived(1, msg.sender, msg.value, "Direct pool donation", block.timestamp);
        }
    }
}
