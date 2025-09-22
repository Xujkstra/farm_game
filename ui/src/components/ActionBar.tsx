import type { Contract } from "ethers";
import { useState } from "react";

interface ActionBarProps {
  contract: Contract,
  onConnectWallet: () => void;
  onClaimLand: () => void;
  onClaimSeed: (seedType: number) => void;
}

const ActionBar: React.FC<ActionBarProps> = ({ contract, onConnectWallet, onClaimLand, onClaimSeed }) => {
    const [seedType, setSeedType] = useState<number>(1);
    const isWalletConnected = !!contract;
    return (
        <div className="action-bar">
            <button onClick={onConnectWallet} className="action-button">
            {window.ethereum ? 'Connect Wallet' : 'Install MetaMask'}
            </button>
            <button 
                onClick={onClaimLand} 
                className="action-button"
                disabled={!isWalletConnected}
            >
                Claim Land
            </button>
            <select 
                value={seedType} 
                onChange={(e) => setSeedType(Number(e.target.value))}
                className="action-select"
                disabled={!isWalletConnected}
            >
                <option value={1}>Seed Type 1</option>
                <option value={2}>Seed Type 2</option>
                <option value={3}>Seed Type 3</option>
            </select>
            <button 
                onClick={() => onClaimSeed(seedType)} 
                className="action-button"
                disabled={!isWalletConnected}
            >
                Claim Seed
            </button>
        </div>
    );
};

export default ActionBar;