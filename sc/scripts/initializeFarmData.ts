import { network } from "hardhat";

const { ethers } = await network.connect({});

interface SeedConfig {
  seedID: number;
  matureTime: number;
  rewardTokenID: number;
  rewardAmount: number;
}

interface FruitPrice {
  fruitID: number;
  price: number;
}

const farmContractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
async function main() {
  // 获取合约实例
  const Farm = await ethers.getContractFactory("Farm");
  const farm = await Farm.attach(farmContractAddress);

  console.log("Farm合约已部署，地址:", await farm.getAddress());

  // 初始化种子配置
  const seedConfigs: SeedConfig[] = [
    { seedID: 1, matureTime: 60, rewardTokenID: 101, rewardAmount: 10 },
    { seedID: 2, matureTime: 600, rewardTokenID: 201, rewardAmount: 20 },
    { seedID: 3, matureTime: 3600, rewardTokenID: 301, rewardAmount: 30 },
  ];

  for (const config of seedConfigs) {
    await farm.setSeedConfig(
      config.seedID,
      config.matureTime,
      config.rewardTokenID,
      config.rewardAmount
    );
    console.log(`种子ID ${config.seedID} 配置已初始化`);
  }

  // 初始化果实价格
  const fruitPrices: FruitPrice[] = [
    { fruitID: 101, price: 100 },
    { fruitID: 201, price: 200 },
    { fruitID: 301, price: 300 },
  ];

  for (const price of fruitPrices) {
    await farm.setFruitPrice(price.fruitID, price.price);
    console.log(`果实ID ${price.fruitID} 价格已设置为 ${price.price}`);
  }

  console.log("初始化完成！");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});