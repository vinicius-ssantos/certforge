# CertForge — continuação da auditoria de usuário real

**Data:** 29/11/2026 (horário local America/Sao_Paulo, UTC−03)  
**Execução observada:** aproximadamente 16:30–22:38 BRT (etapas r4–r6)
**Ambiente:** review local `http://127.0.0.1:8082`; release local `http://127.0.0.1:8081` não foi percorrido nesta continuação. Nenhum acesso à produção pública.  
**Navegador:** Brave conectado via extensão na r6; versão não exposta. Etapas anteriores registraram HeadlessChrome 159.0.8154.6.
**Viewports:** desktop 1440×1000; responsivo 390×844.  
**Conta:** conta sintética de auditoria já existente; nenhuma credencial armazenada neste artefato.  
**Issue principal:** https://github.com/vinicius-ssantos/certforge/issues/531

## Resumo desta etapa

- Capturas duraveis: 126 capturas duráveis: 53 prior-r2, 37 continuation-r3, 9 continuation-r4, 13 continuation-r5 e 14 continuation-r6. A galeria navegável está em [VISUAL_GALLERY.html](VISUAL_GALLERY.html). Todas as nove novas foram relidas do checkout e inspecionadas.
- Os 20 itens retornados pelo fluxo tinham `type=SINGLE_CHOICE`; a interface de preparação mostrou seleção de tópicos e quantidade, sem seletor de resposta guiada. Não foi possível alcançar uma resposta guiada sem contornar a jornada normal. Portanto, resposta guiada e sua apresentação nas evidências **permanecem não testadas** nesta etapa.
- Seis questões objetivas novas foram respondidas na sessão (LSP, Java Memory Model, SRP, ISP, serviço de domínio e contract testing). Gabaritos e explicações exibidos estavam coerentes com os conceitos solicitados. Isso é somente uma amostra; não aprova a base inteira. O payload de sessão não contém campo de referência/citação. Na questão de Java Memory Model a explicação menciona JLS §17.5; as demais não exibiram fonte externa verificável. A proveniência externa dessas questões permanece não verificada.
- No teste manual de teclado da questão de contract testing, Tab alcançou os grupos de resposta/confiança e os botões; Space selecionou a alternativa, setas mudaram confiança e Enter enviou. O foco visível observado foi contorno azul sólido de 3 px. Na navegação do catálogo, os tópicos sem conteúdo foram ignorados pelo foco e as cinco ações habilitadas foram alcançáveis.
- Windows Narrator está instalado, mas não estava em execução. Não houve canal de captura/escuta de fala disponível nesta sessão. Foi consultada a árvore acessível do navegador (main, headings, list, alert e buttons); isso **não substitui** teste com leitor de tela. Leitor de tela permanece não testado.
- As cinco telas móveis solicitadas foram capturadas e inspecionadas: questão/feedback de entrevista, resultado de simulado, catálogo DevOps, erro de laboratório e entrevista. Em todas, `document.documentElement.scrollWidth=390`; não foi observado transbordamento horizontal.
- O erro do laboratório se reproduziu no review local e é duplicata de evidência para a issue existente [#527](https://github.com/vinicius-ssantos/certforge/issues/527), não um novo achado.

## Achado reproduzido — #527 (laboratório)

- **Rota:** `/labs`; review local; Chrome Headless 159.0.8154.6; viewport 390×844.
- **Passos:** com a conta sintética autenticada, abrir Laboratórios e clicar “Iniciar laboratório” em “Fix a Docker multi-stage build”.
- **Esperado:** iniciar uma sessão isolada ou apresentar orientação de recuperação segura.
- **Observado:** aviso genérico “Algo deu errado do nosso lado. Tente de novo.” com referência `51cad68eb8c71d26b5e62535da91570b`. O botão de repetição permanece disponível.
- **Impacto/gravidade:** P1 para esse laboratório; a tarefa de prática não inicia e o aluno não consegue se recuperar por outra ação dentro do cartão.
- **Requisição da UI:** `POST http://127.0.0.1:8082/api/labs/docker-multistage-bloat-v1/sessions`, HTTP 500. Corpo sanitizado: `{"status":500,"title":"Unexpected error","code":"internal_error","requestId":"51cad68eb8c71d26b5e62535da91570b"}`. Não foi observado payload de corpo enviado pelo navegador.
- **Log relacionado:** `certforge-review-app-1`, 2026-11-29 19:42:27Z (16:42:27 BRT), `ProblemAdvice: Unexpected failure (Forbidden)`; causa downstream confirmada: Vercel Sandbox respondeu HTTP 403 com `missingToken=true` e mensagem de ausência de token. O stack passa por `HttpClientErrorException$Forbidden`, `StatusHandler` e `DefaultRestClient`. Nenhum segredo foi registrado.
- **Console:** contador de erros de console da sessão do navegador estava em 0; o erro foi observado na resposta HTTP e no log do servidor.
- **Imagem do app:** review app `sha256:a769f333508ff5da4354022396e78c523e88f2d06fc0ced7739d52160b7485fd`; review web `sha256:58d2266c388d5b5f64447172485bb48c97c702b131d64e156546a6c538ed750a`.
- **Correção/aceite já acompanhados em #527:** fornecer token ao app; falhar readiness ou emitir diagnóstico operacional seguro quando ausente; mensagem recuperável para aluno; validar os três laboratórios aplicáveis.

## Catálogo DevOps — evidência adicional para #530

- **Rota:** `/general-tracks/infrastructure-devops-foundations`, review local, 390×844.
- A tela listou os dez tópicos; cinco sem questões indicaram “Sem questões publicadas.” e suas ações não receberam foco; as ações dos cinco tópicos disponíveis foram alcançáveis por teclado.
- A captura não revela defeito distinto do problema de disponibilidade já documentado em #530. A renderização móvel não apresentou overflow horizontal.

## Teclado e foco

- **Questão de entrevista:** sessão `f5ad0f9a-7a26-41f2-9242-e4d609a1b540`, questão 6; alternativa A e confiança “Alta” selecionadas com teclado; Enter enviou; feedback “Correta” foi exibido.
- **Ordem observada na questão:** grupo de alternativa → grupo de confiança → enviar → abandonar → corpo/skip link → navegação. Foco sólido azul de 3 px nos controles.
- **Resultado do simulado:** links e ações do topo, seletor de idioma, balanço por tópico e ações “Praticar” receberam foco visível.
- **Catálogo DevOps:** cinco botões ativos e link de retorno receberam foco; tópicos sem conteúdo foram ignorados pelo Tab.
- **Laboratório:** captura do estado de erro e árvore acessível identificam o alerta e botões “Tentar de novo”/“Iniciar laboratório”. A sequência completa para ativar o botão de repetição por teclado não foi concluída; não declarar o acionamento da recuperação como verificado.
- Não foi confirmado defeito novo de teclado nas sequências executadas.

## Amostra de questões novas

| Posição | ID da questão | Revisão | Conceito | Resultado observado |
|---|---|---:|---|---|
| 1 | `ae77f7f8-7d95-4b95-b678-295a8f400c8a` | 1 | LSP / contrato comportamental | D correta; explicação coerente |
| 2 | `d7753f39-d612-4d3a-b26d-35ba9370265b` | 1 | Java Memory Model / publicação segura | C correta; explicação coerente e menciona JLS §17.5 |
| 3 | `b556fba1-4fba-4420-8270-1e1d60f6843b` | 1 | SRP | B correta; explicação coerente |
| 4 | `d8df3772-3bc6-4d18-914e-55d8c7256b51` | 1 | ISP | A correta; explicação coerente |
| 5 | `b1de9bfa-41fe-4b4a-bc1e-96ea92bc6179` | 1 | DDD / serviço de domínio | A correta; explicação coerente |
| 6 | `2cd73279-b0d8-404a-a991-b92facedb542` | 1 | Consumer-driven contract testing | A correta; explicação coerente |

As questões eram em inglês e a interface identificou que foram revisadas por IA, não por pessoa (ADR 0022/0025). Esta amostra não foi somada aos 22 itens amostrados anteriormente como se fosse revisão integral. A issue #529 permanece aberta e a revisão de toda a base continua pendente.

## Limites e riscos restantes

- Caminho guiado não alcançado porque a interface não oferece seletor e a sessão observada trouxe 20 itens objetivos.
- Leitor de tela não testado com fala real; árvore acessível do navegador foi apenas inspeção auxiliar.
- Retry do laboratório: foco por teclado confirmado e ativação por Enter confirmada; o servidor continua devolvendo erro.
- Nenhum deploy, integração, alteração de código ou alteração de conteúdo publicado foi realizado.
- Release local e produção pública não foram percorridos nesta continuação.
- Total de 372 questões e amostra anterior de 22 continuam sem aprovação global; ver #529.

## Capturas e integridade

- `screenshots/prior-r2/`: cópia durável das 53 capturas anteriores que estavam em pasta temporária.
- `screenshots/continuation-r3/`: capturas desta continuação.
- `SHA256SUMS.csv`: caminho relativo, tamanho, horário local de modificação e SHA-256 para cada imagem.
- As 37 imagens da continuação foram abertas e inspecionadas. As 53 capturas da rodada anterior foram inventariadas, comparadas com a cobertura registrada e preservadas sem reexecutar os fluxos. As telas de questão incluem enunciado, alternativas, controles ou feedback conforme o estado capturado.


## Complemento — checagem final de teclado e evidência

- Às 16:47 BRT, a sequência por teclado alcançou “Tentar de novo” com Shift+Tab a partir da ação principal; Enter acionou o retry. O controle foi acionável e reproduziu a mesma mensagem genérica.
- Segunda resposta do retry: `POST /api/labs/docker-multistage-bloat-v1/sessions`, HTTP 500, `requestId=dfb5703eab370386e2424aa82ede119a`, corpo sanitizado `{"status":500,"title":"Unexpected error","code":"internal_error","requestId":"dfb5703eab370386e2424aa82ede119a"}`. É a mesma falha de #527, sem novo defeito.
- A observação anterior sobre o retry não estar acionado fica substituída por este resultado: foco visível confirmado e ativação por Enter confirmada; recuperação bem-sucedida continua bloqueada pelo erro de servidor.
- O leitor de tela continua sem avaliação falada: Narrator está instalado, mas não em execução; nenhum leitor ativo/canal de áudio foi disponibilizado para esta auditoria.
- O manifesto contém todas as imagens das duas pastas, com SHA-256 individual. O número final de capturas é indicado no próprio manifesto e no comentário da issue #531.


## Inventário de rotas e estados — 29/11/2026

- Matriz verificável: [ROUTE_STATE_MATRIX.md](ROUTE_STATE_MATRIX.md). Relatório: [ROUTE_INVENTORY_REPORT.md](ROUTE_INVENTORY_REPORT.md).
- Descoberta estática de `web/src/App.tsx`: 20 templates de rota de autenticação/área do aluno, fallback 404, e 6 rotas editoriais/administrativas fora do escopo. A matriz enumera 52 combinações rota + estado, incluindo as seis linhas de exclusão editorial.
- Status geral estrito atual: 0 PASS, 4 FAIL, 2 BLOCKED, 40 NOT TESTED, 6 N/A. Continuacao r4 confirmou #528 e executou A01, A02, A05, A06 e A08 parcialmente; consulte matriz e relatorio.
- Capturas duraveis: 126 capturas duráveis: 53 prior-r2, 37 continuation-r3, 9 continuation-r4, 13 continuation-r5 e 14 continuation-r6. A galeria navegável está em [VISUAL_GALLERY.html](VISUAL_GALLERY.html). Todas as nove novas foram relidas do checkout e inspecionadas.
- Narrator estava inativo e sem fala observavel; a resposta guiada nao foi alcancada no fluxo normal. Essas limitacoes permanecem BLOCKED/NOT TESTED.
- Nenhuma issue nova foi criada. Falhas permanecem vinculadas a #527 (laboratório) e #530 (disponibilidade DevOps); conteúdo integral segue em #529.
- Nenhuma alteração do produto, dos dados publicados, PR, merge ou deploy.

## Continuacao r4 - 29/11/2026

- Capturas novas: screenshots/continuation-r4/01-login-desktop.png ate 09-register-button-focus-desktop.png (9 PNGs). Arquivos salvos e inspecionados individualmente apos leitura do checkout.
- Estados exercitados: login anonimo desktop; recuperacao desktop e mobile; cadastro inicial desktop e mobile; validacao vazia mobile; rota protegida /progress redirecionada para login em mobile; foco de skip link e botao de cadastro.
- Ambiente: review local 127.0.0.1:8082, Brave conectado; viewport 1440x1000 e 390x844. Versao/user-agent e digest da imagem nao expostos. Hora aproximada 17:31 BRT.
- Sessao: navegador sem autenticacao; nenhuma credencial inserida; conta nao criada. Narrator estava inativo e sem fala observavel.
- Resultado: confirmacao do achado #528. Nenhum defeito distinto, portanto nenhuma issue nova.
- Totais estritos: 52 linhas; 0 PASS, 4 FAIL, 2 BLOCKED, 40 NOT TESTED, 6 N/A. Auditoria continua incompleta.
- Manifesto SHA-256 atualizado para as 99 imagens e tres documentos do inventario.
## Continuacao r5 — 29/11/2026

- Cadastro sintético executado pelo formulário /register na instalação review local; o redirecionamento para / e o botão “Sair” confirmaram sessão autenticada. Credencial registrada apenas no .env local ignorado pelo Git; segredo não aparece no artefato.
- Capturas novas inspecionadas: 08–11 documentam cadastro/dashboard/carregamento/foco; 12–20 documentam trilha Java, loading de prática, duas questões e seus feedbacks. Ambas mostram o dashboard autenticado; sem overflow horizontal (scrollWidth 375/1425).
- A primeira tentativa Playwright de Tab expirou; pela interação de teclado, Tab percorreu skip, marca, seis links de navegação, Sair e idioma, com foco visível de 3 px; Shift+Tab voltou a Sair. Enter no skip link focou main e atualizou #main. Leitor de tela BLOCKED (Narrator inativo; fala não observável).
- A07 atualizado: resultado funcional/cadastro, visual desktop/mobile e teclado parcial da navegação PASS; status geral NOT TESTED porque leitor de tela segue BLOCKED. Totais da matriz continuam 52 linhas: 0 PASS geral, 4 FAIL, 2 BLOCKED, 40 NOT TESTED e 6 N/A.
- Digest review app: SHA-256 a769f333508ff5da4354022396e78c523e88f2d06fc0ced7739d52160b7485fd; web: SHA-256 58d2266c388d5b5f64447172485bb48c97c702b131d64e156546a6c538ed750a. Nenhuma questão foi exibida nesta continuação; #529 continua cobrindo a revisão integral.
- Contagem: 112 capturas (90 anteriores + 9 r4 + 13 r5). Nenhuma alteração no produto, dados publicados, PR, merge ou deploy.

- Trilha e prática móvel: C04, S01, S02 e S03 atualizados com capturas 12–20. Sessão 39231699-ff5b-4c27-b6ae-a5e98d4239f3; Q1 "ab".repeat(3) → B/ababab, referência Java SE 21 String.repeat(int); Q2 Integer boxing → B, referências JLS §§5.1.7/15.21.3 e Integer API. Ambas coerentes nesta amostra.
- Teclado Q2: Shift+Tab/Space na alternativa, Tab para confiança e envio, Enter; foco visível 3 px. Após feedback, referências e ações seguintes alcançáveis. Leitor de tela segue BLOCKED; feedback incorreto não foi testado.
- Evidência r5 agora tem 13 PNGs, total geral 112; nenhuma issue nova. A amostra de conteúdo foi reportada também a #529; revisão das 372 questões continua pendente.


## Continuação r6 — galeria e simulado móvel

Execução: 29/11/2026, aproximadamente 22:08–22:38 BRT. Ambiente: review local http://127.0.0.1:8082; nenhum acesso à produção. Navegador Brave conectado, versão não exposta; viewport 390×844. Sessão do simulado: 1d670698-783e-41e9-806d-9ccdf8c0f02b; UI não revelou IDs de questão nem request ID.
Capturas novas: 14 arquivos em screenshots/continuation-r6/; todas foram relidas e inspecionadas. O histórico salvo foi convertido para PNG e inspecionado.
Galeria: [VISUAL_GALLERY.html](VISUAL_GALLERY.html), com miniaturas clicáveis para imagens originais, agrupamento por seção/rota/estado e badges de status/proveniência.

- M00: cartão do simulado na trilha, início imediato; 50 questões/120 minutos; nenhuma configuração/validação editável.
- M01: Q1 findFirst(); resposta C correta. Q2 Period/Duration; respostas C e D corretas. Seleção, salvamento e avanço por teclado; foco azul de 3 px. Não há confiança nesse fluxo.
- M02: confirmação de envio; cancelamento via Shift+Tab/Enter preservou tentativa; confirmação final enviada por Shift+Tab/Enter.
- M03/M04: resultado 2/50, nota 4%, 48 em branco; Q1 e Q2 expandidas com explicações e referências Java SE 21 coerentes.
- H01: histórico mostrou o simulado concluído e o link de resultado reabriu a página.
- Leitor de tela BLOCKED, sem fala observável. Filtros não reexercitados. Nenhum request ID ou endpoint de sucesso mostrado pela UI. Sem issue nova.
- Matriz agora: 53 combinações, 0 PASS geral, 4 FAIL, 2 BLOCKED, 41 NOT TESTED, 6 N/A. A revisão integral das 372 questões continua em #529.

### Capturas r6
- [01 — cartão/início do simulado](screenshots/continuation-r6/01-mock-config-mobile.jpg)
- [02–03 — Q1 antes da resposta e alternativas](screenshots/continuation-r6/02-mock-question-unanswered-mobile.jpg)
- [04–08 — confirmação, cancelamento, Q2 e seleção](screenshots/continuation-r6/04-mock-submit-confirm-mobile.jpg)
- [09–10 — revisão Q1](screenshots/continuation-r6/09-result-question1-top-mobile.jpg)
- [11–12 — revisão Q2](screenshots/continuation-r6/11-result-question2-top-mobile.jpg)
- [13 — resumo do resultado](screenshots/continuation-r6/13-mock-result-summary-mobile.jpg)
- [14 — histórico com o resultado](screenshots/continuation-r6/14-history-mobile-with-mock-result.png)

Matriz: [ROUTE_STATE_MATRIX.md](ROUTE_STATE_MATRIX.md) · Relatório: [ROUTE_INVENTORY_REPORT.md](ROUTE_INVENTORY_REPORT.md) · Manifesto: [SHA256SUMS.csv](SHA256SUMS.csv)

## R7

[Regressão, entrega e resultado](AUDIT_R7.md) — quatro capturas novas e atualização de M01–M04 e H01.

## R8

[Resultado com os três estados](AUDIT_R8.md) — duas capturas novas.
