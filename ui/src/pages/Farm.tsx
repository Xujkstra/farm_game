import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { contractName, contractAddress } from '../config';
import { getContractWithSigner } from "../utils/ethers";
import LandItem from '../components/LandItem';
import ActionBar from "../components/ActionBar";
import './Farm.css';
import type { Contract } from 'ethers';


type LandDetail = {
  landID: number,
  level: number,
  seed: number,
  speed: number,
  plantedAt: number,
};

type SeedConfig = {
  matureTime: number,
  rewardTokenID: number,
  rewardAmount: number,
};

const Farm = () => {
  const [account, setAccount] = useState<string>('');
  const [contract, setContract] = useState<Contract|null>(null);
  const [provider, setProvider] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [seedType, setSeedType] = useState<number>(1);
  const [lands, setLands] = useState<LandDetail[]>([]);
  const [seedBalances, setSeedBalances] = useState<{[key: number]: number}>({});
  const [fruitBalances, setFruitBalances] = useState<{[key: number]: number}>({});
  const [seedConfigs, setSeedConfigs] = useState<{[key: number]: SeedConfig}>({});

  useEffect(() => {
    if (account && contract) {
      const loadData = async () => {
        try {
          setIsLoading(true);
          await fetchLands();
          await fetchTokenBalances();
          await fetchSeedConfigs();
        } catch (error) {
          console.error('Error loading data:', error);
        } finally {
          setIsLoading(false);
        }
      };
      loadData();
    }
  }, [account, contract]);

  const fetchSeedConfigs = async () => {
    if (contract) {
      try {
        setIsLoading(true);
        const seedTypes = [1, 2, 3];
        const seedConfigs: {[key: number]: SeedConfig} = {};
        
        for (const seedType of seedTypes) {
          const config = await contract.seedConfigs(seedType);
          const [matureTime, rewardTokenID, rewardAmount] = config;
          seedConfigs[seedType] = {
            matureTime: Number(matureTime),
            rewardTokenID: Number(rewardTokenID),
            rewardAmount: Number(rewardAmount),
          };
        }
        
        setSeedConfigs(seedConfigs);
      } catch (error) {
        console.error('Error fetching seed configs:', error);
        alert('Failed to fetch seed configs!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const fetchTokenBalances = async () => {
    if (contract && account) {
      try {
        setIsLoading(true);
        const seedTypes = [1, 2, 3];
        const fruitTypes = [101, 201, 301];
        
        const seedBalances: {[key: number]: number} = {};
        const fruitBalances: {[key: number]: number} = {};
        
        for (const seedType of seedTypes) {
          const balance = await contract.tokenBalances(account, seedType);
          seedBalances[seedType] = Number(balance);
        }
        
        for (const fruitType of fruitTypes) {
          const balance = await contract.tokenBalances(account, fruitType);
          fruitBalances[fruitType] = Number(balance);
        }
        
        setSeedBalances(seedBalances);
        setFruitBalances(fruitBalances);
      } catch (error) {
        console.error('Error fetching token balances:', error);
        alert('Failed to fetch token balances!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const fetchLands = async () => {
    if (contract && account) {
      try {
        setIsLoading(true);
        const landCount = await contract.userLandCount(account);
        const userLands = [];
        for (let i = 1; i <= landCount; i++) {
          const land = await contract.userLandMap(account, i);
          const [landID, speed, plantedAt, seedID, level] = land;
          userLands.push({
            landID: Number(landID),
            level: Number(level),
            seed: Number(seedID),
            speed: Number(speed),
            plantedAt: Number(plantedAt),
          });
        }
        setLands(userLands);
      } catch (error) {
        console.error('Error fetching lands:', error);
        alert('Failed to fetch lands!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        setIsLoading(true);
        const provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(provider);

        const signer = await provider.getSigner();
        const farmContract = await getContractWithSigner(contractName, contractAddress, signer);
        setContract(farmContract);

        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
      } catch (error) {
        console.error('Error connecting wallet:', error);
        alert('Failed to connect wallet!');
      } finally {
        setIsLoading(false);
      }
    } else {
      alert('Please install MetaMask!');
    }
  };

  const handleHarvest = async (landID: number) => {
    if (contract) {
      try {
        setIsLoading(true);
        const tx = await contract.harvest(landID);
        await tx.wait();
        alert('Harvest successful!');
        await fetchLands();
        await fetchTokenBalances();
      } catch (error) {
        console.error('Error harvesting:', error);
        alert('Harvest failed!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handlePlant = async (landID: number, seedType: number) => {
    if (contract) {
      try {
        setIsLoading(true);
        const tx = await contract.plantSeed(landID, seedType);
        await tx.wait();
        alert('Plant successful!');
        await fetchLands();
        await fetchTokenBalances();
      } catch (error) {
        console.error('Error planting:', error);
        alert('Plant failed!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleUpgrade = async (landID: number) => {
    if (contract) {
      try {
        setIsLoading(true);
        const tx = await contract.upgradeLand(landID);
        await tx.wait();
        alert('Harvest successful!');
        await fetchLands();
        await fetchTokenBalances();
      } catch (error) {
        console.error('Error harvesting:', error);
        alert('Harvest failed!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClaimLand = async () => {
    if (contract && account) {
      try {
        setIsLoading(true);
        const tx = await contract.claimLand();
        await tx.wait();
        alert('Land claimed successfully!');
        await fetchLands();
        await fetchTokenBalances();
      } catch (error) {
        console.error('Error claiming land:', error);
        alert('Failed to claim land!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClaimSeed = async (tokenType:number) => {
    if (contract && account) {
      try {
        setIsLoading(true);
        const tx = await contract.claimTokens(tokenType, 10);
        await tx.wait();
        alert(`Successfully claimed ${1} seed(s)!`);
        await fetchTokenBalances();
      } catch (error) {
        console.error('Error claiming seeds:', error);
        alert('Failed to claim seeds!');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6">
        <ActionBar
          onConnectWallet={connectWallet}
          onClaimLand={handleClaimLand}
          onClaimSeed={handleClaimSeed}
          contract={contract!}
        />
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-4">Farm Operations</h1>
        <p className="text-sm text-gray-600 mb-6">
          Connected Account: <span className="font-mono text-blue-500">{account || 'Not connected'}</span>
        </p>
        
        {/* 用户资产表格 */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Your Assets</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Config</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {/* 种子余额 */}
                {Object.entries(seedBalances).map(([id, balance]) => (
              
                  <tr key={`seed-${id}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Seed</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{balance}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seedConfigs[Number(id)] ? (
                        <div>
                          <div>Mature Time: {seedConfigs[Number(id)].matureTime}</div>
                          <div>Reward Token ID: {seedConfigs[Number(id)].rewardTokenID}</div>
                          <div>Reward Amount: {seedConfigs[Number(id)].rewardAmount}</div>
                        </div>
                      ) : 'Loading...'}
                    </td>
                  </tr>
                ))}
                {/* 果实余额 */}
                {Object.entries(fruitBalances).map(([id, balance]) => (
                  <tr key={`fruit-${id}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Fruit</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{balance}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 用户土地列表 */}
        {lands.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">Your Lands</h2>
            <div className="space-y-2">
              {lands.map((land, index) => (
                <LandItem
                  key={index}
                  land={land}
                  contract={contract}
                  isLoading={isLoading}
                  seedConfig={seedConfigs[land.seed]}
                  onUpgrade={handleUpgrade}
                  onPlant={handlePlant}
                  onHarvest={handleHarvest}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Farm;