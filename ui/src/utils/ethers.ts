import { ethers } from 'ethers';
import { rpcURL } from '../config';
export async function getContractABI(contractName: string): Promise<any> {
  try {
    const response = await fetch(`/contract/${contractName}.json`);
    if (!response.ok) {
      throw new Error(`Failed to fetch contract ABI for ${contractName}`);
    }
    const contractData = await response.json();
    return contractData.abi;
  } catch (error) {
    console.error(`Failed to load contract ABI for ${contractName}:`, error);
    throw error;
  }
}

export const getContractWithProvider = async (contractName: string, contractAddress: string, provider: any= getRpcProvider()) => {
  const contractABI = await getContractABI(contractName)
  return new ethers.Contract(contractAddress, contractABI, provider);
}

export const getContractWithSigner = async (contractName: string, contractAddress: string, signer: any) => {
  const contractABI = await getContractABI(contractName)
  return new ethers.Contract(contractAddress, contractABI, signer);
}

export const getRpcProvider = () => {
  return new ethers.JsonRpcProvider(rpcURL);
}

export const getWeb3Provider = () => {
  return new ethers.BrowserProvider(window.ethereum);
}