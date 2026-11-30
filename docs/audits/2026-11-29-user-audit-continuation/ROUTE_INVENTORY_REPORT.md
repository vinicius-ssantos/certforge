# Relatório do inventário de rotas e estados

**Execução:** 29/11/2026 (America/Sao_Paulo)  
**Repositório/branch:** `vinicius-ssantos/certforge`, `audit/2026-11-29-user-audit-continuation`  
**Ambientes considerados:** somente release local (:8081) e review local (:8082). Nenhuma produção acessada.  
**Conta:** conta sintética previamente autorizada; não foi criada conta adicional nesta etapa.  
**Fonte de descoberta:** rotas declaradas em `web/src/App.tsx`, telas/componentes correspondentes e evidências anteriores vinculadas à issue #531.

## Resultado do inventário

A matriz contém **53 combinações rota + estado**:
- **20 templates** de rotas de autenticação e da área do aluno;
- **1 fallback** para rota inexistente;
- **6 rotas editoriais/administrativas** explicitamente separadas e fora da jornada do aluno.

As 53 linhas foram classificadas pelo status geral estrito: **0 PASS, 4 FAIL, 2 BLOCKED, 41 NOT TESTED e 6 N/A**. Status geral PASS exige uma evidência exercitada para o estado e as modalidades aplicáveis; capturas herdadas podem confirmar o resultado funcional/desktops sem converter uma linha inteira em PASS quando móvel, teclado ou leitor de tela continuam sem cobertura. Cada coluna de modalidade mostra seu próprio resultado. Portanto, **este inventário não conclui cobertura completa**.

### Falhas confirmadas já rastreadas

- Catálogo DevOps: cinco tópicos sem questões e outras cinco opções de prática que falham quando o pedido padrão exige dez itens. Evidência e disponibilidade permanecem em [#530](https://github.com/vinicius-ssantos/certforge/issues/530).
- Inicialização do laboratório: erro genérico e HTTP 500 após falha downstream 403 por ausência do token do sandbox; retry não recupera. Já rastreado em [#527](https://github.com/vinicius-ssantos/certforge/issues/527).
- C06 e C07 sao duas linhas que representam o mesmo defeito de disponibilidade DevOps rastreado em #530; L03 e o defeito de sandbox #527; A02 confirma o defeito de contato de recuperacao #528.

Não apareceu defeito distinto reproduzível no inventário documental, portanto nenhuma issue nova foi criada. Também continuam relacionados: [#526](https://github.com/vinicius-ssantos/certforge/issues/526) (fixtures mostradas como conteúdo na release), [#528](https://github.com/vinicius-ssantos/certforge/issues/528) (contato de recuperação), [#529](https://github.com/vinicius-ssantos/certforge/issues/529) (revisão integral das 372 questões) e [#388](https://github.com/vinicius-ssantos/certforge/issues/388) (plataforma microVM para dois labs Kubernetes).

## Cobertura demonstrada pelas evidências herdadas

- Desktop: entrada, dashboard, trilha Java, questão de prática, entrevista, blueprint, evidências, DevOps, catálogo de labs, erro de lab, resultado do simulado, histórico, detalhe de sessão, fila de revisão e progresso.
- Móvel 390×844: questão/feedback de entrevista, resultado do simulado, catálogo DevOps e erro de laboratório.
- Teclado: amostra de questão/feedback da entrevista, controles do resultado, catálogo DevOps e retry do laboratório. Retry foi acionado por Enter e reproduziu o mesmo erro.
- Leitor de tela: **não avaliado com fala real**. Narrator estava instalado, mas inativo, e não havia canal de áudio observável; a árvore acessível do navegador não substitui o teste.

Consulte as capturas nos diretórios `screenshots/prior-r2/` e `screenshots/continuation-r3/`. Os links exatos e as lacunas por rota/estado estão na [matriz](ROUTE_STATE_MATRIX.md).

## Limitações e lacunas principais

1. Na rodada anterior nao havia sessao autenticada no navegador; nesta r4 a sessao permaneceu ausente, entao somente telas anonimas foram exercitadas e as rotas autenticadas continuam NOT TESTED.
2. A resposta guiada de entrevista não aparece no fluxo normal observado anteriormente. Resultado/evidências correspondentes ficam BLOCKED, sem contorno por API.
3. Estados vazios/erro/recuperação, loading, validação, confirmação/cancelamento e paginação não estão cobertos em várias telas.
4. A maioria das telas ainda não tem captura móvel, sequência completa de teclado ou teste de leitor de tela.
5. As rotas editoriais estão listadas para delimitar o escopo, mas não foram abertas nem modificadas.
6. A amostra de questões permanece parcial. A revisão das 372 questões continua em #529.

## Mudanças desta etapa

Somente arquivos de documentação de auditoria foram adicionados/atualizados no branch de auditoria. Não houve alteração do produto, dados publicados, PR, merge ou deploy.

## Continuacao r4 - 29/11/2026

Testados via interface do review local, sem autenticacao: login inicial em desktop, recuperacao expandida em desktop e mobile 390x844, cadastro inicial em desktop e mobile, validacao de cadastro vazio em mobile e acesso anonimo a /progress com redirecionamento a /login em mobile. Foram salvas e inspecionadas nove capturas em screenshots/continuation-r4/.

A confirmacao visual e por teclado da mensagem de recuperacao pertence ao defeito ja rastreado em [#528](https://github.com/vinicius-ssantos/certforge/issues/528). Nenhuma issue nova foi criada. Validacao vazia de cadastro e redirecionamento de rota protegida corresponderam ao comportamento esperado.

A sessao local autorizada nao estava presente no navegador conectado. Nao foram inseridas credenciais, nao foi criada conta e fluxos autenticados nao foram reexecutados. O leitor de tela permanece BLOCKED: Narrator inativo, sem fala observavel. Versao do navegador, user-agent e digest da imagem do app nao estavam expostos. Nenhuma questao foi apresentada nesta rodada. Inventario permanece incompleto: 0 PASS geral, 4 FAIL, 2 BLOCKED, 41 NOT TESTED e 6 N/A. Nada foi alterado no produto, dados publicados, PRs ou deploy.
## Continuação r5 — estado de cadastro autenticado

Em 29/11/2026, no review local 127.0.0.1:8082, um cadastro sintético foi concluído pelo fluxo normal da interface. A UI redirecionou para / e mostrou a ação “Sair”. O dashboard foi inspecionado em 1440×1000 e 390×844; ambas as capturas duráveis estão em screenshots/continuation-r5/. Não foi observado overflow horizontal (document width 1425 e 375, respectivamente). A tentativa inicial de Tab via Playwright expirou; via teclado da página, foram verificados skip link, sequência principal e foco visível (3 px), além de Shift+Tab e Enter no skip link. Essa cobertura é parcial. Narrator não estava ativo e não houve fala observável; leitor de tela segue BLOCKED. Nenhuma questão foi apresentada e a revisão integral continua na #529. A linha A07 conserva status geral NOT TESTED.

## Continuação r5 — trilha e prática em viewport móvel

No review local, abri /tracks/java-certification pela navegação e iniciei prática no tópico Date/time/text/numeric/boolean. A sessão 39231699-ff5b-4c27-b6ae-a5e98d4239f3 começou com 10 questões. Em 390×844, conferi Q1 (“What does this program print?”; "ab".repeat(3) → B/ababab) e Q2 (Integer boxing; B garantida para 100), cada uma com feedback correto. Explicações e referências estavam coerentes para essas duas questões: Java SE 21 String.repeat(int), JLS §§5.1.7 e 15.21.3 e Integer API. Isso é amostra, não aprovação da base.

Na Q2, teclado: Shift+Tab para alternativa B, Space, Tab para confiança Alta e botão de envio, Enter enviou. Foco azul sólido de 3 px. Após feedback, referências e botões Próxima questão/Encerrar foram alcançados por Tab. O loading da prática e as telas longas foram capturados em estados/posições complementares porque a captura fullPage e gestos de scroll expiraram. Capturas 12–20 na pasta r5; nenhuma inconsistência reproduzível foi aberta como issue nova. Console sem erros/avisos; a UI não exibiu IDs de questões ou request IDs. Narrator inativo; leitor de tela BLOCKED. #529 continua sendo o rastreador da revisão integral.


## Continuação r6 — galeria e jornada de simulado mobile

- Criada galeria HTML navegável para as capturas preservadas, agrupada por seção/rota/estado/status; cada miniatura abre a imagem original e indica viewport e proveniência. Evidência herdada não é promovida a PASS apenas por existir.
- Simulado exercitado pela UI local em 390×844. O início é imediato a partir da trilha Java, sem configuração editável. Duas questões respondidas: Q1 findFirst() (C, correta) e Q2 Period/Duration (C e D, corretas). A UI não oferece confiança nesse fluxo.
- Confirmação avisou 49 questões em branco; Continuar respondendo foi acionado com Shift+Tab/Enter e manteve a tentativa. Depois da segunda resposta, aviso mostrou 48 em branco; entrega com Shift+Tab/Enter abriu o resultado.
- Resultado: 2/50 corretas e respondidas, nota de prática 4%, 48 sem resposta; advertência de que o resultado não prevê o exame oficial. As revisões expandidas mostraram alternativas, explicação e referências Java SE 21 coerentes na amostra.
- Pelo histórico móvel, a tentativa aparece concluída e o link retorna ao resultado.
- 14 novas capturas, todas inspecionadas; total durável agora 126 imagens. Sessão local 1d670698-783e-41e9-806d-9ccdf8c0f02b. IDs de questões/request IDs, endpoint e payload de sucesso não foram apresentados pela UI; digest de imagem não foi coletado.
- Leitor de tela permanece BLOCKED por ausência de fala observável. Nenhum defeito distinto reproduzível foi confirmado; cabeçalho e tabela com rolagem horizontal são observações de usabilidade, sem issue nova nesta rodada.
- Cobertura estrita atualizada: 53 combinações, 0 PASS geral, 4 FAIL, 2 BLOCKED, 41 NOT TESTED e 6 N/A. A revisão integral das 372 questões permanece em #529.

## Arquivos
- [Galeria visual](VISUAL_GALLERY.html)
- [Matriz de rotas e estados](ROUTE_STATE_MATRIX.md)
- [Relatório do inventário](ROUTE_INVENTORY_REPORT.md)
- [Manifesto SHA-256](SHA256SUMS.csv)

## R7

[Regressão, entrega e resultado](AUDIT_R7.md) — quatro capturas novas e atualização de M01–M04 e H01.
