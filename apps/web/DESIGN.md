# Design do EnvCove

A home apresenta um cofre fictício ao lado da chamada principal. A prévia mantém os valores ocultos, como no painel. No fluxo da CLI, a rolagem sequencia o terminal em telas grandes e as etapas ficam em linha no celular ou com movimento reduzido. A documentação oferece um índice por tarefa e preserva as versões em português e inglês.

## Cor e tipografia

| Elemento | Token | Valor |
| --- | --- | --- |
| Plano de fundo | `background` | `#121816` |
| Superfície | `card` | `#1b2521` |
| Texto | `foreground` | `#f1f2e8` |
| Texto secundário | `muted-foreground` | `#b4bfb3` |
| Ação e foco | `primary` | `#d8edb0` |
| Divisores | `border` | `#36433b` |
| Erro | `destructive` | `#ffa5a8` |

Geist organiza os títulos, o texto e os controles. Geist Mono distingue chaves, comandos e valores. A landing, as páginas de autenticação, a documentação e o painel compartilham os tokens de `globals.css`. Os layouts e estados visuais usam utilitários do Tailwind v4. Os diálogos usam o mesmo tema quando renderizados fora do contêiner da página.

## Uso no produto

- Site e documentação usam margens responsivas. O formulário de autenticação fica em uma coluna no celular, com um painel lateral em telas maiores.
- O painel mantém a mesma navegação em todas as telas, com um menu recolhível no celular. Ações importantes têm texto ou um nome acessível.
- Estados vazios indicam a ação que coloca o usuário em movimento. A busca aparece quando o ambiente contém variáveis.
- O valor de uma variável começa oculto e volta a ficar oculto após 30 segundos ou quando a aba é escondida. O diálogo de exportação avisa que o arquivo baixado contém texto em claro.
