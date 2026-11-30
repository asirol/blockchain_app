import { network } from "hardhat";

const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();
const { chainId } = await ethers.provider.getNetwork();
console.log(
  "Mreza:",
  networkName,
  "| chain ID:",
  chainId,
  "| racun:",
  vlasnik.address
);

if (networkName === "sepolia" && chainId !== 11155111n) {
  throw new Error(`Ocekivan je Sepolia chain ID 11155111, RPC je vratio ${chainId}.`);
}

console.log(
  "Saldo:",
  ethers.formatEther(await ethers.provider.getBalance(vlasnik.address)),
  "ETH"
);

const diplomaChain = await ethers.deployContract("DiplomaChain");
console.log(
  "Transakcija objave:",
  diplomaChain.deploymentTransaction().hash
);

await diplomaChain.waitForDeployment();

const adresa = await diplomaChain.getAddress();
const bytecode = await ethers.provider.getCode(adresa);
if (bytecode === "0x") {
  throw new Error(
    `RPC ne vidi bytecode ugovora na adresi ${adresa}. Provjerite Sepolia RPC endpoint i status transakcije.`
  );
}

console.log("Ugovor objavljen na adresi:", adresa);
console.log("Vlasnik ugovora:", vlasnik.address);

if (networkName === "sepolia") {
  console.log("Etherscan:", `https://sepolia.etherscan.io/address/${adresa}`);
}
