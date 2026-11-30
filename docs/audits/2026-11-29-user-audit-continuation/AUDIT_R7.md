# R7 — regressão, entrega e resultado

Review local 127.0.0.1:8086, backend local de review, conta sintética existente. Worktree e32d1674691bb318424a98beff55ce5ff51f69a3. PR #532 integrada, oito checks SUCCESS no mesmo head. Rotas /mock-exams/:sessionId, /mock-exams/:sessionId/result e /history. Sessão d07baf69-2175-46b4-97dd-47521edff758.

- M01: 390×844, Enter abriu mapa, Escape fechou e restaurou foco. Space marcou e Enter salvou; foco no título seguinte, número de respondidas aumentou e confirmação exibida. Em 1440×1000 a questão com código manteve painel de 768 px e mapa de 256 px; sem overflow do documento. Antes/depois da #532 continuam como evidência anterior. HTTP 503 permanece evidência de componente, não indisponibilidade real.
- M02: [confirm](screenshots/continuation-r7/confirm.png). Enter abriu com foco em Continuar respondendo. 48 sem resposta, uma seleção em edição, aviso sobre nota e irreversibilidade. Enter no cancelamento devolveu foco ao gatilho. Reabertura e Enter em Voltar às seleções em edição focaram o título Q3 e mantiveram a opção marcada. Entrega ignorou a seleção não salva.
- M03/M04: 0%, duas respondidas incorretas e 48 em branco. [wrong](screenshots/continuation-r7/wrong.png) e [blank](screenshots/continuation-r7/blank.png). Seletor exibiu contagens esperadas e Enter expandiu cada item. Q2 separou a escolha incorreta do gabarito; Q3 mostrou gabarito sem destacar resposta do aluno. Ambas expuseram explicação e referência. Acerto existe na r6, mas os três estados simultâneos permanecem pendentes.
- H01: [history](screenshots/continuation-r7/history.png). O balanço exige uma ativação de âncora e levou a scrollY 708. Os filtros de questão ficam depois da lista de tópicos, exigindo rolagem além do balanço. Histórico e seleção da tentativa exigiram duas ações e duas transições; a rota resultante foi a mesma da tentativa entregue. Capturas são recortes de viewport.
- Leitor de tela: fala não observada, modalidade permanece bloqueada. Nenhum defeito funcional novo confirmado nesta amostra.

## Prioridades de UX

1. Entrega — explicitar que seleções em edição estão incluídas nas questões sem resposta. Aceite: com 48 em branco e uma em edição, aluno identifica que a não salva será ignorada e consegue retomá-la por teclado.
2. Resultado — oferecer atalho Revisar questões próximo da nota. Aceite: o filtro é alcançável a partir do resumo com uma ação, com foco na seção correspondente.
3. Histórico — oferecer acesso junto ao resumo e tornar a tentativa concluída fácil de localizar em mobile. Aceite: abrir Histórico a partir do resumo e reabrir a mesma tentativa em duas ações, com o link visível sem rolagem horizontal.

Índice das quatro capturas r7: [blank](screenshots/continuation-r7/blank.png), [confirm](screenshots/continuation-r7/confirm.png), [history](screenshots/continuation-r7/history.png), [wrong](screenshots/continuation-r7/wrong.png). A revisão integral segue na #529.
