# CertForge

[English](README.md) | **Português (Brasil)**

> Preparação adaptativa e verificável para certificações Java e entrevistas técnicas.

> Esta é uma tradução do [README em inglês](README.md), que é a fonte canônica. Em caso de divergência, vale a versão em inglês.

O CertForge é uma plataforma de aprendizado open-source para engenheiros de software que buscam prática deliberada, conteúdo técnico revisado, progresso explicável e preparação baseada em evidências.

O primeiro escopo de produto comprometido continua sendo a preparação para certificações Java, começando pelo conteúdo do Oracle Java SE 21 Developer. A direção do produto agora também inclui preparação para entrevistas técnicas, mas esses recursos ficam explicitamente adiados até que o Study Core seja validado.

## Por que o CertForge existe

Aplicativos de quiz tradicionais geralmente medem apenas se o aluno selecionou a alternativa esperada. O CertForge pretende ir além: registrar o contexto de raciocínio em cada tentativa, identificar fraquezas recorrentes, agendar revisões direcionadas, oferecer questões técnicas mais ricas e, no futuro, validar trechos de código Java em um ambiente de execução isolado.

O produto é guiado por cinco princípios:

1. **Valor de aprendizado antes da quantidade de funcionalidades.** Toda release deve entregar uma capacidade de estudo utilizável.
2. **Conteúdo autoral e revisável.** Dumps de provas, questões vazadas e bancos de entrevista copiados não são aceitos.
3. **Correção determinística primeiro.** Compilação, execução, testes, respostas revisadas e critérios de avaliação explícitos têm precedência sobre julgamento gerado por IA.
4. **O progresso deve ser explicável.** Indicadores de prontidão devem derivar de evidências visíveis.
5. **Segurança é arquitetural.** A futura execução de código será isolada da aplicação principal e de seus dados.

## Estratégia de releases

| Release | Nome | Resultado para o usuário |
|---|---|---|
| `v0.1.0` | Study Core | Estudar questões curadas e acompanhar o progresso por tópico |
| `v0.2.0` | Adaptive Review | Revisitar erros por meio de uma fila de revisão que considera a confiança |
| `v0.3.0` | Mock Exams and Portuguese | Fazer simulados cronometrados e receber relatórios de pontos fracos |
| `v0.4.0` | Code Analysis | Praticar questões de compilação, execução e raciocínio sobre saída |
| `v0.5.0` | Secure Java Runner | Compilar e executar trechos de código em um serviço isolado |
| `v0.6.0` | Study Planner | Receber planos de estudo e previsões de prontidão baseados em evidências |
| `v0.7.0` | AI Study Assistant | Usar IA para explicações complementares e geração de prática |

As versões até a `v0.4.0` foram publicadas no GitHub. As versões posteriores permanecem hipóteses de produto.

O Interview Prep é uma direção de produto futura e paralela. Não faz parte da `v0.1.0` e não está automaticamente atribuído a uma das releases numeradas acima. Seu desenho deve reaproveitar primitivas de estudo já comprovadas, sem enfraquecer a correção específica das certificações nem a disciplina de escopo.

## Direção inicial da arquitetura

O CertForge começa como um monolito modular com fronteiras de domínio claras:

- identidade e acesso;
- catálogo de preparação;
- banco de questões;
- sessões de estudo;
- tentativas e progresso;
- administração e fluxo editorial.

O primeiro perfil de catálogo é o de certificação Java. Futuras trilhas de entrevista poderão reutilizar as mesmas bases de tópicos e estudo, mantendo regras de avaliação próprias de entrevista.

A fonte da verdade inicial será o PostgreSQL. Um futuro runner Java será implantado como um serviço separado e restrito, sem receber credenciais diretas do banco de dados.

## Documentação

A documentação completa está disponível em português em [`docs-pt-br/`](docs-pt-br/README.md) e em inglês em [`docs/`](docs/product/vision.md), que é a fonte canônica:

- [Visão do produto](docs-pt-br/product/vision.md)
- [Escopo e não-objetivos](docs-pt-br/product/scope-and-non-goals.md)
- [Política de conteúdo](docs-pt-br/product/content-policy.md)
- [Direção do Interview Prep](docs-pt-br/product/interview-prep.md)
- [Roadmap de releases](docs-pt-br/roadmap/releases.md)
- [`v0.1.0` Study Core](docs-pt-br/roadmap/v0.1-study-core.md)
- [Visão geral da arquitetura](docs-pt-br/architecture/overview.md)
- [Modelo de domínio inicial](docs-pt-br/architecture/domain-model.md)
- [Identidade e acesso](docs-pt-br/architecture/identity-and-access.md)
- [Catálogo de preparação](docs-pt-br/architecture/preparation-catalog.md)
- [Banco de questões](docs-pt-br/architecture/question-bank.md)
- [Sessões de estudo](docs-pt-br/architecture/study-sessions.md)
- [Submissão de respostas](docs-pt-br/architecture/answer-submission.md)
- [Histórico e progresso](docs-pt-br/architecture/history-and-progress.md)
- [Criação e importação de conteúdo](docs-pt-br/engineering/content-authoring.md)
- [Operações e triagem de incidentes](docs-pt-br/engineering/operations.md)
- [Ambiente de release](docs-pt-br/engineering/release-environment.md)
- [Diretrizes da interface web](docs-pt-br/engineering/web-ui-guidelines.md)
- [Roteiros de demonstração da `v0.1.0`](docs-pt-br/release/demo-scripts.md)
- [Notas de release da `v0.1.0` (rascunho)](docs-pt-br/release/v0.1.0-release-notes.md)
- [Revisão de prontidão da `v0.1.0`](docs-pt-br/release/v0.1.0-readiness.md)
- [Segurança e modelo de ameaças](docs-pt-br/architecture/threat-model.md)
- [Decisões de arquitetura](docs-pt-br/adr/README.md)

## Status do projeto

**A `v0.4.0` Code Analysis é a última versão publicada no GitHub.** Depois de finalizar um simulado, o aluno pode consultar código Java fixo e a saída verificada com as explicações. Durante o simulado ativo, o gabarito permanece protegido. Melhoramos também a navegação, a acessibilidade por teclado e as telas móveis.

Consulte a [release no GitHub](https://github.com/vinicius-ssantos/certforge/releases/tag/v0.4.0), a [revisão histórica de prontidão](docs/release/v0.4.0-readiness.md) e as [notas de release](docs/release/v0.4.0-release-notes.md). A publicação no GitHub não confirma o estado de um deploy de produção.


### Experimente

Você precisa do Docker e, para a forma curta, do [just](https://github.com/casey/just).

**Para revisar a interface sem dados fictícios**, use `just review` e abra `http://127.0.0.1:8082`. Esse ambiente possui um **banco próprio e vazio** na primeira execução; ele não modifica as sessões e questões da instalação em `http://localhost:8081`. O comando não importa nem publica questões por conta própria. Para disponibilizar questões reais, use o fluxo editorial de publicação *somente* sobre conteúdos efetivamente revisados, configurando `WEB_URL=http://127.0.0.1:8082`. Para interromper preservando os dados da revisão: `just review-down`.

**Não execute E2E contra o banco de estudos.** `just e2e-release` cria outro projeto/volume exclusivo para testes em `http://127.0.0.1:8083`; as questões e objetivos E2E nunca são material de certificação. `just up` preserva o volume existente e recusa a inicialização se encontrar fixtures publicadas conhecidas ou objetivos sintéticos. Consulte [o procedimento de recuperação](docs/engineering/release-fixture-isolation.md); não apague o volume. Mudar o idioma da interface não traduz automaticamente o texto técnico autoral das questões aprovadas.


```sh
just demo          # constrói, sobe e publica dez questões de demonstração claramente identificadas
```

O ambiente isolado de demo fica em `http://localhost:8084`; entre como `admin@example.com` com `a long local password`. O `just` sozinho lista o resto: `just down`, `just logs app`, `just check`, `just verify`. No Windows as receitas rodam sob o Git Bash, que o `justfile` nomeia explicitamente porque o `bash` do PATH ali costuma ser o lançador do WSL, e uma distribuição WSL não tem Docker a menos que a integração esteja ligada.

Sem o `just`, a mesma coisa:

```sh
export DB_PASSWORD=local-only-password BOOTSTRAP_ADMIN_EMAIL=admin@example.com BOOTSTRAP_ADMIN_PASSWORD='a long local password'
WEB_PORT=8084 APP_PORT=8087 docker compose -p certforge-demo -f compose.release.yaml -f compose.demo.yaml up --build -d
node deploy/seed-demo.mjs --url http://127.0.0.1:8084                                   # as questões de demonstração
```

Essas questões de demonstração dizem no próprio texto que são dados de demonstração. Para o pacote real — vinte questões revisadas de Java SE 21 — dois comandos a mais o levam pelo fluxo editorial de verdade:

```sh
just reviewer reviewer@example.com 'uma senha longa'   # uma vez: a aprovação exige uma segunda conta
just publish-content reviewer@example.com 'uma senha longa'
```

Isso publica só o que a [revisão técnica](content/java-se-21/review.json) registrada ainda cobre, e segura o que foi editado depois; nunca inventa o revisor que registra. Os [roteiros de demonstração](docs-pt-br/release/demo-scripts.md) percorrem o produto inteiro. Para desenvolvimento, em vez de uma execução parecida com a de release, veja o [bootstrap do backend](docs-pt-br/engineering/backend-bootstrap.md) e o `web/README.md`; o build usa o wrapper do Maven (`./mvnw`), então não é preciso instalar o Maven.

## Contribuindo

O projeto está sendo estabelecido de forma incremental. Leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes de propor mudanças. O conteúdo de aprendizado publicado deve seguir as regras de conteúdo autoral e revisão técnica definidas na política de conteúdo.

## Segurança

Não reporte vulnerabilidades de segurança por issues públicas. Siga o [SECURITY.md](SECURITY.md).

## Licença

Licenciado sob a Apache License 2.0.
