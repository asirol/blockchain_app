# DiplomaChain

DiplomaChain je Web3 aplikacija za fakultete koja izdaje digitalne diplome na Sepolia blockchainu te studentima i poslodavcima omogućuje brzu provjeru njihove autentičnosti.

## Objava na Sepoliji

- Token: [`0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370`](https://sepolia.etherscan.io/address/0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370)
- Verificirani izvorni kod: [DiplomaChain na Sourcifyju](https://sourcify.dev/server/repo-ui/11155111/0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370)
- Transakcija objave: [`0x9a1be56db0f43ea7b35ac384b3a0e1c0b8027b254f501b6bb6ec036d9a4f35b5`](https://sepolia.etherscan.io/tx/0x9a1be56db0f43ea7b35ac384b3a0e1c0b8027b254f501b6bb6ec036d9a4f35b5)
- Prva dodjela bodova: [`0x633838a9a230b79c9e898acd5ae0ac16ed604de9286b1087aac188da0330e1bb`](https://sepolia.etherscan.io/tx/0x633838a9a230b79c9e898acd5ae0ac16ed604de9286b1087aac188da0330e1bb)

## Frontend

Frontend se nalazi u [frontend/](./frontend/) i koristi Vue 3, Vite, Pinia i Tailwind CSS. Javna provjera dostupna je na `/`, a fakultetsko sučelje na `/fakultet`. Pristup fakultetskom sučelju zahtijeva povezivanje MetaMask računa koji je vlasnik ugovora. Javna provjera ne zahtijeva novčanik.

### Pokretanje lokalnog Web3 toka

1. U jednom terminalu pokrenite lokalni čvor:

```bash
npx hardhat node
```

2. U drugom terminalu deployajte ugovor i zapamtite ispisanu adresu:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

3. Kopirajte `frontend/.env.example` u `frontend/.env` i postavite adresu ugovora.
U MetaMasku importirajte jedan od računa koje je ispisao `hardhat node` i dodajte mrežu
`Hardhat Localhost` (RPC `http://127.0.0.1:8545`, chain ID `31337`).

```bash
cd frontend
npm install
npm run dev
```

Frontend sada koristi ABI ugovora i stvarne pozive `issueDiploma`, `getDiploma`
i `getDiplomaByHash`.
Čitanje diploma radi preko lokalnog RPC-a bez MetaMaska; MetaMask se koristi za
transakciju izdavanja i mora biti povezan na račun vlasnika ugovora. Nakon
deploya provjerite da `VITE_DIPLOMA_CHAIN_ADDRESS` u `frontend/.env` odgovara
ispisanoj adresi ugovora. Početni Hardhat račun koji je deployao ugovor je vlasnik.
Za provjeru autentičnosti učitajte istu PDF datoteku koja je korištena pri
izdavanju; preglednik lokalno izračuna njezin hash i traži odgovarajući zapis na
ugovoru. Datoteka se ne šalje na blockchain. Nakon izmjene pametnog ugovora
potrebno ga je ponovno deployati i ažurirati adresu u `frontend/.env`.
