import Link from "next/link";
import { ArrowRight, Terminal } from "lucide-react";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";

const content = {
  pt: {
    language: "Português",
    heading: "Documentação da CLI",
    intro: "Conecte um projeto local ao EnvCove, baixe as variáveis de um ambiente ou carregue tudo direto no processo.",
    index: "Nesta página",
    tokenLink: "Gerenciar tokens da CLI",
    sections: [
      { id: "primeiros-passos", title: "Primeiros passos", body: "Instale a CLI e execute os comandos dentro do seu repositório.", command: "npm install -g envcove\nenvcove login\ncd meu-projeto\nenvcove init\nenvcove pull\nnpm run dev" },
      { id: "login-cli", title: "Autenticação", body: "Crie um token em Tokens da CLI e cole-o ao executar o login. O painel mostra o valor completo apenas na criação.", command: "envcove login\nenvcove whoami" },
      { id: "init", title: "Inicializar um projeto", body: "Selecione o projeto e o ambiente. O arquivo .envcove.json guarda o vínculo com o repositório e pode ser versionado.", command: "envcove init", example: "{\n  \"projectId\": \"project-uuid\",\n  \"environment\": \"development\",\n  \"output\": \".env.local\"\n}" },
      { id: "pull", title: "Baixar variáveis", body: "Gere um arquivo local. Use --force quando quiser substituir um arquivo existente.", command: "envcove pull\nenvcove pull --env production --output .env.production\nenvcove pull --force" },
      { id: "run", title: "Executar comandos", body: "Injete as variáveis no processo iniciado pela CLI sem gravar um arquivo de ambiente.", command: "envcove run npm run dev\nenvcove run node server.js" },
      { id: "referencia", title: "Referência da CLI", body: "Consulte os comandos e as opções da versão instalada.", command: "envcove --help\nenvcove pull --help\nenvcove projects\nenvcove environments" },
      { id: "seguranca", title: "Segurança", body: "O servidor protege os valores com AES-256-GCM e verifica a titularidade dos recursos. A auditoria registra os acessos sem guardar o valor dos segredos. Tokens novos expiram em até 90 dias e podem ser revogados no painel." },
    ],
  },
  en: {
    language: "English",
    heading: "CLI documentation",
    intro: "Connect a local project to EnvCove, download an environment’s variables, or load them directly into a process.",
    index: "On this page",
    tokenLink: "Manage CLI tokens",
    sections: [
      { id: "primeiros-passos", title: "Getting started", body: "Install the CLI and run the commands from your repository.", command: "npm install -g envcove\nenvcove login\ncd my-project\nenvcove init\nenvcove pull\nnpm run dev" },
      { id: "login-cli", title: "Authentication", body: "Create a token in CLI Tokens and paste it when prompted by the login command. The dashboard shows the full token only when it is created.", command: "envcove login\nenvcove whoami" },
      { id: "init", title: "Initialize a project", body: "Select the project and environment. The .envcove.json file stores that link and can be committed.", command: "envcove init", example: "{\n  \"projectId\": \"project-uuid\",\n  \"environment\": \"development\",\n  \"output\": \".env.local\"\n}" },
      { id: "pull", title: "Download variables", body: "Generate a local file. Use --force to replace an existing file.", command: "envcove pull\nenvcove pull --env production --output .env.production\nenvcove pull --force" },
      { id: "run", title: "Run commands", body: "Inject variables into the process started by the CLI without writing an environment file.", command: "envcove run npm run dev\nenvcove run node server.js" },
      { id: "referencia", title: "CLI reference", body: "See the commands and flags available in your installed version.", command: "envcove --help\nenvcove pull --help\nenvcove projects\nenvcove environments" },
      { id: "seguranca", title: "Security", body: "The server protects values with AES-256-GCM and checks resource ownership. Audit events record access without storing secret values. New tokens expire within 90 days and can be revoked in the dashboard." },
    ],
  },
};

const Code = ({ children, label }: { children: string; label: string }) => (
  <figure className="mt-5 overflow-hidden rounded-xl border bg-background">
    <figcaption className="flex items-center gap-2 border-b bg-card px-4 py-2.5 font-mono text-xs text-muted-foreground">
      <Terminal aria-hidden="true" className="size-4 text-primary" />
      {label}
    </figcaption>
    <pre tabIndex={0} aria-label={label} className="overflow-x-auto px-4 py-4 font-mono text-xs leading-7 sm:text-sm">
      <code>{children}</code>
    </pre>
  </figure>
);

const DocsPage = async ({ searchParams }: { searchParams: Promise<{ lang?: string }> }) => {
  const { lang } = await searchParams;
  const language = lang === "en" ? "en" : "pt";
  const text = content[language];
  const alternate = language === "pt" ? "en" : "pt";

  return (
    <div className="min-h-dvh" lang={language === "pt" ? "pt-BR" : "en"}>
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:px-12">
          <Brand />
          <Button variant="outline" asChild>
            <Link href={alternate === "en" ? "/docs?lang=en" : "/docs"} hrefLang={alternate === "en" ? "en" : "pt-BR"}>
              {content[alternate].language}
            </Link>
          </Button>
        </div>
      </header>
      <div className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl items-end gap-5 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_auto] lg:px-12 lg:py-14">
          <div>
            <h1 className="text-balance text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">{text.heading}</h1>
            <p className="mt-4 max-w-[56ch] text-base leading-7 text-muted-foreground">{text.intro}</p>
          </div>
          <Button className="w-fit" asChild><Link href="/dashboard/cli-tokens">{text.tokenLink} <ArrowRight /></Link></Button>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[13rem_minmax(0,44rem)] lg:gap-12 lg:px-12 lg:py-10">
        <nav aria-label={text.index} className="rounded-lg border bg-card p-4 lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 text-sm font-semibold">{text.index}</p>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 lg:flex-col">
            {text.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="flex min-h-8 items-center rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-primary">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 divide-y">
          {text.sections.map((section) => (
            <section id={section.id} key={section.id} className="py-8 first:pt-0">
              <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
              <p className="mt-3 max-w-[62ch] text-sm leading-7 text-muted-foreground sm:text-base">{section.body}</p>
              {section.command && <Code label="Terminal">{section.command}</Code>}
              {section.example && <Code label=".envcove.json">{section.example}</Code>}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
};

export default DocsPage;
