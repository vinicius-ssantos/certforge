# Relatório do inventário de rotas e estados

**Execução:** 29/11/2026 (America/Sao_Paulo)  
**Repositório/branch:** `vinicius-ssantos/certforge`, `audit/2026-11-29-user-audit-continuation`  
**Ambientes considerados:** somente release local (:8081) e review local (:8082). Nenhuma produção acessada.  
**Conta:** conta sintética previamente autorizada; não foi criada conta adicional nesta etapa.  
**Fonte de descoberta:** rotas declaradas em `web/src/App.tsx`, telas/componentes correspondentes e evidências anteriores vinculadas à issue #531.

## Resultado do inventário

A matriz contém **52 combinações rota + estado**:
- **20 templates** de rotas de autenticação e da área do aluno;
- **1 fallback** para rota inexistente;
- **6 rotas editoriais/administrativas** explicitamente separadas e fora da jornada do aluno.

As 52 linhas foram classificadas pelo status geral estrito: **0 PASS, 3 FAIL, 2 BLOCKED, 41 NOT TESTED e 6 N/A**. Status geral PASS exige uma evidência exercitada para o estado e as modalidades aplicáveis; capturas herdadas podem confirmar o resultado funcional/desktops sem converter uma linha inteira em PASS quando móvel, teclado ou leitor de tela continuam sem cobertura. Cada coluna de modalidade mostra seu próprio resultado. Portanto, **este inventário não conclui cobertura completa**.

### Falhas confirmadas já rastreadas

- Catálogo DevOps: cinco tópicos sem questões e outras cinco opções de prática que falham quando o pedido padrão exige dez itens. Evidência e disponibilidade permanecem em [#530](https://github.com/vinicius-ssantos/certforge/issues/530).
- Inicialização do laboratório: erro genérico e HTTP 500 após falha downstream 403 por ausência do token do sandbox; retry não recupera. Já rastreado em [#527](https://github.com/vinicius-ssantos/certforge/issues/527).
- O terceiro FAIL é a linha de tentativa DevOps insuficiente, que representa outra combinação estado/rota do mesmo defeito #530, não issue nova.

Não apareceu defeito distinto reproduzível no inventário documental, portanto nenhuma issue nova foi criada. Também continuam relacionados: [#526](https://github.com/vinicius-ssantos/certforge/issues/526) (fixtures mostradas como conteúdo na release), [#528](https://github.com/vinicius-ssantos/certforge/issues/528) (contato de recuperação), [#529](https://github.com/vinicius-ssantos/certforge/issues/529) (revisão integral das 372 questões) e [#388](https://github.com/vinicius-ssantos/certforge/issues/388) (plataforma microVM para dois labs Kubernetes).

## Cobertura demonstrada pelas evidências herdadas

- Desktop: entrada, dashboard, trilha Java, questão de prática, entrevista, blueprint, evidências, DevOps, catálogo de labs, erro de lab, resultado do simulado, histórico, detalhe de sessão, fila de revisão e progresso.
- Móvel 390×844: questão/feedback de entrevista, resultado do simulado, catálogo DevOps e erro de laboratório.
- Teclado: amostra de questão/feedback da entrevista, controles do resultado, catálogo DevOps e retry do laboratório. Retry foi acionado por Enter e reproduziu o mesmo erro.
- Leitor de tela: **não avaliado com fala real**. Narrator estava instalado, mas inativo, e não havia canal de áudio observável; a árvore acessível do navegador não substitui o teste.

Consulte as capturas nos diretórios `screenshots/prior-r2/` e `screenshots/continuation-r3/`. Os links exatos e as lacunas por rota/estado estão na [matriz](ROUTE_STATE_MATRIX.md).

## Limitações e lacunas principais

1. A aba local autenticada não estava presente no navegador conectado durante esta etapa. Nenhum estado foi reexecutado; as capturas anteriores foram reutilizadas somente como evidência herdada e os demais estados foram explicitamente deixados NOT TESTED.
2. A resposta guiada de entrevista não aparece no fluxo normal observado anteriormente. Resultado/evidências correspondentes ficam BLOCKED, sem contorno por API.
3. Estados vazios/erro/recuperação, loading, validação, confirmação/cancelamento e paginação não estão cobertos em várias telas.
4. A maioria das telas ainda não tem captura móvel, sequência completa de teclado ou teste de leitor de tela.
5. As rotas editoriais estão listadas para delimitar o escopo, mas não foram abertas nem modificadas.
6. A amostra de questões permanece parcial. A revisão das 372 questões continua em #529.

## Mudanças desta etapa

Somente arquivos de documentação de auditoria foram adicionados/atualizados no branch de auditoria. Não houve alteração do produto, dados publicados, PR, merge ou deploy.
