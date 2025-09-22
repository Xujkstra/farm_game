import React, { useState } from 'react';

type LandDetail = {
  landID: number;
  level: number;
  seed: number;
  speed: number;
  plantedAt: number;
};

interface LandItemProps {
  land: LandDetail;
  contract: any;
  isLoading: boolean;
  onPlant: (landID: number, seedType: number) => void;
  onHarvest: (landID:number) => void;
  onUpgrade: (landID:number) => void;
  seedConfig: {
    matureTime: number;
    rewardTokenID: number;
    rewardAmount: number;
  };
}

const LandItem: React.FC<LandItemProps> = ({ land, contract, isLoading, onPlant, onHarvest, onUpgrade, seedConfig }) => {
  const [seedType, setSeedType] = useState<number>(1);

  const handlePlant = () => {
    onPlant(land.landID, seedType);
  };

  const handleHarvest = () => {
    onHarvest(land.landID);
  };

  const handleUpgrade = () => {
    onUpgrade(land.landID);
  };

  // 计算预计成熟时间（时间戳）
  const calculateMatureTime = () => {
    if (land.plantedAt === 0) return 0;
    console.log(seedConfig)
    if (!seedConfig) return 0;
    return land.plantedAt + Math.floor(seedConfig.matureTime / land.speed);
  };

  const matureTime = calculateMatureTime();

  return (
    <div className="bg-gray-50 p-3 rounded border border-gray-200">
      <p className="text-sm text-gray-700">Land ID: {land.landID}</p>
      <p className="text-sm text-gray-700">Level: {land.level === 0 ? 'Normal' : 'Golden'}</p>
      <p className="text-sm text-gray-700">Speed: {land.speed}</p>
      <p className="text-sm text-gray-700">Planted At: {land.plantedAt === 0 ? 'Not Planted' : new Date(land.plantedAt * 1000).toLocaleString()}</p>
      {land.plantedAt != 0 && (
        <>
          <p className="text-sm text-gray-700">Seed: {land.seed}</p>
          <p className="text-sm text-gray-700">Mature Time: {new Date(matureTime * 1000).toLocaleString()}</p>
        </>
      )}
      {land.plantedAt == 0 && (
        <div className="mt-2 flex items-center space-x-2">
          <select
            className="bg-white border border-gray-300 rounded px-2 py-1 text-sm"
            onChange={(e) => setSeedType(Number(e.target.value))}
          >
            <option value={1}>Seed Type 1</option>
            <option value={2}>Seed Type 2</option>
            <option value={3}>Seed Type 3</option>
          </select>
          <button
            onClick={handlePlant}
            disabled={!contract || isLoading}
            className="bg-purple-500 hover:bg-purple-600 text-white text-sm font-bold py-1 px-2 rounded transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Planting...' : 'Plant'}
          </button>
        </div>  
      )}
      
      {land.plantedAt != 0 && (
        <div className="mt-2 flex items-center space-x-2">
          <button
            onClick={handleHarvest}
            disabled={!contract || isLoading}
            className="bg-purple-500 hover:bg-purple-600 text-white text-sm font-bold py-1 px-2 rounded transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Harvesting...' : 'Harvest'}
          </button>
          <button
            onClick={handleUpgrade}
            disabled={!contract || isLoading}
            className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-1 px-2 rounded transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Upgrading...' : 'Upgrade'}
          </button>
        </div>
      )}    
      
    </div>
  );
};

export default LandItem;