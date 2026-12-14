# EnvCove

O EnvCove é um cofre de variáveis de ambiente para projetos de software. Organize as variáveis por ambiente no painel e use a CLI para baixar um arquivo `.env` ou iniciar um processo com os valores injetados.

[Site](https://envcove.site) · [Documentação da CLI](https://envcove.site/docs) · [Pacote no npm](https://www.npmjs.com/package/envcove) · [Issues](https://github.com/galaxyhf/EnvCove/issues)

## O que você pode fazer

- **Organizar projetos e ambientes.** Cada projeto começa com Desenvolvimento e Produção. Crie outros ambientes quando precisar e compare quais chaves estão presentes em cada um.
- **Gerenciar variáveis pelo painel.** Adicione, edite, importe e exporte variáveis. Os valores ficam ocultos por padrão e podem ser revelados ou copiados por ação explícita.
- **Acompanhar alterações e acessos.** Consulte o histórico de versões e filtre a atividade por projeto, ambiente, ação ou data.
- **Conectar o terminal.** Use tokens revogáveis para carregar os valores pelo terminal ou por um processo automatizado. O painel mostra a expiração e o último uso de cada token quando disponíveis.
- **Gerenciar a conta.** Atualize o perfil, altere a senha e encerre sessões de outros dispositivos.

## Começar pela CLI

Crie um projeto no [painel](https://envcove.site/dashboard/projects), cadastre as variáveis no ambiente desejado e gere um token em [Tokens da CLI](https://envcove.site/dashboard/cli-tokens). Copie o token enquanto ele estiver visível. O painel mostra o valor completo apenas na criação.

Execute os comandos de instalação e vínculo no repositório que vai receber as variáveis.

```bash
npm install --global envcove
envcove login --url https://envcove.site
envcove init
```

A versão **0.1.2 publicada no npm** ainda usa `envcove.vercel.app` como padrão. O código atual do repositório usa `envcove.site`. Informe `--url https://envcove.site` ao usar a versão publicada. Se já houver uma sessão salva, use `envcove logout` antes de entrar no novo endereço.

O `init` vincula a pasta a um projeto e a um ambiente. Você pode versionar o arquivo `.envcove.json`, que guarda apenas o vínculo e o caminho de saída. A CLI acrescenta ao `.gitignore` as regras para `.env`, `.env.local` e `.env.*`. Se escolher outro nome de arquivo, confira a regra correspondente.

### Baixar um arquivo ou executar um comando

```bash
# Usa o ambiente e o caminho configurados no init
envcove pull

# Seleciona outro ambiente e caminho
envcove pull --env production --output .env.production

# Carrega as variáveis no processo sem gerar um arquivo
envcove run npm run dev
```

O `pull` pede confirmação antes de sobrescrever um arquivo. Use `--force` para sobrescrever sem confirmação. O `run` passa os valores ao processo filho e substitui variáveis de mesmo nome nesse processo. A saída e os logs do comando executado dependem do próprio comando.

| Comando | Uso |
| --- | --- |
| `envcove login [--url <url>]` | Autentica o terminal. `ENVCOVE_URL` também define o endereço padrão para o login. |
| `envcove logout` | Remove a credencial local. Para cancelar o acesso de um token, revogue-o no painel. |
| `envcove whoami` | Confirma a identidade vinculada ao token salvo. |
| `envcove projects` | Lista os projetos acessíveis pela conta. |
| `envcove environments [slug]` | Lista os ambientes do projeto vinculado ou do projeto indicado pelo identificador na URL. |
| `envcove init` | Conecta o diretório atual a um projeto e a um ambiente. |
| `envcove pull [--env <ambiente>] [--output <arquivo>] [--force]` | Grava as variáveis em um arquivo. |
| `envcove run [--env <ambiente>] <comando> [args...]` | Executa um processo com as variáveis do ambiente. |

O código atual da CLI usa HTTPS para servidores remotos e aceita HTTP em loopback, como `http://localhost:3000`. A credencial local fica em `~/.envcove/config.json` no Linux e macOS, ou em `%USERPROFILE%\.envcove\config.json` no Windows. Mantenha esse arquivo fora do Git.

## Desenvolvimento local

### Instalar as dependências

Use **Node.js 22 LTS a partir da versão 22.18, ou uma LTS mais recente**, e a versão do pnpm indicada em [`package.json`](./package.json). A versão fixada do pnpm exige pelo menos Node.js 22.13. A partir do Node.js 22.18, os testes de criptografia também rodam com o suporte nativo a TypeScript habilitado por padrão. [Compatibilidade do pnpm 11](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/installation.md) · [Suporte a TypeScript no Node.js](https://nodejs.org/learn/typescript/run-natively).

Tenha também um banco PostgreSQL de desenvolvimento no [Neon](https://neon.com/). Execute os comandos abaixo na raiz do checkout.

```bash
pnpm install --frozen-lockfile
```

### Configurar as variáveis

Crie `apps/web/.env.local` a partir de [`.env.example`](./.env.example).

**PowerShell**

```powershell
Copy-Item .env.example apps/web/.env.local
```

**Linux e macOS**

```bash
cp .env.example apps/web/.env.local
```

| Variável | Configuração |
| --- | --- |
| `DATABASE_URL` | URL de conexão PostgreSQL do projeto de desenvolvimento no Neon. |
| `AUTH_SECRET` | Segredo do Auth.js para proteger as sessões. Gere um valor aleatório exclusivo. |
| `ENVCOVE_MASTER_KEY` | Chave usada para cifrar os valores. Deve conter exatamente 32 bytes codificados em Base64. |
| `NEXT_PUBLIC_APP_URL` | Origem da aplicação. Use `http://localhost:3000` no desenvolvimento com a porta padrão. |
| `AUTH_URL` | Origem canônica do Auth.js. Configure como `https://envcove.site` na produção do EnvCove ou use o endereço HTTPS da sua instalação. |

Gere um valor diferente para cada uma das duas chaves. Rode o comando uma vez para `AUTH_SECRET` e outra para `ENVCOVE_MASTER_KEY`.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Mantenha as credenciais fora do Git. Use uma base e chaves distintas para desenvolvimento, preview e produção.

### Aplicar as migrations

Para carregar o mesmo `.env.local` do Next.js, entre em `packages/db` e aplique as migrations com o arquivo explícito.

```bash
cd packages/db
node --env-file=../../apps/web/.env.local ./node_modules/drizzle-kit/bin.cjs migrate
cd ../..
```

A configuração do Drizzle lê `DATABASE_URL` do processo. Se a variável já estiver exportada no terminal ou no CI, execute `pnpm db:migrate` na raiz. Uma variável já definida no processo tem precedência sobre o arquivo carregado por `--env-file`.

As [migrations](./packages/db/drizzle) criam o esquema de contas, sessões, projetos, ambientes, variáveis, versões, auditoria, tokens e limites de requisição. Ao atualizar um banco existente, aplique as migrations pendentes antes de iniciar a versão nova. Se alterar o esquema, gere a migration com `pnpm db:generate` e revise o SQL antes de aplicar.

### Iniciar o painel

```bash
pnpm dev
```

Abra [localhost:3000](http://localhost:3000). Crie uma conta com senha de pelo menos 12 caracteres e até 72 bytes em UTF-8. Depois, crie um projeto e escolha um de seus ambientes. Para conectar a CLI ao servidor local, use `envcove login --url http://localhost:3000`.

| Página | Caminho |
| --- | --- |
| Landing, login e cadastro | `/`, `/login`, `/register` |
| Documentação da CLI | `/docs`, `/docs?lang=en` |
| Visão geral | `/dashboard` |
| Projetos, ambientes e variáveis | `/dashboard/projects` |
| Comparação de ambientes | `/dashboard/projects/[projectId]/compare` |
| Auditoria | `/dashboard/activity` |
| Tokens do terminal | `/dashboard/cli-tokens` |
| Perfil, senha e sessões | `/dashboard/settings` |

### Importar e exportar arquivos

Abra um ambiente do projeto. Em **Importar**, selecione um arquivo cujo nome comece com `.env`, de até **1 MiB** e com até **1.000 entradas válidas**. O importador lê uma atribuição `CHAVE=valor` por linha, ignora comentários em linhas próprias e aceita o prefixo `export` e valores entre aspas. Se uma chave já existir, a importação atualiza o valor e registra uma nova versão.

Use **Exportar** para baixar os valores em texto claro. Confira o nome no gerenciador de downloads, pois o navegador pode ajustar nomes que começam com ponto. Guarde ou descarte o arquivo como faria com qualquer outro arquivo que contém credenciais.

## Arquitetura

| Workspace | Responsabilidade |
| --- | --- |
| [`apps/web`](./apps/web) | Landing, documentação, dashboard, Auth.js e API. Usa Next.js App Router, React, TypeScript, Tailwind CSS v4 com PostCSS e shadcn/ui. |
| [`apps/cli`](./apps/cli) | CLI Node.js implementada em TypeScript e empacotada com tsup. |
| [`packages/db`](./packages/db) | Esquema, migrations e acesso ao Neon PostgreSQL com Drizzle. |
| [`packages/crypto`](./packages/crypto) | Criptografia AES-256-GCM e testes de compatibilidade dos valores armazenados. |
| [`packages/shared`](./packages/shared) | Validação com Zod, importação e serialização de arquivos de ambiente. |

O servidor valida a sessão e a propriedade do projeto, cifra o valor e grava a alteração com seu histórico e auditoria. A CLI usa a API autenticada para solicitar as variáveis do ambiente autorizado e então gravar o arquivo ou iniciar o comando.

### API da CLI

A CLI envia um token no cabeçalho `Authorization: Bearer <token>`. As rotas de projeto verificam a titularidade antes de responder.

| Método | Caminho | Resultado |
| --- | --- | --- |
| `POST` | `/api/cli/auth/verify` | Identidade autenticada pela credencial. |
| `GET` | `/api/cli/projects` | Projetos acessíveis. |
| `GET` | `/api/cli/projects/:projectId/environments` | Ambientes do projeto. |
| `GET` | `/api/cli/projects/:projectId/environments/:environment/secrets` | Variáveis do ambiente identificado pelo slug. |

## Segurança

- **Valores em repouso.** O servidor cifra os valores com AES-256-GCM, IV aleatório e tag de 128 bits. Gravações novas vinculam o valor criptografado ao ambiente e à chave. O servidor usa a chave mestra para descriptografar valores solicitados por usuários autorizados.
- **Recuperação.** Preserve um backup seguro da chave mestra associada ao banco. Substituí-la diretamente impede a leitura dos dados que ainda usam a chave anterior. A rotação exige recifragem controlada.
- **Sessões.** As senhas usam bcrypt com custo 12. Cada novo login troca o identificador da sessão, e trocar a senha revoga as demais sessões.
- **Tokens.** O servidor guarda somente o hash do token. Tokens novos expiram em até 90 dias. A regra não retroage para tokens antigos criados sem expiração.
- **Navegador e API.** O site usa CSP com nonce, verifica a origem de operações sensíveis e envia respostas privadas com `no-store`. Os limites de requisição são compartilhados pelo PostgreSQL.
- **Auditoria.** Revelações, exportações, alterações de variáveis e downloads pela CLI geram eventos. A trilha registra a ação e seu contexto, sem incluir o valor do segredo.

## Validação e publicação

Execute os comandos na raiz do monorepo.

| Comando | Função |
| --- | --- |
| `pnpm lint` | Executa as verificações estáticas dos workspaces. |
| `pnpm typecheck` | Verifica os tipos TypeScript. |
| `pnpm --filter @envcove/crypto test` | Verifica criptografia, vínculo com o contexto e leitura de valores no formato anterior. |
| `pnpm build` | Compila a aplicação web, a CLI e os pacotes internos. |
| `pnpm --filter @envcove/web start` | Inicia o build de produção do site. |
| `pnpm --filter envcove build` | Compila só a CLI. Use `node apps/cli/dist/index.js --help` para experimentá-la sem instalação global. |
| `pnpm cli:pack` | Verifica o conteúdo do pacote npm sem publicar. |
| `pnpm db:generate` | Gera uma migration a partir de mudanças no esquema. |
| `pnpm db:migrate` | Aplica migrations usando `DATABASE_URL` do processo. |

### Aplicação web na Vercel

1. Importe o repositório como projeto Next.js e selecione `apps/web` como **Root Directory**. Mantenha disponíveis os pacotes externos à pasta do app. [Configuração de monorepos na Vercel](https://vercel.com/docs/monorepos).
2. Selecione uma versão de Node compatível com o pnpm do repositório. Configure as credenciais no ambiente correspondente, com bancos separados para produção e preview.
3. Em produção, defina `AUTH_URL=https://envcove.site` e `NEXT_PUBLIC_APP_URL=https://envcove.site`. Em outra instalação, use a origem HTTPS do seu domínio.
4. Aplique as migrations pendentes na base de destino antes de liberar a versão. Depois do deploy, confira as rotas públicas e teste login, painel e CLI no ambiente correspondente.

### Pacote npm

A versão da CLI vem de [`apps/cli/package.json`](./apps/cli/package.json). Antes de publicar uma atualização, ajuste a versão, execute `pnpm cli:pack` e confirme o conteúdo e a conta do npm. A publicação é manual a partir de `apps/cli`.

## Solução de problemas

| Sintoma | O que verificar |
| --- | --- |
| O login da CLI aponta para o domínio anterior | Execute `envcove logout` e depois `envcove login --url https://envcove.site`. |
| A CLI retorna `Unauthorized` | Confirme o endereço do servidor e se o token ainda está válido. Se precisar trocar a credencial, encerre a sessão local primeiro. |
| A CLI não encontra `.envcove.json` | Rode `envcove init` no diretório do repositório e execute os comandos a partir dele. |
| O site retorna `DATABASE_URL is not configured` | Verifique `apps/web/.env.local`. Para o Drizzle, use o comando da seção de migrations ou injete a variável no processo. |
| O login falha após atualizar o aplicativo | Confira se as migrations pendentes foram aplicadas à mesma base usada pelo site. |
| A chave mestra foi rejeitada | Confirme que o valor está em Base64 e decodifica para 32 bytes. Em um banco que já contém variáveis, recupere a chave original em vez de gerar uma nova. |
| A porta 3000 está ocupada | Execute `pnpm --filter @envcove/web dev --port 3001` e use a mesma origem em `NEXT_PUBLIC_APP_URL` e no login da CLI. Se configurou `AUTH_URL` localmente, ajuste-a também. |

## Licença

O pacote **EnvCove CLI** é distribuído sob a licença [MIT](./apps/cli/LICENSE). A licença do pacote refere-se a `apps/cli`.
