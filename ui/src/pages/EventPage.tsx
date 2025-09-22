import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import type { Contract } from 'ethers';
import { getContractWithProvider } from '../utils/ethers';  
import { contractName, contractAddress } from '../config';

type EventType = {
  type: string;
  [key: string]: any;
};

const EventPage = () => {
  const [events, setEvents] = useState<EventType[]>([]);
  const [contract, setContract] = useState<Contract | null>(null);

  useEffect(() => {
    const initContract = async () => {
      const farmContract = await getContractWithProvider(contractName, contractAddress)
      setContract(farmContract);
      // 监听事件
      farmContract.on('LandClaimed', (user: string, landID: number, level: number) => {
        setEvents(prev => [...prev, { type: 'LandClaimed', user, landID, level }]);
      });

      farmContract.on('LandUpgraded', (user: string, landID: number, newLevel: number) => {
        setEvents(prev => [...prev, { type: 'LandUpgraded', user, landID, newLevel }]);
      });

      farmContract.on('SeedPlanted', (user: string, landID: number, seedID: number, plantedAt: number) => {
        setEvents(prev => [...prev, { type: 'SeedPlanted', user, landID, seedID, plantedAt }]);
      });

      farmContract.on('CropHarvested', (user: string, landID: number, seedID: number, rewardTokenID: number, rewardAmount: number) => {
        setEvents(prev => [...prev, { type: 'CropHarvested', user, landID, seedID, rewardTokenID, rewardAmount }]);
      });

      // 其他事件监听...

      return () => {
        // 清理事件监听
        farmContract.removeAllListeners();
      };
    };

    initContract();
  }, []);

  return (
    <div>
      <h1>Farm Contract Events</h1>
      <ul>
        {events.map((event, index) => {
          console.log(event)
          return (
            <li key={index}>
              <strong>{event.type}</strong>
            </li>
          )
        })}
      </ul>
    </div>
  );
};

export default EventPage;