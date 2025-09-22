import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("FarmModule", (m) => {
  const farm = m.contract("Farm");

  return { farm };
});
