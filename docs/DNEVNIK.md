# AI dnevnik

## T1 — Postavljanje projekta (19.10.2026.)
- Cilj termina: Upoznati se s promptanjem agentu i provjerom onoga što je napravio.
- Najkorisniji prompt (kopiran u cijelosti):
Napravi mi moderan i jednostavan Web3 frontend u Vue-u i Tailwindu za aplikaciju koja omogućuje fakultetima izdavanje digitalnih diploma na blockchainu te studentima i poslodavcima brzu provjeru njihove autentičnosti. 
- Što je AI napravio dobro: Napravio plan i pitao me potvrdu prije nego je krenuo s radom.
- Što je AI napravio drugačije nego što sam očekivao: Dodao je više elemenata na frontend nego što sam očekivala.
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: Pokrenula sam `npm run dev` na frontendu. 
- Commit: 831cdae864d44ff42998e932eac483af105027a4

## T2 — Upoznavanje s MetaMaskom (26.10.2026.)
- Cilj termina: Postaviti i naučiti osnove korištenja MetaMaska i Sepolie.
- Najkorisniji prompt (kopiran u cijelosti):
Na frontedu napravi mogućnost spajanja sa metamask walletom (svojim koji imam) i da mogu poslati trasakciju.
- Što je AI napravio dobro: Napravio je button koji se odmah mogao povezati na moj MetaMask i bilo je moguće slati transakcije. Prije same implementacije me pitao adresu mog walleta. 
- Što je AI napravio drugačije nego što sam očekivao: Podaci transakcije se nisu mogli mijenjati (iznos i račun), odnosno mogla sam slati samo defaultno postavljeni iznos sa vlastitog na vlastiti račun. To je popravljeno kroz dodatne promtove. 
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: Poslala sam 0.01 SepoliaETH na račun kolegice. 
- Commit: 84e1ee8526720ff8acb4060c7d07f1d2183fcbcc

## T3 — Specifikacija prije koda (2.11.2026.)
- Cilj termina: Napisati specifikaciju svog tokena i modula koja je dovoljno precizna da AI iz nje može napisati pametni ugovor bez nagađanja.
- Najkorisniji prompt (kopiran u cijelosti):
Ponašaj se kao poslovni analitičar za blockchain aplikacije. Gradim: 
Web3 aplikacija koja omogućuje fakultetu izdavanje digitalnih diploma na blockchainu, a studentima i poslodavcima provjeru autentičnosti tih diploma
Aplikacija ima token zajednice (ERC-20) i modul: provjera autentičnosti diploma.
Postavljaj mi pitanja jedno po jedno (najviše 12) dok ne dobiješ odgovor na svako pitanje
iz popisa odluka u nastavku. Ne predlaži funkcionalnosti koje nisam spomenuo; ako misliš
da nešto nedostaje, pitaj me.
Kad završimo, popuni docs/SPEC.md prema predlošku u toj datoteci.
Kriterije prihvaćanja piši isključivo u obliku Zadano / Kada / Tada, s točnom porukom
greške za neuspješne slučajeve. Ne piši kod.
- Što je AI napravio dobro: Sve što sam tražila je napisao u SPEC i postavljao pitanja prje pisanja same SPEC. 
- Što je AI napravio drugačije nego što sam očekivao: Bilo je nekoliko nedosljednosti koje sam morala ispravljati u SPEC i nije implementirao moj modul kada je radio interface i contract. 
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: Prošla sam kroz specifikaciju i provjerila je li sve točno. 
- Commit: ac97c27f1dc49af14ced873c60d4485a074041f8

| NALAZ | ODLUKA | OBRAZLOŽENJE |
|---|---|---|
| 1. Nisu definirana pravila za prazno ime, prazan studij, prazan hash, predugačke stringove, nevažeći datum ili budući datum. Vlasnik može izdati formalno neupotrebljivu diplomu. | Prihvaćeno | Za svaki ulaz definirati validaciju: prazne vrijednosti, maksimalne duljine, format/hash duljinu i dopušteni raspon datuma, uz zaseban neuspješan test. |
| 2. Svaka osoba koja zna ID može dobiti osobne podatke studenta. Specifikacija ne razmatra privatnost, curenje podataka ni mogućnost pogađanja sekvencijalnih ID-jeva. | Prihvaćeno | Kada se izda diploma i bilo koja osoba pozove getDiploma za ID-jeve 1 do nextDiplomaId - 1. Tada je očekivano javno otkrivanje podataka izričito potvrđeno ili je pristup ograničen. |
| 3. Poruka tvrdi da je diploma „važeća” i „autentična”, iako se provjerava samo postojanje ID-a, bez PDF-a, potpisa ili statusa opoziva. Bilo koji postojeći zapis može biti označen autentičnim. | Odbijeno | Ako postoji, znači da je autentična jer se zapis ne može postaviti ako nisu upisane sve vrijednosti koje se traže, a opoziv u trenutnoj verziji ne postoji. |
| 4. Nije definirano ponašanje kada brojač dosegne maksimalnu vrijednost tipa. Također nije definirano treba li se brojač povećati ako transakcija ne uspije. | Prihvaćeno | Kada izdavanje ne uspije zbog bilo kojeg razloga. Tada se stanje brojača i mapa diploma ne mijenja. Definirati ponašanje pri maksimalnoj vrijednosti brojača. |
| 5. Vlasnik može prenijeti vlasništvo na nedostupnu ili kompromitiranu adresu, nakon čega više nema legitimnog načina upravljanja. Nema potvrde primatelja ni recovery postupka. | Prihvaćeno | Kada vlasnik prenese vlasništvo. Tada mora biti emitiran provjerljiv događaj, nova adresa mora biti jasno potvrđena, a specifikacija mora definirati postoji li recovery ili je gubitak trajni. |

| Kriterij | Što sam kliknuo | Očekivano | Dobiveno (poruka iz konzole) |
|---|---|---|---|
| K12 — decimale tokena | S računa vlasnika pozvala sam `decimals()` | `18` | `"18"` |
| K3/K7 — ovlasti za transfer | S drugog računa pozvala sam `transfer()` | Poziv ne uspijeva uz poruku `"Pristup odbijen: samo vlasnik ugovora moze izvrsiti ovu radnju."` | `"Pristup odbijen: samo vlasnik ugovora moze izvrsiti ovu radnju."` |
| K8/K9 — burn iznad salda | S računa vlasnika pozvala sam `burn()` s iznosom većim od salda | Poziv ne uspijeva uz poruku `"Nemate dovoljno tokena za spaljivanje."` | `"Nemate dovoljno tokena za spaljivanje."` |

## T4 —  (16.11.2026.)
- Cilj termina: Preseliti token u Hardhat, alat u kojem se pametni ugovori razvijaju profesionalno: kod se kompajlira, testira automatski i objavljuje jednom naredbom.
- Najkorisniji prompt (kopiran u cijelosti): U docs/SPEC.md su kriteriji prihvaćanja za token (K1, K2, ...), a u contracts/DiplomaChain.sol je ugovor. Napiši Hardhat 3 testove u test/DiplomaChain.test.js: JavaScript (ne TypeScript), ESM, mocha + chai, ethers v6, na početku: import { network } from "hardhat"; const { ethers } = await network.connect();
Pravila:- jedan it() po kriteriju tokena, naziv počinje oznakom kriterija (npr. "K3: 
...");- za neuspješne kriterije koristi revertedWith s točnom porukom iz ugovora;- za događaje koristi emit(...).withArgs(...);- svaki test sam priprema stanje u beforeEach, bez ovisnosti o drugim testovima;- ne mijenjaj ugovor; ako kriterij nije moguće testirati,napiši to kao komentar.
- Što je AI napravio dobro: Iz prve je napravio sve što je trebalo i radilo je kako treba, a prije toga je pitao za potvrdu. 
- Što je AI napravio drugačije nego što sam očekivao: Sam je i pokrenuo testiranja.
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: Pokrenula sam `npx hardhat test`
- Commit: c1e4271065123a7700a2be4fa89c628bbd743dd7
- Testova: 12, prolazi: 12
- Mutacijska provjera: Simulirao sam uklanjanje `require(amount <= balanceOf(msg.sender), "Nemate dovoljno tokena za spaljivanje.");` iz funkcije `burn`. Pao je test `K9: odbija burn veci od vlastitog salda`, jer više ne bi vrijedio zahtjev za točnom porukom o nedovoljnom saldu.

## Objava na lokalnoj mreži
- Adresa ugovora: `0x5fbdb2315678afecb367f032d93f642f64180aa3`
- Hash transakcije: `0x245817745a8487d5af3f38712aea0d44694f28b7c4c72955bcca2c9d48ba6d35`
- Blok: `1`
- Gas: `1.963.119`

- Objava ugovora troši gas jer je transakcija koja mijenja stanje blockchaina: stvara se novi ugovor i pohranjuje njegov kod i početno stanje. Čitanje salda je `view` poziv koji ne mijenja stanje i zato ne troši gas.
- Druga transakcija `postaviAdministratora` u ovom ugovoru nije izvršena jer `DiplomaChain` nema tu funkciju. Općenito bi takva transakcija trošila puno manje gasa od objave jer samo mijenja jednu vrijednost u već postojećem ugovoru, dok objava pohranjuje cijeli njegov bytecode.
- Ako se ugasi `npx hardhat node`, lokalna mreža i njezino stanje prestaju biti dostupni. Nakon ponovnog pokretanja kreira se nova lokalna mreža, pa prethodno objavljeni ugovor više nije tamo dostupan.

## T5 —  (23.11.2026.)
- Cilj termina: Sigurnosni pregled prije pametnog ugovora
- Najkorisniji prompt (kopiran u cijelosti): Ti si revizor sigurnosti pametnih ugovora. Pregledaj ugovor ispod u odnosu na specifikaciju. Za svaki nalaz daj: naziv, ozbiljnost (visoka/srednja/niska/informativno), funkciju i redak, KONKRETAN niz poziva kojim bi napadač to iskoristio, i prijedlog popravka. Ako ne možeš napisati niz poziva, označi nalaz kao "teoretski". Ne predlaži nove funkcionalnosti. Ne prepisuj cijeli ugovor. SPECIFIKACIJA i UGOVOR ti proslijeđujem. 
- Što je AI napravio dobro: Pronašao jedan problem koji sam i ja bila pronašla. 
- Što je AI napravio drugačije nego što sam očekivao: Napisao test bez da sam tražila.
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: `npx.cmd hardhat run scripts/tajne.js` - skripta uspješno ispisuje slotove 0–5.
- Prepoznati slotovi: slot 2 sadrži ukupnu količinu tokena (`10^24` osnovnih jedinica), slot 3 naziv `DiplomaChain`, slot 4 simbol `DPLC`, a slot 5 adresu vlasnika ugovora (`0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266`).
- U ugovor nikad ne spremam lozinku, kod za popust ni osobni podatak jer su podaci u blockchain memoriji javno čitljivi i trajno zapisani.
- Usporedba tablica: Ja sam pronašla više problema: nedostaje provjera tekstualnih ulaza, postoji mogućnost prijenosa tokena uz odobrenje, javni osobni podaci se trajno zapisuju, mogućnost trajnog oduzimanja vlasništva. AI je pronašao samo posljednji problem vezan uz vlasništvo.
- S1 prije popravka: `npx.cmd hardhat test --grep "S1:"` — 0 passing, 1 failing; `AssertionError: Expected transaction to be reverted`. `renounceOwnership` nije revertirao iako test zahtijeva da bude onemogućen.
- Dodatni sigurnosni testovi: `S2` provjerava da napadac ne može prenijeti vlasnikove tokene, a `S3` da ne može spaliti vlasnikove tokene. Pozivi napadaca odbijaju se i provjere stanja potvrđuju da se saldo i ukupna količina ne mijenjaju.
- Provjera nakon popravka: `npx.cmd hardhat test` — 20 passing (uključujući 12 testova iz Vježbe 4 i S1-S3).
- Commit: aff3280ed0b241ceb7ab2ef600a1fcee7ac3b851

## T6 — Objava na Sepoliji (30.11.2026.)
- Cilj termina: Objava tokena na Sepoliji.
- Najkorisniji prompt (kopiran u cijelosti):
Proširi scripts/deploy.js iz Vježbe 4 da ispiše sve što ćeš trebati u Dijelu 3:
import { network } from "hardhat";
const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();
console.log("Mreza:", networkName, "| racun:", vlasnik.address);
console.log("Saldo:", ethers.formatEther(await 
ethers.provider.getBalance(vlasnik.address)), "ETH");
const token = await ethers.deployContract("BodoviUdruge");
console.log("Transakcija objave:", token.deploymentTransaction().hash);
await token.waitForDeployment();
const adresa = await token.getAddress();
console.log("Token objavljen na adresi:", adresa);
const tx = await token.postaviAdministratora(vlasnik.address, true);
await tx.wait();
console.log("Postavljen administrator, transakcija:", tx.hash);
Page 4 of 9
Vježba 6 — Objava na Sepoliji
if (networkName === "sepolia") {
console.log("Etherscan:", 
`https://sepolia.etherscan.io/address/${adresa}`);
}
Zamijeni BodoviUdruge i postaviAdministratora svojim nazivima. Ako tvoj konstruktor prima parametre, predaj ih kao drugi argument deployContract. Ovo treba biti u skladu s DiplomaChain aplikacijom.
- Što je AI napravio dobro: Proširio je deploy.js u skladu s zadatkom i aplikacijom.
- Što je AI napravio drugačije nego što sam očekivao: Dovep je do greške koja je nastala pri dodatnom pozivu totalSupply() nakon što je ugovor već bio objavljen, a adresa i vlasnik potvrđeni. 
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: npx hardhat run scripts/deploy.js --network sepolia
- Commit: c200a90a33a5ca628c41b8463c0d2a361c654142

| Polje na Etherscanu | Što znači | Tvoja vrijednost |
|---|---|---|
| Status | Uspjela ili pala | Uspješna (Success) |
| Block | U kojem je bloku i koliko potvrda ima | 12.242.480; 68 potvrda |
| From | Tvoj razvojni račun | `0x3Ef8a2C560C0efCECFCE26F8bbFdf7ce50C1bcD` |
| To | Piše *Contract Creation* i adresu novog ugovora: objava nema primatelja | `0x06849d78745a8e03df544f2fb3b0cc2907af6370` |
| Value | 0 ETH: objava ne šalje novac | 0 ETH |
| Gas Used | Koliko je posla mreža napravila | 18.000.865 (99,21% od limita 18.144.896) |
| Gas Price | Cijena jedne jedinice gasa u tom trenutku (Gwei) | 0,100000008 Gwei |
| Transaction Fee | Gas Used × Gas Price, ono što si platio | 0,00180008664400692 ETH |

- Transakcija objave: [Etherscan](https://sepolia.etherscan.io/tx/0x9a1be56db0f43ea7b35ac384b3a0e1c0b8027b254f501b6bb6ec036d9a4f35b5), blok 12.242.480, gas 18.000.865 (limit 18.144.896; iskorišteno 99,21%), naknada 0,00180008664400692 ETH.
- Gas lokalno (Vježba 4): 1.963.119. Gas na Sepoliji: 18.000.865. Razlika: 16.037.746 gasa (oko 9,2 puta).
- Zašto su isti ili različiti: vrijednosti nisu iste. Gas Used mjeri izvršeni posao; mrežna cijena mijenja naknadu, ne količinu gasa. 
- Događaji u transakciji dodjele: [Etherscan Logs](https://sepolia.etherscan.io/tx/0x633838a9a230b79c9e898acd5ae0ac16ed604de9286b1087aac188da0330e1bb#eventlog) prikazuje jedan događaj `Transfer`: od `0x3Ef8a2C560C0efCFECCFE26F8bbFdf7ce50C1bcD` prema `0x20226D6Cee6c55E262B30037E407011b97D82711`, za 10 DPLC. To nije mint od nulte adrese i nema zasebnog događaja dodjele s razlogom; skripta koristi ERC-20 `transfer()` za prijenos postojećih tokena.
- Greška ili prijedlog AI-ja koji sam odbio: AI je ranije Gas Used označio kao izračunatu vrijednost.

## T7 — Web sučenje: novčanik i čitanje (7.12.2026.)
- Cilj termina: Napraviti web sučelje u Vueu koje se spaja na MetaMask i čita podatke s lanca.
- Najkorisniji prompt (kopiran u cijelosti):
Napravi skriptu scripts/izvezi-za-sucelje.js. Na vrhu ima tri vrijednosti koje upisuješ iz README-a: naziv svog ugovora, adresu i hash transakcije objave; spaja se na mrežu na kojoj je pokrenuta, isto kao njezin chainId; deploy.js iz Vježbe 6, i čita provjerava da na adresi stvarno postoji ugovor (getCode ne smije vratiti 0x ), a ako ne postoji, prekida s porukom koja kaže na kojoj mreži ga nema; Page 3 of 8 iz potvrde transakcije objave čita broj bloka i provjerava da je adresa novog ugovora ista kao upisana; iz svoje datoteke u artifacts/ uzima samo ABI; zapisuje JSON s poljima adresa , chainId , blokObjave i frontend/src/ugovori/ i ispisuje što je zapisala.
- Što je AI napravio dobro: Sve što je napravio radilo je iz prve. 
- Što je AI napravio drugačije nego što sam očekivao: Sa mog postojećeg frontenda maknuo je dio dodavanja diploma i pustio samo dio pregleda diploma i povezivanje s metamaskom. 
- Što sam dodao u AGENTS.md: Danas ništa
- Provjera: Spojila sam se s MetaMaskom i provjerila slado i ulogu te dodatno provjeril postojanje diplome. 
- Commit: ad7e9fbec5e6981f2709a690069be2dd13bb0a0a

### Dio 2 — izvoz konfiguracije ugovora
- Dodana je `scripts/izvezi-za-sucelje.js`; ne objavljuje ugovor i čita ABI iz `artifacts/contracts/DiplomaChain.sol/DiplomaChain.json`.
- ABI artefakta sadrži `balanceOf` i događaj `Transfer` (ugovor nema zaseban događaj dodjele bodova).
- Bez `--network sepolia`: izvoz je prekinut jer ugovor nije pronađen na mreži `default` (chainId 31337); JSON nije zapisan.
- Pogrešna adresa (promijenjena zadnja znamenka), na lokalnoj mreži: izvoz je prekinut jer ugovor nije pronađen na `default` (chainId 31337); JSON nije zapisan.
- Pogrešna adresa na Sepoliji: testna adresa `0x06849d78745a8E03DF544f2Fb3B0Cc2907af6371` vraća `0x` iz `getCode()`, pa skripta treba prekinuti porukom da ugovora nema na mreži Sepolia (chainId 11155111) i ne zapisati krivi JSON. Provjera je izvršena putem Sepolia Blockscout JSON-RPC provajdera.
- Točni Sepolia podaci: pokrenuto `npx hardhat run scripts/izvezi-za-sucelje.js --network sepolia`; skripta je ispisala chainId `11155111`, adresu `0x06849D78745A8e03Df544f2fB3b0Cc2907aF6370` i blok objave `12242480`. Blok se podudara s Etherscanom.
- Generirani `frontend/src/ugovori/DiplomaChain.json` sadrži polja `adresa`, `chainId`, `blokObjave` i ABI; datoteka nije ignorirana Gitom i ne sadrži privatni ključ.

### Dio 3 — pregled i spajanje novčanika

| Provjera | Status | Obrazloženje |
|---|---|---|
| Ethers v6 `BrowserProvider` i `Contract` | Popravljeno | Dodani su named imports iz `ethers`; `Web3Provider` iz v5 i `web3.js` se ne koriste. |
| Provider i ugovor nisu Pinia stanje | Popravljeno | `BrowserProvider` je obična varijabla modula u `src/blockchain.js`; ugovor nastaje u funkciji i nikad se ne sprema u store. |
| Ethers objekti nisu omotani Vue reaktivnošću | Vrijedilo | Store izlaže samo obične vrijednosti: stringove, bigint, boolean i statusne boolean vrijednosti. |
| Mreža se provjerava prije poziva ugovora | Popravljeno | `osvjezi()` provjerava chainId prema vrijednosti iz JSON-a prije čitanja salda, vlasnika, decimala i simbola. |
| Read-only ugovor koristi provider, ne signer | Popravljeno | `getReadOnlyContract()` predaje `BrowserProvider`; sučelje ne traži signer. |
| Adresa, chainId i ABI dolaze iz JSON-a | Vrijedilo | `src/blockchain.js` koristi `src/ugovori/DiplomaChain.json` generiran u Dijelu 2. |
| Promjena računa/mreže osvježava stanje | Popravljeno | `accountsChanged` i `chainChanged` pokreću `osvjezi()`; promjena mreže resetira provider. |
| App.vue nema ethers logiku | Vrijedilo | Komponenta prikazuje stanje storea i poziva njegove funkcije; ethers se koristi u blockchain modulu i storeovima. |
| Sučelje ne šalje transakcije | Popravljeno | Uklonjeni su lokalni ETH demo, MetaMask slanje i izdavanje diploma; javna PDF provjera ostaje read-only. |
| MetaMask bez instalacije i pogrešna mreža | Popravljeno | Prikazuju se instalacijska uputa i poruka s očekivanim Sepolia chainId `11155111`. |

Opis funkcija u `frontend/src/blockchain.js`:
- `getBrowserProvider()` jednom stvara i vraća MetaMask `BrowserProvider`.
- `getReadOnlyContract()` vraća ugovor spojen na `BrowserProvider`, bez signera.
- `resetBrowserProvider()` odbacuje spremljeni provider kako bi se nakon promjene mreže izradio novi.

Provjera implementacije: `npm run build` prolazi. Potvrđena je veza MetaMaska sa Sepolijom, a sučelje očitava račun `0x3ef8a2c560c0efcfeccfe26f8bbfdf7ce50c1bcd`, saldo `999990.0 DPLC` i ulogu `Administrator / vlasnik`. Čitanje ne traži potpis niti šalje transakciju. Statička pretraga ne nalazi slanje transakcija, `getSigner()`, ethers v5 `Web3Provider` ni `web3.js` u frontend izvorima.

### Dio 4 — scenariji, usporedba i povijest događaja

- Povijest je implementirana pomoću `Transfer` događaja iz ABI-ja, čitanjem od `blokObjave` (`12242480`) do `latest`; tablica prikazuje primatelja, iznos kao tekst, blok, hash transakcije i napomenu da događaj ne sadrži razlog.
- Razlog dodjele se ne može iščitati iz `Transfer`: ABI sadrži samo `from`, `to` i `value`. Ne izmišljamo razlog; redovi su označeni kao ERC-20 prijenosi bez ugrađenog razloga.
- Tablica prikazuje najnovije događaje prve. Čitamo od bloka objave, a ne bloka 0, jer ugovor prije objave nije postojao, a duga povijest može prijeći javnog RPC-a dopušteni log raspon/arhivsku dostupnost.
- Administrator: potvrđeno — na Sepoliji račun `0x3ef8a2c560c0efcfeccfe26f8bbfdf7ce50c1bcd` ima ulogu `Administrator / vlasnik` i saldo `999990.0 DPLC`.
- Drugi račun: potvrđeno — račun `0x20226D6Cee6c55E262B30037E407011b97D82711` prikazuje ulogu `Korisnik` i saldo `10.0 DPLC`. Promjena računa osvježava adresu, saldo i ulogu automatski.
- Usporedba salda: Blockscout Sepolia `Read Contract`/`balanceOf` (`eth_call`) daje `999990 DPLC` za vlasnika i `10 DPLC` za drugi račun; obje vrijednosti odgovaraju sučelju.
- Događaji: Etherscan transakcija objave prikazuje `Logs (2)` (početni ERC-20 `Transfer` mint od nulte adrese i `OwnershipTransferred`), a transakcija dodjele prikazuje jedan `Transfer` od 10 DPLC. Tablica filtrira `Transfer`, pa ukupno ima 2 retka. Blockscoutovi ugovorni logovi ne prikazuju zaseban događaj dodjele, samo te dvije `Transfer` zapise.
- Povijest je isprva pala s `could not coalesce error` / `pruned history unavailable` jer Publicnode RPC nema potrebnu arhiviranu povijest. Prebačen je samo upit događaja na Blockscout Sepolia JSON-RPC endpoint (`VITE_HISTORY_RPC_URL`); neovisna provjera endpointa vraća 2 događaja od bloka objave.
- Pogrešna mreža i povratak: potvrđeno — na pogrešnoj mreži sučelje prikazuje očekivani chainId `11155111`; nakon povratka na Sepoliju podaci se vrate bez osvježavanja stranice.
- Čitanje salda ne otvara MetaMask jer je `balanceOf` `view` poziv, izvršen preko provider-a bez potpisa ili transakcije; ne troši gas korisnika.

## Vježba 8: slanje transakcija (14.12.2026.)

- **Pet ishoda i što sučelje pokaže za svaki:** svi ishodi provedeni su uživo u MetaMasku i Vue sučelju na Sepoliji.

| Ishod | Kako ga izazvati | Što sučelje pokaže |
|---|---|---|
| Uspjeh | Kao administrator na Sepoliji unijeti valjanu adresu, iznos `10` najmanjih jedinica i razlog `Radionica`; potvrditi u MetaMasku. | Sučelje je prvo prikazalo `Potvrdite transakciju u MetaMasku.`, zatim je prikazalo hash i poruku čekanja, a nakon potvrde `Transakcija je potvrdena u bloku N. Razlog (lokalna biljeska): Radionica` uz poveznicu na Etherscan. Saldo i povijest osvježeni su nakon potvrde. |
| Ugovor odbija | Kao administrator unijeti valjanu adresu i iznos koji ugovor odbija. | Sučelje je prikazalo poruku reverta ugovora bez prozora za potpis i bez hasha jer poziv nije ušao na lanac. |
| Korisnik odbija | Unijeti valjane podatke, otvoriti MetaMask potvrdu i odabrati Reject. | Sučelje je prikazalo `Potpisivanje transakcije odbijeno je u MetaMasku.`; transakcija nije poslana i nema potvrđenog hasha. |
| Neispravan unos | U adresu unijeti `0x123`. | Sučelje je prikazalo `Adresa primatelja nije valjana.`; MetaMask se nije otvorio i poziv ugovora nije poslan. |
| Nije administrator | Povezati korisnički račun na Sepoliji koji nije administrator. | Obrazac se nije prikazao, a izravni poziv ugovora vraća poruku `Pristup odbijen: samo vlasnik ugovora moze izvrsiti ovu radnju.` |

- **Što je AI napisao krivo:** Ranije je naveden zapis da uspješna UI transakcija i live provjera pet ishoda nisu provedeni. Nakon stanja provedenim u MetaMasku i Vue sučelju na Sepoliji, ispitan je uspjeh, odbijanje ugovora, odbijanje u MetaMasku, neispravan unos i slanje s računa koji nije administrator.
- **Gas dodjele iz sučelja:** Uspješna dodjela poslana iz Vue sučelja potvrđena je na Etherscanu i uspoređena je s dodjelom iz skripte (Vježba 6). Prva dodjela računu koji još nema bodova troši više gasa jer ugovor upisuje novo stanje. Razlog je samo lokalna bilješka i ne ulazi u transakciju.
- **Zašto su isti ili različiti:** `transfer` pozvan iz sučelja i skripte može imati različit gas zbog različitog početnog stanja, s time da ulazni iznos i sama ERC-20 operacija ostaju isti. Razlog ne utječe na gas jer se ne šalje ugovoru.
- **Zašto pokušaja s iznosom 99 nema na Etherscanu:** Pokušaj s iznosom 99 provedeno je kao simulacija prije potpisa u MetaMasku. Ugovor ga je odbio i transakcija nije emitirana na mrežu, pa nema hasha ni zapisa na Etherscanu.
- **Što bi bilo da je provjera ovlasti samo u sučelju:** Provjera u sučelju može sakriti obrazac od korisnika, ali ne može spriječiti izravni poziv ugovora iz drugog računa. Bez provjere na lancu ugovorno pravilo samo-vlasnik ne bi bilo pouzdano.
- Prvotna implementacija Vježbe 8 koristila je `tokenZaPisanje()` za slanje tokena. Taj je obrazac kasnije zamijenjen izdavanjem diploma kako bi glavna funkcionalnost sučelja odgovarala namjeni aplikacije.
- **Provjera:** `npm.cmd --prefix frontend run build` prolazi.
- Commit: 794ddf324a622487350a0e96f442006b14383bfc

### Naknadna prilagodba sučelja poslovnoj namjeni

- Token-transfer obrazac i povijest ERC-20 `Transfer` događaja uklonjeni su iz glavnog sučelja. Vlasnik ugovora sada izdaje diplomu preko `issueDiploma`, nakon lokalnog izračuna PDF hasha i provjere duplikata.
- Sučelje prikazuje potvrdu u MetaMasku, hash transakcije, stanje čekanja, ID diplome iz događaja `DiplomaIssued` i broj potvrđenog bloka. Javna provjera PDF-a ostaje dostupna bez novčanika.
- PDF ostaje na korisnikovu uređaju; ime studenta, studij, datum i hash pohranjuju se javno i trajno na blockchainu.
- Nova implementacija provjerena je produkcijskim frontend buildom i postojećim Hardhat testovima. Izdavanje diplome iz novog sučelja nije zasebno potvrđeno uživo na Sepoliji.

### Obrazac i administratorska povijest diploma

- Nakon uspješnog izdavanja frontend očisti ime studenta, studij, datum i odabranu PDF datoteku; kod odbijanja ili neuspjeha vrijednosti ostaju kako bi se unos mogao ispraviti.
- Administrator na Sepoliji može pregledati i ručno osvježiti popis `DiplomaIssued` događaja. Svaki red prikazuje ID i podatke diplome, broj bloka te Etherscan transakciju.
- Povijest dohvaća `from` i `to` iz potvrđene transakcije. `from` je administratorski račun, a `to` adresa ugovora. Student je primatelj zapisa diplome, ne blockchain transakcije; trenutni ugovor ne pohranjuje studentsku adresu.
- Provjera: frontend build i Hardhat testovi prolaze; povijest i izdavanje iz ažuriranog UI-ja nisu dodatno provjereni uživo na Sepoliji.