# Farm Game Project

## Overview
This project is a decentralized farm game where players can connect their wallets, claim virtual land, and plant seeds to grow crops. The game is built using Ethereum smart contracts for the backend and a React-based frontend.

## Technology Stack
- **Backend**: Hardhat, Solidity, Ethers.js
- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Blockchain**: Ethereum (local development with Hardhat)

## Project Structure
- `sc/`: Contains the smart contracts and deployment scripts.
  - `contracts/`: Solidity contracts (e.g., `Farm.sol`).
  - `scripts/`: Deployment and interaction scripts.
  - `test/`: Unit tests for smart contracts.
- `ui/`: Contains the frontend application.
  - `src/components/`: React components (e.g., `ActionBar.tsx`, `LandItem.tsx`).
  - `src/pages/`: Main pages (e.g., `Farm.tsx`).
  - `public/contract/`: Deployed contract artifacts.

## Installation & Running
1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd farm_project
   ```
2. **Install dependencies**:
   ```bash
   cd Sc && npm install
   cd ../ui && npm install
   ```
3. **Start the development environment**:
   - Backend (Hardhat node):
     ```bash
     cd Sc && npx hardhat node
     ```
   - Frontend (Vite server):
     ```bash
     cd ui && npm run dev
     ```

## Features
- **Connect Wallet**: Players can connect their MetaMask wallet to the game.
- **Claim Land**: Players can claim virtual land to start farming.
- **Plant Seeds**: Players can select and plant different types of seeds.

## Contributing
Contributions are welcome! Please fork the repository and submit a pull request with your changes.