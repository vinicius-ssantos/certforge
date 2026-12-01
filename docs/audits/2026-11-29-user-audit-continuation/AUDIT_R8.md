# R8 — resultado com acerto, erro e questões em branco

Em 01/12/2026 (BRT), review local 127.0.0.1:8086, worktree e32d167, conta sintética existente. Os três containers de review foram reiniciados após a porta recusar conexão. Uma interação inicial de teclado excedeu o tempo do conector e a aba perdeu a conexão com a ferramenta. Retomei a mesma tentativa pelo painel, que ainda indicava 0/50 respondidas.

Sessão 7820a112-83fc-4d14-9af7-0074f1431e67. Pela interface, salvei Q1 D (Math.max retorna 5), Q2 D (void, erro intencional), deixei as demais em branco e confirmei a entrega. Em 390 × 844, na rota /mock-exams/:sessionId/result, o esperado era 1/50 = 2%, com 1 erro e 48 em branco. A interface mostrou esses valores. Os filtros Erradas (1) e Não respondidas (48) renderizaram exatamente 1 e 48 itens. Enter expandiu Q2 com foco visível, e o gabarito mostrou Integer. A R7 já documenta expansão de questão em branco e retorno pelo histórico.

- [Resumo do resultado](screenshots/continuation-r8/summary.png)
- [Revisão da questão incorreta](screenshots/continuation-r8/review.png)

As imagens são recortes do viewport. O anúncio falado do leitor de tela permanece pendente. A amostra verifica a classificação no resultado. A revisão integral de conteúdo permanece na #529.
