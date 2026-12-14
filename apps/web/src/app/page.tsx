import { NavigationLink } from "@/components/NavigationLink";
import {
  ArrowRight,
  Braces,
  Clock3,
  GitCompareArrows,
  LockKeyhole,
  ScrollText,
  Terminal,
} from "lucide-react";
import { BlueprintSurface } from "@/components/BlueprintSurface";
import { VaultPreview } from "@/components/VaultPreview";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";

const sectionLinks = [
  ["#recursos", "Recursos"],
  ["#fluxo", "Como funciona"],
  ["#comparativo", "Comparativo"],
  ["#seguranca", "Segurança"],
] as const;

const features = [
  [LockKeyhole, "Criptografia por padrão", "Cada valor é criptografado com AES-256-GCM antes de chegar ao PostgreSQL."],
  [Braces, "Ambientes por projeto", "Organize desenvolvimento, homologação e produção com seus próprios conjuntos de variáveis."],
  [Terminal, "CLI no seu fluxo", "Baixe um .env ou injete as variáveis diretamente no processo que você vai executar."],
  [Clock3, "Histórico de versões", "Consulte versões anteriores para entender quando uma variável mudou."],
  [ScrollText, "Auditoria de atividade", "Acompanhe mudanças, revelações e exportações sem registrar os valores na trilha de auditoria."],
  [GitCompareArrows, "Comparação de ambientes", "Encontre chaves ausentes entre ambientes sem abrir os valores."],
] as const;

const workflow = [
  {
    id: "organize",
    title: "Organize",
    description: "Crie um projeto e separe as variáveis por ambiente. Importe um .env existente ou exporte um ambiente pelo painel.",
    caption: "Conecte seu projeto",
    commands: [
      ["npm install -g envcove", "Instale a CLI."],
      ["envcove login --url https://envcove.site", "Autentique-se com o token criado no painel."],
      ["envcove init", "Vincule o repositório a um projeto e ambiente."],
    ],
  },
  {
    id: "protect",
    title: "Proteja",
    description: "O EnvCove criptografa os valores antes de armazená-los. Use o histórico para consultar as mudanças de cada variável.",
    caption: "Variáveis no cofre",
    commands: [
      ["envcove environments", "Confira os ambientes do projeto."],
    ],
    output: ["development", "staging", "production"],
  },
  {
    id: "deliver",
    title: "Entregue",
    description: "Baixe um arquivo local com pull ou carregue as variáveis no processo com run.",
    caption: "Variáveis no processo",
    commands: [
      ["envcove pull", "Baixe as variáveis do ambiente vinculado."],
      ["envcove run npm run dev", "Carregue as variáveis ao iniciar o projeto."],
    ],
  },
] as const;

const frameAnimation = {
  organize: "[animation-name:landing-organize]",
  protect: "[animation-name:landing-protect]",
  deliver: "[animation-name:landing-deliver]",
} as const;

const TerminalFrame = ({ step }: { step: (typeof workflow)[number] }) => (
  <div className="grid content-start gap-4 font-mono text-xs leading-6 sm:text-sm">
    <p className="mb-1 font-sans text-xs text-muted-foreground">{step.caption}</p>
    {step.commands.map(([command, hint]) => (
      <div key={command}>
        <p className="flex gap-2">
          <span className="text-primary" aria-hidden="true">$</span>
          <code className="wrap-anywhere">{command}</code>
        </p>
        <p className="pl-4 font-sans text-xs text-muted-foreground">{hint}</p>
      </div>
    ))}
    {"output" in step && (
      <div className="grid gap-1 border-t pt-3 pl-4 text-xs text-muted-foreground">
        {step.output.map((environment) => <code key={environment}>{environment}</code>)}
      </div>
    )}
  </div>
);

const comparison = [
  ["Organização", "Projetos e ambientes em um painel", "Arquivos separados e convenções locais"],
  ["Armazenamento", "Valores criptografados no banco", "Valores em texto no arquivo"],
  ["Entrega", "Download ou injeção no processo pela CLI", "Cópia e atualização manuais"],
  ["Histórico", "Histórico de versões e trilha de atividade", "Histórico depende do fluxo adotado"],
  ["Acesso", "Tokens individuais e revogáveis para a CLI", "Acesso depende de como o arquivo é compartilhado"],
] as const;

const security = [
  ["Criptografia autenticada", "AES-256-GCM com IV aleatório em cada criptografia. Novas gravações também vinculam o valor ao ambiente e à chave da variável."],
  ["Controle de acesso", "O servidor verifica a titularidade dos recursos. Tokens da CLI são armazenados como hash, podem ser revogados e, quando novos, expiram em até 90 dias."],
  ["Auditoria sem valores", "A trilha registra ações de revelação, exportação e uso da CLI. Os valores ficam ocultos até que você peça para acessá-los."],
] as const;

const sectionSpacing = "mx-auto max-w-7xl px-5 py-18 sm:px-8 lg:px-12 lg:py-24";
const heading = "text-balance text-3xl font-semibold tracking-[-0.055em] sm:text-5xl";

const Home = () => (
  <div className="landing min-h-screen bg-background text-foreground">
    <header className="sticky isolate top-0 z-40 border-b bg-background">
      <div className="landing-progress pointer-events-none absolute inset-x-0 -bottom-px hidden h-0.5 origin-left bg-primary scroll-motion:block scroll-motion:animate-[landing-progress-fill_linear_both] scroll-motion:[animation-timeline:scroll(root_block)]" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 px-5 py-3 sm:px-8 lg:grid-cols-[auto_1fr_auto] lg:px-12">
        <Brand />
        <nav aria-label="Seções da página" className="col-span-2 row-start-2 mt-2 flex flex-wrap items-center gap-x-3 gap-y-0 border-t pt-1 text-xs text-muted-foreground sm:text-sm lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:justify-center lg:gap-x-5 lg:border-0 lg:pt-0">
          {sectionLinks.map(([href, label]) => (
            <a key={href} href={href} className="inline-flex min-h-9 items-center rounded-sm hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center gap-1 sm:gap-2 lg:col-start-3">
          <Button className="h-11" variant="ghost" asChild><NavigationLink prefetch href="/login">Entrar</NavigationLink></Button>
          <Button className="h-11" asChild><NavigationLink prefetch href="/register">Criar conta</NavigationLink></Button>
        </div>
      </div>
    </header>
    <main>
      <section aria-labelledby="hero-title" className="border-b">
        <BlueprintSurface className="px-4 pt-13 pb-10 sm:px-8 sm:pt-20 sm:pb-16 lg:pt-22">
          <div className="mx-auto max-w-5xl text-center">
            <h1 id="hero-title" className="text-balance text-[clamp(2.9rem,7.6vw,7.5rem)] leading-[0.92] font-semibold tracking-[-0.065em]">
              Do cofre ao terminal.
            </h1>
            <p className="mx-auto mt-5 max-w-[45ch] text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
              Centralize as variáveis de cada ambiente e carregue os segredos no processo com a CLI do EnvCove.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Button className="h-11" asChild><NavigationLink prefetch href="/register">Criar meu cofre <ArrowRight /></NavigationLink></Button>
              <Button className="h-11" variant="outline" asChild><NavigationLink prefetch href="/docs"><Terminal /> Documentação da CLI</NavigationLink></Button>
            </div>
          </div>
          <div className="mt-9 sm:mt-13"><VaultPreview /></div>
        </BlueprintSurface>
      </section>

      <section id="recursos" className={`${sectionSpacing} scroll-mt-10`}>
        <h2 className={heading}>Uma fonte para todos os ambientes</h2>
        <ul className="mt-8 grid divide-y border-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
          {features.map(([Icon, title, description]) => (
            <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 px-1 py-6 sm:border-b sm:px-5 sm:nth-last-[-n+2]:border-b-0 lg:nth-last-[-n+3]:border-b-0">
              <span className="row-span-2 grid size-9 place-items-center rounded-md border bg-card text-primary">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="fluxo" className="scroll-mt-10 border-y bg-public-surface">
        <div className={sectionSpacing}>
          <h2 className={heading}>Como funciona</h2>
          <div className="landing-story mt-8 lg:mt-10 story-motion:grid story-motion:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] story-motion:gap-[clamp(2rem,5vw,5rem)] story-motion:[view-timeline-name:--envcove-workflow]">
            <ol className="landing-steps">
              {workflow.map((step, index) => (
                <li key={step.id} className="border-t py-5 last:border-b story-motion:grid story-motion:min-h-[clamp(12rem,43svh,24rem)] story-motion:content-center">
                  <div className="flex gap-4">
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-sm border border-primary/35 font-mono text-xs text-primary">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold">{step.title}</h3>
                      <p className="mt-2 max-w-[44ch] text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  <div className="landing-static-frame mt-4 rounded-lg border bg-background p-4 story-motion:sr-only">
                    <TerminalFrame step={step} />
                  </div>
                </li>
              ))}
            </ol>

            <figure className="landing-story-terminal hidden min-w-0 overflow-hidden rounded-xl border bg-background shadow-[0_7px_0_-4px_var(--background),0_7px_0_-3px_var(--border)] story-motion:sticky story-motion:top-[max(7rem,calc((100svh-21rem)/2))] story-motion:block story-motion:self-start" aria-hidden="true">
              <div className="flex items-center justify-between gap-3 border-b px-5 py-4 font-mono text-xs text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Terminal className="size-4 text-primary" /> ~/storefront
                </span>
                <span className="text-primary">envcove</span>
              </div>
              <div className="h-0.5 bg-border">
                <span className="block h-full origin-left bg-primary story-motion:animate-[landing-progress-fill_linear_both] story-motion:[animation-timeline:--envcove-workflow] story-motion:[animation-range:cover_24%_cover_74%]" />
              </div>
              <div className="grid px-5 py-6 sm:px-7">
                {workflow.map((step) => (
                  <div key={step.id} className={`landing-frame landing-frame--${step.id} [grid-area:1/1] [animation-duration:auto] [animation-fill-mode:both] [animation-timing-function:linear] [animation-timeline:--envcove-workflow] ${frameAnimation[step.id]}`}>
                    <TerminalFrame step={step} />
                  </div>
                ))}
              </div>
            </figure>
          </div>
          <NavigationLink prefetch href="/docs" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-medium text-primary hover:underline">
            Ver documentação da CLI <ArrowRight aria-hidden="true" className="size-4" />
          </NavigationLink>
        </div>
      </section>

      <section id="comparativo" className={`${sectionSpacing} scroll-mt-10`}>
        <h2 className={heading}>EnvCove e o fluxo manual com .env</h2>
        <p className="mt-4 max-w-[62ch] text-sm leading-6 text-muted-foreground sm:text-base">
          Veja como muda a organização, a entrega e o acompanhamento das variáveis quando o arquivo deixa de ser distribuído manualmente.
        </p>
        <div className="mt-8 overflow-hidden rounded-2xl border">
          <table className="w-full table-fixed border-collapse text-left text-xs leading-5 sm:text-sm sm:leading-6">
            <caption className="sr-only">Comparativo entre o EnvCove e o fluxo manual com .env</caption>
            <thead className="bg-card">
              <tr>
                <th scope="col" className="w-[25%] p-2 font-medium sm:p-4">Critério</th>
                <th scope="col" className="w-[37.5%] bg-primary/10 p-2 font-semibold text-primary sm:p-4">EnvCove</th>
                <th scope="col" className="w-[37.5%] p-2 font-medium sm:p-4">Fluxo manual</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([criterion, envCove, manual]) => (
                <tr key={criterion} className="border-t align-top">
                  <th scope="row" className="p-2 font-medium wrap-anywhere sm:p-4">{criterion}</th>
                  <td className="bg-primary/5 p-2 wrap-anywhere sm:p-4">{envCove}</td>
                  <td className="p-2 text-muted-foreground wrap-anywhere sm:p-4">{manual}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="seguranca" className="scroll-mt-10 border-y bg-card">
        <div className={`${sectionSpacing} grid gap-9 lg:grid-cols-[0.9fr_1fr] lg:gap-16`}>
          <div>
            <LockKeyhole aria-hidden="true" className="mb-5 size-6 text-primary" />
            <h2 className={heading}>Como o cofre protege seus segredos</h2>
            <p className="mt-4 max-w-[42ch] text-sm leading-6 text-muted-foreground sm:text-base">
              Compare chaves e consulte a atividade dos projetos com os valores ocultos.
            </p>
            <NavigationLink prefetch href="/docs#seguranca" className="mt-5 inline-flex items-center gap-2 rounded-sm text-sm font-medium text-primary hover:underline">
              Ler sobre segurança <ArrowRight aria-hidden="true" className="size-4" />
            </NavigationLink>
          </div>
          <ul className="divide-y border-y">
            {security.map(([title, description]) => (
              <li key={title} className="py-5">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={sectionSpacing}>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl border bg-card px-5 py-8 text-foreground sm:px-9 sm:py-12">
          <div>
            <h2 className={heading}>Crie o cofre do seu primeiro projeto</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              Importe suas variáveis no painel e conecte o projeto à CLI.
            </p>
          </div>
          <Button size="lg" asChild>
            <NavigationLink prefetch href="/register">Criar conta <ArrowRight /></NavigationLink>
          </Button>
        </div>
      </section>
    </main>

    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-6 px-5 py-8 sm:px-8 lg:px-12">
        <Brand />
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground">
          {sectionLinks.map(([href, label]) => (
            <a key={href} href={href} className="rounded-sm hover:text-foreground">{label}</a>
          ))}
          <NavigationLink prefetch href="/docs" className="rounded-sm hover:text-foreground">Documentação</NavigationLink>
        </nav>
      </div>
    </footer>
  </div>
);

export default Home;
