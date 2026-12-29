import type { Metadata } from "next";
import Image from "next/image";
import DemoBar from "@/components/demo/DemoBar";

export const metadata: Metadata = {
  title: "Pink Dog (demonstração) — o site que seus clientes veem",
  description: "Demonstração: site de um petshop fictício feito com o sistema.",
};

// Site público do petshop fictício, no mesmo design do site de venda (ver .ap em globals.css).
const STEPS = [
  { name: "Cadastre seu pet", text: "Nome, raça e o que a equipe precisa saber." },
  { name: "Escolha o horário", text: "Você vê só as vagas que estão livres." },
  { name: "Pet Táxi", text: "Se quiser, a van busca e devolve em casa." },
  { name: "Acompanhe", text: "Cada etapa do atendimento aparece no celular." },
];
const SERVICES = [
  { name: "Banho relax e hidratação", detail: "60 min", price: "R$ 65" },
  { name: "Spa e tosa da raça", detail: "90 min", price: "R$ 90" },
  { name: "Consulta clínica geral", detail: "30 min", price: "R$ 140" },
  { name: "Vacina V10 / V8", detail: "15 min", price: "R$ 110" },
  { name: "Check-up preventivo anual", detail: "45 min", price: "R$ 290" },
];

const H2 = "max-w-[22ch] text-[34px] sm:text-[46px] font-extrabold leading-[1] tracking-[-0.03em]";
const WRAP = "max-w-[1240px] mx-auto px-4 sm:px-8";
const PRIMARY = "inline-flex items-center justify-center min-h-12 px-5 rounded-[3px] text-lg font-extrabold";

export default function DemoHome() {
  return (
    <main className="overflow-x-hidden">
      <DemoBar always />

      <header className={`${WRAP} pt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2`}>
        <span className="text-xl font-extrabold tracking-tight">Pink Dog</span>
        <nav aria-label="Seções" className="flex items-center gap-5 text-[15px] font-semibold">
          <a href="#como-agendar" className="hidden sm:inline hover:underline underline-offset-4">Como agendar</a>
          <a href="#servicos" className="hover:underline underline-offset-4">Serviços</a>
          <a href="/login" className="hover:underline underline-offset-4">Entrar</a>
        </nav>
      </header>

      <section className={`${WRAP} py-12 sm:py-16 grid lg:grid-cols-2 gap-10 items-center`}>
        <div>
          <h1 className="max-w-[14ch] text-[40px] sm:text-[56px] xl:text-[64px] font-extrabold leading-[0.95] tracking-[-0.035em] text-balance">
            Banho, tosa e veterinária com hora marcada.
          </h1>
          <p className="mt-5 max-w-[44ch] text-lg sm:text-xl leading-snug text-[#dfe8fb]">
            Escolha o horário pelo celular, acompanhe seu pet durante o atendimento e peça o Pet Táxi se precisar.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="/cadastro" className={`${PRIMARY} bg-white text-[var(--ap-ink)] hover:bg-[#dfe8fb]`}>Cadastrar meu pet</a>
            <a href="/login" className="min-h-12 inline-flex items-center font-bold underline underline-offset-4">Já tenho cadastro</a>
          </div>
        </div>
        <div className="bg-white rounded-md p-4 sm:p-8">
          <Image src="/assets/hiro.gif" alt="Ilustração de uma pessoa dando banho em um golden retriever" width={480} height={270} priority unoptimized className="w-full h-auto" />
        </div>
      </section>

      <section id="como-agendar" className="scroll-mt-6 bg-white text-[var(--ap-ink)]">
        <div className={`${WRAP} py-16`}>
          <h2 className={H2}>Do cadastro ao banho tomado.</h2>
          <ol className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 border-t-2 border-solid" style={{ borderColor: "var(--ap-ink)" }}>
            {STEPS.map((s, i) => (
              <li key={s.name} className="pt-4 pb-6 pr-5">
                <p className="text-xl font-extrabold">
                  <span className="tabular-nums text-[var(--ap-muted)] mr-1.5">{i + 1}.</span>
                  <span className={s.name === "Pet Táxi" ? "ap-highlight px-1 -mx-0.5" : ""}>{s.name}</span>
                </p>
                <p className="mt-2 text-[16px] leading-snug text-[var(--ap-muted)] max-w-[30ch]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="servicos" className={`scroll-mt-6 ${WRAP} py-16 grid lg:grid-cols-2 gap-10 items-start`}>
        <div>
          <h2 className={H2}>Serviços e preços.</h2>
          <p className="mt-3 text-lg text-[#dfe8fb]">Preços de exemplo desta demonstração.</p>
          <ul className="mt-8 bg-white text-[var(--ap-ink)] rounded-md px-5 divide-y-2">
            {SERVICES.map((s) => (
              <li key={s.name} className="py-4 flex items-baseline justify-between gap-4">
                <span>
                  <span className="block text-lg font-extrabold leading-tight">{s.name}</span>
                  <span className="text-[15px] text-[var(--ap-muted)]">{s.detail}</span>
                </span>
                <span className="text-lg font-extrabold tabular-nums whitespace-nowrap">{s.price}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure>
          <Image
            src="/assets/section-2.jpg"
            alt="Ilustração de uma veterinária examinando um golden retriever no consultório"
            width={1280}
            height={720}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="w-full h-auto rounded-md"
          />
          <figcaption className="mt-3 text-[15px] text-[#dfe8fb]">Consultas, vacinas e check-up no mesmo endereço do banho e tosa.</figcaption>
        </figure>
      </section>

      <section className="bg-white text-[var(--ap-ink)]">
        <div className={`${WRAP} py-16 flex flex-wrap items-end justify-between gap-6`}>
          <h2 className={H2}>Marque o próximo banho agora.</h2>
          <a href="/cadastro" className={`${PRIMARY} bg-[var(--ap-ink)] text-white hover:bg-[#0b1838]`}>Cadastrar meu pet</a>
        </div>
      </section>

      <footer className={`${WRAP} py-10 grid sm:grid-cols-2 gap-4 text-[15px] text-[#c6d4f3]`}>
        <p>Segunda a sexta, 8h às 20h. Sábado, 8h30 às 18h.<br />Rua das Acácias, 420, Pinheiros, São Paulo</p>
        <p className="sm:text-right">Pink Dog é um petshop fictício.<br />Endereço, horários e preços são de exemplo.</p>
      </footer>
    </main>
  );
}
