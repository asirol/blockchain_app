# DiplomaChain

DiplomaChain je Web3 aplikacija za fakultete koja izdaje digitalne diplome na Sepolia blockchainu te studentima i poslodavcima omogućuje brzu provjeru njihove autentičnosti.

## Objava na Sepoliji

- Token: [`0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370`](https://sepolia.etherscan.io/address/0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370)
- Verificirani izvorni kod: [DiplomaChain na Sourcifyju](https://sourcify.dev/server/repo-ui/11155111/0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370)
- Transakcija objave: [`0x9a1be56db0f43ea7b35ac384b3a0e1c0b8027b254f501b6bb6ec036d9a4f35b5`](https://sepolia.etherscan.io/tx/0x9a1be56db0f43ea7b35ac384b3a0e1c0b8027b254f501b6bb6ec036d9a4f35b5)
- Prva dodjela bodova: [`0x633838a9a230b79c9e898acd5ae0ac16ed604de9286b1087aac188da0330e1bb`](https://sepolia.etherscan.io/tx/0x633838a9a230b79c9e898acd5ae0ac16ed604de9286b1087aac188da0330e1bb)

## Frontend

Frontend se nalazi u [frontend/](./frontend/) i koristi Vue 3, Vite i Pinia. Fakultet-vlasnik ugovora izdaje diplome potpisivanjem `issueDiploma` transakcije kroz MetaMask; sučelje prikazuje status, hash transakcije, ID diplome i blok potvrde. Administratorski prikaz povijesti navodi podatke diplome te stvarni put transakcije od računa izdavatelja do adrese ugovora. PDF se lokalno hashira i ne prenosi se na blockchain, dok su ime studenta, studij, datum i PDF hash javni i trajni podaci ugovora. Javna provjera PDF-a dostupna je bez povezivanja novčanika.

### Konfiguracija frontenda za Sepoliju

Izvezite podatke postojeće objave prije pokretanja frontenda:

```bash
npx hardhat run scripts/izvezi-za-sucelje.js --network sepolia
```

Skripta provjerava postojeći ugovor i potvrdu transakcije objave, zatim zapisuje adresu,
chain ID, blok objave i ABI iz Hardhat artefakta u
`frontend/src/ugovori/DiplomaChain.json`. Frontend koristi taj JSON; ne kopirajte
adresu ni ABI ručno i nemojte ponovno objaviti ugovor. JSON sadrži samo javne podatke.

Za pokretanje frontenda i povezivanje novčanika:

```bash
cd frontend
npm install
npm run dev
```

`VITE_RPC_URL` je opcionalan; bez njega frontend koristi javni Sepolia RPC endpoint za javnu provjeru i provjeru dupliciranog PDF hasha.
U MetaMasku ručno odaberi Sepolia (chain ID `11155111`). Povezivanje traži samo
dopuštenje za čitanje adrese; čitanje salda i uloge ne traži potpis ni gas.
