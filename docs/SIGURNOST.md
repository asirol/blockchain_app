# Sigurnosni pregled: DiplomaChain

| # | Provjera | Rezultat | Napomena |
|---|---|---|---|
| P1 | Za svaku funkciju koja mijenja stanje: tko je smije pozvati? Odgovara li to matrici ovlasti u SPEC-u? | Problem | `issueDiploma`, `transfer`, `burn` i `transferOwnership` ograničeni su na vlasnika. `approve` dopušta svakom korisniku postavljanje vlastitog odobrenja, a `transferFrom` provodi ERC-20 odobrenje; oboje je prema SPEC-u. Naslijeđeni `renounceOwnership` mijenja vlasništvo, ali nije naveden u SPEC-u. |
| P2 | Postoji li funkcija koja mijenja stanje, a nema nikakvu provjeru pozivatelja? Je li to namjerno? | U redu | `approve` može pozvati bilo tko, ali mijenja samo vlastito odobrenje, što je standardno ERC-20 ponašanje navedeno u SPEC-u. `transferFrom` provjerava odobrenje i saldo u naslijeđenom ERC-20 kodu; `renounceOwnership` ograničen je na vlasnika. |
| P3 | Koristi li ugovor igdje `tx.origin`? | U redu | Nijedna funkcija ne koristi `tx.origin`. |
| P4 | Provjeravaju li se svi ulazi: nulta adresa, 0, najveći iznos, duljina teksta? | Problem | `issueDiploma` ne ograničava prazna imena/studij, nulti `pdfHash` ni duljinu tekstova. Validaciju adresa i iznosa ERC-20 funkcija obavlja naslijeđeni `ERC20`; `transferOwnership` koristi provjeru `Ownable` za novu adresu. |
| P5 | Može li netko zaobići pravilo preko naslijeđene funkcije? | U redu | `transfer` dopušta samo vlasniku, ali `approve` i `transferFrom` ostaju standardne ERC-20 funkcije dostupne prema SPEC-u. `transferFrom` ne prenosi tuđe tokene bez odobrenja; napadac bez odobrenja ne dobiva saldo. `renounceOwnership` je nadjačan i onemogucen. |
| P6 | Ima li blok `unchecked` ili verziju Solidityja ispod 0.8? | U redu | Ugovor koristi `pragma solidity ^0.8.24` i nema blok `unchecked`. |
| P7 | Ima li petlju preko niza koji raste? | U redu | Ugovor nema petlji niti iteracije preko rastućeg niza. |
| P8 | Ima li ugovor tajnu ili osobni podatak u varijabli? | Problem | `Diploma.studentName` pohranjuje ime studenta, a `issueDiploma` ga čini javno dostupnim na blockchainu. SPEC navodi da su podaci diploma javni, no osobni podaci su trajni i ne mogu se ukloniti s lanca. |
| P9 | Emitira li svaka promjena ovlasti događaj? | U redu | `transferOwnership` poziva `Ownable.transferOwnership`, koji emitira `OwnershipTransferred`. Naslijeđeni `renounceOwnership` također emitira taj događaj. |
| P10 | Što se dogodi ako vlasnik izgubi ključ ili pozove `renounceOwnership`? | U redu | Popravak nadjačava `renounceOwnership` i uvijek vraća `OwnershipRenunciationDisabled`, pa vlasništvo ostaje netaknuto. Gubitak kljuca i dalje ostaje operativni rizik jer vlasnicke funkcije tada nitko ne može pozivati; taj rizik nema tehničko rjesenje bez posebnog procesa prijenosa vlasništva. |

## Nalazi AI pregledavača

| # | Nalaz | Ozbiljnost (AI) | Odluka | Razlog | Test |
|---|---|---|---|---|---|
| N1 | Naslijeđeni `renounceOwnership` trajno onemogućuje vlasničke funkcije postavljanjem vlasnika na nultu adresu. | Srednja | Prihvaćen | Napad se može demonstrirati u ugovoru: vlasnik poziva naslijeđenu funkciju, `owner()` postaje `address(0)`, a daljnji pozivi `issueDiploma` i `transferOwnership` odbijaju se provjerama vlasnika. Ovo nije u SPEC-u i nema opravdanu funkcionalnu svrhu. | S1 |
| N2 | `transferFrom` omogućuje drugim korisnicima zaobilaženje zabrane `transfer` funkcije. | Srednja | Odbijen | Napad nije moguć bez odobrenja vlasnika. `approve` i `transferFrom` su prema SPEC-u namjerno standardne ERC-20 funkcije dostupne svim korisnicima, a test `S2` potvrđuje da izravni `transfer` napadac ne može pozvati kao vlasnik. | S2 |
| N3 | Pohrana imena studenta u ugovornom stanju izlaže osobni podatak. | Informativno | Odbijen | SPEC izričito navodi da su podaci diploma javni, dok sirovi PDF ostaje izvan blockchaina. Nalaz ne opisuje radnju koja krsi specifikaciju, nego namjerno javno ponašanje ugovora. | - |
