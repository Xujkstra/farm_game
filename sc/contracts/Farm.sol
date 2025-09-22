// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract Farm {

    error DoNotHaveLand(uint256 landID);
    error AlreadyPlanted(uint256 landID);
    error NotPlanted(uint256 landID);
    error AlreadyGolden(uint256 landID);
    error NotMatured(uint256 landID);
    error InsufficientTokens(uint256 tokenID);
    error InvalidFruit(uint256 fruitID);
    error Unauthorized();
    error ContractPausedAlready();
    
    enum FarmLevel { Normal, Golden }

    struct Land {
        uint256 id;
        uint256 speed;
        uint256 plantedAt;
        uint256 seedID;
        FarmLevel level;
    }

    struct SeedConfig {
        uint256 matureTime; // 成熟时间（秒）
        uint256 rewardTokenID; // 奖励果实ID
        uint256 rewardAmount; // 奖励数量
    }

    // 事件定义
    event LandClaimed(address indexed user, uint256 indexed landID, FarmLevel level);
    event LandUpgraded(address indexed user, uint256 indexed landID, FarmLevel newLevel);
    event SeedPlanted(address indexed user, uint256 indexed landID, uint256 seedID, uint256 plantedAt);
    event SeedConsumed(address indexed user, uint256 indexed seedID, uint256 amount);
    event TokenTransferred(address indexed user, uint256 indexed tokenID, uint256 amount);
    event CropHarvested(address indexed user, uint256 indexed landID, uint256 seedID, uint256 rewardTokenID, uint256 rewardAmount);
    event GoldExchanged(address indexed user, uint256 indexed fruitID, uint256 amount, uint256 goldValue);
    event SeedConfigUpdated(uint256 indexed seedID, uint256 matureTime, uint256 rewardTokenID, uint256 rewardAmount);
    event FruitPriceUpdated(uint256 indexed fruitID, uint256 price);
    event ContractPaused(address indexed admin);
    event ContractUnpaused(address indexed admin);

    mapping(address => mapping(uint256 => Land)) public userLandMap;
    mapping(address => uint256) public userLandCount;
    mapping(uint256 => SeedConfig) public seedConfigs; // 种子ID => 配置
    mapping(address => mapping(uint256 => uint256)) public tokenBalances; // 用户 => TokenID => 数量
    mapping(address => uint256) public goldBalances; // 用户 => 金币数量
    mapping(uint256 => uint256) public fruitPrices; // 果实ID => 金币价格
    address public owner; // 合约所有者
    bool public paused; // 合约暂停状态

    // 修饰器：验证土地所有权
    modifier onlyLandOwner(uint256 landID) {
        if (userLandMap[msg.sender][landID].id != landID) revert DoNotHaveLand(landID);
        _;
    }

    // 修饰器：验证合约所有者
    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    // 修饰器：验证合约未暂停
    modifier whenNotPaused() {
        if (paused) revert ContractPausedAlready();
        _;
    }

    constructor() {
        owner = msg.sender; // 设置合约部署者为所有者
        paused = false; // 初始状态为未暂停
    }

    // 暂停合约
    function pause() external onlyOwner {
        paused = true;
        emit ContractPaused(msg.sender);
    }

    // 恢复合约
    function unpause() external onlyOwner {
        paused = false;
        emit ContractUnpaused(msg.sender);
    }

    // 设置种子配置
    function setSeedConfig(uint256 seedID, uint256 matureTime, uint256 rewardTokenID, uint256 rewardAmount) external onlyOwner {
        seedConfigs[seedID] = SeedConfig(matureTime, rewardTokenID, rewardAmount);
        emit SeedConfigUpdated(seedID, matureTime, rewardTokenID, rewardAmount);
    }

    // 设置果实价格
    function setFruitPrice(uint256 fruitID, uint256 price) external onlyOwner {
        fruitPrices[fruitID] = price;
        emit FruitPriceUpdated(fruitID, price);
    }

    function hasLand(address user, uint256 landID) public view returns (bool) {
        return userLandMap[user][landID].id == landID;
    }

    function claimLand() external whenNotPaused {
        uint256 landID = userLandCount[msg.sender] + 1;
        userLandMap[msg.sender][landID] = Land(landID, 1, 0, 0, FarmLevel.Normal);
        userLandCount[msg.sender] = landID;
        emit LandClaimed(msg.sender, landID, FarmLevel.Normal);
    }

    function upgradeLand(uint256 landID) external onlyLandOwner(landID) whenNotPaused {
        Land storage land = userLandMap[msg.sender][landID];
        if (land.level == FarmLevel.Golden) revert AlreadyGolden(landID);
        land.level = FarmLevel.Golden;
        land.speed = 2;
        emit LandUpgraded(msg.sender, landID, FarmLevel.Golden);
    }

    function plantSeed(uint256 landID, uint256 seedID) external onlyLandOwner(landID) whenNotPaused {
        Land storage land = userLandMap[msg.sender][landID];
        if (land.plantedAt != 0) revert AlreadyPlanted(landID);
        if (tokenBalances[msg.sender][seedID] < 1) revert InsufficientTokens(seedID);

        tokenBalances[msg.sender][seedID] -= 1;
        land.plantedAt = block.timestamp;
        land.seedID = seedID;
        emit SeedConsumed(msg.sender, seedID, 1);
        emit SeedPlanted(msg.sender, landID, seedID, block.timestamp);
    }

    function harvest(uint256 landID) external onlyLandOwner(landID) whenNotPaused {
        Land storage land = userLandMap[msg.sender][landID];
        if (land.plantedAt == 0) revert NotPlanted(landID);

        SeedConfig memory config = seedConfigs[land.seedID];
        uint256 matureTime = config.matureTime / land.speed; // 考虑土地加速效果
        if (block.timestamp < land.plantedAt + matureTime) revert NotMatured(landID);

        // 发放果实奖励
        tokenBalances[msg.sender][config.rewardTokenID] += config.rewardAmount;
        emit TokenTransferred(msg.sender, config.rewardTokenID, config.rewardAmount);
        emit CropHarvested(msg.sender, landID, land.seedID, config.rewardTokenID, config.rewardAmount);
        
        // 重置土地状态
        land.plantedAt = 0;
        land.seedID = 0;
    }

    // 兑换金币
    function exchangeGold(uint256 fruitID, uint256 amount) external whenNotPaused {
        if (fruitPrices[fruitID] == 0) revert InvalidFruit(fruitID);
        if (tokenBalances[msg.sender][fruitID] < amount) revert InsufficientTokens(fruitID);
        
        uint256 goldValue = fruitPrices[fruitID] * amount;
        tokenBalances[msg.sender][fruitID] -= amount;
        goldBalances[msg.sender] += goldValue;
        emit GoldExchanged(msg.sender, fruitID, amount, goldValue);
    }

    // 查询果实价格
    function getFruitPrice(uint256 fruitID) external view returns (uint256) {
        return fruitPrices[fruitID];
    }

    // 用户主动领取Token
    function claimTokens(uint256 tokenID, uint256 amount) external whenNotPaused {
        tokenBalances[msg.sender][tokenID] += amount;
        emit TokenTransferred(msg.sender, tokenID, amount);
    }
}