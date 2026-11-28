# ReliefLedger: Complete Remix IDE & Core Wallet Deployment Guide ⚡

This guide walks you through compiling, deploying, and testing **ReliefLedger.sol** on the **Avalanche Fuji Testnet (C-Chain)** using **Remix IDE** and **Avalanche Core Wallet**.

---

## 🛠️ Stack Too Deep Resolution (SOLVED)

If you saw the Remix error:
> `CompilerError: Stack too deep. Try compiling with '--via-ir' (cli) or the equivalent 'viaIR: true' (standard JSON) while enabling the optimizer...`

### Why it happened:
In Solidity, the EVM stack has a strict 16-variable limit (`DUP1` to `DUP16`). When a mapping of a large struct (`Campaign`, which has 13 dynamic and scalar fields) was marked `public`:
```solidity
// OLD: This generated an automatic 13-tuple getter that exceeded the EVM stack by 1 slot!
mapping(uint256 => Campaign) public campaigns; 
```
Solidity's automatic getter unpacked all 13 fields at once onto the stack, exceeding the 16-variable limit by 1 slot (`value0 is 1 slot(s) too deep`).

### How we solved it:
1. `campaigns` is now cleanly declared `internal`:
   ```solidity
   mapping(uint256 => Campaign) internal campaigns;
   ```
2. Data is queried through the dedicated, ABI-encoded getter `getCampaign(uint256)` and `getAllCampaigns()`.
3. **The contract now compiles with 0 errors and 0 warnings under BOTH standard compiler settings (optimizer OFF) AND with the optimizer enabled!**

---

## 1. Avalanche Fuji Testnet Setup

### A. Network Specifications
Add the Avalanche Fuji C-Chain network to your **Core Wallet** or MetaMask:

| Parameter | Value |
|---|---|
| **Network Name** | Avalanche Fuji C-Chain |
| **RPC URL** | `https://api.avax-test.network/ext/bc/C/rpc` |
| **Chain ID** | `43113` (`0xa869` in hex) |
| **Currency Symbol** | `AVAX` (C-AVAX) |
| **Block Explorer** | `https://testnet.snowtrace.io/` |

### B. Get Free Testnet C-AVAX
1. Visit the official Avalanche Faucet: **[faucet.avax.network](https://faucet.avax.network/)**
2. Paste your Core Wallet address.
3. Request test C-AVAX tokens (usually 2 AVAX per request).

---

## 2. Setting Up in Remix IDE

1. Open your browser and go to **[remix.ethereum.org](https://remix.ethereum.org)**.
2. In the File Explorer tab (top-left), click **New File** and name it:
   ```
   ReliefLedger.sol
   ```
3. Copy the full Solidity code from `contracts/ReliefLedger.sol` in this repository and paste it into Remix.

---

## 3. Compiling the Smart Contract in Remix

1. In the left navigation bar, click the **Solidity Compiler** tab (the `S` icon).
2. Choose **Compiler Version**: `0.8.20` (or `0.8.24` / `0.8.26`).
3. *(Recommended)* Under **Advanced Configurations**:
   - Check **Enable optimization** (200 runs).
   - *(Optional)* Check **Enable via-IR**.
4. Click **Compile ReliefLedger.sol**.
5. You should see a green checkmark next to the compiler tab with **0 errors**!

---

## 4. Deploying to Avalanche Fuji C-Chain

1. In the left navigation bar, click the **Deploy & Run Transactions** tab (Ethereum logo with arrow).
2. Under **Environment**, open the dropdown and select:
   ```
   Injected Provider - MetaMask / Core
   ```
3. A popup will prompt from your Core Wallet:
   - Verify that your wallet is connected.
   - Check that the Chain ID underneath shows **43113**.
4. In the **Contract** dropdown, ensure **ReliefLedger** is selected.
5. Click the orange **Deploy** button.
6. Confirm the transaction in your Core Wallet popup.
7. Within 1–2 seconds (Avalanche sub-second finality!), the transaction will confirm and your contract will appear under **Deployed Contracts** at the bottom left!

---

## 5. Testing Contract Functions in Remix

### A. Create a Disaster Campaign (`createCampaign`)
Expand the deployed `ReliefLedger` contract and fill in:
- `title`: `"Sindh Monsoon Flood Relief 2026"`
- `description`: `"Emergency rations and water purification kits"`
- `disasterType`: `0` (Flood)
- `province`: `0` (Sindh)
- `district`: `"Dadu"`
- `targetAmountAvax`: `25000000000000000000` (25 AVAX in wei)
- Click **transact** and confirm in Core Wallet.

### B. Make a Donation (`donate`)
1. Set the **Value** field at the top of Remix:
   - Amount: `0.5`
   - Unit: `ether` (corresponds to 0.5 C-AVAX)
2. Expand `donate`:
   - `campaignId`: `1`
   - `message`: `"Support for Dadu families"`
3. Click **transact**. Funds are now locked in the transparent contract pool!

### C. Register a Beneficiary (`registerBeneficiary`)
- `cnicHash`: `0x9a3c7f12e84d63ba8120e7b41b99c72d56a29df1936c63b4f6279f182643a19b` (Keccak-256 hash of CNIC)
- `walletAddress`: Beneficiary's address (or test address)
- `province`: `0` (Sindh)
- `district`: `"Dadu"`
- `aiScore`: `94` (AI vulnerability score out of 100)
- Click **transact**.

### D. Disburse Aid (`disburseAid`)
- `campaignId`: `1`
- `cnicHash`: `0x9a3c7f12e84d63ba8120e7b41b99c72d56a29df1936c63b4f6279f182643a19b`
- `amountAvax`: `500000000000000000` (0.5 AVAX in wei)
- `aiProof`: `0x7f481c9e9b864a27bc521f70e7e1329d2b8b9816cdbf926b01061f034d68249a`
- Click **transact**. The contract will immediately send 0.5 C-AVAX to the beneficiary wallet!

---

## 6. Linking to the ReliefLedger Web Dashboard

1. Copy your deployed contract address from Remix (click the copy icon next to the contract name).
2. Open the ReliefLedger web application.
3. In the top navigation bar, click **Remix Deploy**.
4. Paste your deployed contract address into the input box and click **Save Contract Address**.
5. All donations, disbursements, and campaign queries from the UI will now interact with your deployed Fuji smart contract!
