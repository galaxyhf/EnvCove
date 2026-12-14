# Design do EnvCove

A home apresenta um cofre fictício ao lado da chamada principal. A prévia mostra o que o usuário verá no produto e mantém os valores ocultos, da mesma forma que o painel. A documentação oferece um índice por tarefa e preserva as versões em português e inglês.

## Cor e tipografia

| Elemento | Token | Valor |
| --- | --- | --- |
| Plano de fundo | `background` | `#0e111b` |
| Superfície | `card` | `#161b2a` |
| Texto | `foreground` | `#f3f1fb` |
| Texto secundário | `muted-foreground` | `#aeb6cc` |
| Ação e foco | `primary` | `#c9b9ff` |
| Divisores | `border` | `#2b3346` |
| Erro | `destructive` | `#ff9aab` |

Geist organiza os títulos, o texto e os controles. Geist Mono distingue chaves, comandos e valores. `globals.css` define os tokens compartilhados pelos componentes shadcn/ui.

## Uso no produto

- Site e documentação usam margens responsivas. O formulário de autenticação fica em uma coluna no celular, com um painel lateral em telas maiores.
- O painel mantém a mesma navegação em todas as telas, com um menu recolhível no celular. Ações importantes têm texto ou um nome acessível.
- Estados vazios indicam a ação que coloca o usuário em movimento. A busca aparece quando o ambiente contém variáveis.
- O valor de uma variável começa oculto e volta a ficar oculto após 30 segundos ou quando a aba é escondida. O diálogo de exportação avisa que o arquivo baixado contém texto em claro.
