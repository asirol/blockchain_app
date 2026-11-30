import { network } from "hardhat";

const ADRESA_TOKENA = "0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370";
const ADRESA_CLANA = "0x20226D6Cee6c55E262B30037E407011b97D82711";
const IZNOS_BODOVA = "10";

const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();
const { chainId } = await ethers.provider.getNetwork();

if (chainId !== 11155111n) {
  throw new Error(
    `Ocekivan je Sepolia chain ID 11155111, RPC je vratio ${chainId}.`
  );
}

if (!ethers.isAddress(ADRESA_TOKENA) || !ethers.isAddress(ADRESA_CLANA)) {
  throw new Error("Adresa ugovora ili primatelja nije valjana.");
}

const bytecode = await ethers.provider.getCode(ADRESA_TOKENA);
if (bytecode === "0x") {
  throw new Error(`RPC ne vidi ugovor na adresi ${ADRESA_TOKENA}.`);
}

const token = await ethers.getContractAt("DiplomaChain", ADRESA_TOKENA);
const adresaVlasnika = await token.owner();
if (adresaVlasnika.toLowerCase() !== vlasnik.address.toLowerCase()) {
  throw new Error(
    `Povezani racun ${vlasnik.address} nije vlasnik ugovora (${adresaVlasnika}).`
  );
}

const decimale = await token.decimals();
const iznos = ethers.parseUnits(IZNOS_BODOVA, decimale);
console.log("Mreza:", networkName, "| racun:", vlasnik.address);

const tx = await token.transfer(ADRESA_CLANA, iznos);
console.log("Transakcija dodjele:", tx.hash);
await tx.wait();

console.log(
  "Saldo clana:",
  ethers.formatUnits(await token.balanceOf(ADRESA_CLANA), decimale),
  await token.symbol()
);
