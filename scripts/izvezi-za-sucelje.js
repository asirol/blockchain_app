import { network } from "hardhat";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const NAZIV_UGOVORA = "DiplomaChain";
const ADRESA_UGOVORA = "0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370";
const HASH_TRANSAKCIJE_OBJAVE =
  "0x9a1be56db0f43ea7b35ac384b3a0e1c0b8027b254f501b6bb6ec036d9a4f35b5";

const { ethers, networkName } = await network.connect();
const { chainId } = await ethers.provider.getNetwork();
const contractAddress = ethers.getAddress(ADRESA_UGOVORA.toLowerCase());
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const contractCode = await ethers.provider.getCode(contractAddress);
if (contractCode === "0x") {
  throw new Error(
    `Ugovor ${NAZIV_UGOVORA} nije pronađen na mreži ${networkName} (chainId ${chainId}) na adresi ${contractAddress}.`,
  );
}

if (chainId !== 11155111n) {
  throw new Error(
    `Objava u README-u je na Sepoliji (chainId 11155111), ali povezana mreža ${networkName} ima chainId ${chainId}.`,
  );
}

const deploymentReceipt = await ethers.provider.getTransactionReceipt(
  HASH_TRANSAKCIJE_OBJAVE,
);
if (!deploymentReceipt || deploymentReceipt.status !== 1) {
  throw new Error(
    `Nije pronađena uspješna potvrda transakcije objave ${HASH_TRANSAKCIJE_OBJAVE} na mreži ${networkName}.`,
  );
}

if (
  !deploymentReceipt.contractAddress
  || deploymentReceipt.contractAddress.toLowerCase() !== contractAddress.toLowerCase()
) {
  throw new Error(
    `Adresa iz potvrde objave (${deploymentReceipt.contractAddress ?? "nema adrese"}) ne odgovara upisanoj adresi ${contractAddress}.`,
  );
}

const artifactPath = path.join(
  projectRoot,
  "artifacts",
  "contracts",
  `${NAZIV_UGOVORA}.sol`,
  `${NAZIV_UGOVORA}.json`,
);
const artifact = JSON.parse(await readFile(artifactPath, "utf8"));
const abi = artifact.abi;

if (
  !abi.some((entry) => entry.type === "function" && entry.name === "balanceOf")
  || !abi.some((entry) => entry.type === "event" && entry.name === "Transfer")
) {
  throw new Error(
    `ABI za ${NAZIV_UGOVORA} ne sadrži očekivane ERC-20 stavke balanceOf i Transfer.`,
  );
}

const outputDirectory = path.join(projectRoot, "frontend", "src", "ugovori");
const outputPath = path.join(outputDirectory, `${NAZIV_UGOVORA}.json`);
const output = {
  adresa: contractAddress,
  chainId: Number(chainId),
  blokObjave: deploymentReceipt.blockNumber,
  abi,
};

await mkdir(outputDirectory, { recursive: true });
await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

console.log(`Mreža: ${networkName}`);
console.log(`chainId: ${output.chainId}`);
console.log(`Adresa: ${output.adresa}`);
console.log(`Blok objave: ${output.blokObjave}`);
console.log(`ABI: ${abi.length} stavki (sadrži balanceOf i Transfer)`);
console.log(`Zapisano u: ${path.relative(projectRoot, outputPath)}`);
