# Documentação do PCM Pro — como o sistema funciona, tela por tela

Atualizada em 22/12/2026, a pedido de Davidson: para não perder nem esquecer como o sistema funciona. Descreve o que existe hoje no app.

## Visão geral

- **ℹ️ de informação (27/12/2026):** as telas ficaram sem subtítulos e textos explicativos abaixo dos títulos. Nos pontos principais (FMEA, Análises, criticidade, priorização, backup/importação, Mapa de 52 Semanas, indicadores, programação, sobressalentes/itens, período e cards do Dashboard) há um **i** pequeno e discreto em cinza-azulado ao lado do título ou do campo: passar o mouse (computador) ou tocar (celular/tablet) abre um popup pequeno em cor neutra com a explicação curta; tocar fora, apertar Esc ou rolar a tela fecha. Rótulos, valores, avisos e botões continuam como estavam.
- Fluxo do dia a dia: cadastre os Equipamentos, cadastre os Planos e os Técnicos, gere as ordens vencidas, distribua na Programação Semanal, execute e conclua as Ordens dando baixa nos Sobressalentes, feche os Indicadores e confira o Dashboard. O Mapa de 52 Semanas mostra o ano das preventivas.
- Regra de tempos em todo o sistema: abaixo de 60, minutos (ex.: 49 min); de 60 em diante, horas:minutos (ex.: 17:34 h:min).
- **Texto em maiúsculas:** tudo que é escrito no app — ordens, planos, equipamentos, técnicos, itens do sistema/narrativa, análises PCM, anotações, post-its e colunas do Mapa 52 Semanas — aparece em maiúsculas enquanto digita e salva em maiúsculas. Dados já existentes também aparecem em maiúsculas nas listas, detalhes, folha/PDF da ordem, CSVs, Word das análises e planilha exportada, e a importação por planilha grava o texto em maiúsculas. Não mudam: login/senha, e-mail/URL, datas e números (e os códigos Python/Dashboard Executivo, que não são texto do PCM).
- Os dados ficam salvos neste navegador/aparelho, ligados ao nome do login. O backup completo, em Configurações, é a cópia que leva tudo para outro aparelho.
- Mecânica é azul e Elétrica é laranja em Planos, Programação Semanal e Mapa de 52 Semanas.
- **Velocidade (23/12/2026):** corrigido o delay ao clicar/trocar de tela com muitos dados. A causa era o app reler e reconverter a lista inteira (ordens, itens) várias vezes no mesmo clique — por exemplo, contar as ordens de cada equipamento relia todas as ordens para cada equipamento — e montar listas de milhares de linhas de uma vez. Agora a leitura é reaproveitada dentro do mesmo clique e as listas grandes (Equipamentos, Técnicos, Planos, Ordens, Sobressalentes, Itens do sistema e Análises) mostram as primeiras linhas na hora e completam o restante em seguida, sem travar. Visual, dados e comportamento não mudam; a lista final é a mesma completa.
- **Velocidade com volume real (27/12/2026, segunda rodada):** Davidson relatou lentidão ao clicar com os dados reais. Causas: cada clique relia e reconvertia as listas inteiras (o cache de leitura expirava a cada tarefa), separar equipamento/TAG relia os 1.651 equipamentos para cada ordem/plano e a faixa de vencidas da Programação montava centenas de cards de uma vez. Agora a leitura reaproveita o parse enquanto os dados guardados não mudam (salvou, lê de novo), equipamento/TAG já separados não relê o cadastro, o índice por TAG e a equipe da ordem são reaproveitados e a faixa de vencidas mostra os 60 primeiros com Mostrar mais. Medido com volume equivalente (1.651/641/154): Dashboard ~530→~75 ms, Ordens ~250→~85 ms, Equipamentos ~107→~65 ms, Programação ~530→~130 ms. Contagens conferidas iguais; prova final é o toque no tablet.
- **Velocidade com volume real (26/12/2026):** com 1.651 equipamentos, 641 ordens e 154 planos o app voltou a travar; a causa era recalcular por equipamento (painel de prioridade e área efetiva reconstruíam o índice de equipamentos milhares de vezes). Agora ordens, planos, anotações e FMEA são agrupados por TAG em uma passada, o índice/área dos equipamentos é reaproveitado, a busca espera a digitação parar, as listas entram em lotes menores e o painel de prioridade mostra os 100 primeiros com botão Mostrar mais (a exportação continua completa). No menu, abaixo do botão Sair, fica o crédito discreto “Desenvolvido por Davidson Oliveira”.
- Data digitada no app: digite só os números que as barras entram sozinhas — 20122026 vira 20/12/2026 (dia, depois mês, depois ano; em data e hora, continua com HH:MM). Vale para abertura/prevista/início/término da ordem, última manutenção do plano, remarcar na Programação, datas das análises (incl. corretivas, preventivas e 5W2H), indicadores e filtro do histórico. Colar a data pronta (20/12/2026 ou 2026-12-20) também funciona e apagar não trava na barra. As colunas de colar do Mapa 52 e o seletor de mês do relatório mensal ficam como estão.
- **Organização das telas (22/12/2026):** como numa **página web** — menu lateral à esquerda com as telas e uma **barra superior fixa do app** (nome da tela bem grande e centralizado no topo, com ícone azul e texto branco em negrito, período e usuário) onde ficam os botões da tela aberta em **uma linha só**, com **menu suspenso rotulado por grupo** (ex.: Cadastro ▾, Arquivo ▾, Saída ▾, Semana ▾), o **botão principal da tela visível fora do menu** (ex.: Nova ordem, Calcular, Copiar para e-mail), a busca inline com os filtros em **Filtros ▾** — sem título pequeno duplicado ao lado dos botões — por isso o título não se repete dentro da página, que fica só com a descrição curta. Na barra vão só botões e campos: status, resumo e chips ficam na página, fora da barra, para ela não crescer em altura. **Ao trocar de tela no menu lateral, os botões da barra superior trocam junto**; o que não couber na largura (tablet/celular) vai para o botão **Mais**, no canto da barra. Não existe barra de botões separada dentro da página. Só botão inseparável do contexto fica no lugar: ícone da linha, Salvar/Cancelar do formulário, Adicionar/Puxar nas tabelas da Programação do Dia, Alinhar datas no card de alinhar, Ver Todos no card Últimos Cálculos e os botões dos cards de Configurações (cada um no seu card). Dentro dos menus (Filtros, Arquivo, Dia, Saída, Semana e Mais), campos e botões ficam sempre compactos, com altura normal de campo e largura do painel — nenhum item gigante/esticado e nenhum menu vazio (grupo sem item visível não vira menu). Os textos das telas são curtos (uma linha por seção); a explicação completa fica nesta documentação. Em largura intermediária (tablet/notebook), o topo se ajusta sozinho — some a data/hora e depois o nome do usuário — para o título da tela nunca ficar sobreposto ao seletor de período.
- No menu lateral, Documentação, Agenda PCM, Códigos Python e Dashboard Executivo ficam agrupados em **Ferramentas** e Sobressalentes/Itens do sistema em **Sobressalentes**: clique para abrir/fechar na sessão; **os dois dropdowns sempre iniciam fechados** ao abrir o app, recarregar ou entrar (login/sessão lembrada) — o app não lembra estado aberto.
- **Período de trabalho (mês selecionado):** no topo do app, ao lado da busca, o botão do calendário seleciona o mês que você quer trabalhar — o app mostra só aquele mês, nada de outros meses. Para analisar meses juntos, marque vários meses no painel (dá para navegar de ano); **Mês atual** e **Todos os meses** são atalhos. O padrão ao abrir é o mês atual e a escolha fica lembrada neste aparelho, por usuário. O período vale para Dashboard (cards e seção calculada pelas ordens, inclusive backlog), Indicadores/Histórico, Ordens de Manutenção (lista, contadores, alerta e contador de vencidas), Programação Semanal, Análises PCM (lista, contadores e ranking), relatório do período em PDF e exportações operacionais (CSV de ordens/programação/histórico, Word das análises e aba Ordens da planilha exportada). Mês de referência: ordem pela data prevista (sem prevista, abertura), análise pela data da análise e indicador pela data do cálculo; HH realizada conta pela data de conclusão. Trocar o período não apaga nenhum dado, só filtra a exibição e os cálculos. **Equipamentos, Planos, Técnicos e Sobressalentes/Itens do sistema são cadastros-base sem mês e continuam completos em qualquer período** — a tela de Planos mostra todos os planos importados/cadastrados (inclusive plano em dias sem data da última manutenção e plano com próxima manutenção fora do mês), o contador Planos cadastrados é o total real e só a busca/filtros da própria tela escondem linha; Exportar CSV de planos e a aba Planos da planilha de dados atuais também vão completos (o CSV respeita a busca/filtros da tela) (só as ordens ligadas a um equipamento/técnico seguem o período). O backup completo continua levando tudo, de todos os meses.

## Índice

- [Login e sessão](#login)
- [Dashboard](#dashboard)
- [Equipamentos](#equipamentos)
- [Planos de Manutenção](#planos)
- [Ordens de Manutenção](#ordens)
- [Programação Semanal](#programacao)
- [Programação do Dia](#programacao-dia)
- [Post-its](#postits)
- [Anotações](#anotacoes)
- [Técnicos](#tecnicos)
- [Sobressalentes e Itens do sistema](#sobressalentes)
- [Análises PCM](#analises)
- [Mapa de 52 Semanas](#mapa52)
- [Indicadores](#indicadores)
- [Histórico](#historico)
- [Configurações e Importação](#config)
- [Documentação](#documentacao)
- [Agenda PCM](#agenda)
- [Códigos Python](#codigos)
- [Dashboard Executivo](#dashboard-executivo)

## Login e sessão {#login}

**Para que serve:** Entrar no PCM Pro e abrir os dados do nome informado.

### Como usar

1. Digite seu nome.
2. Digite a senha mostrada na própria tela de login, por enquanto.
3. Clique em Entrar.
4. Se o app parecer desatualizado e o aviso de nova versão não aparecer, clique em **Atualizar app**, embaixo do Entrar: ele busca a versão mais recente, limpa o cache antigo e recarrega, sem apagar seus dados.
5. Para sair, use o botão Sair no fim do menu e confirme.

### Regras importantes

- Os dados são separados pelo nome digitado: equipamentos, planos, ordens, sobressalentes, programação, anotações e histórico ficam ligados a esse nome neste navegador/aparelho.
- A sessão fica lembrada neste navegador; ao reabrir, o app pode entrar direto.
- Sair encerra a sessão, mas não apaga os dados salvos.
- **Atualizar app** (no login e em Configurações e Importação) força a busca da versão mais recente; o aviso automático de nova versão aparece quando houver uma versão diferente da que está rodando — fechando o aviso ou atualizando, ele não volta para a mesma versão ao recarregar ou trocar de tela, só avisa de novo numa versão seguinte. Atualizar recarrega uma vez só e nunca apaga os dados salvos no aparelho; se já estiver na versão mais recente, o app avisa.

### Cuidados

- Use sempre o mesmo nome, com a mesma grafia. Outro nome abre outra base, aparentemente vazia.
- A senha demo visível é provisória e não protege os dados de quem tem acesso ao aparelho.

## Dashboard {#dashboard}

**Para que serve:** Ver, numa tela só, o resultado do último cálculo de indicadores e o dashboard calculado sozinho a partir das ordens.

### Como usar

1. Entre no app: o Dashboard é a primeira tela.
2. O alerta de ordens vencidas fica fixo no topo da página Ordens de Manutenção (não no Dashboard); o contador vermelho no menu mostra quantas são.
3. Confira os cards MTBF, MTTR, Disponibilidade e Confiabilidade.
4. Logo abaixo, os **cards calculados pelas ordens** mostram sozinhos, sem digitar indicador, só do **período selecionado no topo**: **backlog do período** (ordens abertas e HH prevista total, com quebra Mecânica/Elétrica), **HH prevista × realizada do período** (concluídas no período), **aderência da semana**, **idade média das abertas do período**, **preventiva × corretiva do período** (quantidade e %, pela data prevista) e **equipamentos que mais quebram** (top por corretivas do período). Atualiza ao lançar ou concluir ordem e ao trocar o período.
5. Para fechar o período, confira o mês selecionado no topo do app e clique em **Relatório do período (PDF)**: sai um PDF A4 só do período selecionado (um mês, vários meses juntos ou todos), com o resumo das ordens do período (total, concluídas, abertas, vencidas e quebra Mecânica/Elétrica), o dashboard calculado do período (backlog, HH prevista × realizada, aderência, idade média das abertas e preventiva × corretiva com %), os equipamentos que mais quebraram no período, os indicadores salvos do período (cálculo mais recente), as análises PCM do período e, no item 6, a programação da semana (preventivas e corretivas da Programação do Dia, só com o resumo da semana e a tabela por dia com o total da semana, sem a lista das ordens/atividades; de sexta a domingo, se a próxima semana já estiver programada, é ela que entra; sem programação salva, o item avisa). Período sem dados gera o PDF com aviso, sem quebrar.
6. Veja o Painel de Indicadores, o medidor de Disponibilidade (meta de 85%) e a evolução entre os últimos cálculos.
7. Em Últimos Cálculos, clique num registro para abri-lo em Indicadores; Ver Todos abre o Histórico.
8. A busca de equipamento do topo não aparece no Dashboard, em Indicadores, em Equipamentos, em Planos de Manutenção, em Ordens de Manutenção, na Programação Semanal, na Programação do Dia, em Técnicos, em Sobressalentes, em Itens do sistema nem em Análises PCM, no Mapa 52 Semanas, em Post-its, em Anotações, no Histórico, em Configurações e Importação, na Documentação, na Agenda PCM, em Códigos Python nem no Dashboard Executivo (essas telas têm busca própria ou campos próprios); nas outras telas, digite um equipamento nela e aperte Enter para filtrar o Histórico.

### Regras importantes

- **Taxa de falhas:** painel no Dashboard e no topo de Indicadores, calculado sozinho das ordens corretivas do período selecionado (tipo Corretiva ou plano com o código de corretiva configurado; canceladas fora). Mostra as **falhas no período**, a **taxa geral em falhas/dia** (falhas ÷ dias decorridos: mês passado conta o mês cheio, mês atual conta até hoje, vários meses somam; “Todos os meses” vai do mês da ordem mais antiga até hoje) e os **5 equipamentos que mais falham**, com equipamento e TAG separados e a criticidade A/B/C do cadastro quando houver. MTBF alto anda com taxa de falhas baixa. Sem digitar nada a mais.
- **Retrabalho (mesma falha voltando em até 30 dias):** corretiva do mesmo equipamento (TAG + nome, pois a TAG pode repetir) e falha semelhante a outra corretiva encerrada/concluída em até 30 dias ganha a etiqueta vermelha **RETRABALHO · X DIAS DEPOIS** na lista de Ordens e na visualização rápida, com botões **Confirmar** (foi retrabalho mesmo) e **Descartar** (não foi; descartado **não entra no percentual** e dá para desfazer). O painel **Retrabalho** aparece no Dashboard e no topo de Indicadores com o percentual do período selecionado — retrabalhos (confirmados + aguardando confirmação) ÷ corretivas do período —, a lista com equipamento, TAG, falha que voltou e ordem anterior, e botões para baixar a lista em **Excel/PDF** (também no menu **Arquivo ▾** de Ordens), na pasta lembrada e com dia e hora no nome. Ao escolher a pasta dos arquivos no computador, o app mostra antes a instrução de escolher a Área de trabalho ou criar/escolher uma subpasta própria (ex.: Documentos > PCM Pro): Downloads, Documentos direto e raiz do disco são recusados pelo navegador (pasta de sistema) e pelo app; cancelar ou recusar no seletor baixa o arquivo do jeito normal, para Downloads, sem perder nada, e pasta lembrada inválida/sem permissão é esquecida para não repetir o erro. A ficha técnica do equipamento mostra os retrabalhos dele (TAG + nome) (tela, PDF e impressão) e o painel de prioridade soma o motivo (retrabalho recente confirmado ou aguardando: 1=6 pontos, 2 ou mais=10, teto de 100 no total; descartado fora). A decisão fica gravada na ordem: vai no backup completo, sobrevive à reimportação da planilha e sai nas colunas de retrabalho da aba Ordens da planilha completa e do CSV de ordens. Falha diferente, equipamento diferente (outro nome com a mesma TAG conta como outro) ou mais de 30 dias não marca nada. O PDF do Dashboard Executivo não muda.
- Ordem vencida é ordem aberta (não concluída, encerrada nem cancelada) com data prevista anterior a hoje; o contador vermelho ao lado de Ordens de Manutenção no menu mostra quantas são.
- Os cards e gráficos vêm do cálculo mais recente salvo em Indicadores; sem cálculo, aparecem vazios ou com --.
- A evolução da Disponibilidade usa até os 5 cálculos mais recentes e precisa de pelo menos 2.
- Tempos seguem a regra: abaixo de 60 em minutos (ex.: 49 min); de 60 em diante em horas:minutos (ex.: 17:34 h:min).

### Cuidados

- Os cards MTBF/MTTR/Disponibilidade/Confiabilidade vêm dos Indicadores manuais; a seção de cards calculados pelas ordens é automática e não altera esses indicadores.
- No relatório do período, os itens 1 a 5 são do período selecionado no topo; o item 6, Programação da semana, vem da Programação do Dia/histórico (semana atual ou, de sexta a domingo com a próxima já programada, a próxima semana útil), só com o resumo da semana e a tabela por dia (preventivas, corretivas e HH total, com TOTAL DA SEMANA), sem a lista detalhada das ordens/atividades.
- Sem ordens lançadas, a seção calculada mostra o aviso de estado vazio; ordem cancelada não entra em nenhum cálculo.
- Se os cards estiverem velhos, faça um novo cálculo em Indicadores.

## Equipamentos {#equipamentos}

**Para que serve:** Cadastrar os ativos da planta: é a base antes da ordem de manutenção.

### Como usar

1. Clique em Novo equipamento (abre em janela suspensa na frente da lista, com X para fechar; clique fora ou Esc também fecham, com rolagem interna e retorno à mesma posição da lista ao fechar/salvar).
2. Preencha tag/código, nome, área/setor, equipamento-pai (opcional, escolhido pela lista TAG — Nome), fabricante/modelo, ano, horímetro atual e observações. A TAG é obrigatória e pode repetir para equipamentos diferentes (ex.: LP-120-TA para vários acabadores); quem separa é o Nome — a identidade é TAG + Nome, e se a TAG já existe o Nome passa a ser obrigatório. **Matriz de criticidade (A/B/C):** responda as 5 perguntas — Segurança, Produção, Qualidade e Custo de reparo (Baixo/Médio/Alto) e Reserva (sim/não) — e o app calcula ao vivo: Baixo=1, Médio=2, Alto=3, sem reserva +2; **A** (Alta, vermelho) com 11+ pontos ou Segurança/Produção Alto sem reserva, **B** (Média, amarelo) com 7–10, **C** (Baixa, verde) até 6. Se preferir, defina A/B/C manualmente no campo Criticidade (vale o manual). A etiqueta A/B/C aparece na lista, na árvore, em Ordens e em Planos (pela TAG); filtros por criticidade em Equipamentos e Ordens; o Dashboard conta quantos equipamentos são A, B e C. Cadastro antigo (Alta/Média/Baixa) continua valendo como A/B/C.
3. Salve. Use a busca e os filtros de área e criticidade para achar um equipamento. Nos botões **Lista | Árvore | Prioridade**, a Árvore mostra a estrutura da planta (PLANTA → Área/Setor → Equipamento → componentes, abrindo/fechando cada nível; quem não tem área fica em SEM ÁREA) e clicar num equipamento abre o cadastro dele.
4. No ícone de olho da linha, abra a visualização rápida em janela suspensa com X para fechar (também fecha clicando fora ou com Esc), sem perder a posição da lista; o botão Editar da janela abre o formulário em janela suspensa na frente da lista, igual ao ícone de editar da linha (tag, nome, área, matriz de criticidade, fabricante/modelo, ano, horímetro atual e observações). No ícone de histórico, abra a ficha e veja as ordens daquele equipamento; nos outros ícones, edite ou exclua.
5. Para cadastrar muitos de uma vez, clique em Importar e cole uma linha por equipamento: tag;nome;área;criticidade (A, B, C ou Alta/Média/Baixa). Aceita colar do Excel com tabulação e colunas extras ;fabricante/modelo;ano;observações;pai (TAG);pai (nome). TAG repetida com nomes diferentes entra como equipamentos diferentes; mesmo TAG + nome atualiza.
6. Exportar CSV baixa a lista de equipamentos. No menu **Arquivo ▾**, **Baixar matriz de criticidade (Excel)** e **Baixar matriz de criticidade (PDF)** baixam a matriz de todos os equipamentos: TAG, equipamento, área/setor, pai (TAG — Nome), as 5 respostas (Segurança, Produção, Qualidade, Custo de reparo e Reserva), pontos, criticidade A/B/C e origem (Automática = calculada pela matriz; Manual = letra definida na mão; Sem matriz = perguntas ainda não respondidas, vale a criticidade do cadastro). Sai ordenada de A para C, depois por área e TAG, com as cores da letra (A vermelho, B amarelo, C verde), resumo com a contagem de A, B e C no topo e, no Excel, filtros nas colunas. Salva na pasta lembrada dos arquivos, com dia e hora no nome, sem sobrepor o arquivo anterior.

7. **Ficha técnica:** no ícone de ficha (cartão) da linha da lista, no botão **Ficha** da árvore ou no botão Ficha técnica da visualização rápida/histórico, abra a ficha do equipamento numa folha só: cabeçalho com TAG, nome, área, criticidade A/B/C, fabricante/modelo e ano; componentes da árvore (filhos e netos); planos ligados ao equipamento (TAG + nome) com periodicidade (FT em dias ou horas) e próximo vencimento (data ou horímetro); últimas 8 ordens do equipamento com status e data; sobressalentes ligados (pelo campo Equipamento(s) ligado(s) no cadastro da peça ou pelas peças necessárias de um plano do equipamento; na peça, o vínculo direto é TAG|Nome) com estoque; e observações. Seção sem vínculo sai vazia com aviso, sem inventar dado. **Baixar PDF** salva a folha limpa na pasta lembrada dos arquivos, com dia e hora no nome (`ficha-tecnica-TAG-...pdf`), sem sobrepor a anterior; **Imprimir** abre a mesma folha para imprimir e levar para a área.

8. **FMEA do equipamento** (pensar antes de quebrar): no ícone de alerta da linha da lista, no botão **FMEA** da árvore/histórico ou no botão **Abrir FMEA** da ficha técnica, abra o FMEA daquele equipamento. Cadastre cada modo de falha — como ele pode falhar (ex.: rolamento trava), o efeito (compressor para, produção sem ar), a causa provável e a ação recomendada — e responda as 3 notas de 1 a 10, com a ajuda escrita em cada campo: **Gravidade** (se falhar, o estrago é grande?), **Ocorrência** (acontece com frequência?) e **Detecção** (é difícil perceber antes de quebrar? 1 = percebe fácil, 10 = só percebe quando quebra). O app calcula o **RPN = Gravidade × Ocorrência × Detecção** ao vivo e ordena a lista do maior RPN para o menor: maior RPN = atacar primeiro. Cores do RPN: **150 ou mais vermelho (alto)**, **80 a 149 amarelo (médio)**, **abaixo de 80 verde (baixo)**. Dá para editar e excluir cada modo de falha. A ação recomendada pode **virar plano** ou **virar ordem** pelo botão do item: abre o formulário já preenchido (equipamento, TAG e ação; na ordem, a prioridade sai da cor do RPN) para conferir, completar e salvar — é sempre manual, nada é gerado sozinho. **Baixar FMEA (Excel/PDF)** na janela baixa o FMEA daquele equipamento e, no menu **Arquivo ▾** de Equipamentos, o de todos os equipamentos, ordenado por RPN, com as cores, na pasta lembrada dos arquivos e com dia e hora no nome. A ficha técnica mostra os 5 maiores RPN (e o PDF/impressão da ficha traz a tabela completa). O FMEA entra no backup completo, na aba **FMEA** da planilha completa e chama o aviso de dados novos; excluir o cadastro do equipamento não exclui o FMEA — recadastrando a mesma TAG + Nome, ele volta a aparecer. Tudo em maiúsculas, como o resto do app. **Assistente de sugestões (teste), no FMEA e nas Análises PCM:** clique ou toque num campo do formulário (modo de falha, efeito, causa provável, ação recomendada ou uma das notas) e as sugestões aparecem em chips logo abaixo daquele campo, geradas do que já foi digitado e do equipamento/TAG — um toque no chip preenche o campo automaticamente (modo/efeito substituem; causa/ação acrescentam sem duplicar, separados por ponto e vírgula; nas notas, o chip mostra a nota sugerida com a justificativa e aplica no campo), sempre editável depois; enquanto a lista está aberta, atualiza ao digitar, e ao selecionar um chip ela fecha — só reabre ao tocar/focar no campo de novo. O botão **Sugestões** continua mostrando tudo junto no painel de baixo; uma base local de regras de manutenção (sem API, nuvem ou envio de dados) reconhece palavras como vazamento, rolamento, correia, vibração, ruído, superaquecimento, motor/elétrico, lubrificação, desalinhamento, filtro/sujeira, trinca/solda, pressão e sensor, e mostra causas prováveis, verificações e ações/soluções. **Inserir** coloca a sugestão no campo certo (causa ou ação recomendada), sempre editável e para conferir antes de salvar. O mesmo botão também sugere a **pontuação G/O/D** (Gravidade, Ocorrência e Detecção de 1 a 10), cada nota com a justificativa curta ao lado, o **RPN resultante**, a confiança e a base usada: a Gravidade parte da criticidade A/B/C e sobe se o texto citar risco de acidente, parada de produção/gargalo/sem reserva ou impacto em qualidade (equipamento reserva reduz); a Ocorrência vem do histórico de ordens corretivas do mesmo equipamento (TAG + nome) com falha semelhante nos últimos 12 meses, com peso extra para retrabalho e ajuste se o texto disser que é frequente ou raro — sem histórico do equipamento, ele avisa que a base é fraca em vez de inventar frequência; a Detecção cai com sensor/alarme/monitoramento/inspeção citados e sobe com falha oculta, sem monitoramento ou intermitente. **Aplicar pontuação** preenche os três campos de uma vez e qualquer nota continua editável antes de salvar; nada é aplicado sozinho. Em Configurações e Importação, o interruptor **Assistente de sugestões (teste)** vem ligado; desligar esconde os chips, o botão e o painel, volta ao FMEA e às Análises como eram e não apaga nem altera dados.

9. **Painel de prioridade dos equipamentos** (onde atacar primeiro nesta semana): aparece resumido no **Dashboard** (5 primeiros, com botão **Ver todos**) e completo em Equipamentos, nos botões **Lista | Árvore | Prioridade**. É uma lista só de todos os equipamentos, do que pede atenção primeiro para o último, com posição, letra de criticidade, pontos, cor da faixa e o motivo de cada um em texto; clicar numa linha abre a ficha técnica. A pontuação é transparente (máximo 100, dado ausente vale 0, nada é inventado): **Criticidade** A=25, B=15, C=5; **FMEA** pelo maior RPN (150 ou mais=20, 80–149=12, 1–79=5, sem FMEA=0); **corretiva aberta mais urgente** (ordem corretiva aberta ou anotação aberta, pela classe P1–P4 da fila urgência × criticidade: P1=25, P2=18, P3=10, P4=4); **plano** vencido=15 ou vencendo em até 7 dias=8 (em dia/sem data=0); **ordens** atrasadas=6 (2 ou mais=10) e abertas sem atraso=3 (3 ou mais=5), com teto de 10 nesse item; **paradas recentes** (corretivas dos últimos 30 dias: 1=1, 2=3, 3 ou mais=5); **retrabalho recente** (mesma falha voltando em até 30 dias, confirmado ou aguardando confirmação, descartado fora: 1=6, 2 ou mais=10, com teto de 100 no total). Faixas: **70 ou mais alta (vermelho)**, **45–69 média-alta (laranja)**, **25–44 média (amarelo)**, **abaixo de 25 baixa (verde)**. Equipamento sem pendência mostra “Sem pendência crítica”. Busca e filtros de área/criticidade valem também na visão Prioridade. No menu **Arquivo ▾**, **Baixar painel de prioridade (Excel)** e **(PDF)** baixam a lista completa com posição, TAG, equipamento, área, criticidade, pontos, faixa, maior RPN, corretiva aberta, ordens atrasadas/abertas, corretivas de 30 dias, retrabalhos de 30 dias e motivos, com as cores da faixa, resumo e a regra no rodapé, na pasta lembrada dos arquivos e com dia e hora no nome, sem sobrepor o anterior. O painel é só leitura: não cria ordem nem plano sozinho e não muda o PDF do Dashboard Executivo.

### Regras importantes

- A TAG pode repetir: equipamentos diferentes podem ter a mesma TAG, separados pelo Nome (identidade = TAG + Nome). Repetir o mesmo TAG + Nome é bloqueado.
- Na importação, mesmo TAG + Nome atualiza sem duplicar e nome diferente com a mesma TAG entra como outro equipamento; linha sem TAG é ignorada, TAG repetida sem Nome é erro, e o cabeçalho é reconhecido.
- O histórico da ficha encontra ordens do equipamento pela TAG + Nome (campos separados); ordem só com TAG repetida, sem nome que bata, não liga em nenhum específico.
- Excluir o cadastro não exclui as ordens dele; os componentes dele ficam sem pai (raiz da área), sem serem excluídos; o FMEA dele também fica guardado e volta se a mesma TAG + Nome for recadastrada.
- Árvore estrutural: área/setor e equipamento-pai são opcionais — quem não preencher continua igual. Componente sem área herda a área do pai. Ninguém pode ser pai dele mesmo nem criar ciclo (componente virar pai do próprio equipamento); o formulário nem oferece esses pais. Na planilha de importação, a aba Equipamentos tem as colunas Área/Setor, Pai (TAG) e Pai (Nome): se a TAG do pai repete, o Pai (Nome) separa; pai ambíguo ou que não existe no app nem na planilha, ele mesmo ou ciclo vira aviso na prévia e o equipamento entra sem pai, sem travar a importação; célula vazia não apaga área/pai já cadastrados. Área e pai (TAG + Nome) vão no backup completo, no CSV, na planilha exportada e na planilha completa. Ordens e Planos ganharam filtro por área (pelo equipamento TAG + Nome do cadastro, herdando do pai).

### Cuidados

- Escreva a tag nas ordens do mesmo jeito do cadastro, senão o histórico da ficha não encontra a ordem.
- Depois de importar muitos equipamentos, faça o backup completo quando o aviso aparecer.

## Planos de Manutenção {#planos}

**Para que serve:** Guardar cada preventiva com FT e gerar a ordem quando ela vence: o Mapa mostra, o Plano gera a ordem.

### Como usar

1. Clique em Novo plano (abre em janela suspensa na frente da lista, com X para fechar; clique fora ou Esc também fecham, com rolagem interna e retorno à mesma posição da lista ao fechar/salvar) e preencha código/nome, equipamento (tag do cadastro ou texto livre), equipe, **Status do plano** (Ativo/Obsoleto), descrição, FT e Unidade FT (Dias ou Horas/horímetro), HH prevista, data e horímetro da última manutenção, horímetro atual, tarefas/checklist e peças necessárias (uma por linha, código;quantidade), que vão para Materiais da ordem gerada.
2. Salve e confira o próximo vencimento e o status: em dias, próxima data; em horas, próximo horímetro = horímetro da última + FT, com horas restantes (próximo até 50 h). Os vencidos aparecem primeiro.
3. No ícone de olho da linha, abra a visualização rápida em janela suspensa com X para fechar (também fecha clicando fora ou com Esc), sem perder a posição da lista; o botão Editar da janela abre o formulário em janela suspensa na frente da lista (código, equipamento, equipe, FT, última/próxima manutenção, tarefas e peças), igual ao ícone de editar da linha. No ícone de gerar ordem, crie a ordem preventiva daquele plano.
4. Ou clique em Gerar vencidos/próximos para gerar de uma vez os vencidos e os que vencem em até 7 dias.
5. Para importar, clique em Importar e cole coluna por coluna, no padrão do Mapa: Manutenção/Plano, Equipamento, Descrição, FT, Equipe e Data da última manutenção.
6. A lista mostra **todos os planos cadastrados**, independente do período do topo (plano sem data da última manutenção também aparece); só a busca e os filtros da tela (equipe, status, equipamento, TAG, área) escondem linha, e o contador **Planos cadastrados** é o total real. Enviar ao Mapa 52 preenche as colunas do Mapa com os planos cadastrados em dias. Exportar CSV baixa os planos da lista (todos, ou só os da busca/filtros da tela), com próxima data/horímetro e status, sem corte do mês.

### Regras importantes

- Quem manda na periodicidade é o FT com a unidade: Dias calcula próxima data; Horas calcula próximo horímetro e nunca projeta como dias no Mapa/Programação. Na planilha, use FT (horas) = 250 ou FT = 250 com Unidade FT = Horas; descrição M.PREV 250 HORAS também é reconhecida se o FT for 250 ou estiver vazio. Horímetro atual pode ficar no plano ou no equipamento.
- Mecânica é azul e Elétrica é laranja.
- Gerar ordem não duplica o ciclo: se já existe ordem do mesmo plano para a mesma data prevista — aberta, concluída ou encerrada — o app avisa, mostra a existente e não cria outra, inclusive no lote Gerar vencidos/próximos.
- A ordem gerada nasce Preventiva, Planejada, com equipamento, área, checklist marcável (as tarefas do plano), HH prevista, data prevista e equipe preenchidos; prioridade Alta se o plano está vencido ou o equipamento é de criticidade alta.
- Ao concluir/encerrar a ordem do plano, a data da última manutenção anda para a data de término do apontamento (só para frente) e a próxima data recalcula sozinha pelo FT. O plano continua cadastrado para o próximo ciclo — na lista e na visualização rápida aparece “Última ordem OM-… encerrada em DD/MM · próximo ciclo”, para não parecer pendência do ciclo já feito; com FT grande e próxima data longe, o status fica Em dia.
- Mesmo código + mesmo equipamento não cadastra duas vezes; na importação, esse plano é atualizado e linha sem código, equipamento ou FT é ignorada.

### Cuidados

- Plano em dias sem data/FT fica “Sem data/FT”. Plano em horas sem horímetro da última/atual mostra o que falta, mas gerar ordem manual continua permitido.
- Enviar ao Mapa substitui as colunas atuais do Mapa, com confirmação se já houver algo colado.
- **Plano obsoleto:** plano que não roda mais não precisa ser excluído. Na planilha de importação, escreva **OBSOLETO** na coluna **Peças necessárias** (sozinho ou em outra linha junto das peças reais; também aceita PLANO OBSOLETO/INATIVO) ou **Obsoleto** na coluna **Status do plano**. No app, edite o plano e troque o Status do plano. Ele continua cadastrado, visível e buscável como histórico (selo discreto **Obsoleto** na linha; para achar, busque por **plano obsoleto**, **obsoletos** ou **obsoleta**, em qualquer período), mas clicar em gerar ordem mostra **“Plano obsoleto”** e não cria ordem; também não entra no lote de vencidos, no Mapa 52 Semanas, na Programação Semanal/planejamento, no painel de prioridade nem no backlog/aderência. Para voltar a usar, edite para Ativo ou importe com Status do plano = Ativo. O status vai no backup, no CSV, na planilha exportada e na planilha completa.
- **Importar planos do ERP (Equipamento (TAG)):** a planilha pode trazer uma coluna só **Equipamento (TAG)** com o código do equipamento (ex.: BBA019), sem Nome em coluna separada. Esse código vale como TAG do plano: se é TAG única no cadastro (inclusive equipamentos da mesma planilha), o plano liga e guarda o Nome; senão entra com o próprio código como equipamento/TAG, sem erro de obrigatório. O mesmo código de plano em equipamentos diferentes (ex.: LIMP115 em BBA019 e em UTL001) entra como planos diferentes — identidade é código + TAG + Nome do equipamento — e reimportar atualiza sem duplicar. Equipe aceita Mecânica, Elétrica, MEC, ELE e ELE/MEC. Plano obsoleto continua pela frase **plano obsoleto**/**OBSOLETO** em Peças necessárias.

## Ordens de Manutenção {#ordens}

**Para que serve:** Criar, acompanhar, visualizar, baixar e concluir as ordens de manutenção (OM).

### Como usar

1. Clique em Nova ordem. O número interno OM-ano-0001 é gerado sozinho. Se a ordem veio de outro sistema, preencha também o campo Número externo (outro sistema): ele aparece na lista junto do interno, na folha impressa e no CSV, e a busca encontra a ordem pelos dois números. Empresa sem sistema nenhum: deixe o externo vazio e use só o interno. Não dá para repetir o mesmo número externo em duas ordens.
2. Preencha data de abertura, equipamento e TAG em campos separados (como no ERP; escolher do cadastro preenche o outro), setor, tipo, **plano**, prioridade, solicitante, responsável (nome e chapa em campos separados; escolher do cadastro preenche o outro), status, data prevista, HH prevista (tempo do serviço), quantidade de técnicos e descrição do serviço. A tela mostra a HH total calculada: HH prevista × técnicos (ex.: 2,5h × 2 técnicos = 5,0 HH). Falha/necessidade e materiais/recursos ajudam a preparar o serviço. **Recomendações de segurança:** toda ordem tem o campo **Recomendações de segurança** no formulário, já preenchido com o texto padrão de **Configurações e Importação** (card Código de corretiva: bloqueio do equipamento, teste de ausência de tensão, análise de risco e EPIs adequados). O padrão é editável lá (**Salvar recomendações** / **Restaurar padrão**) e vale para todas as ordens novas e existentes sem texto próprio; editar o campo numa ordem grava o texto só dela. Aparece na visualização rápida e na folha/PDF/impressão da ordem (seção **02A · Recomendações de segurança**), sai na coluna **Recomendações de segurança** da planilha modelo, da exportação de dados atuais, da planilha completa e do CSV de ordens (célula vazia na importação mantém o padrão, sem apagar texto próprio), e o padrão + textos próprios vão no backup completo. **Campo Plano:** identifica a ordem como no sistema do PCM — **código de corretiva configurado = corretiva** e **código do plano (ex.: PM-001) = preventiva**. Nova ordem já nasce com código de corretiva configurado; o campo sugere código de corretiva configurado e os códigos dos planos cadastrados, escolher código de corretiva configurado muda o tipo para Corretiva e escolher código de plano cadastrado muda para Preventiva. Ordem gerada de plano já vem com o código preenchido. O Plano aparece na lista de Ordens (junto do tipo), na visualização rápida, no cartão da Programação Semanal e na folha/PDF (seção 01 · Identificação da Ordem), para saber o que é a ordem só de olhar a folha. A busca da lista encontra pelo plano (digite código de corretiva configurado ou PM-001). Ordem antiga sem o campo mostra o código do plano ligado/solicitante quando houver, ou fica sem plano — o app não inventa código.
3. Salve. No topo desta página fica fixo o alerta de ordens vencidas: total por equipe (Mecânica, Elétrica, equipe nomeada como EQUIPE DE MANUTENÇÃO e Sem equipe) e as mais antigas, com número interno, externo e dias de atraso; **Ver vencidas** filtra a lista. Clique numa ordem vencida do alerta para abrir a visualização rápida em janela suspensa, com botões **Visualizar folha** e **Baixar ordem (PDF)** para colocar na programação; os ícones de folha e download na própria linha da vencida fazem o mesmo direto. **Remarcar vencidas:** backlog vencido que não dá para fazer hoje é programado para outro dia/mês pelo botão **Remarcar vencidas** do alerta (lote: marque quais ordens, ou todas do período) ou pelo ícone de calendário na linha da ordem e na visualização rápida (individual). Escolha a nova data prevista (máscara DD/MM/AAAA) e um motivo opcional; antes de gravar, o app confirma quantas ordens serão remarcadas e para quando. A ordem continua aberta no backlog com status **Programada**, sai das vencidas se a nova data for de hoje em diante e passa a aparecer no mês da nova data no seletor de período do topo (se esse mês não estiver selecionado, o aviso final diz onde ela foi parar). A data anterior, a data da remarcação e o motivo ficam no **histórico de remarcações** da ordem (visualização rápida e backup completo). Ordem gerada de plano mantém o vínculo com a data original do plano: a tela de Planos mostra “Ordem X aberta · remarcada para DD/MM/AAAA” e gerar de novo não duplica. Remarcar na Programação Semanal também entra nesse histórico. Se o PCM preferir, **Ocultar vencidas** esconde o alerta neste aparelho (fica só o botão discreto **Mostrar vencidas** para trazer de volta); por padrão ele fica sempre visível. Sem vencidas, nada aparece. Busque por OM, número externo, equipamento ou descrição e filtre por status, tipo, equipe e vencimento (só vencidas/sem vencidas). Ordem vencida mostra os dias de atraso em vermelho na data prevista. A lista mostra a equipe de cada ordem (Mecânica azul, Elétrica laranja, equipe nomeada verde-azulada, sem duplicar o nome embaixo) e a HH total; os cards de ordens abertas e HH em aberto trazem a quebra por equipe, e os cards **Concluídas** e **Encerradas** são separados, cada um batendo com o filtro do seu status — o filtro também tem a opção agrupada Concluídas/Encerradas.
4. No ícone de olho da linha, abra a visualização rápida em janela suspensa com X para fechar (também fecha clicando fora ou com Esc), sem perder a posição da lista; os botões **Visualizar folha** e **Baixar ordem (PDF)** da janela abrem/baixam a folha da OM e o botão Editar abre o formulário. **Editar e Nova ordem abrem em janela suspensa na frente da lista** (X, clique fora ou Esc fecham, com rolagem interna), sem abrir lá embaixo: ao fechar ou salvar, você volta à mesma posição da lista. No ícone de folha, visualize a folha da OM na tela; no download, baixe a ordem em PDF com anexos; no de excluir, apague a ordem.
5. Marque o checklist da ordem tarefa por tarefa, conforme for executando: a barra mostra o progresso (ex.: 3 de 7). Marcar numa ordem já salva grava na hora e chama o aviso de backup. Ordem gerada de plano já nasce com as tarefas do plano como checklist marcável; em ordem manual, adicione/remova tarefas no formulário (campo Nova tarefa + Adicionar tarefa).
6. Itens do sistema vinculados: digite/busque o código do item, informe a quantidade e escolha **Requisição de estoque** (baixa o sobressalente ao concluir) ou **Pedido de compra** (não baixa; item sem estoque, ex.: redutor R2). Na ordem saem só código e descrição da peça, com tipo e quantidade (seção 02C da folha); a narrativa fica guardada no item para a compra e só aparece no app ao clicar no item (olho/“Ver narrativa”). Em ordem já salva, vincular/remover grava na hora e chama o aviso de backup. Código não cadastrado é recusado com aviso para cadastrar em Itens do sistema.
7. Anexos da ordem — fotos e desenhos: no formulário da ordem, use Foto (câmera ou galeria), Desenho (imagem ou PDF do desenho técnico) ou Arquivo. Imagem é reduzida automaticamente ao anexar (lado maior de 1280px) para não estourar o espaço do aparelho; PDF/arquivo tem limite de 2 MB por anexo, com aviso claro se passar. Cada anexo tem legenda editável (ex.: Foto — rolamento travado, antes do reparo), miniatura, botão Abrir em tela cheia/nova aba e Excluir anexo. Em ordem já salva, anexar/excluir/legenda grava na hora e chama o aviso de backup; em ordem nova, entra ao salvar. A lista de Ordens mostra 📎 quantos anexos cada ordem tem.
8. Na conclusão, transcreva o apontamento do técnico: atividade/observação, nome, chapa/matrícula, data e hora de início e término e serviço executado/pendências. Ao preencher início e término, a **HH realizada calcula sozinha**: soma das horas de cada técnico apontado na atividade (ex.: tempo de 3:00 h:min com 2 técnicos = 3h + 3h = 6,0 HH), mostrando a conta junto ao campo e ao término. Em **Técnicos que trabalharam nesta atividade**, clique em **Adicionar técnico** e selecione cada um que trabalhou junto (nome/chapa sugerem do cadastro), conferindo as horas dele — nascem iguais ao tempo gasto e podem ser ajustadas uma a uma (quem saiu antes aponta menos). A **quantidade de técnicos acompanha os técnicos apontados** e também é editável no topo e na seção do apontamento (aumentar cria linha para selecionar o técnico; diminuir remove as últimas), recalculando a HH total prevista e a HH realizada na hora. O campo HH realizada continua editável: ajuste manual fica valendo até mudar início/término ou a quantidade de técnicos de novo, quando recalcula. Término antes do início avisa na tela e não altera a HH realizada. **Concluída × Encerrada:** Concluída é o apontamento do técnico feito, aguardando o PCM; Encerrada é a ordem finalizada, fora das abertas, do backlog, das vencidas e da Programação. Ao marcar **Confirmo a execução desta ordem**, o status muda sozinho para **Encerrada**, sem precisar voltar ao topo do formulário; desmarcar volta ao status anterior. Salve.
9. Exportar CSV baixa as ordens, com número interno, número externo, progresso e itens do checklist. Anexos não vão no CSV nem na planilha de importação/exportação: eles vivem na ordem e no backup completo.

### Regras importantes

- Plano da ordem: código de corretiva configurável em Configurações e Importação → Código de corretiva (padrão genérico CORR; defina o código da sua empresa só no aparelho — fica no localStorage e no backup completo, nunca no código público) = corretiva; código do plano (ex.: PM-001) = preventiva. Ordens antigas mantêm o plano já gravado. Vai na coluna **Plano** da aba Ordens da planilha de importação/exportação, no CSV de ordens, no CSV da Programação e no backup completo/restauração.
- Tipos: Corretiva, Preventiva, Preditiva, Inspeção, Melhoria e Lubrificação. Status: Aberta, Planejada, Programada, Em execução, Concluída, Encerrada e Cancelada.
- Para Concluída/Encerrada é obrigatório: nome do técnico, chapa, início, término e HH realizada maior que zero. Término antes do início é bloqueado. Marcar a confirmação do executante força o status Encerrada ao salvar.
- **Apontamento sem conflito:** o mesmo técnico (nome/chapa) não pode ser apontado em horário sobreposto na mesma ordem ou em outra ordem — ex.: já apontado das 15:00 às 16:00, um novo apontamento nesse intervalo é bloqueado ao salvar, com aviso de qual ordem e horário conflita (encostar no fim do outro, 16:00–17:00, pode). Abaixo do término, a caixa **Fechamento do dia** mostra quanto o técnico já tem apontado no dia e quanto falta para fechar as **10 horas trabalhadas**, com barrinha de progresso; passar de 10h avisa na tela e pede confirmação ao salvar. Ordem cancelada não conta no apontamento.
- Data prevista anterior à abertura é bloqueada, exceto em ordem gerada de plano vencido, que mantém a data original.
- Remarcar vencida muda a data prevista de verdade e registra a data anterior no histórico de remarcações; remarcar para data que já passou mantém a ordem vencida (o app avisa antes de confirmar).
- HH prevista e realizada são em horas decimais (ex.: 2,5 = duas horas e meia; 0,75 = 45 min). A HH realizada preenche sozinha ao informar data/hora de início e término: soma das horas de cada técnico apontado na mesma atividade (tempo gasto mostrado abaixo de 60 em minutos e de 60 em diante em horas:minutos; as horas de cada técnico nascem iguais ao tempo gasto e são ajustáveis uma a uma) — a quantidade de técnicos acompanha os técnicos apontados (adicionar/remover técnico ou alterar a quantidade no topo/apontamento recalcula a HH total prevista e a HH realizada), e todos os técnicos apontados (nome/chapa/horas) ficam registrados na ordem, na visualização rápida, na folha/PDF e no CSV — com vários técnicos, aparece só a lista de apontados (chapa - nome: horas de cada um), sem repetir o primeiro técnico antes da lista; a assinatura continua sendo a do primeiro técnico, com conflito de horário e fechamento do dia conferidos para cada um; ajuste manual no campo é respeitado até início/término ou a quantidade de técnicos mudarem de novo. A HH prevista é o tempo do serviço; a HH total é esse tempo multiplicado pela quantidade de técnicos da ordem (padrão 1, mínimo 1; ordem antiga sem o campo vale 1). Cards, Programação Semanal, CSV e folha impressa somam/mostram a HH total, para bater com a mão de obra real. Ordem gerada de plano nasce com a equipe do plano e 1 técnico, editável depois.
- Checklist: cada tarefa tem caixa para marcar, registrando quem marcou e quando no app; na folha/PDF sai só [X]/[ ] + tarefa, sem nome do técnico nem data. A lista de Ordens mostra ☑ feitas/total com barrinha de progresso. Concluir com checklist incompleto avisa quantas tarefas faltam e pede confirmação — não bloqueia de vez (emergência existe), mas fica registrado na ordem (campo de conclusão e nota no serviço executado) quantas de quantas foram marcadas. Ordem antiga com checklist em texto ☐ na descrição é convertida em itens marcáveis ao abrir/salvar, sem duplicar.
- Assinatura do executante: preenche sozinha com chapa - nome (nesta sequência) + caixa "Confirmo a execução desta ordem", com data/hora da confirmação. Na folha/PDF cada pessoa é identificada uma vez por seção, sem nome/chapa duplicados: na identificação o responsável sai só pelo nome; na tabela de apontamento manual (seção 03, sem coluna de atividade/etapa executada: nome/chapa, início, término, observação e assinatura) nome/chapa aparecem uma vez e a coluna Assinatura é só a linha para rubrica; no encerramento (seção 04) ficam técnicos apontados (ou nome/chapa), início, término e observação da transcrição — sem repetir HH prevista/total/realizada nem serviço executado/pendências, que já estão na parte de cima da ordem — e sem bloco repetido de assinatura (a confirmação no app aparece no título da seção). No rodapé vai só a assinatura do técnico: linha para ele assinar na folha e, abaixo, só o nome dele impresso (sem chapa repetida e sem assinaturas de PCM/Produção — correr atrás delas atrasa a devolução da OS).
- Anexos (foto/desenho/arquivo) ficam guardados dentro da ordem, neste aparelho, e entram no backup completo e na restauração. Como ocupam espaço, foto/desenho em imagem é reduzido ao anexar e PDF/arquivo passa de 2 MB é recusado; se o aparelho lotar, o app avisa e não grava o anexo. Faça backup com frequência: é ele que leva os anexos para outro aparelho.
- A folha da ordem abre em janela suspensa dentro do app (ícone de folha, com X para fechar e botão Baixar ordem) e o PDF baixado é compacto, no mesmo desenho da folha de impressão anterior: 1 página A4 com identificação, escopo, checklist só com [X]/[ ] + tarefa (sem quem marcou/quando), tabela para apontamento manual do técnico (nome/chapa, início, término, observação e assinatura; sem coluna de atividade/etapa) com linhas justinhas, na mesma altura das linhas do checklist/recomendações de segurança, encerramento transcrito pelo PCM (técnicos, datas e observação, sem repetir HH nem serviço executado) e a assinatura do técnico. A página de anexos só entra se houver anexos: a folha ganha o quadro "Anexos desta ordem: N" e a página seguinte traz as imagens dos anexos embutidas (foto/desenho em imagem, qualquer formato) com a legenda de cada uma; desenho/arquivo em PDF aparece listado pelo nome nessa página (as páginas do PDF não são embutidas na folha — abra o anexo no app para ver o conteúdo). Se uma imagem não puder ser embutida, o PDF mostra quadro vermelho no lugar e o app avisa — o anexo continua salvo na ordem.

### Cuidados

- Excluir ordem não tem volta pelo app; só o backup restaura.
- Preencha a TAG no campo próprio para a ordem aparecer na ficha do equipamento e para a Programação reconhecer a equipe pelo responsável.

## Programação Semanal {#programacao}

**Para que serve:** Organizar a semana por dia e equipe, comparando HH programada com HH disponível antes da semana começar.

### Como usar

1. Abra a tela e escolha Semana anterior, Esta semana ou Próxima semana. A semana vai de segunda a domingo.
2. No topo, informe o padrão de cada equipe (o app mostra quantos técnicos ativos há no cadastro de cada equipe; o botão **Usar cadastro** joga esse número no padrão, sem mexer no ajuste de um dia): quantidade de técnicos × horas por técnico (ex.: 4 mecânicos × 8h = 32:00 h:min disponíveis por dia). Num dia com férias, afastamento ou saída, ajuste técnicos/horas direto no cartão do dia — só aquele dia muda, e o selo mostra “valor do dia” em vez de “padrão”, com botão para voltar ao padrão.
3. Confira a barra e o percentual de ocupação de cada dia/equipe e os cards da semana.
4. Remarque uma ordem pelas setinhas de dia anterior/seguinte ou digitando outra data no cartão dela (só números: 20122026 vira 20/12/2026 e a ordem remarca ao completar a data).
5. Ordens vencidas, sem data prevista ou de semanas anteriores ficam na faixa do topo: traga para a semana pelo botão ou remarque na data ao lado.
6. Filtre por equipe e por tipo (Preventiva/Corretiva). Imprimir / PDF gera a semana por equipe em A4 paisagem; Exportar CSV baixa a programação.

### Regras importantes

- As ordens abertas entram sozinhas pela data prevista: preventivas geradas pelos planos e corretivas abertas, sem redigitar. Dentro de cada seção **Mecânica** e **Elétrica**, abaixo da ocupação e das ordens (ou de “Sem ordens”), o cartão mostra **Programação do Dia** daquela equipe por técnico do cadastro (nome ou chapa): **NOME — N atividade(s) · total HH**, um técnico por linha. Abaixo das equipes, cada dia mostra também **Feitas neste dia** (concluídas/encerradas pelo dia do término) e o resumo da **Programação do Dia** salva (ou do rascunho aberto) — só preventivas, corretivas, **Sem equipe** por nome em texto livre (NOME — N atividade(s) · HH; linha sem técnico entra como SEM TÉCNICO) e o total do dia, sem repetir Mecânica/Elétrica. Na impressão/PDF da semana vale a mesma organização. Técnico só em texto livre, sem cadastro, cai em **Sem equipe** — nunca na Mecânica. A HH da Programação do Dia de cada equipe **abate** da HH disponível: o cartão mostra **HH livre** = disponível − Programação do Dia da equipe − HH programada das ordens da equipe (ex.: Mecânica 21:00 − 8:30 − 0 = **12:30 livres**, ocupação 40%), e a ocupação/barra e os cards da semana consideram esse comprometido total; se passar do disponível, a HH livre fica **negativa** e o dia marca estourado. **Sem equipe não abate** de nenhuma equipe. Na impressão/PDF vale a mesma conta, com HH livre por dia e na semana.
- Mecânica é azul, Elétrica é laranja e equipe nomeada é verde-azulada. A equipe da ordem vem do campo Responsável quando ele é a própria equipe, ou do **cadastro do responsável/técnico apontado** (pelo id, chapa ou nome); em ordem de plano sem equipe reconhecível, vale a equipe do plano. Responsável/executante escrito como equipe fora da lista (contém a palavra EQUIPE, ex.: **EQUIPE DE MANUTENÇÃO**) é a equipe da ordem com esse nome: aparece uma vez só na lista (sem “Sem equipe” por cima) e entra com esse nome nos cards, filtros de equipe, alerta de vencidas, Dashboard, Programação Semanal, relatório e CSV. Técnico só em texto livre, sem cadastro e sem ser equipe nomeada, cai em **Sem equipe** — o app não inventa equipe. Equipe nomeada não tem HH disponível na Programação Semanal (só Mecânica/Elétrica têm padrão de técnicos × horas); ela aparece na seção dela com a HH programada.
- A HH programada de cada ordem é a HH total dela (tempo do serviço × quantidade de técnicos da ordem). A HH disponível de cada dia/equipe é técnicos × horas por técnico daquele dia; a ocupação, a barra, o dia estourado/apertado e os cards da semana usam esse total real de mão de obra. Ocupação de 85% a 100% é dia apertado (âmbar); acima de 100% é dia estourado (vermelho).
- Remarcar muda a data prevista da ordem de verdade; ordem Aberta ou Planejada vira Programada.
- Os filtros valem também para os cards, a faixa, o PDF e o CSV.

### Cuidados

- Sem padrão digitado, a HH disponível usa o **cadastro de técnicos ativos** da equipe (ativos × horas padrão/dia; sem horas padrão, dia de 8h), com o selo “cadastro” no cartão do dia — a ocupação já calcula. Padrão digitado e valor do dia continuam mandando quando preenchidos. Sem técnico ativo e sem informar técnicos/horas, não há percentual de ocupação. Valor antigo de HH disponível foi convertido para 1 técnico × aquele valor, sem mudar o total.
- Ordem sem data prevista não entra em nenhum dia: ela fica na faixa do topo até ser remarcada.

## Programação do Dia {#programacao-dia}

**Para que serve:** Montar o relatório diário da programação para enviar por e-mail a coordenadores e gestores, com **duas tabelas juntas**: **Preventivas**, do Excel exportado do ERP da empresa, e **Corretivas**, puxadas da aba Anotações. Fica no menu lateral, logo abaixo da Programação Semanal.

### Como usar

1. Confira a data da programação no menu **Dia** (botão **Hoje** volta para o dia atual; para outro dia, apague e digite só os números, ex. 26122026, que as barras entram sozinhas — ao completar a data, o dia abre e o dia anterior fica guardado no histórico; no tablet, o teclado não fecha sozinho ao trocar a data).
2. Na tabela **Preventivas**, clique em **Subir Excel da programação** e escolha o arquivo exportado do ERP (.xlsx ou .csv). Subir o Excel do ERP substitui só as preventivas e mantém as corretivas já montadas. Do arquivo vêm **número da ordem e atividade** — e **HH e técnico também, se as colunas existirem na planilha** (digitar HH e técnico no Excel e subir é mais rápido do que preencher linha a linha no app). As colunas são reconhecidas pelos cabeçalhos comuns (ordem/OS/número, atividade/descrição/serviço, HH/horas e técnico/responsável/executante), em qualquer posição da planilha. Sem essas colunas, vem só ordem + atividade e o resto se completa no app. Sem planilha pronta, clique em **Baixar planilha modelo** (ao lado de Subir Excel): baixa o Excel neutro `programacao-manutencao-modelo.xlsx`, com aba **Programação** (colunas Nº da Ordem | Atividade | HH | Técnico | Tipo, cabeçalho formatado, 3 linhas de exemplo genéricas e linhas em branco formatadas) e aba **Instruções** curta — preencha HH e técnico no Excel, apague/substitua os exemplos e suba o arquivo de volta. Sem arquivo, clique em **Arquivo ▾ → Colar colunas**: abre uma janela grande na frente da tela (X, clique fora ou Esc fecham) para colar as colunas na caixa espaçosa e clicar em **Usar texto colado** (com cabeçalho, ou na ordem ordem/atividade/HH/técnico); ao importar, a janela fecha.
3. Na tabela **Corretivas**, clique em **Puxar das Anotações**: abre uma janela com as anotações da data do dia aberto ainda não puxadas, todas marcadas — desmarque as extras e clique em **Puxar selecionadas** (Cancelar fecha sem puxar nada); cada anotação marcada vira uma corretiva, com a atividade vinda do texto da anotação (se não houver anotação com essa data, a janela lista todas as anotações da aba para escolher). Complete **número da ordem, HH e técnico** de cada corretiva na mão. Puxar de novo **não duplica**: só traz anotação nova, atualiza a atividade se a anotação foi editada e preserva ordem/HH/técnico já preenchidos; também dá para adicionar corretiva na mão.
4. Confira nas duas tabelas o **HH** e o **técnico** de cada linha e complete/ajuste o que faltar (HH ex.: 2,5; também aceita 2:30 e 45min; técnico da lista do cadastro de técnicos ou texto livre). Editar HH/técnico no app continua valendo a qualquer momento, porque o HH pode mudar durante a programação. Ordem e atividade também podem ser ajustadas na mão; dá para adicionar e remover linhas.
5. Clique em **Salvar programação** para guardar o dia no **histórico por data**. O rascunho já fica salvo neste aparelho ao digitar (autosave), mas é esse botão que guarda o dia: hoje fica salvo com a data de hoje. Amanhã, clique em **Nova programação**: abre a tabela limpa do dia seguinte e o dia anterior continua guardado. Para consultar um dia anterior, escolha a data na lista **Dias salvos** (mostra data, linhas e HH de cada dia); editar e clicar em **Salvar programação** de novo atualiza aquele dia. **Excluir dia salvo** apaga só o dia aberto no histórico, com confirmação, sem mexer nos outros dias. Trocar a data no campo ou selecionar na lista **Dias salvos** abre o dia salvo daquela data — ou tabela limpa, se ainda não houver — sem apagar o dia anterior: se o dia aberto tiver alterações ainda não salvas, elas são gravadas no histórico automaticamente antes da troca, sem travar a abertura do dia escolhido; a linha de status abaixo dos botões diz se o dia aberto já está salvo ou tem alterações pendentes.
6. Confira os cards (preventivas, corretivas, HH total do dia, linhas sem HH e sem técnico), os subtotais de cada tabela, o total geral e a **Prévia do relatório** no fim da tela (fundo preto na tela; o que é copiado/baixado sai neutro e claro, com as duas tabelas juntas). O caminho principal é **Copiar tabelas para e-mail** e colar no corpo do e-mail: as tabelas formatadas vão para a área de transferência em HTML de tabela (cópia feita a partir da prévia renderizada, para colar em forma de tabela também no e-mail do tablet/celular; se o aparelho só aceitar texto puro, o app avisa e o caminho é baixar Excel/PDF e anexar). **Baixar Excel** e **Baixar PDF** geram o mesmo relatório em arquivo, para mostrar a alguém na hora sem ser por e-mail.

7. Na área **Semana**, confira a semana do dia aberto (**base segunda a sexta**; a semana fecha na sexta, mas **sábado e domingo emergenciais entram na mesma semana** para baixar/fechar, sem obrigação de programar fim de semana), os dias salvos nela (com preventivas, corretivas e HH de cada dia) e o HH total da semana. **Baixar semana (Excel)** baixa os dias salvos da semana em aba única **Semana**, com colunas **Data** e **Tipo** (Ordem | Atividade | HH | Técnico), subtotal de cada tabela por dia, subtotal do dia e total da semana; **Baixar semana (PDF)** gera o mesmo em PDF, por dia, com as tabelas Preventivas e Corretivas de cada dia. No fim da semana, clique em **Fechar semana e iniciar nova**: o app **baixa o Excel da semana, pede confirmação** listando os dias e só então **arquiva/remove os dias daquela semana do histórico**, abrindo a **segunda-feira seguinte** com a tabela limpa para a nova semana — assim a lista de dias salvos não acumula datas. Se cancelar a confirmação, nada é removido; dias de outras semanas ficam intactos. Alteração pendente do dia aberto é salva no histórico antes de baixar/fechar, para a semana baixada ser a de verdade. **Guarde o Excel da semana:** se o coordenador precisar da semana passada, suba esse Excel de volta em **Subir Excel da programação** — como ele tem colunas **Data** e **Tipo**, cada dia é restaurado no histórico na data e na tabela certas (linhas de título/resumo, subtotal e total são ignoradas), sem apagar dias existentes de outras datas, e o primeiro dia do arquivo abre para conferir. Se algum dia do arquivo já existir no histórico com conteúdo diferente, o app pergunta: **OK** substitui esses dias pelo arquivo; **Cancelar** importa só os dias que faltam e mantém os já salvos. O **PDF da semana é só para enviar/mostrar** — ele não volta para o app; quem restaura a semana é o Excel guardado.

### Regras importantes

- A saída é **neutra e profissional** e leva **as duas tabelas juntas**: faixa de título “Programação de Manutenção - DD/MM/AAAA” com resumo (preventivas, corretivas e HH total), seção **Preventivas (n)** e seção **Corretivas (n)** com a contagem de linhas de cada uma (# | Ordem | Atividade | HH | Técnico, linhas alternadas; o **# é sequencial só das linhas exibidas**, linha vazia não entra nem conta, e não existe seção “outras atividades”), **subtotal de HH de cada tabela e total geral** — sem nome, logo ou rodapé do app, para quem recebe não reconhecer um sistema pessoal. Vale para o copiar, para o Excel (aba **Programação** com coluna **Tipo**, arquivo `programacao-manutencao-AAAA-MM-DD.xlsx`), para o PDF (mesmo nome) e para a semana, inclusive nos metadados dos arquivos. Tabela sem linha sai com “Nenhuma preventiva/corretiva programada”, para as duas sempre irem juntas.
- Importar o Excel do ERP de novo substitui **só as preventivas** (as corretivas ficam); **HH/técnico preenchidos na planilha entram**, e **célula vazia na planilha preserva o HH/técnico já preenchido no app** para a ordem de mesmo número e tipo (não precisa redigitar). Arquivo **com coluna Tipo e corretivas dentro** (o Excel do dia baixado) substitui as duas tabelas. Arquivo **com colunas Data e Tipo** (o Excel da semana baixado no fechamento) não cai na tabela aberta: ele **restaura os dias no histórico, nas datas e tabelas do arquivo**; arquivo de um dia só, sem coluna Data, continua entrando nas preventivas como sempre. **Dia salvo antes das duas tabelas entra como Preventivas**, sem perder nada.
- O rascunho fica salvo neste aparelho ao digitar (autosave) e o **histórico de dias salvos** vai no **backup completo** (restaurar juntando acrescenta os dias que faltam sem sobrescrever os já salvos; substituir troca o histórico; backup antigo, só com o rascunho, entra no histórico na data dele). **Zerar app para começar** apaga rascunho e histórico junto com o resto. **Limpar tabelas** apaga só o rascunho aberto das duas tabelas, com confirmação — o dia salvo continua no histórico até ser excluído. Quem já tinha um rascunho antes de existir o histórico não perde nada: na primeira abertura, ele entra no histórico na data dele.
- Gerar o relatório com linha sem HH ou sem técnico pede confirmação antes, mostrando quantas faltam.
- O fechamento semanal **nunca apaga sem baixar o Excel da semana e confirmar**; o arquivo é neutro (`programacao-manutencao-semana-AAAA-MM-DD.xlsx`, data da segunda-feira; PDF com o mesmo nome), sem marca inclusive nos metadados. Depois de fechar, aqueles dias voltam subindo de volta o Excel da semana baixado (restaura no histórico, nas datas certas) ou pelo backup completo feito antes; o PDF não restaura, é só para enviar/mostrar.
- Tudo que é escrito aparece e salva em **MAIÚSCULAS**, como no resto do app; o HH total segue a regra de tempos (abaixo de 60 em minutos, de 60 em diante em horas:minutos) no card da tela.

### Organização da tela

- Todos os botões principais ficam na **barra superior fixa do app** (a mesma do título/busca/período; o que não couber vai para o botão **Mais**), em **menus suspensos rotulados**: **Arquivo ▾** (só três itens limpos: Subir Excel, Modelo e Colar colunas — este último abre uma janela grande na frente da tela, com caixa de texto espaçosa), **Dia ▾** (data/Hoje, Salvar, Nova, Dias salvos e, discretos, excluir dia salvo e limpar tabelas), **Saída ▾** (Excel do dia, PDF do dia) e **Semana ▾** (Excel da semana, PDF da semana, Fechar semana) — o **Copiar para e-mail** fica visível fora do menu, em destaque. Menu fecha clicando fora ou com Esc. Os botões do menu **Semana** ficam sempre clicáveis: sem dia salvo na semana, o clique avisa para salvar um dia antes (não ficam desabilitados sem explicação). Nas tabelas ficam só os botões do contexto (**Adicionar** e **Puxar das Anotações**). O status do dia e o resumo da semana (com os chips dos dias salvos) ficam numa faixa compacta alinhada à esquerda na página, logo abaixo da descrição — fora da barra superior. Os textos da tela são curtos; a explicação completa fica nesta documentação.

### Cuidados

- Este relatório são só as tabelas do dia para o e-mail: ele **não cria ordens** nem mexe na Programação Semanal. A rotina de preventivas continua no ERP da empresa e as corretivas nascem nas Anotações; aqui é apoio para montar e enviar a programação do dia.

## Post-its {#postits}

**Para que serve:** Guardar as informações do dia a dia que antes ficavam em TXT solto (ex.: quantas pessoas e quanta HH há no turno, nomes dos mecânicos do turno) em papelzinhos coloridos dentro do app, perto da programação. Fica no menu lateral, logo abaixo da Programação do Dia e antes das Anotações — é separado das Anotações, que continuam sendo a fila de corretivas.

### Como usar

1. Clique em **Novo post-it**: abre a janela com **título**, **texto** e **cor** (amarelo, verde, azul, rosa, roxo ou laranja; amarelo chama atenção para o turno). Salvar grava na hora neste aparelho.
2. Para trazer o TXT de hoje: **Colar TXT** abre a janela para colar o texto (o título sai da primeira linha e dá para trocar) ou **Importar TXT** sobe o arquivo .txt (o título sai do nome do arquivo). Cada um vira um post-it editável.
3. Na grade, **Fixar** deixa o post-it no topo (ex.: o do turno), **Editar** abre a mesma janela, **Excluir** apaga com confirmação e clicar num post-it seleciona ele. A **busca** filtra por título e texto, sem precisar de acento.
4. **Baixar TXT (todos)** baixa todos os post-its num arquivo .txt só; **Baixar selecionado** (ou o botão de download no próprio post-it) baixa só aquele. O arquivo sai em maiúsculas, na pasta lembrada dos arquivos do app, com dia e hora no nome.

### Regras importantes

- Post-it salva sozinho a cada criação/edição, em maiúsculas, neste navegador e ligado ao nome do login; fixados vêm primeiro e, entre os demais, o atualizado por último fica na frente.
- Post-its entram no **backup completo**, voltam ao **restaurar** (juntar não duplica; substituir troca) e entram na **mescla de backups** pela versão mais recente. **Zerar app** também apaga os post-its, depois do backup automático.

## Anotações {#anotacoes}

**Para que serve:** Bloco rápido de serviços a programar e lembretes de tarefas, com data e hora. Fica no menu lateral, logo abaixo dos Post-its (as anotações viram as corretivas da Programação do Dia).

### Como usar

1. Digite o serviço ou lembrete na caixa, informe a **TAG do equipamento** (opcional: comece a digitar a TAG ou o nome e toque no equipamento na lista que aparece, com a criticidade A/B/C; selecionar preenche a TAG e mostra o nome — o mesmo autocomplete vale ao alterar a anotação e nos campos Equipamento/TAG de ordem, plano e análise, um lado preenchendo o outro) e a **Urgência** (Emergência, Urgente, Normal ou Baixa; sem escolher vale Normal) e clique em Salvar anotação, logo abaixo da caixa de texto.
2. A lista é a **fila de corretivas priorizada**: as abertas vêm ordenadas pela prioridade calculada — urgência (Emergência 40, Urgente 30, Normal 20, Baixa 10) + criticidade do equipamento (A 30, B 20, C 10; sem equipamento cadastrado vale B) = **P1** (60+ pontos, vermelho), **P2** (50–59, laranja), **P3** (40–49, amarelo) e **P4** (abaixo de 40, verde). A etiqueta mostra classe, letra e urgência (ex.: P1 · A · EMERGÊNCIA). Empate: quem chegou antes fica na frente; concluídas vão para o fim. Anotação antiga sem TAG: se o texto citar uma TAG cadastrada, ela é reconhecida.
3. Na lista, use Concluir para tachar, Desfazer para voltar, Alterar para corrigir texto/TAG/urgência e Excluir para apagar.
4. No topo, a barra azul mostra, juntos e centralizados em tamanho maior para ler de longe, o dia da semana, a data e a hora atual (relógio ao vivo).
5. A mesma urgência existe na **ordem corretiva** (campo Urgência no formulário): em Ordens, a etiqueta P1–P4 aparece na linha, há filtro por urgência e a ordenação **Fila priorizada (corretivas abertas)**. Na Programação do Dia, as corretivas puxadas das Anotações são sugeridas nessa ordem, sem forçar — dá para desmarcar e reordenar na mão. Na planilha de importação/exportação, a aba Ordens tem a coluna **Urgência** (célula vazia não apaga a cadastrada).

### Regras importantes

- A anotação é salva em maiúsculas, com data e hora da criação, neste navegador e ligada ao nome do login.
- Anotações entram no backup completo.
- Com anos de anotações acumuladas, a lista mostra as 100 primeiras da fila e o restante pelo botão **Mostrar mais**, para a tela abrir leve sem esconder nenhuma.

### Cuidados

- Limpar todas as anotações fica em Configurações e não tem volta pelo app.

## Técnicos {#tecnicos}

**Para que serve:** Cadastrar a equipe de manutenção (nome, chapa, equipe, função, turno e telefone) para usar na ordem e na Programação Semanal sem digitar nome solto. Fica no menu lateral, logo abaixo da Programação Semanal.

### Como usar

1. Clique em Novo técnico (ou no lápis de um técnico da lista): o formulário abre em **janela suspensa na frente da lista**, com X para fechar (também fecha clicando fora ou com Esc), rolagem interna e, ao fechar/salvar, a posição e o foco da lista são restaurados — igual a Ordens, Planos e Equipamentos. Preencha nome, chapa/matrícula, equipe (Mecânica/Elétrica), função, turno, telefone, se está ativo e observações. Só o nome é obrigatório; a chapa, quando informada, é única.
2. Busque por nome, chapa, função ou turno e filtre por equipe e ativos/inativos. Os cards mostram total, ativos de cada equipe e inativos. No olho da linha, abra a visualização rápida em janela suspensa com X para fechar (também fecha clicando fora ou com Esc), sem perder a posição da lista; o botão Editar da janela abre o formulário.
3. Na ordem, responsável e executante têm campos separados de nome e chapa, sugerindo os técnicos ativos do cadastro: escolher pelo nome preenche a chapa, escolher pela chapa preenche o nome, e o vínculo fica gravado. A assinatura do executante preenche sozinha nesta sequência: chapa - nome (ex.: 12345 - João Silva) na tela; na folha/PDF o rodapé traz só a assinatura do técnico, com o nome dele impresso abaixo da linha, sem duplicar nome/chapa nas outras seções. Texto livre antigo continua valendo.
4. Na Programação Semanal, o app mostra quantos técnicos ativos há em cada equipe e o botão **Usar cadastro** joga esse número no padrão da equipe; o ajuste de um dia (férias/afastamento) não é sobrescrito.
5. Exportar CSV baixa a lista. Técnicos não entram na planilha de importação/exportação: o cadastro é só aqui no app (e vai no backup completo).

### Regras importantes

- Técnico inativo sai das sugestões da ordem e da contagem da Programação, mas o cadastro e as ordens antigas ficam.
- Excluir o cadastro não altera ordens já lançadas (nome/chapa gravados na ordem permanecem).
- Técnicos entram no backup completo/restauração e chamam o aviso de dados novos.

### Cuidados

- Quem saiu de férias/afastamento continua ativo no cadastro; o desconto é no cartão do dia da Programação Semanal.

## Sobressalentes e Itens do sistema {#sobressalentes}

**Para que serve:** Uma base só de peças da empresa. **Itens do sistema** é a lista completa, com narrativa (modelo, fator de redução, código do fabricante, marca e especificação) para comprar sem erro — inclusive item que não fica em estoque, como um redutor. **Sobressalentes** são os itens marcados como sobressalente, com estoque, mínimo, local e alerta para comprar antes de faltar na preventiva. No menu lateral, **Sobressalentes** é um dropdown com as duas páginas, sempre fechado ao iniciar o app (abre só no clique, na sessão); não há cadastro duplicado.

### Como usar

1. Clique em Nova peça/Novo item (ou no lápis de um item, nas duas páginas, ou em Editar na visualização rápida do olho): o formulário abre em **janela suspensa sobreposta na tela**, com X fixo no topo — também fecha clicando fora ou com Esc —, rolagem interna e, ao fechar/salvar, você volta à mesma posição da lista. Preencha código, descrição, **narrativa completa**, marca/fabricante, **se é sobressalente**, unidade, estoque atual, estoque mínimo, local onde está guardada, equipamento(s) ligado(s) por tag, fornecedor e preço estimado. Código e descrição são obrigatórios. Desmarcando “É sobressalente”, o item fica só no catálogo (Itens do sistema), para pedido de compra; marcando, ele aparece também em Sobressalentes. Item cadastrado antes desta mudança continua sobressalente.
2. Em **Itens do sistema**, busque por código, descrição, narrativa, marca, equipamento ou fornecedor, filtre sobressalentes/só catálogo, veja os cards (total, sobressalentes, só catálogo, com narrativa) e a narrativa só aparece ao clicar no olho do item, numa janela suspensa sobre a tela com X para fechar (também fecha clicando fora ou com Esc), sem perder a posição da lista; editar marca/desmarca sobressalente.
3. Confira os cards: total de peças, abaixo/no mínimo, zeradas e valor estimado em estoque. Peça abaixo do mínimo fica em âmbar, zerada em vermelho, e as piores aparecem primeiro.
4. No ícone de movimentar da linha (em Sobressalentes e em Itens do sistema), registre entrada (chegou compra) ou saída (usou na manutenção), com quantidade, motivo e, se quiser, o número da OM: abre em **janela suspensa na frente da tela**, com X fixo — também fecha clicando fora ou com Esc —, rolagem interna e, ao fechar/registrar, você volta à mesma posição da lista (nada de rolar até o fim com muitos itens). No ícone de histórico, veja todas as movimentações da peça na mesma janela suspensa, com **busca** (motivo, OM, data) e **filtro por tipo** (entrada/saída/ajuste/estorno); o botão Movimentar de lá abre a entrada/saída por cima do histórico (Esc fecha só a de cima) e, ao registrar ou estornar, o histórico embaixo já aparece atualizado, mantendo busca/filtro.
5. Lista de compra imprime/salva em PDF as peças abaixo do mínimo, com a quantidade sugerida para voltar ao dobro do mínimo. Compras CSV baixa a mesma lista; Exportar CSV baixa todas as peças.
6. Para cadastrar muitas, clique em Importar e cole uma linha por peça: código;descrição;unidade;estoque;mínimo;local. Aceita colar do Excel e colunas extras ;equipamentos;fornecedor;preço;observações.
7. No plano de manutenção, o campo Peças necessárias (uma por linha, código;quantidade) vai para Materiais/recursos da ordem gerada e para a folha impressa. Ao concluir a ordem, o app pergunta e dá baixa nessas peças no estoque, ligando a saída ao número da OM.

### Regras importantes

- O código da peça é único e as telas de Sobressalentes/Itens do sistema são **bloqueadas ao editar**: item existente abre com **todos os campos somente leitura** e nada pode ser alterado; só libera clicando em **Desbloquear edição** e digitando exatamente o código atual (cancelar ou errar mantém tudo travado, e salvar sem desbloquear não altera nada). Item novo nasce editável. Se liberar e salvar com outro código, ordens com item vinculado, movimentações/histórico e peças dos planos passam a usar o novo código, sem quebrar estoque. Repetir um código já cadastrado é bloqueado. Na importação (planilha ou colada), o código é a chave: código que já existe atualiza os demais campos sem renomear nem duplicar, código novo cadastra; linha sem código é ignorada.
- Status: zerada (estoque zero, vermelho), abaixo do mínimo (âmbar), no mínimo e OK. A quantidade sugerida de compra volta ao dobro do estoque mínimo: ex.: mínimo 2 e estoque 1, comprar 3.
- Saída maior que o estoque pede confirmação e baixa até zerar, nunca fica negativo. Editar o estoque no cadastro registra ajuste no histórico da peça.
- A baixa automática na conclusão acontece uma vez por peça em cada ordem: vale para item vinculado como **Requisição de estoque** e para linha de Materiais no formato código;quantidade de sobressalente cadastrado. **Pedido de compra nunca baixa estoque**, item só de catálogo não baixa, e código já vinculado na ordem não entra de novo pelo texto de Materiais (sem baixa duplicada). Salvar ou concluir a mesma ordem várias vezes, ou reabrir e concluir de novo, não baixa de novo: a ordem guarda as peças já baixadas e o app confere as saídas já ligadas à OM no histórico, inclusive saída manual. Se a quantidade necessária mudar depois da baixa, só a diferença é baixada ou devolvida, nunca o total outra vez. Se recusar, faça a baixa manual em Sobressalentes, no ícone de movimentar. Texto livre em Materiais não baixa nada.
- Saída manual ligada a uma OM que já baixou a peça pede confirmação antes de registrar outra, para não duplicar.
- Errou uma movimentação (ex.: saída duplicada)? No histórico da peça, clique no botão de estornar da linha: o estoque é devolvido, a movimentação original continua no histórico marcada como estornada e entra uma linha de estorno. Não apague a peça nem edite o estoque na mão para corrigir.
- Itens do sistema (com narrativa e marca), sobressalentes, movimentações e itens vinculados nas ordens entram no backup completo/restauração e chamam o aviso de dados novos. Na planilha continua **uma aba só** (Sobressalentes), com as colunas **Narrativa completa**, **Sobressalente (sim/não)** e **Marca/Fabricante**. **Do Excel só sobe quem está Sobressalente = sim** (com estoque): linha com **não/NÃO** é ignorada na importação, contada na prévia como ignorada e sem erro — a lista completa dos não fica guardada na planilha mestra, fora do app, para não pesar (milhares de itens). Planilha antiga, sem a coluna Sobressalente, continua importando como sempre foi (item entra como sobressalente). Item só catálogo continua existindo se cadastrado na mão no app. A exportação traz os itens que estão no app, com narrativa e sim/não; ao subir a exportação de volta, os não são ignorados do mesmo jeito.
- **Limpeza de quem já subiu a lista completa:** em Configurações e Importação → Dados e limpeza, **Remover itens só catálogo (não)** mostra quantos são removíveis, pede confirmação, baixa o backup completo antes e remove só os itens não sem movimentação de estoque nem vínculo em ordem/plano. Os SIM ficam, e o não com movimentação ou vínculo também fica — a confirmação avisa quantos são preservados e por quê.

### Cuidados

- Estoque mínimo zero não gera alerta de compra, só o de zerada. Defina o mínimo das peças críticas.
- Excluir a peça apaga também o histórico de movimentações dela; as ordens não são afetadas.

## Análises PCM {#analises}

**Para que serve:** Registrar as tratativas do PCM — 5 Porquês, Espinha de Peixe (Ishikawa), 5W2H, PDCA, OEE e FMEA — e baixar cada uma em Word editável para enviar ao gestor revisar.

### Como usar

1. Clique em 5 Porquês, Espinha de Peixe, 5W2H, PDCA, OEE ou FMEA: todas abrem em **janela suspensa na frente da tela** (também ao editar uma análise existente), com X fixo — fecha clicando fora ou com Esc —, rolagem interna, fundo parado e, ao fechar/salvar, você volta à mesma posição da lista. No FMEA, a escolha do equipamento e os modos de falha ficam dentro da janela; os chips do assistente aparecem dentro dela, abaixo do campo tocado.
2. Preencha título, equipamento e TAG em campos separados, ordem ligada (escolha uma ordem existente, com número interno e externo, ou digite o número), data (digite só os números: 20122026 vira 20/12/2026), responsável e status (Aberta, Em revisão ou Concluída).
3. 5 Porquês, na dinâmica combinada: Descrição detalhada da ocorrência, Fato, componente que falhou, causa da lista fechada, Porquê 1 a 5 em cadeia e, logo depois do Porquê 5, o bloco destacado **CAUSA RAIZ** (borda laranja e título grande, com ℹ️ explicando que normalmente é o último porquê). O bloco preenche automaticamente com o último porquê preenchido, sem texto explicativo de origem; se você editar a causa raiz na mão, o app preserva seu texto e não sobrescreve ao mexer nos porquês (o botão **Usar último porquê** volta ao preenchimento automático). A causa raiz também sai destacada na lista de análises, na visualização rápida e no Word; sem preenchimento, aparece **NÃO IDENTIFICADA**. Depois vêm Corretivas várias (o que foi feito para colocar para rodar, cada uma com responsável e data) e Preventivas várias (o que será feito para não acontecer de novo, com responsável e prazo).
4. Espinha de Peixe: problema na cabeça e causas nos 6M — Máquina, Método, Material, Mão de obra, Meio ambiente e Medição — com desenho da espinha na tela.
5. 5W2H: uma ou várias ações com o quê, por quê, onde, quando, quem, como e quanto custa. PDCA: planejar, executar, verificar e agir, com problema/objetivo e resultado.
6. Salve. No ícone de olho da linha, abra a visualização rápida em janela suspensa com X para fechar (também fecha clicando fora ou com Esc), sem perder a posição da lista; o botão Editar da janela abre o formulário (tipo, título, equipamento, ordem ligada, status e resumo da tratativa). No ícone do Word, baixe a análise editável (.doc); Baixar todas (Word) gera um arquivo por análise, um após o outro.

### Regras importantes

- A lista tem busca e filtros por tratativa e status, com contadores por status.
- O ranking da tela mostra causas, componentes e equipamentos mais repetidos nas análises (causas e componentes vêm dos 5 Porquês).
- **OEE (Eficiência Global do Equipamento):** botão **OEE** junto às outras análises. Informe equipamento/TAG e o período; a **Disponibilidade** sai do tempo planejado de produção menos o tempo de parada (o botão **Puxar parada das ordens** soma o tempo das ordens da TAG no período — início/término, ou HH realizada dividida pelos técnicos — e dá para ajustar na mão; se já tiver o percentual, preencha a disponibilidade manual), a **Performance** é produção real ÷ meta e a **Qualidade** é peças boas ÷ total produzido. O **OEE = Disponibilidade × Performance × Qualidade** sai ao vivo, com barras coloridas e ℹ️ com a fórmula. Salva, lista (com o OEE% na linha), edita e exclui como as outras análises; baixa em Word editável, entra no backup completo e nas colunas de OEE da aba Análises PCM da planilha completa. Na conclusão, os chips do assistente apontam o componente de maior perda.
- **FMEA nas Análises PCM:** botão **FMEA** junto às outras análises e opção **FMEA** no filtro de tratativas. É o **mesmo FMEA dos equipamentos, sem duplicar dados**: escolha o equipamento digitando a TAG ou o nome (autocomplete do cadastro), veja os modos de falha por RPN e cadastre, edite ou exclua — com chips/pontuação sugerida do assistente e botões **Virar plano**/**Virar ordem**. O que mudar aqui aparece na ficha técnica e em Equipamentos, e o que estiver lá aparece aqui. Sem equipamento escolhido, a lista mostra todos os modos (100 maiores RPN na tela); **Baixar Word/Excel/PDF** baixa o do equipamento escolhido ou o de todos. No filtro FMEA, a lista de análises mostra cada modo com equipamento/TAG separados, RPN e risco. Com o app ainda sem equipamentos cadastrados, a janela avisa para cadastrar em Equipamentos (ou subir a planilha) antes, porque o FMEA é por equipamento.
- **Assistente de sugestões (teste) nas Análises PCM:** igual ao FMEA, clique ou toque num campo da análise e as sugestões aparecem em chips logo abaixo dele, geradas do problema/equipamento/TAG já digitados, do histórico de ordens corretivas da TAG e das respostas anteriores — um toque no chip preenche o campo (ou acrescenta sem duplicar, nos campos de texto longo), sempre editável depois; enquanto a lista está aberta, atualiza ao digitar, e ao selecionar um chip ela fecha — só reabre ao tocar/focar no campo de novo. Nos **5 Porquês**, cada porquê sugere causas encadeadas a partir da resposta anterior (ex.: falta de lubrificação → rota não executada → plano sem responsável), além de fato, componente, causa do ranking, causa raiz, corretivas e preventivas. Na **Espinha de Peixe**, cada M (Máquina, Método, Material, Mão de obra, Meio ambiente e Medição) sugere causas daquele M, e a conclusão aproveita as causas já preenchidas. No **5W2H**, sugere o quê, por quê, onde (equipamento/TAG/área), quando (em 7/15/30/60 dias), quem (responsável e técnicos cadastrados), como e quanto. No **PDCA**, sugere problema, planejar (meta e causas), executar, verificar (antes × depois em 30/60/90 dias), agir (padronizar ou novo ciclo) e resultado. É a mesma base local de regras do FMEA, sem API, nuvem ou envio de dados; o interruptor **Assistente de sugestões (teste)** em Configurações desliga tudo (FMEA e Análises) e volta ao formulário original, sem apagar nem alterar dados. Confira cada sugestão antes de salvar.
- As análises ficam salvas neste navegador/aparelho, ligadas ao login, entram no backup completo e voltam na restauração (juntando, sem duplicar pelo identificador).
- Criar, editar ou excluir análise chama o aviso de dados novos para backup.

### Cuidados

- O Word baixado é uma cópia para revisão do gestor: alterações feitas nele não voltam sozinhas para o app; depois da revisão, ajuste a análise no app e mude o status.
- Baixar todas dispara vários downloads seguidos: se o navegador perguntar, permita vários downloads do site.

## Mapa de 52 Semanas {#mapa52}

**Para que serve:** Mostrar o ano inteiro das preventivas, semana a semana, e gerar o PDF por equipe.

### Como usar

1. Cole coluna por coluna, uma linha por plano: Manutenção, Equipamento, Descrição do plano, FT, Equipe e Data da última manutenção.
2. Confira se todas as colunas têm o mesmo número de linhas; o app avisa qual ficou diferente.
3. Se as datas estiverem em outra planilha, use Alinhar datas: cole Plano e Data na ordem que estiverem e clique em Alinhar datas.
4. Digite o ano do mapa, escolha a equipe da prévia (Mecânica, Elétrica ou Todas) e clique em Gerar mapa.
5. Baixe PDF Mecânica ou PDF Elétrica. Limpar apaga as colunas principais.

### Regras importantes

- No Mapa entram só planos em dias: data da última manutenção + FT, repetindo até cobrir o ano. Plano em horas/horímetro fica listado no aviso e fora do mapa, sem projetar como dias. Use os códigos de plano do seu cadastro (ex.: PM-001 para preventiva, INS-001 para inspeção).
- Mecânica é azul e Elétrica é laranja, na prévia e nos PDFs; cada PDF explica a cor da equipe.
- No alinhamento, o app pega a data mais recente de cada plano e preenche a coluna de datas na ordem da lista principal, avisando os planos sem data. Data digitada manualmente na coluna principal dispensa o alinhamento.
- Plano sem data ou sem FT não trava a geração: ele fica fora do mapa e é listado no aviso.
- As colunas coladas ficam salvas neste navegador e entram no backup completo.

### Cuidados

- Coluna desalinhada gera plano com dado do vizinho: confira as contagens antes de gerar.
- Alinhar datas sobrescreve a coluna de datas dos planos encontrados; plano não encontrado mantém o que estava na coluna.

## Indicadores {#indicadores}

**Para que serve:** Calcular MTBF, MTTR, disponibilidade e os demais indicadores, salvar no histórico e atualizar o Dashboard.

### Como usar

1. Jeito rápido: copie a tabela da última página do PDF do Dashboard Executivo, cole na caixa do topo e clique em Preencher, calcular e salvar. Também aceita texto simples rotulado, um rótulo por linha (ex.: `Equipamento: PRENSA`, `Tempo de Operação: 720:00`, `Paradas: 4`, `Tempo de Reparo: 8:00` — “Paradas” vale para MTBF e MTTR). **Trava:** se faltar ou estiver zerado algum campo essencial (Tempo de Operação, Paradas MTBF, Tempo de Reparo, Paradas MTTR), o app avisa, **não calcula e não salva** nada no Histórico/Dashboard, para não entrar cálculo vazio.
2. Confira os campos e preencha Custo de Manutenção e Valor do Ativo na mão, se quiser o CPMV; eles não vêm da colagem.
3. Jeito manual: preencha equipamento, data e os blocos Tempo e Falhas, Custo e Equipamentos, Programação de OS e Backlog. Não precisa preencher tudo: cada indicador calcula com os campos dele.
4. Clique em Calcular. O resultado aparece na tela, salva no Histórico e atualiza os cards do Dashboard.
5. No menu **Saída ▾** da barra superior ficam **Baixar PDF** (relatório de indicadores, depois de calcular) e **Exportar CSV** (histórico de métricas do período) — sempre visíveis; sem cálculo salvo, o PDF avisa para calcular antes. Novo Cálculo limpa o formulário.

### Regras importantes

- Fórmulas: MTBF = Tempo de Operação ÷ Paradas; MTTR = Tempo de Reparo ÷ Paradas; Confiabilidade = e^(-t/MTBF) × 100; Disponibilidade = MTBF ÷ (MTBF + MTTR) × 100; CPMV = Custo ÷ Valor do Ativo × 100; FMP = Preventiva Realizada ÷ Programada × 100; Cumprimento = HH Executadas ÷ HH Planejadas × 100; Backlog = Carga Horária Total ÷ Capacidade Disponível, em semanas; Taxa de Atraso = OS Atrasadas ÷ Total de OS × 100.
- Tempos aceitam 49 min, 17:34 ou 17h34 e são mostrados na regra: abaixo de 60 em minutos; de 60 em diante em horas:minutos. HH também aceita esse formato.
- Colar o mesmo equipamento e a mesma data atualiza o registro daquele período, sem duplicar. Cálculo manual repetido cria outro registro.
- Meta de Disponibilidade mostrada no Dashboard: 85%. Backlog de referência citado na documentação antiga: entre 2 e 4 semanas.

### Cuidados

- Valor negativo é bloqueado e campo vazio simplesmente não gera aquele indicador.
- O CSV baixa todo o histórico de métricas, não só o cálculo da tela.

## Histórico {#historico}

**Para que serve:** Consultar os cálculos de indicadores já salvos.

### Como usar

1. Filtre por equipamento e/ou data; a lista atualiza ao digitar/escolher.
2. No ícone do olho, abra o cálculo em Indicadores para ver o resultado.
3. No ícone da lixeira, exclua um cálculo.
4. Arquivo e Limpeza ficam logo depois do título Histórico, como nas outras telas. Exportar baixa o histórico em JSON; Importar lê um JSON de histórico e junta com o atual; Limpar apaga todo o histórico, com confirmação.

### Regras importantes

- Cada registro guarda equipamento, data de referência, observações, resultados e o momento do cálculo.
- Na importação, registro com o mesmo identificador é atualizado e os demais são acrescentados; arquivo inválido preserva o histórico atual.
- Este histórico é só dos cálculos de indicadores; o histórico de ordens de cada equipamento fica na ficha em Equipamentos.

### Cuidados

- Limpar apaga todos os cálculos e zera os cards do Dashboard. Faça backup antes.

## Configurações e Importação {#config}

**Para que serve:** Ver o usuário, cuidar do backup completo, importar a planilha que alimenta o sistema e limpar dados quando necessário. A tela é uma grade limpa de seis cards escuros do mesmo tamanho, três por linha, no modelo: linha azul no topo, ícone grande centralizado com o título centralizado embaixo — bonequinho em Usuário Atual, chave de boca em Código de corretiva, setas de atualizar em Atualização do app, disquete em Backup completo, planilha em Importar e exportar planilha e vassoura em Dados e limpeza — sem números nos cards e com os botões coloridos dentro de cada card, no rodapé; em tela estreita, dois por linha e, no celular, um por linha. A busca de equipamento do topo não aparece nesta tela.

### Como usar

1. Confira o Usuário Atual e os totais de registros e anotações. Em **Código de corretiva**, defina o código que identifica ordem corretiva no campo Plano (padrão genérico CORR): digite o código usado na sua empresa e clique em Salvar código — ele fica só neste aparelho e no backup completo, nunca no código público do app. Ordens antigas mantêm o plano já gravado. Em **Atualização do app**, o botão **Atualizar app** força a versão mais recente sem apagar dados, caso o aviso automático não apareça. No card Código de corretiva fica também o interruptor **Assistente de sugestões (teste)**, ligado por padrão: ele mostra os chips de sugestão ao clicar nos campos do FMEA e das Análises PCM (5 Porquês, Espinha de Peixe, 5W2H e PDCA) e o botão **Sugestões** do FMEA, com regras locais e sem nuvem; desligar esconde chips, botão e painel e mantém todos os dados intactos.
2. Em Backup completo, escolha o lembrete por tempo: 1 dia, 7 dias, 15 dias ou Desligado. O padrão é 7 dias. No mesmo card fica o **popup diário de backup**: ligado por padrão às **16:50** (horário do aparelho) — todo dia nesse horário, se o app estiver aberto e ainda não tiver sido feito backup naquele dia (manual ou automático, o de importar/zerar também conta), aparece o popup **Hora do backup** com **Fazer backup agora**, **Lembrar depois (30 min)** e **Hoje não**; abrir o app depois do horário, sem backup de hoje, também mostra uma vez. Fechar no X, com Esc ou clicando fora vale como “Hoje não” (dispensa só hoje, sem travar o uso). Para mudar, desmarque **Popup diário de backup** ou digite o **Horário do popup** no card no formato **HH:MM** (só números; os dois-pontos entram sozinhos, sem abrir o relógio do aparelho) e toque em **Confirmar horário**, logo abaixo do campo (o app avisa “Horário salvo” com o horário escolhido e só aceita de 00:00 a 23:59); a mudança vale já no mesmo dia: se o horário confirmado já passou ou é agora e ainda não houve backup hoje, o popup aparece imediatamente ao confirmar, independente de dispensa ou adiamento anteriores; se o horário ainda vai chegar, o app agenda a exibição para aquele minuto exato (e confere a cada 5 segundos e ao voltar para a aba). No card ficam só os controles e, quando a pasta já foi escolhida, o nome curto dela.
3. Clique em Fazer backup agora: o arquivo sai com dia e hora no nome (backup-pcm-AAAA-MM-DD-HHMM.json, ex.: backup-pcm-2026-12-26-0118.json), para um backup não sobrepor o outro — e, se dois caírem no mesmo minuto na mesma pasta, o segundo ganha sufixo -2. No computador (Chrome/Edge), na primeira vez o app pergunta em qual pasta salvar e lembra dela neste aparelho (o card mostra a pasta escolhida): os próximos salvam direto nela, sem cair em Downloads; o botão Escolher pasta dos arquivos troca a pasta quando quiser, e se o navegador pedir permissão de novo ao reabrir, é só confirmar uma vez. Cancelar a escolha da pasta não trava nada: o arquivo baixa do jeito normal. No celular/tablet, onde o navegador não deixa escolher pasta, os arquivos continuam baixando para a pasta de downloads do aparelho. Guarde fora do aparelho. Vale também para o backup automático antes de importar planilha e de zerar o app: ele salva na mesma pasta lembrada e a tela mostra onde salvou. E vale para **todos os arquivos que baixam do app** — planilha modelo, dados atuais e planilha completa, Excel/PDF da Programação do Dia e da semana, PDF da ordem, do relatório do período, dos indicadores e do Mapa 52 Semanas, CSVs (equipamentos, técnicos, planos, ordens, programação semanal, itens/lista de compra, métricas), histórico JSON, Word das análises, código Python do Dashboard Executivo e anexo da ordem (botão Baixar anexo): todos salvam na mesma pasta lembrada e ganham dia e hora no nome (nome repetido na mesma pasta ganha sufixo -2, -3...), para um arquivo não sobrepor o outro.
4. Para voltar os dados, clique em Restaurar backup, escolha o arquivo JSON e decida: JUNTAR com os dados atuais ou Substituir todos. Para analisar um período grande juntando backups guardados de meses diferentes, clique em **Mesclar backups** e escolha 2 ou mais arquivos JSON de uma vez: o app mostra a prévia (novos, atualizados, duplicados iguais e conflitos por cadastro, com o total depois) sem gravar nada. Mesclar nunca apaga o que já está no aparelho; registro repetido (mesmo número de ordem, TAG ou código) fica com a versão mais recente, pela data de atualização do registro ou pela data em que o backup foi gerado. A prévia avisa o espaço estimado depois da mescla — o navegador guarda cerca de 4 a 5 milhões de caracteres, e foto anexada ocupa muito — e, ao confirmar em Mesclar agora, o app primeiro baixa o backup automático dos dados atuais e só depois grava; se não couber, nada é alterado. Depois, use o seletor de período no topo (vários meses ou Todos os meses) para analisar o período junto.
5. Importar planilha: clique em Baixar planilha modelo e guarde o arquivo pcm-pro-planilha-modelo-importacao.xlsx no seu aparelho. Ele tem as abas Instruções, Equipamentos, Sobressalentes, Planos e Ordens (opcional, para ordens abertas/planejadas), cada uma com as colunas certas e 2 linhas de exemplo. Na aba Equipamentos, a criticidade vai só na coluna **Criticidade (A/B/C)** — as colunas Crit. Segurança/Produção/Qualidade/Custo/Reserva e Criticidade manual saíram das planilhas (modelo, dados atuais, planilha completa e CSV de equipamentos); a matriz de 5 perguntas continua no cadastro do equipamento dentro do app, e planilha antiga com essas colunas continua sendo aceita na importação. A mesma planilha modelo também fica guardada junto da cópia do projeto.
6. Preencha no Excel as abas que quiser (não precisa preencher todas), apague as linhas de exemplo e salve. Datas em dd/mm/aaaa, números com vírgula (2,5) e equipe Mecânica/Elétrica com ou sem acento são aceitos. Tarefas/checklist e peças separam os itens por |; peça vai como código x quantidade.
7. Clique em Subir planilha preenchida (.xlsx ou .csv de uma aba do modelo) e confira a prévia: quantos registros são novos, quantos atualizam os existentes, quais linhas têm erro e **de quais meses são os registros** (ordens pela data prevista/abertura e planos pela próxima manutenção), com aviso se houver ordens fora do período selecionado — elas entram normalmente, mas só aparecem nas telas de ordens ao selecionar aqueles meses; os planos são cadastro e aparecem na tela de Planos em qualquer período, mesmo sem data da última manutenção. Nada é gravado na prévia.
8. Confirmando, o app primeiro baixa o backup completo dos dados atuais e depois grava. Guarde esse backup: é ele que permite voltar atrás.
9. Limpar itens só catálogo: em Dados e limpeza, **Remover itens só catálogo (não)** mostra quantos são removíveis, pede confirmação, baixa o backup completo antes e remove só os não sem movimentação nem vínculo em ordem/plano, preservando os SIM e os não com movimentação/vínculo (a confirmação avisa quantos). Do Excel só sobe quem está SIM; não é ignorado e contado na prévia.
10. Começar do zero (ex.: rotina real em 2027, sem dados de teste): em Dados e limpeza, **Zerar app para começar** baixa o backup completo automaticamente e abre a confirmação forte — digite **ZERAR** para liberar o botão final. Apaga tudo deste usuário neste aparelho (ordens, planos, equipamentos, técnicos, itens/sobressalentes e movimentações, programação, análises PCM, indicadores/histórico, anotações, post-its e Mapa 52 Semanas), mantém o login aberto e volta o período ao mês atual. Cancelar não apaga nada. Depois, suba os dados atualizados pelo Excel em Subir planilha preenchida.
10. Revisar em lote (exportar → revisar → subir): clique em Exportar planilha com os dados atuais para baixar pcm-pro-dados-AAAA-MM-DD.xlsx com os cadastros de agora — Equipamentos, Sobressalentes e Planos completos (cadastros-base, independente do período do topo) e Ordens abertas/planejadas **só do período selecionado no topo** (com número externo e número interno, para atualizar sem duplicar), sem linhas de exemplo. Para exportar ordens de outro mês, troque o período e exporte de novo. Revise no Excel, salve e suba o arquivo de volta em Subir planilha preenchida: a prévia mostra só atualizações, zero novos e nada duplica; tarefa de checklist já marcada continua marcada. Poucos planos, altere direto no app; muitos, revise no Excel.
11. Planilha completa (tudo do app): clique em **Baixar planilha completa (tudo do app)** para baixar pcm-pro-planilha-completa-AAAA-MM-DD.xlsx com **tudo** que está salvo no app, uma aba por parte e **sem filtro de período**: Instruções (resumo com as contagens), Equipamentos, Sobressalentes e Itens, Movimentações Estoque, Planos, Ordens (todas, inclusive concluídas, encerradas e canceladas, com técnicos apontados e horas, checklist, itens vinculados e lista de anexos), Apontamentos Técnicos (uma linha por técnico em cada atividade), Técnicos, Programação Semanal (HH disponível padrão e por data), Programação do Dia (histórico de dias salvos e o dia aberto), Anotações, Análises PCM, Indicadores salvos, Agenda PCM e Mapa 52 Semanas. Equipamento e TAG em colunas separadas, datas em dd/mm/aaaa e tempos na regra (abaixo de 60 em minutos; de 60 em diante em h:min, com a coluna em horas decimais ao lado para somar e filtrar). Serve para enxergar, conferir e guardar os dados fora do app — por exemplo, numa empresa sem software nenhum, depois de muito tempo de uso. Ela é de leitura/conferência: não substitui o backup completo (JSON), que é o arquivo de restaurar, não leva senha/login nem o conteúdo dos anexos, e para revisar cadastro e subir de volta o caminho continua sendo Exportar dados atuais.

### Regras importantes

- O backup completo leva equipamentos, planos, ordens, técnicos, sobressalentes e movimentações de estoque, HH disponível da Programação Semanal, histórico da Programação do Dia (dias salvos), anotações, histórico de indicadores, análises PCM e colunas do Mapa 52 Semanas deste usuário.
- Aviso de dados novos: ao criar, editar ou excluir técnicos, importar equipamentos, planos, ordens e sobressalentes, movimentar estoque, salvar indicadores, remarcar na Programação ou mexer no Mapa, aparece o banner no topo com Fazer backup agora e Lembrar amanhã, sem esperar o prazo do lembrete.
- Lembrar amanhã adia o aviso até o dia seguinte, para este usuário neste aparelho: no mesmo dia ele não volta ao trocar de tela, recarregar ou mexer em dados; no dia seguinte, o lembrete configurado e o último backup voltam a mandar. Fazer o backup limpa o aviso. O aviso de dados novos aparece mesmo com o lembrete por tempo desligado.
- Popup diário de backup: o app registra o último backup feito (manual ou automático — importar planilha e zerar também registram, com a origem) e só mostra o popup se hoje ainda não houver backup. “Lembrar depois” volta em 30 minutos; “Hoje não” dispensa só hoje e amanhã o popup volta no horário configurado. Fazer o backup limpa adiamento e dispensa do dia. A configuração (ligado/desligado e horário, padrão ligado às 16:50) fica por usuário neste aparelho.
- Restaurar juntando não duplica equipamento de mesmo TAG + Nome (TAG repetida com nome diferente entra) nem plano de mesmo código + TAG + Nome.
- Exportar todos os dados baixa somente o histórico de indicadores em JSON; para levar tudo, use o backup completo.
- Importar nunca apaga o que já existe: só adiciona ou atualiza — equipamento por TAG + Nome (TAG pode repetir), plano por código + TAG + Nome, peça pelo código e ordem pelo número externo ou pelo número interno (PCM Pro). Na aba Ordens, a coluna Número da ordem (externo) é opcional (cabeçalhos antigos numero/om/ordem também são aceitos e caem nela): preenchida, o valor fica como número externo da ordem e reimportar o mesmo número atualiza sem duplicar (número externo repetido no arquivo é erro de linha); vazia, a ordem vive só pelo número interno OM-ano-0001, sempre gerado pelo app. A planilha exportada traz as duas colunas (externo e interno) para a revisão em lote atualizar sem duplicar. Célula vazia na planilha não apaga o que já está cadastrado.
- Linha de exemplo esquecida na planilha (começa com EXEMPLO) é ignorada e avisada na prévia. Linha com erro (mesmo TAG + Nome repetido no arquivo, TAG repetida sem Nome, FT vazio, data ou equipe inválida) não entra; as demais importam normalmente.
- Estoque de peça que muda na importação gera movimentação de ajuste no histórico da peça; peça nova com estoque gera a entrada inicial.
- Depois de importar, o aviso de dados novos chama o backup de novo: confira os cadastros e faça o backup com os dados já importados.
- A planilha exportada não se atualiza sozinha: se alterar algo no app depois de exportar, exporte de novo antes de revisar, para não subir uma versão velha por cima. Linha apagada da planilha não exclui o cadastro no app. O backup completo (JSON) continua sendo a cópia de segurança de tudo; a planilha é para revisar cadastro.

### Cuidados

- Os dados ficam só neste navegador/aparelho: limpar dados do navegador, desinstalar apagando os dados ou trocar de aparelho sem backup apaga tudo.
- Limpar todo o histórico e Limpar todas as anotações não têm volta pelo app. Faça backup antes.
- Zerar app para começar apaga tudo (cadastros inclusive) e só volta restaurando o backup completo baixado automaticamente antes da confirmação — guarde esse arquivo fora do aparelho.

## Documentação {#documentacao}

**Para que serve:** Esta tela: como o sistema funciona, tela por tela, para não perder nem esquecer.

### Como usar

1. Use o índice no topo para pular direto para a tela procurada.
2. Use a busca por palavra-chave: ela procura no texto inteiro das seções (título e conteúdo), sem acento e sem diferenciar maiúsculas — por exemplo, “backlog” mostra só as seções que falam de backlog, com o termo destacado em amarelo; “dashboard” continua achando pelo título. O índice acompanha o filtro e limpar a busca volta a mostrar tudo. A busca de equipamento do topo não aparece nesta tela, e o bloco “Visão geral” saiu da tela: as regras gerais dele (fluxo do dia a dia, tempos, maiúsculas, cores Mecânica/Elétrica, período de trabalho, data digitada e organização das telas) estão nas seções das telas (Login, Dashboard, Ordens, Planos/Programação/Mapa e Documentação) e continuam na Visão geral deste arquivo.
3. Cada tela explica para que serve, como usar, as regras importantes e os cuidados.

### Regras importantes

- A documentação descreve o que existe hoje no app; função nova entra aqui quando for publicada.
- O mesmo conteúdo fica guardado em arquivo Markdown fora do app, junto da cópia do projeto.

### Cuidados

- Se uma tela mudar e a documentação não acompanhar, vale o comportamento da tela; avise para atualizar aqui.

## Agenda PCM {#agenda}

**Para que serve:** A rotina semanal padrão do PCM, de segunda a sexta, com horários e códigos ideais de cada bloco. A busca de equipamento do topo não aparece nesta tela.

### Como usar

1. Abra a tela e siga o dia da semana: cada bloco mostra horário, tarefa e a descrição do que fazer.
2. Os “Códigos ideais” de cada bloco apontam os números da tela Códigos Python para aquela tarefa.
3. Segunda concentra revisão da semana anterior, fechamento dos indicadores e entrega da programação; os outros dias mantêm revisão, base atualizada, preventivas, materiais, prioridades, consolidação da parada e entrega da programação.

### Regras importantes

- É uma agenda de referência fixa da rotina CLT: não é editável na tela e não gera ordem nem compromisso sozinha.
- A entrega da programação aos mecânicos e eletricista está prevista uma hora antes da parada da fábrica, antecipando na sexta.

### Cuidados

- Não confunda com a Programação Semanal: a Agenda é a rotina do PCM; a Programação é onde as ordens da semana são distribuídas por dia e equipe.

## Códigos Python {#codigos}

**Para que serve:** Biblioteca de 38 códigos Python prontos para analisar a planilha do sistema externo e fechar o PCM.

### Como usar

1. Use a busca por palavra-chave no topo da tela (igual à da Documentação): ela procura no título, na descrição, no código e no resultado de cada código, sem acento e sem diferenciar maiúsculas — ex.: “backlog” ou “pandas” mostra só os códigos que contêm a palavra, com o termo destacado; limpar a busca volta a mostrar todos. A busca de equipamento do topo não aparece nesta tela.
2. Ache o código pelo tema: conferência da planilha do sistema externo, consulta de OMs por equipamento, controle de HH e cumprimento, backlog e carteira pendente, planos preventivos/equipes/planejadores, indicadores de falha, resumo gerencial, gráficos e salvar Excel/enviar resultados.
3. Leia a descrição e o resultado esperado de cada código.
4. Selecione e copie o código da tela e rode fora do app, no seu Python, sobre a planilha exportada, em geral Pasta2.xlsx, aba HH.
5. Ajuste nome do arquivo, aba e colunas se a sua exportação vier diferente.

### Regras importantes

- Os códigos são de consulta e análise: eles leem a planilha e mostram resultado; não alteram o sistema externo nem os dados do PCM Pro.
- Os números em “Resultado” são exemplos da base usada quando o código foi montado; na sua planilha, o valor muda.
- A Agenda PCM indica, em cada bloco do dia, quais códigos usar.

### Cuidados

- Rode primeiro os códigos de conferência da planilha; base com equipe ou data errada contamina todos os cálculos seguintes.

## Dashboard Executivo {#dashboard-executivo}

**Para que serve:** O código Python que gera o relatório executivo em PDF a partir da planilha de HH. A busca de equipamento do topo não aparece nesta tela, que abre direto nos botões Copiar código/Baixar .py e no código.

### Como usar

1. Clique em Baixar .py para baixar dashboard_executivo_pcm.py, ou em Copiar código para colar num arquivo seu.
2. Coloque a planilha Pasta1.xlsx, aba HH, na mesma pasta do script.
3. Instale os requisitos uma vez: pip install pandas openpyxl matplotlib reportlab.
4. Rode o script fora do app; ele gera PCM_Relatorio_Executivo.pdf, com KPIs, backlog, aderência, eficiência, MTBF, MTTR, disponibilidade, gráficos e tabelas.
5. Copie a tabela da última página do PDF e cole em Indicadores, no botão Preencher, calcular e salvar.

### Regras importantes

- A última página do PDF traz os valores prontos para os Indicadores; Custo de Manutenção e Valor do Ativo continuam manuais.
- No código, a capacidade semanal e a base de 720 horas de operação são configurações ajustáveis conforme a equipe e o período.
- A estrutura do PDF é a aprovada: acréscimos só no final, sem importação automática por ora.

### Cuidados

- Quando o app atualizar, baixe o .py de novo para usar a versão final.
- Se faltar coluna na aba HH, o script avisa quais colunas não encontrou; confira a exportação antes de mexer no código.
