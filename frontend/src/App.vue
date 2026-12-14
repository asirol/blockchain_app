<script setup>
import { ref, watch } from 'vue'
import { contractAddress, contractChainId, deploymentBlock } from './blockchain'
import { useDiplomaStore } from './stores/diploma'
import { useNovcanikStore } from './stores/novcanik'

const wallet = useNovcanikStore()
const diplomaStore = useDiplomaStore()
const pdf = ref(null)
const verification = ref(null)
const verificationError = ref('')
const isVerifying = ref(false)
const issuePdf = ref(null)
const issueForm = ref(null)
const studentName = ref('')
const studyName = ref('')
const issueDate = ref('')
const today = new Date().toISOString().slice(0, 10)

function selectPdf(event) {
  pdf.value = event.target.files?.[0] || null
  verification.value = null
  verificationError.value = ''
}

function selectIssuePdf(event) {
  issuePdf.value = event.target.files?.[0] || null
  diplomaStore.resetIssueStatus()
}

function formatIssuedDate(value) {
  if (!value || !value.includes('-')) return value
  const [year, month, day] = value.split('-')
  return `${day}.${month}.${year}.`
}

async function issueDiploma() {
  await diplomaStore.issueDiploma({
    studentName: studentName.value,
    studyName: studyName.value,
    issueDate: issueDate.value,
    file: issuePdf.value,
  })

  if (diplomaStore.status === 'uspjeh') {
    studentName.value = ''
    studyName.value = ''
    issueDate.value = ''
    issuePdf.value = null
    issueForm.value?.reset()
  }
}

watch(
  () => wallet.jeAdmin && wallet.jeSepolia,
  (isAdministrator) => {
    if (isAdministrator) void diplomaStore.loadIssuedDiplomas()
  },
  { immediate: true },
)

async function verifyDiploma() {
  verificationError.value = ''
  verification.value = null
  if (!pdf.value) {
    verificationError.value = 'Odaberite PDF datoteku za provjeru.'
    return
  }

  isVerifying.value = true
  try {
    verification.value = await diplomaStore.verifyDiplomaPdf(pdf.value)
  } catch (error) {
    const message = error.reason
      || error.info?.error?.message
      || error.shortMessage
      || error.message
      || 'Provjera PDF-a nije uspjela.'
    if (message.includes('Diploma s tim hashom ne postoji.')) {
      verification.value = { invalid: true }
    } else {
      verificationError.value = message
    }
  } finally {
    isVerifying.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#f5f8fc] text-[#20243b]">
    <header class="border-b border-[#e5ebf5] bg-white">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <a href="/" class="font-display text-lg font-bold text-[#172b4d]">
          Diploma<span class="text-[#2563eb]">Chain</span>
        </a>
        <span class="rounded-full bg-[#e8f0ff] px-3 py-1.5 text-xs font-bold text-[#1d4ed8]">
          Sepolia · očekivani chainId {{ contractChainId }}
        </span>
      </div>
    </header>

    <main class="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-8">
      <section class="rounded-3xl bg-[#12325b] p-6 text-white shadow-soft sm:p-9">
        <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#a9c5eb]">Diplome na Sepoliji</p>
        <h1 class="mt-3 font-display text-3xl font-bold sm:text-4xl">Izdavanje i provjera diploma</h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-[#d0def0]">
          Fakultet izdaje diplomu potpisivanjem transakcije u MetaMasku. Javna provjera PDF-a ne traži
          povezivanje novčanika; sam PDF ostaje na vašem uređaju.
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <button
            v-if="wallet.metaMaskInstaliran"
            type="button"
            @click="wallet.jePovezan ? wallet.osvjezi() : wallet.spoji()"
            :disabled="wallet.spajaSe"
            class="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1d4ed8] shadow-blue transition hover:bg-[#eff6ff] disabled:cursor-wait disabled:opacity-60"
          >
            {{ wallet.spajaSe ? 'Čekanje MetaMaska...' : wallet.jePovezan ? 'Osvježi novčanik' : 'Spoji MetaMask' }}
          </button>
          <a
            v-else
            href="https://metamask.io/download/"
            target="_blank"
            rel="noreferrer"
            class="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1d4ed8] shadow-blue transition hover:bg-[#eff6ff]"
          >
            Instaliraj MetaMask
          </a>
          <span v-if="wallet.ucitava" class="text-xs text-[#d0def0]">Čitam podatke s blockchaina...</span>
        </div>

        <p
          v-if="!wallet.metaMaskInstaliran"
          class="mt-4 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-[#f3f7fc]"
        >
          MetaMask nije instaliran ili nije dostupan u ovom pregledniku.
        </p>
        <p
          v-if="wallet.greska"
          role="alert"
          class="mt-4 rounded-xl border border-[#ffabbc]/40 bg-[#ffabbc]/10 px-4 py-3 text-sm text-[#ffd9e1]"
        >
          {{ wallet.greska }}
        </p>
      </section>

      <section class="grid gap-4 md:grid-cols-2">
        <article class="rounded-2xl border border-[#e5ebf5] bg-white p-5 shadow-soft">
          <p class="text-xs font-bold uppercase tracking-wider text-[#64748b]">Povezani račun</p>
          <p class="mt-3 break-all font-mono text-sm text-[#172b4d]">
            {{ wallet.adresa || 'Novčanik nije povezan' }}
          </p>
        </article>
        <article class="rounded-2xl border border-[#e5ebf5] bg-white p-5 shadow-soft">
          <p class="text-xs font-bold uppercase tracking-wider text-[#64748b]">Uloga</p>
          <p class="mt-3 font-display text-2xl font-bold text-[#172b4d]">
            {{ !wallet.adresa || !wallet.jeSepolia ? '—' : wallet.jeAdmin ? 'Administrator / vlasnik' : 'Korisnik' }}
          </p>
        </article>
      </section>

      <section class="rounded-2xl border border-[#e5ebf5] bg-white p-6 shadow-soft sm:p-8">
        <div class="mb-5">
          <p class="text-xs font-bold uppercase tracking-[0.15em] text-[#2563eb]">Administracija fakulteta</p>
          <h2 class="mt-2 font-display text-xl font-bold text-[#172b4d]">Izdaj diplomu</h2>
          <p class="mt-2 text-sm leading-6 text-[#64748b]">
            Ime, studij, datum i PDF hash bit će javno i trajno zapisani na blockchainu.
            PDF se obrađuje lokalno i nikad se ne prenosi.
          </p>
        </div>
        <form
          ref="issueForm"
          v-if="wallet.jeAdmin && wallet.jeSepolia"
          class="grid gap-4 sm:grid-cols-2"
          @submit.prevent="issueDiploma"
        >
          <label class="grid gap-2 text-sm font-semibold text-[#334155] sm:col-span-2">
            Ime i prezime studenta
            <input
              v-model.trim="studentName"
              type="text"
              required
              maxlength="120"
              autocomplete="off"
              :disabled="['priprema', 'potpis', 'cekanje'].includes(diplomaStore.status)"
              placeholder="Ime Prezime"
              class="rounded-xl border border-[#dbe6f5] bg-white px-4 py-3 text-sm"
            >
          </label>
          <label class="grid gap-2 text-sm font-semibold text-[#334155] sm:col-span-2">
            Studij i stečeni naziv
            <input
              v-model.trim="studyName"
              type="text"
              required
              :disabled="['priprema', 'potpis', 'cekanje'].includes(diplomaStore.status)"
              placeholder="FIPU (Informatika) - univ. mag. inf."
              class="rounded-xl border border-[#dbe6f5] bg-white px-4 py-3 text-sm"
            >
          </label>
          <label class="grid gap-2 text-sm font-semibold text-[#334155]">
            Datum izdavanja
            <input
              v-model="issueDate"
              type="date"
              :max="today"
              required
              :disabled="['priprema', 'potpis', 'cekanje'].includes(diplomaStore.status)"
              class="rounded-xl border border-[#dbe6f5] bg-white px-4 py-3 text-sm"
            >
          </label>
          <label class="grid gap-2 text-sm font-semibold text-[#334155]">
            PDF diplome
            <input
              type="file"
              accept="application/pdf,.pdf"
              required
              :disabled="['priprema', 'potpis', 'cekanje'].includes(diplomaStore.status)"
              @change="selectIssuePdf"
              class="rounded-xl border border-[#dbe6f5] bg-white px-4 py-3 text-sm"
            >
          </label>
          <div class="sm:col-span-2">
            <button
              type="submit"
              :disabled="['priprema', 'potpis', 'cekanje'].includes(diplomaStore.status)"
              class="rounded-xl bg-[#2563eb] px-6 py-3 text-sm font-bold text-white shadow-blue transition hover:bg-[#1d4ed8] disabled:cursor-wait disabled:opacity-50"
            >
              {{
                diplomaStore.status === 'priprema' ? 'Priprema PDF-a...'
                  : diplomaStore.status === 'potpis' ? 'Potvrdite u MetaMasku...'
                    : diplomaStore.status === 'cekanje' ? 'Čekanje potvrde...'
                      : 'Izdaj diplomu'
              }}
            </button>
          </div>
        </form>
        <p v-else-if="!wallet.jePovezan" class="text-sm text-[#64748b]">
          Povežite fakultetski MetaMask račun na Sepoliji za izdavanje diploma.
        </p>
        <p v-else-if="!wallet.jeSepolia" class="text-sm text-[#b85d73]">
          Promijenite mrežu na Sepoliju za izdavanje diploma.
        </p>
        <p v-else class="text-sm text-[#64748b]">
          Samo vlasnik ugovora može izdavati diplome.
        </p>
        <p v-if="diplomaStore.status === 'priprema'" role="status" class="mt-4 text-sm text-[#64748b]">
          PDF se obrađuje lokalno i provjerava se postoji li već njegova diploma.
        </p>
        <p v-else-if="diplomaStore.status === 'potpis'" role="status" class="mt-4 text-sm text-[#64748b]">
          Potvrdite transakciju u MetaMasku.
        </p>
        <p v-else-if="diplomaStore.status === 'cekanje'" role="status" class="mt-4 text-sm text-[#64748b]">
          Izdavanje čeka potvrdu:
          <a
            v-if="diplomaStore.transactionHash"
            :href="`https://sepolia.etherscan.io/tx/${diplomaStore.transactionHash}`"
            target="_blank"
            rel="noreferrer"
            class="break-all font-mono underline"
          >{{ diplomaStore.transactionHash }}</a>
        </p>
        <p
          v-else-if="diplomaStore.status === 'uspjeh'"
          role="status"
          class="mt-4 rounded-xl border border-[#8ee2bd] bg-[#f1fcf6] p-4 text-sm text-[#21694a]"
        >
          {{ diplomaStore.message }}
          <a
            v-if="diplomaStore.transactionHash"
            :href="`https://sepolia.etherscan.io/tx/${diplomaStore.transactionHash}`"
            target="_blank"
            rel="noreferrer"
            class="ml-1 font-mono text-xs underline"
          >{{ diplomaStore.transactionHash }}</a>
          <span v-if="diplomaStore.issuedPdfHash" class="mt-2 block break-all font-mono text-xs">
            PDF hash: {{ diplomaStore.issuedPdfHash }}
          </span>
        </p>
        <p v-else-if="diplomaStore.status === 'greska'" role="alert" class="mt-4 text-sm text-[#b85d73]">
          {{ diplomaStore.message }}
        </p>
      </section>

      <section
        v-if="wallet.jeAdmin && wallet.jeSepolia"
        class="rounded-2xl border border-[#e5ebf5] bg-white p-6 shadow-soft sm:p-8"
      >
        <div class="mb-5">
          <p class="text-xs font-bold uppercase tracking-[0.15em] text-[#2563eb]">Administracija fakulteta</p>
          <h2 class="mt-2 font-display text-xl font-bold text-[#172b4d]">Izdane diplome i transakcije</h2>
          <p class="mt-2 text-sm leading-6 text-[#64748b]">
            Student je primatelj diplome, ne primatelj blockchain transakcije.
            Transakciju potpisuje administratorski račun, a odredište joj je ovaj ugovor.
          </p>
          <button
            type="button"
            :disabled="diplomaStore.issuedDiplomasLoading"
            @click="diplomaStore.loadIssuedDiplomas()"
            class="mt-4 rounded-lg border border-[#dbe6f5] px-4 py-2 text-xs font-bold text-[#2563eb] disabled:opacity-50"
          >
            {{ diplomaStore.issuedDiplomasLoading ? 'Osvježavanje...' : 'Osvježi popis' }}
          </button>
        </div>
        <p v-if="diplomaStore.issuedDiplomasError" role="alert" class="mb-4 text-sm text-[#b85d73]">
          Povijest diploma nije dostupna: {{ diplomaStore.issuedDiplomasError }}
        </p>
        <p
          v-else-if="diplomaStore.issuedDiplomasLoading && !diplomaStore.issuedDiplomas.length"
          class="py-6 text-center text-sm text-[#64748b]"
        >
          Učitavanje izdanih diploma...
        </p>
        <p v-else-if="!diplomaStore.issuedDiplomas.length" class="py-6 text-center text-sm text-[#64748b]">
          Još nema izdanih diploma.
        </p>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[900px] text-left">
            <thead>
              <tr class="border-b border-[#eaf0f7] text-[10px] uppercase tracking-wider text-[#94a3b8]">
                <th class="pb-3 pr-4 font-bold">Diploma</th>
                <th class="pb-3 pr-4 font-bold">Transakcija: od → do</th>
                <th class="pb-3 pr-4 font-bold">Blok</th>
                <th class="pb-3 font-bold">Etherscan</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="issued in diplomaStore.issuedDiplomas"
                :key="issued.transactionHash"
                class="border-b border-[#f1f5f9] last:border-0"
              >
                <td class="py-4 pr-4 text-xs text-[#334155]">
                  <strong class="block">ID {{ issued.id }} · {{ issued.student }}</strong>
                  <span class="mt-1 block">{{ issued.study }} · izdano {{ formatIssuedDate(issued.issueDate) }}</span>
                </td>
                <td class="py-4 pr-4 font-mono text-[10px] text-[#334155]">
                  <span class="block break-all">{{ issued.from }}</span>
                  <span class="my-1 block text-[#94a3b8]">↓ ugovor</span>
                  <span class="block break-all">{{ issued.to }}</span>
                </td>
                <td class="py-4 pr-4 text-xs text-[#64748b]">{{ issued.blockNumber }}</td>
                <td class="max-w-[200px] break-all py-4 font-mono text-[10px] text-[#2563eb]">
                  <a
                    :href="`https://sepolia.etherscan.io/tx/${issued.transactionHash}`"
                    target="_blank"
                    rel="noreferrer"
                    class="hover:underline"
                  >{{ issued.transactionHash }}</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <p class="break-all text-xs leading-5 text-[#64748b]">
        Ugovor: <span class="font-mono">{{ contractAddress }}</span>
        · blok objave: {{ deploymentBlock }}. Čitanje ne mijenja stanje i ne troši Sepolia ETH.
      </p>

      <section class="rounded-2xl border border-[#e5ebf5] bg-white p-6 shadow-soft sm:p-8">
        <div class="mb-5">
          <p class="text-xs font-bold uppercase tracking-[0.15em] text-[#2563eb]">Javna provjera</p>
          <h2 class="mt-2 font-display text-xl font-bold text-[#172b4d]">Provjeri PDF diplome</h2>
          <p class="mt-2 text-sm leading-6 text-[#64748b]">
            PDF se obrađuje lokalno; datoteka se ne šalje na blockchain.
          </p>
        </div>
        <div class="flex flex-col gap-3 sm:flex-row">
          <input
            type="file"
            accept="application/pdf"
            aria-label="Odaberi PDF diplome"
            @change="selectPdf"
            class="min-w-0 flex-1 rounded-xl border border-[#dbe6f5] bg-white px-4 py-3 text-sm text-[#334155] file:mr-3 file:rounded-lg file:border-0 file:bg-[#e8f0ff] file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#2563eb]"
          />
          <button
            type="button"
            @click="verifyDiploma"
            :disabled="isVerifying || !pdf"
            class="rounded-xl bg-[#2563eb] px-6 py-3 text-sm font-bold text-white shadow-blue transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ isVerifying ? 'Provjera...' : 'Provjeri PDF' }}
          </button>
        </div>
        <div
          v-if="verification"
          role="status"
          class="mt-5 rounded-xl border p-4 text-sm"
          :class="verification.invalid ? 'border-[#f2cad4] bg-[#fff7f8] text-[#9f3550]' : 'border-[#8ee2bd] bg-[#f1fcf6] text-[#21694a]'"
        >
          <template v-if="!verification.invalid">
            <strong class="block">Diploma je potvrđena</strong>
            <span class="mt-2 block text-xs leading-5">
              <span class="font-bold">Student:</span> {{ verification.student }}<br>
              <span class="font-bold">Studij:</span> {{ verification.program }}<br>
              <span class="font-bold">Izdano:</span> {{ formatIssuedDate(verification.issued) }}
            </span>
          </template>
          <template v-else>
            <strong class="block">Diploma nije potvrđena</strong>
            <span class="mt-1 block text-xs">Datoteka mora biti točno ista kao ona korištena pri izdavanju.</span>
          </template>
        </div>
        <p v-if="verificationError" role="alert" class="mt-3 text-sm text-[#b85d73]">
          {{ verificationError }}
        </p>
      </section>
    </main>
  </div>
</template>
