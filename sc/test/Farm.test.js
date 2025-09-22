import { expect } from 'chai';
import { network } from 'hardhat';
const { ethers } = await network.connect();

describe('Farm Contract', function () {
  let Farm;
  let farm;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    Farm = await ethers.getContractFactory('Farm');
    farm = await Farm.deploy();
    await farm.waitForDeployment();
    // 初始化种子和果实价格
    await farm.setSeedConfig(1, 3600, 101, 5);
    await farm.setFruitPrice(101, 10);
  });

  describe('Land Management', function () {
    it('should allow a user to claim land', async function () {
      await farm.connect(user1).claimLand();
      const land = await farm.userLandMap(user1.address, 1);
      expect(land.id).to.equal(1);
      expect(land.level).to.equal(0); // FarmLevel.Normal
    });

    it('should allow claiming multiple lands', async function () {
      await farm.connect(user1).claimLand();
      await farm.connect(user1).claimLand();
      const land1 = await farm.userLandMap(user1.address, 1);
      const land2 = await farm.userLandMap(user1.address, 2);
      console.log(land1.id, land2.id);
      expect(land1.id).to.equal(1);
      expect(land2.id).to.equal(2);
    });

    it('should allow upgrading land to golden', async function () {
      await farm.connect(user1).claimLand();
      await farm.connect(user1).upgradeLand(1);
      const land = await farm.userLandMap(user1.address, 1);
      expect(land.level).to.equal(1); // FarmLevel.Golden
    });
  });

  describe('Planting and Harvesting', function () {
    it('should allow planting a seed', async function () {
      await farm.connect(user1).claimLand();
      await farm.connect(user1).claimTokens(1, 1); // 给user1发放种子
      await farm.connect(user1).plantSeed(1, 1);
      const land = await farm.userLandMap(user1.address, 1);
      expect(land.plantedAt).to.not.equal(0);
    });

    it('should prevent harvesting immature crops', async function () {
      await farm.connect(user1).claimLand();
      await farm.connect(user1).claimTokens(1, 1);
      await farm.connect(user1).plantSeed(1, 1);
      await expect(farm.connect(user1).harvest(1)).to.be.revertedWithCustomError(farm, 'NotMatured');
    });

    it('should emit CropHarvested event when harvesting', async function () {
      await farm.connect(user1).claimLand();
      await farm.connect(user1).claimTokens(1, 1);
      await farm.connect(user1).plantSeed(1, 1);
      
      // 模拟时间流逝（3600秒）
      await ethers.provider.send('evm_increaseTime', [3600]);
      await ethers.provider.send('evm_mine');
      
      await expect(farm.connect(user1).harvest(1))
        .to.emit(farm, 'CropHarvested')
        .withArgs(user1.address, 1, 1, 101, 5);
    });
  });

  describe('Gold Exchange', function () {
    it('should allow exchanging fruit for gold', async function () {
      await farm.connect(user1).claimTokens(101, 2); // 给用户1发放果实
      await farm.connect(user1).exchangeGold(101, 1);
      const goldBalance = await farm.goldBalances(user1.address);
      expect(goldBalance).to.equal(10); // 1果实 * 10金币
    });

    it('should prevent exchanging invalid fruit', async function () {
      await expect(farm.connect(user1).exchangeGold(999, 1)).to.be.revertedWithCustomError(farm, 'InvalidFruit');
    });
  });

  describe('Pause Functionality', function () {
    it('should prevent actions when paused', async function () {
      await farm.pause();
      await expect(farm.connect(user1).claimLand()).to.be.revertedWithCustomError(farm, 'ContractPausedAlready');
    });

    it('should allow actions when unpaused', async function () {
      await farm.pause();
      await farm.unpause();
      await farm.connect(user1).claimLand();
      const land = await farm.userLandMap(user1.address, 1);
      expect(land.id).to.equal(1);
    });
  });

  describe('Seed Configuration', function () {
    it('should allow owner to set seed config', async function () {
      const tx = await farm.setSeedConfig(2, 7200, 102, 10);
      await tx.wait();
      const config = await farm.seedConfigs(2);
      console.log(config)
      expect(config.matureTime).to.equal(7200);
      expect(config.rewardTokenID).to.equal(102);
      expect(config.rewardAmount).to.equal(10);
    });

    it('should prevent non-owners from setting seed config', async function () {
      await expect(farm.connect(user1).setSeedConfig(2, 7200, 102, 10)).to.be.revertedWithCustomError(farm, 'Unauthorized');
    });
  });

  describe('Batch Operations', function () {
    it('should allow batch land claiming', async function () {
      await farm.connect(user1).claimLand();
      await farm.connect(user1).claimLand();
      const land1 = await farm.userLandMap(user1.address, 1);
      const land2 = await farm.userLandMap(user1.address, 2);
      expect(land1.id).to.equal(1);
      expect(land2.id).to.equal(2);
    });
  });
});