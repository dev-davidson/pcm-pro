function dataLocalISO(d=new Date()){const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}

// ==================== TEXTO EM MAIÚSCULAS ====================
// Pedido de Davidson (21/12/2026): tudo que for escrito no app aparece
// e salva em MAIÚSCULAS — ordens, planos, equipamentos, técnicos,
// itens/narrativa, análises, anotações e Mapa 52, inclusive dados já
// existentes (a leitura já devolve em maiúsculas) e importação por
// planilha (grava pela mesma porta). Não mexe no que quebraria:
// login/senha/e-mail/URL, datas/números, IDs, anexo em base64
// (dataUrl é sensível a maiúscula/minúscula) e valores canônicos que
// o app compara por dentro (status, tipo, equipe, criticidade,
// prioridade, causa da lista fechada) — esses aparecem em maiúsculas
// na tela/exportações pelo CSS e pelas exportações, sem mudar o valor
// guardado. Códigos Python/Dashboard Executivo não são texto do PCM.
function maiusculasTexto(v){ return String(v ?? '').toLocaleUpperCase('pt-BR'); }
const CAMPOS_SEM_MAIUSCULAS=new Set(['id','status','tipo','equipe','criticidade','critSeguranca','critProducao','critQualidade','critCusto','critReserva','criticidadeManual','prioridade','urgencia','causa','data','hora','prazo','quando','email','e-mail','senha','password','url','href','dataUrl','resultados','timestamp','usuario','app','versao','mime','mimeType','extensao']);
function campoProtegidoMaiusculas(campo){
  const c=String(campo||'');
  return CAMPOS_SEM_MAIUSCULAS.has(c)||/Id$/.test(c)||/data|Data|Em$|inicio|Inicio|termino|Termino/.test(c);
}
function dadosEmMaiusculas(valor,campo){
  // Sem reconstruir o que já está em maiúsculas: com dezenas de
  // milhares de ordens, remontar cada objeto a cada salvamento
  // travava o clique. O resultado é o mesmo; só muda a referência
  // quando nada precisou mudar.
  if(typeof valor==='string'){
    if(campoProtegidoMaiusculas(campo))return valor;
    if(!/[a-zà-öø-ÿ]/.test(valor))return valor;
    if(/^(data:|https?:\/\/|mailto:)/i.test(valor.trim()))return valor;
    if(/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2})?/.test(valor.trim()))return valor;
    return maiusculasTexto(valor);
  }
  if(Array.isArray(valor)){
    let mudou=false;
    const saida=valor.map(v=>{const n=dadosEmMaiusculas(v,campo);if(n!==v)mudou=true;return n;});
    return mudou?saida:valor;
  }
  if(valor&&typeof valor==='object'){
    if(campo==='resultados')return valor;
    let mudou=false; const saida={};
    Object.entries(valor).forEach(([k,v])=>{const n=dadosEmMaiusculas(v,k);if(n!==v)mudou=true;saida[k]=n;});
    return mudou?saida:valor;
  }
  return valor;
}
function csvEmMaiusculas(csv){ return maiusculasTexto(csv); }
function campoDigitacaoMaiusculas(el){
  if(!el||(el.tagName!=='INPUT'&&el.tagName!=='TEXTAREA'))return false;
  if(el.id==='login-usuario'||el.id==='login-senha')return false;
  if(el.dataset&&el.dataset.semMaiusculas)return false;
  if(el.classList&&el.classList.contains('mascara-data'))return false;
  const tipo=String(el.type||'text').toLowerCase();
  if(['password','email','url','date','datetime-local','time','month','week','number','file','color','range','checkbox','radio','hidden','submit','button','reset','image'].includes(tipo))return false;
  const nome=String(el.name||'').toLowerCase();
  if(['email','e-mail','senha','password','url'].includes(nome))return false;
  if(el.closest&&el.closest('.codigo-python,pre,code'))return false;
  return true;
}
let maiusculasDigitacaoPronto=false;
function iniciarMaiusculasDigitacao(){
  if(maiusculasDigitacaoPronto||typeof document==='undefined')return;
  maiusculasDigitacaoPronto=true;
  // Captura: transforma antes dos outros ouvintes lerem o valor
  // (busca, sugestões de técnico, HH automática etc.).
  document.addEventListener('input',evento=>{
    const el=evento.target;
    if(!campoDigitacaoMaiusculas(el))return;
    const maiusculo=maiusculasTexto(el.value);
    if(maiusculo===el.value)return;
    const ini=el.selectionStart,fim=el.selectionEnd;
    el.value=maiusculo;
    if(ini!=null&&typeof el.setSelectionRange==='function'){
      try{el.setSelectionRange(ini,fim);}catch(e){}
    }
  },true);
}
if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciarMaiusculasDigitacao);
  else iniciarMaiusculasDigitacao();
}

// ==================== MÁSCARA DE DATA (DD/MM/AAAA) ====================
// O PCM digita só os números: 20122026 vira 20/12/2026, com a barra
// entrando sozinha depois do dia e do mês. Vale para todo campo de data
// (e data/hora) digitável do app. Por baixo, o campo original continua
// guardando a data no formato ISO (AAAA-MM-DD), então datas já salvas,
// formulários, filtros e a Programação não mudam. Colar data pronta
// (20/12/2026 ou 2026-12-20) também funciona; apagar não trava na barra.
// As colunas de colar do Mapa 52 (várias datas, uma por linha) e o seletor
// de mês do relatório ficam como estão, porque não são digitação de uma
// data só.
function mascaraDataDigitosDeTexto(texto,comHora){
  const bruto=String(texto??'').trim();
  const iso=bruto.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  let digitos;
  if(iso) digitos=iso[3]+iso[2]+iso[1]+(comHora?(iso[4]||'')+(iso[5]||''):'');
  else digitos=bruto.replace(/\D/g,'');
  return digitos.slice(0,comHora?12:8);
}
function formatarMascaraData(digitos,comHora,semSeparadorFinal){
  const d=String(digitos||'').replace(/\D/g,'').slice(0,comHora?12:8);
  if(!d) return '';
  let saida=d.slice(0,2);
  if(d.length>2) saida+='/'+d.slice(2,4);
  else if(d.length===2&&!semSeparadorFinal) saida+='/';
  if(d.length>4) saida+='/'+d.slice(4,8);
  else if(d.length===4&&!semSeparadorFinal) saida+='/';
  if(comHora){
    if(d.length>8) saida+=' '+d.slice(8,10);
    else if(d.length===8&&!semSeparadorFinal) saida+=' ';
    if(d.length>10) saida+=':'+d.slice(10,12);
    else if(d.length===10&&!semSeparadorFinal) saida+=':';
  }
  return saida;
}
function mascaraDataParaISO(texto,comHora){
  const d=mascaraDataDigitosDeTexto(texto,comHora);
  if(d.length<(comHora?12:8)) return '';
  const dia=+d.slice(0,2), mes=+d.slice(2,4), ano=+d.slice(4,8);
  const data=new Date(ano,mes-1,dia);
  if(data.getFullYear()!==ano||data.getMonth()!==mes-1||data.getDate()!==dia) return '';
  const iso=`${d.slice(4,8)}-${d.slice(2,4)}-${d.slice(0,2)}`;
  if(!comHora) return iso;
  const hora=+d.slice(8,10), minuto=+d.slice(10,12);
  if(hora>23||minuto>59) return '';
  return `${iso}T${d.slice(8,10)}:${d.slice(10,12)}`;
}
function isoParaMascaraData(iso,comHora){
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if(!m) return '';
  return `${m[3]}/${m[2]}/${m[1]}`+(comHora&&m[4]?` ${m[4]}:${m[5]}`:'');
}
function sincronizarCampoData(original,visivel,comHora,disparar){
  const iso=mascaraDataParaISO(visivel.value,comHora);
  const digitos=mascaraDataDigitosDeTexto(visivel.value,comHora);
  const completo=digitos.length>=(comHora?12:8);
  visivel.setCustomValidity(!digitos||iso?'':(completo
    ?(comHora?'Data ou hora inválida. Confira dia, mês, ano e hora.':'Data inválida. Confira dia, mês e ano.')
    :(comHora?'Digite a data e a hora completas: DD/MM/AAAA HH:MM.':'Digite a data completa: DD/MM/AAAA.')));
  if(original.value===iso) return;
  original.dataset.mascaraSincronizando='1';
  original.value=iso;
  delete original.dataset.mascaraSincronizando;
  // Só avisa quem escuta (ex.: remarcar na Programação) quando a data
  // ficou completa e válida, ou foi apagada de vez — nunca no meio da
  // digitação, para não remarcar/filtrar com data pela metade.
  if(disparar&&(iso||!digitos)){
    original.dispatchEvent(new Event('input',{bubbles:true}));
    original.dispatchEvent(new Event('change',{bubbles:true}));
  }
}
function prepararCampoData(original){
  if(!original||original.dataset.mascaraPreparada) return;
  const comHora=original.type==='datetime-local';
  if(original.type!=='date'&&!comHora) return;
  original.dataset.mascaraPreparada='1';
  const visivel=document.createElement('input');
  visivel.type='text';
  visivel.className='form-control mascara-data'+(original.classList.contains('pg-data')?' mascara-data-programacao':'');
  visivel.inputMode='numeric';
  visivel.autocomplete='off';
  visivel.maxLength=comHora?16:10;
  visivel.placeholder=comHora?'DD/MM/AAAA HH:MM':'DD/MM/AAAA';
  visivel.title=original.title||(comHora?'Digite a data e a hora: DD/MM/AAAA HH:MM':'Digite a data: DD/MM/AAAA');
  if(original.getAttribute('aria-label')) visivel.setAttribute('aria-label',original.getAttribute('aria-label'));
  if(original.required){ visivel.required=true; original.required=false; }
  visivel.value=isoParaMascaraData(original.value,comHora);
  visivel.dataset.mascaraAnterior=visivel.value;
  original.parentNode.insertBefore(visivel,original);
  original.type='hidden';
  // Se o app preencher a data por código (ex.: colar indicadores, abrir
  // registro do histórico), o campo visível acompanha na hora.
  const descritor=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');
  if(descritor&&descritor.get&&descritor.set){
    Object.defineProperty(original,'value',{
      configurable:true,enumerable:true,
      get(){ return descritor.get.call(this); },
      set(v){
        descritor.set.call(this,v);
        if(!this.dataset.mascaraSincronizando){
          visivel.value=isoParaMascaraData(descritor.get.call(this),comHora);
          visivel.dataset.mascaraAnterior=visivel.value;
          delete visivel.dataset.mascaraSemSeparador;
          visivel.setCustomValidity('');
        }
      }
    });
  }
  if(original.id){
    document.querySelectorAll(`label[for="${original.id}"]`).forEach(rotulo=>{
      rotulo.addEventListener('click',e=>{e.preventDefault();visivel.focus();});
    });
  }
  visivel.addEventListener('input',evento=>{
    const anterior=visivel.dataset.mascaraAnterior||'';
    const bruto=visivel.value;
    const cursor=visivel.selectionStart??bruto.length;
    const digitosAntesCursor=mascaraDataDigitosDeTexto(bruto.slice(0,cursor),comHora).length;
    const apagando=String(evento.inputType||'').startsWith('delete')||bruto.length<anterior.length;
    const digitos=mascaraDataDigitosDeTexto(bruto,comHora);
    // Apagar a barra que a máscara colocou não pode recolocá-la na hora
    // (senão o backspace trava): fica sem a barra final até digitar de novo.
    const apagouSeparador=apagando&&bruto===anterior.slice(0,-1)&&/[\/ :]/.test(anterior.slice(-1));
    if(apagouSeparador) visivel.dataset.mascaraSemSeparador=digitos;
    else if(!apagando) delete visivel.dataset.mascaraSemSeparador;
    const semSeparador=visivel.dataset.mascaraSemSeparador===digitos;
    const formatado=formatarMascaraData(digitos,comHora,semSeparador);
    visivel.value=formatado;
    visivel.dataset.mascaraAnterior=formatado;
    // Cursor volta para depois do mesmo dígito em que estava.
    let posicao=formatado.length, vistos=0;
    if(digitosAntesCursor<digitos.length){
      for(let i=0;i<formatado.length;i++){
        if(/\d/.test(formatado[i])) vistos++;
        if(vistos>=digitosAntesCursor){ posicao=i+1; break; }
      }
    }
    if(digitosAntesCursor===0) posicao=0;
    try{ visivel.setSelectionRange(posicao,posicao); }catch(e){}
    sincronizarCampoData(original,visivel,comHora,true);
  });
  visivel.addEventListener('blur',()=>{
    // Ao sair do campo, completa a barra final se a data estiver inteira
    // nos dígitos; data pela metade fica como está, com o aviso de erro.
    const digitos=mascaraDataDigitosDeTexto(visivel.value,comHora);
    if(digitos.length>=(comHora?12:8)){
      visivel.value=formatarMascaraData(digitos,comHora,false);
      visivel.dataset.mascaraAnterior=visivel.value;
    }
    sincronizarCampoData(original,visivel,comHora,true);
  });
}
function prepararCamposData(raiz){
  const base=raiz&&raiz.querySelectorAll?raiz:document;
  base.querySelectorAll('input[type="date"],input[type="datetime-local"]').forEach(prepararCampoData);
}
let observadorMascarasData=null;
function iniciarMascarasData(){
  prepararCamposData(document);
  if(observadorMascarasData||!document.body||typeof MutationObserver==='undefined') return;
  // Formulários são montados na hora (ordem, plano, análise, programação):
  // o observador prepara cada campo de data novo assim que ele entra na tela.
  observadorMascarasData=new MutationObserver(mudancas=>{
    mudancas.forEach(m=>m.addedNodes.forEach(no=>{
      if(no.nodeType!==1) return;
      if(no.matches&&no.matches('input[type="date"],input[type="datetime-local"]')) prepararCampoData(no);
      prepararCamposData(no);
    }));
  });
  observadorMascarasData.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',iniciarMascarasData);
else iniciarMascarasData();

let chartConfiabilidade = null;
let chartEficiencia = null;
let chartBacklog = null;
let usuarioAtual = '';
let anotacaoEditandoId = null;

// ==================== PERÍODO DE TRABALHO (mês selecionado) ====================
// Seletor global no topo do app: Davidson escolhe o mês que quer trabalhar
// e o app mostra só aquele mês; marcando vários meses, analisa os meses
// juntos; "Todos os meses" mostra tudo. Padrão: mês atual. A escolha fica
// lembrada neste aparelho (por usuário). Trocar o período NÃO apaga nada:
// só filtra exibição e cálculos. Cadastros-base sem mês (Equipamentos,
// Técnicos, Sobressalentes/Itens do sistema) continuam completos.
const PERIODO_MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const PERIODO_MESES_CURTOS=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
let periodoAnoPainel=null;
function periodoMesAtual(){ return dataLocalISO().slice(0,7); }
function periodoNormalizar(v){
  if(v&&v.todos) return {todos:true,meses:[]};
  const meses=[...new Set(((v&&v.meses)||[]).filter(m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(String(m))))].sort();
  return meses.length?{todos:false,meses}:{todos:false,meses:[periodoMesAtual()]};
}
function chavePeriodo(){ return `pcm_periodo_${usuarioAtual||'geral'}`; }
function lerPeriodoSelecionado(){
  try{
    const bruto=localStorage.getItem(chavePeriodo());
    if(bruto) return periodoNormalizar(JSON.parse(bruto));
  }catch(e){}
  return periodoNormalizar(null);
}
function salvarPeriodoSelecionado(periodo){
  const p=periodoNormalizar(periodo);
  try{ localStorage.setItem(chavePeriodo(),JSON.stringify(p)); }catch(e){}
  return p;
}
function periodoMesDeData(v){
  if(!v) return '';
  const txt=String(v).trim();
  let m=txt.match(/^(\d{4})-(\d{2})/);
  if(m) return `${m[1]}-${m[2]}`;
  m=txt.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if(m) return `${m[3]}-${m[2]}`;
  const d=new Date(txt);
  return Number.isNaN(d.getTime())?'':dataLocalISO(d).slice(0,7);
}
function periodoContemMes(mes,periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  return p.todos||p.meses.includes(mes);
}
function periodoContemData(v,periodo){
  const mes=periodoMesDeData(v);
  return !!mes&&periodoContemMes(mes,periodo);
}
function periodoRotuloMes(mes){
  const [ano,m]=String(mes||'').split('-');
  const nome=PERIODO_MESES[Number(m)-1];
  return nome?`${nome} de ${ano}`:String(mes||'');
}
function periodoRotuloMesCurto(mes){
  const [ano,m]=String(mes||'').split('-');
  const nome=PERIODO_MESES_CURTOS[Number(m)-1];
  return nome?`${nome}/${ano}`:String(mes||'');
}
function periodoRotulo(periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  if(p.todos) return 'Todos os meses';
  return p.meses.map(periodoRotuloMes).join(' + ');
}
function periodoRotuloCurto(periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  if(p.todos) return 'Todos os meses';
  if(p.meses.length===1) return periodoRotuloMes(p.meses[0]);
  return p.meses.map(periodoRotuloMesCurto).join(' + ');
}
// Mês de referência de cada registro operacional:
// ordem = data prevista (sem prevista, abertura); análise = data da
// análise; indicador = data do cálculo. Plano é cadastro-base: a tela
// de Planos mostra todos, sem corte do período (ver planosTelaDados).
function ordemMesReferencia(o){ return periodoMesDeData(o?.dataPrevista||o?.dataAbertura); }
function ordemNoPeriodo(o,periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  return p.todos||p.meses.includes(ordemMesReferencia(o));
}
function ordensNoPeriodo(lista,periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  return (lista||[]).filter(o=>ordemNoPeriodo(o,p));
}
function historicoMesReferencia(item){ return periodoMesDeData(item?.data||item?.timestamp); }
function historicoNoPeriodo(lista,periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  return (lista||[]).filter(item=>p.todos||p.meses.includes(historicoMesReferencia(item)));
}
function analisesNoPeriodo(lista,periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  return (lista||[]).filter(a=>p.todos||p.meses.includes(periodoMesDeData(a?.data)));
}
function atualizarBotaoPeriodo(){
  const rotulo=document.getElementById('periodo-rotulo');
  if(rotulo) rotulo.textContent=periodoRotuloCurto();
  const botao=document.getElementById('periodo-botao');
  if(botao) botao.title=`Período de trabalho: ${periodoRotulo()}. Clique para trocar o mês.`;
}
function renderizarPainelPeriodo(){
  const painel=document.getElementById('periodo-painel');
  if(!painel) return;
  const periodo=lerPeriodoSelecionado();
  if(!periodoAnoPainel){
    periodoAnoPainel=Number((periodo.meses[0]||periodoMesAtual()).slice(0,4))||new Date().getFullYear();
  }
  const ano=periodoAnoPainel;
  const mesAtual=periodoMesAtual();
  const botoes=PERIODO_MESES.map((nome,i)=>{
    const mes=`${ano}-${String(i+1).padStart(2,'0')}`;
    const sel=!periodo.todos&&periodo.meses.includes(mes);
    return `<button type="button" class="periodo-mes${sel?' selecionado':''}${mes===mesAtual?' atual':''}" aria-pressed="${sel}" title="${nome} de ${ano}${mes===mesAtual?' (mês atual)':''}" onclick="alternarMesPeriodo('${mes}')">${PERIODO_MESES_CURTOS[i]}</button>`;
  }).join('');
  painel.innerHTML=`
    <div class="periodo-painel-topo"><strong><i class="fas fa-calendar-days"></i> Mês de trabalho${infoIconeHTML('O app mostra só o período selecionado; marque vários meses para analisar juntos. Equipamentos, Planos, Técnicos e Sobressalentes/Itens são cadastros-base e continuam completos. Trocar o período não apaga dados.','Mês de trabalho')}</strong><button type="button" class="periodo-fechar" aria-label="Fechar seletor de período" onclick="fecharPainelPeriodo()">×</button></div>
    <div class="periodo-atalhos">
      <button type="button" class="periodo-atalho${!periodo.todos&&periodo.meses.length===1&&periodo.meses[0]===mesAtual?' ativo':''}" onclick="selecionarPeriodoMesAtual()">Mês atual</button>
      <button type="button" class="periodo-atalho${periodo.todos?' ativo':''}" onclick="selecionarPeriodoTodos()">Todos os meses</button>
    </div>
    <div class="periodo-ano">
      <button type="button" aria-label="Ano anterior" onclick="mudarAnoPainelPeriodo(-1)"><i class="fas fa-chevron-left"></i></button>
      <strong>${ano}</strong>
      <button type="button" aria-label="Próximo ano" onclick="mudarAnoPainelPeriodo(1)"><i class="fas fa-chevron-right"></i></button>
    </div>
    <div class="periodo-meses">${botoes}</div>
    <p class="periodo-selecionado-txt">Mostrando: <strong>${escapeHtml(periodoRotulo(periodo))}</strong></p>
`;
}
function alternarPainelPeriodo(){
  const painel=document.getElementById('periodo-painel');
  const botao=document.getElementById('periodo-botao');
  if(!painel) return;
  const abrir=painel.style.display==='none'||!painel.style.display;
  if(abrir){
    const periodo=lerPeriodoSelecionado();
    periodoAnoPainel=Number((periodo.meses[0]||periodoMesAtual()).slice(0,4))||new Date().getFullYear();
    renderizarPainelPeriodo();
    painel.style.display='';
  }else painel.style.display='none';
  if(botao) botao.setAttribute('aria-expanded',abrir?'true':'false');
}
function fecharPainelPeriodo(){
  const painel=document.getElementById('periodo-painel');
  if(painel) painel.style.display='none';
  const botao=document.getElementById('periodo-botao');
  if(botao) botao.setAttribute('aria-expanded','false');
}
function mudarAnoPainelPeriodo(delta){
  periodoAnoPainel=(periodoAnoPainel||new Date().getFullYear())+delta;
  renderizarPainelPeriodo();
}
function ajustarSemanaProgramacaoPeriodo(periodo){
  const p=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  if(p.todos||typeof progSegunda!=='function') return;
  // Programação abre na semana do período: mês atual = semana de hoje;
  // outro mês = primeira semana daquele mês.
  progInicioSemana=p.meses.includes(periodoMesAtual())
    ?progSegunda()
    :progSegunda(new Date(p.meses[0]+'-01T00:00:00'));
}
function aplicarPeriodo(periodo){
  const p=salvarPeriodoSelecionado(periodo);
  atualizarBotaoPeriodo();
  renderizarPainelPeriodo();
  ajustarSemanaProgramacaoPeriodo(p);
  if(typeof atualizarDashboard==='function') atualizarDashboard();
  if(typeof atualizarRetrabalhoIndicadores==='function') atualizarRetrabalhoIndicadores();
  if(typeof exibirHistorico==='function') exibirHistorico();
  if(typeof renderizarOrdens==='function') renderizarOrdens();
  if(typeof renderizarPlanos==='function') renderizarPlanos();
  if(typeof renderizarProgramacao==='function') renderizarProgramacao();
  if(typeof renderizarAnalises==='function') renderizarAnalises();
  if(typeof atualizarAlertaVencidas==='function') atualizarAlertaVencidas();
  return p;
}
function alternarMesPeriodo(mes){
  const periodo=lerPeriodoSelecionado();
  let meses=periodo.todos?[]:periodo.meses.slice();
  if(meses.includes(mes)){
    if(meses.length===1) return; // sempre pelo menos um mês (ou Todos)
    meses=meses.filter(m=>m!==mes);
  }else meses.push(mes);
  aplicarPeriodo({todos:false,meses});
}
function selecionarPeriodoMesAtual(){
  periodoAnoPainel=Number(periodoMesAtual().slice(0,4));
  aplicarPeriodo({todos:false,meses:[periodoMesAtual()]});
}
function selecionarPeriodoTodos(){
  aplicarPeriodo({todos:true,meses:[]});
}
let periodoListenersProntos=false;
function inicializarPeriodo(){
  atualizarBotaoPeriodo();
  ajustarSemanaProgramacaoPeriodo();
  if(periodoListenersProntos) return;
  periodoListenersProntos=true;
  document.addEventListener('click',(e)=>{
    const seletor=document.getElementById('periodo-seletor');
    if(seletor&&!seletor.contains(e.target)) fecharPainelPeriodo();
  });
  document.addEventListener('keydown',(e)=>{
    if(e.key==='Escape') fecharPainelPeriodo();
  });
}



// Leitura segura: evita que um JSON corrompido interrompa toda a aplicação.
// Cache validado pelo conteudo guardado: varias telas releem a mesma
// lista dezenas de vezes (ex.: Dashboard, Ordens e Equipamentos no
// mesmo clique) e cada leitura fazia parse do JSON inteiro + conversao
// para maiusculas de tudo, inclusive anexos — com 1.651 equipamentos e
// 641 ordens isso travava cada clique no tablet (27/12/2026). O cache
// guarda o parse enquanto o texto no aparelho for o mesmo; salvou ou
// mudou por fora, o texto muda e a proxima leitura le de novo. A copia
// rasa por leitura continua, para quem altera a lista nao mexer no cache.
const cacheLeituraLocal = new Map();
function copiaListaLocal(valor, bruto) {
const copia = valor.map(item => (item && typeof item === 'object' && !Array.isArray(item)) ? {...item} : item);
// Marca a versao dos dados na copia: indices derivados (por TAG etc.)
// reaproveitam enquanto a versao for a mesma, sem reler o aparelho.
try { Object.defineProperty(copia, '_pcmBruto', {value: bruto}); } catch (e) {}
return copia;
}
function lerListaLocalStorage(chave) {
try {
const bruto = localStorage.getItem(chave) || '[]';
const cache = cacheLeituraLocal.get(chave);
if (cache && cache.bruto === bruto) {
return copiaListaLocal(cache.valor, bruto);
}
const valor = JSON.parse(bruto);
const lista = Array.isArray(valor) ? dadosEmMaiusculas(valor) : [];
cacheLeituraLocal.set(chave, {bruto, valor: lista});
return copiaListaLocal(lista, bruto);
} catch (erro) {
console.warn(`Não foi possível ler ${chave}:`, erro);
return [];
}
}
// Lista grande (milhares de linhas) entra na tela em lotes: as primeiras
// linhas aparecem na hora do clique e o restante completa nos quadros
// seguintes, sem travar a tela montando tudo de uma vez. O resultado
// final é a mesma lista completa; uma nova busca/filtro cancela os
// lotes pendentes da renderização anterior.
function renderizarLinhasEmLotes(tbody, itens, montarLinha) {
const token = (tbody._loteToken || 0) + 1;
tbody._loteToken = token;
const PRIMEIRAS = 60, LOTE = 150;
tbody.innerHTML = itens.slice(0, PRIMEIRAS).map(montarLinha).join('');
let i = PRIMEIRAS;
const passo = () => {
if (tbody._loteToken !== token || i >= itens.length) return;
tbody.insertAdjacentHTML('beforeend', itens.slice(i, i + LOTE).map(montarLinha).join(''));
i += LOTE;
if (i < itens.length) requestAnimationFrame(passo);
};
if (i < itens.length) requestAnimationFrame(passo);
}

// Busca/filtro digitando: espera a digitação parar (180 ms) antes de
// redesenhar a lista — com milhares de registros, redesenhar a cada
// tecla travava o tablet. O resultado final é o mesmo filtro.
const rendersAgendados=new Map();
function agendarRenderizacao(chave,fn){
  clearTimeout(rendersAgendados.get(chave));
  rendersAgendados.set(chave,setTimeout(()=>{rendersAgendados.delete(chave);fn();},180));
}
function salvarLocalStorage(chave, valor) {
try {
localStorage.setItem(chave, JSON.stringify(dadosEmMaiusculas(valor)));
cacheLeituraLocal.delete(chave);
return true;
} catch (erro) {
console.error(`Falha ao salvar ${chave}:`, erro);
alert('Não foi possível salvar. Exporte uma cópia do histórico e verifique o espaço disponível no navegador.');
return false;
}
}

function registroHistoricoValido(item) {
return item && typeof item === 'object' &&
Number.isFinite(Number(item.id)) && typeof item.resultados === 'object' && item.resultados !== null && !Array.isArray(item.resultados) &&
(item.equipamento === undefined || typeof item.equipamento === 'string') &&
(item.data === undefined || typeof item.data === 'string');
}

function textoSeguro(valor) {
return escapeHtml(String(valor ?? ''));
}

// ==================== LOGIN ====================
function fazerLogin() {
const usuario = document.getElementById('login-usuario').value.trim();
const senha = document.getElementById('login-senha').value;
const erroDiv = document.getElementById('login-erro');

if (!usuario) {
erroDiv.style.display = 'block';
erroDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Digite seu nome';
return;
}

if (senha !== '12345') {
erroDiv.style.display = 'block';
erroDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Senha incorreta';
return;
}

usuarioAtual = usuario;
localStorage.setItem('pcm_usuario_atual', usuarioAtual);

const historicoExistente = localStorage.getItem(`historicoMetricas_${usuarioAtual}`);
const anotacoesExistentes = localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`);

if (!historicoExistente) {
salvarLocalStorage(`historicoMetricas_${usuarioAtual}`, []);
}
if (!anotacoesExistentes) {
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, []);
}

document.getElementById('tela-login').style.display = 'none';
document.getElementById('dashboard-principal').style.display = 'flex';
fecharMenusLaterais();

document.getElementById('nome-usuario-header').innerText = usuarioAtual;
document.getElementById('config-nome-usuario').innerText = usuarioAtual;
if(typeof preencherCodigoCorretivaConfig==='function')preencherCodigoCorretivaConfig();
if(typeof preencherRecomendacoesSegurancaConfig==='function')preencherRecomendacoesSegurancaConfig();
if(typeof preencherAssistenteSugestoesConfig==='function')preencherAssistenteSugestoesConfig();

inicializarPeriodo();
exibirHistorico();
atualizarDashboard();
carregarAnotacoes();
iniciarRelogio();
iniciarHeaderRelogio();
if(typeof atualizarBackupUI==='function')atualizarBackupUI();
if(typeof verificarPopupBackup==='function')verificarPopupBackup();
if(typeof agendarAjusteTopbar==='function')agendarAjusteTopbar();
}

function sair() {
if (!confirm('Deseja encerrar sua sessão? Seus históricos e anotações serão preservados neste navegador.')) return;
usuarioAtual = '';
fecharMenusLaterais();
if(typeof fecharPopupBackup==='function')fecharPopupBackup();
localStorage.removeItem('pcm_usuario_atual');
document.getElementById('tela-login').style.display = 'flex';
document.getElementById('dashboard-principal').style.display = 'none';
document.getElementById('login-usuario').value = '';
document.getElementById('login-senha').value = '';
document.getElementById('login-erro').style.display = 'none';
}

function verificarSessao() {
const usuarioSalvo = localStorage.getItem('pcm_usuario_atual');
if (usuarioSalvo) {
usuarioAtual = usuarioSalvo;

if (!localStorage.getItem(`historicoMetricas_${usuarioAtual}`)) {
salvarLocalStorage(`historicoMetricas_${usuarioAtual}`, []);
}
if (!localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`)) {
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, []);
}

document.getElementById('tela-login').style.display = 'none';
document.getElementById('dashboard-principal').style.display = 'flex';
fecharMenusLaterais();
document.getElementById('nome-usuario-header').innerText = usuarioAtual;
document.getElementById('config-nome-usuario').innerText = usuarioAtual;
if(typeof preencherCodigoCorretivaConfig==='function')preencherCodigoCorretivaConfig();
if(typeof preencherRecomendacoesSegurancaConfig==='function')preencherRecomendacoesSegurancaConfig();
if(typeof preencherAssistenteSugestoesConfig==='function')preencherAssistenteSugestoesConfig();

inicializarPeriodo();
exibirHistorico();
atualizarDashboard();
carregarAnotacoes();
iniciarRelogio();
iniciarHeaderRelogio();
if(typeof agendarAjusteTopbar==='function')agendarAjusteTopbar();
}
}

// ==================== RELÓGIO ====================
let intervaloRelogio = null;
let intervaloHeaderRelogio = null;
function iniciarRelogio() {
atualizarDataHora();
if (!intervaloRelogio) intervaloRelogio = setInterval(atualizarDataHora, 1000);
}

function iniciarHeaderRelogio() {
atualizarHeaderDataHora();
if (!intervaloHeaderRelogio) intervaloHeaderRelogio = setInterval(atualizarHeaderDataHora, 1000);
}

function atualizarDataHora() {
const agora = new Date();
const diasSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const diaSemana = diasSemana[agora.getDay()];
const dataFormatada = agora.toLocaleDateString('pt-BR');
const horaFormatada = agora.toLocaleTimeString('pt-BR');

const dataElement = document.getElementById('data-atual');
const horaElement = document.getElementById('hora-atual');

const chaveData = diaSemana + dataFormatada;
if (dataElement && dataElement._chaveData !== chaveData) {
dataElement._chaveData = chaveData;
dataElement.innerHTML = `<i class="fas fa-calendar-day"></i><strong>${diaSemana}</strong><span class="anotacoes-agora-data">${dataFormatada}</span>`;
}
if (horaElement && horaElement.textContent !== horaFormatada) horaElement.textContent = horaFormatada;
}

function atualizarHeaderDataHora() {
const agora = new Date();
const dataHoraFormatada = agora.toLocaleDateString('pt-BR') + ' ' + agora.toLocaleTimeString('pt-BR');
const headerElement = document.getElementById('header-data-hora');
if (headerElement && headerElement._texto !== dataHoraFormatada) {
headerElement._texto = dataHoraFormatada;
headerElement.innerHTML = `<i class="fas fa-calendar-alt"></i> ${dataHoraFormatada}`;
}
}

// ==================== ANOTAÇÕES ====================
function carregarAnotacoes() {
const anotacoes = lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
const lista = document.getElementById('anotacoes-list');
const totalAnotacoes = document.getElementById('total-anotacoes');

if (totalAnotacoes) totalAnotacoes.innerText = anotacoes.length;

if (anotacoes.length === 0) {
lista.innerHTML = '<div class="text-muted text-center p-4">Nenhuma anotação ainda. Adicione uma acima!</div>';
return;
}

const listaEqAnot=lerEquipamentos();
// Fila priorizada: abertas na frente, ordenadas por urgência x
// criticidade; concluídas vão para o fim, na ordem que estavam.
const abertasAnot=ordenarFilaPrioridade(anotacoes.filter(a=>!a.concluida),a=>anotacaoTagEfetiva(a,listaEqAnot),listaEqAnot);
const filaAnot=[...abertasAnot,...anotacoes.filter(a=>a.concluida)];
// Anos de anotações: mostra as primeiras da fila e o restante pelo
// botão, para a tela abrir leve sem esconder nenhuma.
const limiteAnot=window.__limiteAnotacoesRender||100;
const filaVisivel=filaAnot.slice(0,limiteAnot);
lista.innerHTML=filaVisivel.map(anotacao => `
<div class="anotacao-item ${anotacao.concluida ? 'concluida' : ''}" data-id="${anotacao.id}">
<div class="anotacao-texto">
${escapeHtml(anotacao.texto)}
<div class="anotacao-data">
${etiquetaPrioridadeHTML(anotacao,eqDaTag(anotacaoTagEfetiva(anotacao,listaEqAnot),listaEqAnot))}${anotacaoTagEfetiva(anotacao,listaEqAnot)?` <span class="eq-tag">${escapeHtml(anotacaoTagEfetiva(anotacao,listaEqAnot))}</span>`:''}
<i class="fas fa-clock"></i> ${textoSeguro(anotacao.data)} | ${textoSeguro(anotacao.hora)}
</div>
</div>
<div class="anotacao-acoes">
<button onclick="tacharAnotacao(${anotacao.id})" class="btn-tachar" title="${anotacao.concluida ? 'Desmarcar' : 'Marcar como concluído'}">
<i class="fas ${anotacao.concluida ? 'fa-undo' : 'fa-check'}"></i> ${anotacao.concluida ? 'Desfazer' : 'Concluir'}
</button>
<button data-editar-anotacao="${anotacao.id}" class="btn-alterar" title="Alterar">
<i class="fas fa-edit"></i> Alterar
</button>
<button onclick="excluirAnotacao(${anotacao.id})" class="btn-excluir" title="Excluir">
<i class="fas fa-trash"></i> Excluir
</button>
</div>
</div>
`).join('');
if(filaAnot.length>filaVisivel.length){
  const btn=document.createElement('button');
  btn.type='button'; btn.className='btn btn-outline-light';
  btn.textContent=`Mostrar mais (${filaVisivel.length} de ${filaAnot.length})`;
  btn.onclick=()=>{window.__limiteAnotacoesRender=limiteAnot+200;carregarAnotacoes();};
  lista.appendChild(btn);
}
}

function escapeHtml(texto) {
const div = document.createElement('div');
div.textContent = texto;
return div.innerHTML;
}

// ---- ℹ️ discreto: popup pequeno neutro com a explicação (hover no mouse, toque no celular) ----
function infoIconeHTML(texto,rotulo){
  return `<button type="button" class="info-icone" data-info="${escapeHtml(texto)}" aria-label="${escapeHtml(rotulo||'Informação')}" aria-haspopup="true">i</button>`;
}
let infoPopupAtual=null, infoPopupBotao=null;
function fecharInfoPopup(){
  if(infoPopupAtual)infoPopupAtual.hidden=true;
  if(infoPopupBotao)infoPopupBotao.removeAttribute('aria-expanded');
  infoPopupBotao=null;
}
function mostrarInfoPopup(botao){
  const texto=botao?.dataset?.info; if(!texto)return;
  if(!infoPopupAtual){
    infoPopupAtual=document.createElement('div');
    infoPopupAtual.className='info-popup'; infoPopupAtual.setAttribute('role','tooltip');
    document.body.appendChild(infoPopupAtual);
  }
  if(infoPopupBotao&&infoPopupBotao!==botao)infoPopupBotao.removeAttribute('aria-expanded');
  infoPopupBotao=botao; botao.setAttribute('aria-expanded','true');
  infoPopupAtual.textContent=texto; infoPopupAtual.hidden=false;
  const r=botao.getBoundingClientRect(), p=infoPopupAtual.getBoundingClientRect();
  const margem=12;
  let x=Math.min(Math.max(margem,r.left+r.width/2-p.width/2),window.innerWidth-p.width-margem);
  let y=r.bottom+10, pos='abaixo';
  if(y+p.height>window.innerHeight-margem){ y=r.top-p.height-10; pos='acima'; }
  infoPopupAtual.style.left=x+'px'; infoPopupAtual.style.top=Math.max(margem,y)+'px';
  infoPopupAtual.classList.toggle('abaixo',pos==='abaixo');
  infoPopupAtual.classList.toggle('acima',pos==='acima');
  infoPopupAtual.style.setProperty('--info-seta',Math.min(Math.max(14,r.left+r.width/2-x-5),p.width-24)+'px');
}
document.addEventListener('mouseover',e=>{
  const b=e.target.closest?.('.info-icone');
  if(b&&window.matchMedia('(hover:hover)').matches)mostrarInfoPopup(b);
});
document.addEventListener('mouseout',e=>{
  const b=e.target.closest?.('.info-icone');
  if(b&&window.matchMedia('(hover:hover)').matches&&infoPopupBotao===b)fecharInfoPopup();
});
document.addEventListener('click',e=>{
  const b=e.target.closest?.('.info-icone');
  if(b){ e.preventDefault(); e.stopPropagation();
    if(infoPopupBotao===b&&infoPopupAtual&&!infoPopupAtual.hidden&&!window.matchMedia('(hover:hover)').matches)fecharInfoPopup();
    else mostrarInfoPopup(b);
    return;
  }
  if(infoPopupAtual&&!infoPopupAtual.hidden&&!e.target.closest?.('.info-popup'))fecharInfoPopup();
},true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape')fecharInfoPopup(); });
window.addEventListener('scroll',()=>fecharInfoPopup(),true);
window.addEventListener('resize',()=>fecharInfoPopup());

function adicionarAnotacao() {
let texto = document.getElementById('nova-anotacao-texto').value.trim();
if (!texto) {
alert('Digite uma anotação antes de adicionar.');
return;
}

texto = texto.toUpperCase();

const agora = new Date();
const anotacao = {
id: Date.now(),
texto: texto,
tag: String(document.getElementById('nova-anotacao-tag')?.value||'').trim().toUpperCase(),
urgencia: urgenciaValida(document.getElementById('nova-anotacao-urgencia')?.value)||'Normal',
data: agora.toLocaleDateString('pt-BR'),
hora: agora.toLocaleTimeString('pt-BR'),
concluida: false
};

const anotacoes = lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
anotacoes.push(anotacao);
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, anotacoes);

document.getElementById('nova-anotacao-texto').value = '';
const tagAnotEl=document.getElementById('nova-anotacao-tag'); if(tagAnotEl){tagAnotEl.value='';eqAutoAtualizarNome(tagAnotEl);}
const urgAnotEl=document.getElementById('nova-anotacao-urgencia'); if(urgAnotEl)urgAnotEl.value='Normal';
carregarAnotacoes();
}

function tacharAnotacao(id) {
const anotacoes = lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
const index = anotacoes.findIndex(a => Number(a.id) === Number(id));
if (index !== -1) {
anotacoes[index].concluida = !anotacoes[index].concluida;
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, anotacoes);
carregarAnotacoes();
}
}

function excluirAnotacao(id) {
if (confirm('Tem certeza que deseja excluir esta anotação?')) {
let anotacoes = lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
anotacoes = anotacoes.filter(a => Number(a.id) !== Number(id));
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, anotacoes);
carregarAnotacoes();
}
}

function abrirModalAlterar(id, textoAtual) {
anotacaoEditandoId = id;
document.getElementById('modal-alterar-texto').value = textoAtual;
const anotEdit=lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`).find(a=>Number(a.id)===Number(id));
const tagEditEl=document.getElementById('modal-alterar-tag'); if(tagEditEl){tagEditEl.value=anotEdit?.tag||'';inicializarAutocompleteEquipamentos(document);eqAutoAtualizarNome(tagEditEl);}
const urgEditEl=document.getElementById('modal-alterar-urgencia'); if(urgEditEl)urgEditEl.value=urgenciaEfetiva(anotEdit);
document.getElementById('modal-alterar').style.display = 'flex';
}

function fecharModalAlterar() {
document.getElementById('modal-alterar').style.display = 'none';
anotacaoEditandoId = null;
}

function salvarAlteracao() {
let novoTexto = document.getElementById('modal-alterar-texto').value.trim();
if (!novoTexto) {
alert('Digite um texto válido.');
return;
}

novoTexto = novoTexto.toUpperCase();

const anotacoes = lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
const index = anotacoes.findIndex(a => a.id === anotacaoEditandoId);
if (index !== -1) {
anotacoes[index].texto = novoTexto;
anotacoes[index].tag = String(document.getElementById('modal-alterar-tag')?.value||'').trim().toUpperCase();
anotacoes[index].urgencia = urgenciaValida(document.getElementById('modal-alterar-urgencia')?.value)||'Normal';
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, anotacoes);
carregarAnotacoes();
}

fecharModalAlterar();
}

function limparTodasAnotacoes() {
if (confirm('Tem certeza que deseja limpar TODAS as anotações? Esta ação não pode ser desfeita.')) {
salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`, []);
carregarAnotacoes();
}
}
// ==================== POST-ITS ====================
// Pedido de Davidson (27/12/2026): as informações do dia a dia que ele
// anotava em TXT solto (pessoas/HH do turno, nomes dos mecânicos) viram
// papelzinhos coloridos dentro do app, abaixo da Programação do Dia.
// Separado das Anotações (fila de corretivas): chave própria por usuário,
// autosave a cada mudança, backup/restaurar/mescla e TXT para fora.
const POSTIT_CORES=['amarelo','verde','azul','rosa','roxo','laranja'];
let postItSelecionadoId=null;
function chavePostIts(){ return `pcm_postits_${usuarioAtual}`; }
function postItCorValida(cor){
  const c=String(cor||'').trim().toLowerCase();
  return POSTIT_CORES.includes(c)?c:'amarelo';
}
function postItNormalizar(p){
  if(!p||typeof p!=='object')return null;
  const titulo=String(p.titulo||'').trim(), texto=String(p.texto||'').trim();
  if(!titulo&&!texto)return null;
  return {
    id:p.id||('postit-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)),
    titulo:titulo||'SEM TÍTULO',
    texto,
    cor:postItCorValida(p.cor),
    fixado:!!p.fixado,
    criadaEm:p.criadaEm||'',
    atualizadaEm:p.atualizadaEm||p.criadaEm||''
  };
}
function lerPostIts(){
  return lerListaLocalStorage(chavePostIts()).map(postItNormalizar).filter(Boolean);
}
function salvarPostIts(lista){
  const ok=salvarLocalStorage(chavePostIts(),(lista||[]).map(postItNormalizar).filter(Boolean));
  if(ok)marcarDadosAlterados('postits');
  return ok;
}
function postItsOrdenados(lista){
  return (lista||[]).slice().sort((a,b)=>
    (Number(b.fixado)-Number(a.fixado))||
    String(b.atualizadaEm||'').localeCompare(String(a.atualizadaEm||''))||
    String(b.criadaEm||'').localeCompare(String(a.criadaEm||'')));
}
function postItDataRotulo(p){
  const t=p.atualizadaEm||p.criadaEm;
  if(!t)return '';
  const d=new Date(t);
  return Number.isNaN(d.getTime())?'':d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
}
function renderizarPostIts(){
  const grade=document.getElementById('postits-grade');
  if(!grade)return;
  const todos=postItsOrdenados(lerPostIts());
  const busca=normalizarTextoEq(document.getElementById('postits-busca')?.value||'');
  const visiveis=busca
    ?todos.filter(p=>normalizarTextoEq(p.titulo+' '+p.texto).includes(busca))
    :todos;
  if(postItSelecionadoId&&!todos.some(p=>String(p.id)===String(postItSelecionadoId)))postItSelecionadoId=null;
  const contagem=document.getElementById('postits-contagem');
  if(contagem)contagem.textContent=todos.length
    ?`${visiveis.length} de ${todos.length} post-it${todos.length===1?'':'s'}`
    :'';
  const btnSel=document.getElementById('postits-baixar-selecionado');
  if(btnSel)btnSel.disabled=!postItSelecionadoId;
  if(!todos.length){
    grade.innerHTML='<div class="postits-vazio">Nenhum post-it ainda.</div>';
    return;
  }
  if(!visiveis.length){
    grade.innerHTML='<div class="postits-vazio">Nenhum post-it encontrado na busca.</div>';
    return;
  }
  grade.innerHTML=visiveis.map(p=>`
<article class="postit postit-${p.cor}${String(p.id)===String(postItSelecionadoId)?' selecionado':''}" data-postit-id="${escapeHtml(String(p.id))}" onclick="selecionarPostIt('${escapeHtml(String(p.id))}')" tabindex="0" aria-label="${escapeHtml(p.titulo)}">
  <div class="postit-topo"><strong>${escapeHtml(p.titulo)}</strong>${p.fixado?'<span class="postit-fixado" title="Fixado no topo"><i class="fas fa-thumbtack"></i></span>':''}</div>
  <div class="postit-texto">${escapeHtml(p.texto)}</div>
  <div class="postit-rodape">
    <span class="postit-data">${escapeHtml(postItDataRotulo(p))}</span>
    <span class="postit-acoes">
      <button type="button" onclick="event.stopPropagation();alternarFixarPostIt('${escapeHtml(String(p.id))}')" title="${p.fixado?'Desafixar':'Fixar no topo'}"><i class="fas fa-thumbtack"></i> ${p.fixado?'Desafixar':'Fixar'}</button>
      <button type="button" onclick="event.stopPropagation();novoPostIt('${escapeHtml(String(p.id))}')" title="Editar"><i class="fas fa-edit"></i> Editar</button>
      <button type="button" onclick="event.stopPropagation();baixarPostItsTxt('${escapeHtml(String(p.id))}')" title="Baixar TXT deste post-it"><i class="fas fa-download"></i> TXT</button>
      <button type="button" onclick="event.stopPropagation();excluirPostIt('${escapeHtml(String(p.id))}')" title="Excluir"><i class="fas fa-trash"></i> Excluir</button>
    </span>
  </div>
</article>`).join('');
}
function selecionarPostIt(id){
  postItSelecionadoId=String(postItSelecionadoId)===String(id)?null:id;
  renderizarPostIts();
}
function postItCoresHTML(corAtual){
  const atual=postItCorValida(corAtual);
  return `<div class="postit-cores" role="radiogroup" aria-label="Cor do post-it">${POSTIT_CORES.map(cor=>`
    <label class="postit-cor-opcao" title="${cor}"><input type="radio" name="postit-cor" value="${cor}"${cor===atual?' checked':''}><span class="postit-cor-amostra postit-${cor}"></span><span>${cor}</span></label>`).join('')}</div>`;
}
function postItCorEscolhida(){
  return postItCorValida(document.querySelector('input[name="postit-cor"]:checked')?.value);
}
function novoPostIt(id){
  const existente=id?lerPostIts().find(p=>String(p.id)===String(id)):null;
  if(id&&!existente){alert('Post-it não encontrado.');return;}
  const corpo=`
  <div class="postit-form">
    <label>Título<input type="text" id="postit-titulo" class="form-control" value="${escapeHtml(existente?.titulo||'')}" placeholder="Ex.: TURNO DE HOJE"></label>
    <label>Texto<textarea id="postit-texto" class="form-control" rows="9" placeholder="Ex.: 5 MECÂNICOS — BRUNO, CARLOS, DIEGO... HH DISPONÍVEL: 50:00">${escapeHtml(existente?.texto||'')}</textarea></label>
    <div><span class="postit-form-rotulo">Cor</span>${postItCoresHTML(existente?.cor||'amarelo')}</div>
    <label class="postit-form-fixar"><input type="checkbox" id="postit-fixado"${existente?.fixado?' checked':''}> Fixar no topo</label>
    <div class="postit-form-acoes">
      <button type="button" class="btn btn-outline-light" onclick="fecharVisualizacaoRapida()">Cancelar</button>
      <button type="button" class="btn btn-primary" onclick="salvarPostItForm('${existente?escapeHtml(String(existente.id)):''}')"><i class="fas fa-save"></i> Salvar post-it</button>
    </div>
  </div>`;
  abrirVisualizacaoRapida(existente?'Editar post-it':'Novo post-it','fa-note-sticky',corpo,'');
  document.getElementById('postit-titulo')?.focus({preventScroll:true});
}
function salvarPostItForm(id){
  const titulo=String(document.getElementById('postit-titulo')?.value||'').trim();
  const texto=String(document.getElementById('postit-texto')?.value||'').trim();
  if(!titulo&&!texto){alert('Digite o título ou o texto do post-it.');return false;}
  const agora=new Date().toISOString();
  const lista=lerPostIts();
  const indice=id?lista.findIndex(p=>String(p.id)===String(id)):-1;
  const registro={
    id:indice>=0?lista[indice].id:('postit-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)),
    titulo:titulo||'SEM TÍTULO',
    texto,
    cor:postItCorEscolhida(),
    fixado:!!document.getElementById('postit-fixado')?.checked,
    criadaEm:indice>=0?(lista[indice].criadaEm||agora):agora,
    atualizadaEm:agora
  };
  if(indice>=0)lista[indice]=registro; else lista.push(registro);
  if(!salvarPostIts(lista))return false;
  postItSelecionadoId=registro.id;
  fecharVisualizacaoRapida();
  renderizarPostIts();
  return true;
}
function alternarFixarPostIt(id){
  const lista=lerPostIts();
  const p=lista.find(x=>String(x.id)===String(id));
  if(!p)return false;
  p.fixado=!p.fixado;
  p.atualizadaEm=new Date().toISOString();
  if(!salvarPostIts(lista))return false;
  renderizarPostIts();
  return true;
}
function excluirPostIt(id){
  const p=lerPostIts().find(x=>String(x.id)===String(id));
  if(!p)return false;
  if(!confirm(`Excluir o post-it "${p.titulo}"?`))return false;
  if(!salvarPostIts(lerPostIts().filter(x=>String(x.id)!==String(id))))return false;
  if(String(postItSelecionadoId)===String(id))postItSelecionadoId=null;
  renderizarPostIts();
  return true;
}
function postItTituloDoTexto(texto,padrao){
  const primeira=String(texto||'').split(/\r?\n/).map(l=>l.trim()).find(Boolean)||'';
  return (primeira?primeira.slice(0,60):(padrao||'ANOTAÇÃO DO TXT'));
}
function criarPostItDeTexto(texto,titulo,cor){
  const limpo=String(texto||'').replace(/\r\n/g,'\n').trim();
  if(!limpo)return null;
  const agora=new Date().toISOString();
  const registro={
    id:'postit-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
    titulo:String(titulo||'').trim()||postItTituloDoTexto(limpo),
    texto:limpo,
    cor:postItCorValida(cor||'amarelo'),
    fixado:false,
    criadaEm:agora,
    atualizadaEm:agora
  };
  const lista=lerPostIts();lista.push(registro);
  if(!salvarPostIts(lista))return null;
  postItSelecionadoId=registro.id;
  renderizarPostIts();
  return registro;
}
function abrirColarTxtPostIt(){
  const corpo=`
  <div class="postit-form">
    <label>Título (opcional)<input type="text" id="postit-colar-titulo" class="form-control" placeholder="Sem título, sai da primeira linha"></label>
    <label>Texto do TXT<textarea id="postit-colar-texto" class="form-control" rows="12" placeholder="Cole aqui o texto do seu TXT..."></textarea></label>
    <div><span class="postit-form-rotulo">Cor</span>${postItCoresHTML('amarelo')}</div>
    <div class="postit-form-acoes">
      <button type="button" class="btn btn-outline-light" onclick="fecharVisualizacaoRapida()">Cancelar</button>
      <button type="button" class="btn btn-primary" onclick="confirmarColarTxtPostIt()"><i class="fas fa-note-sticky"></i> Criar post-it</button>
    </div>
  </div>`;
  abrirVisualizacaoRapida('Colar TXT','fa-paste',corpo,'');
  document.getElementById('postit-colar-texto')?.focus({preventScroll:true});
}
function confirmarColarTxtPostIt(){
  const texto=String(document.getElementById('postit-colar-texto')?.value||'').trim();
  if(!texto){alert('Cole o texto do TXT antes de criar o post-it.');return false;}
  const titulo=String(document.getElementById('postit-colar-titulo')?.value||'').trim();
  const criado=criarPostItDeTexto(texto,titulo,postItCorEscolhida());
  if(!criado)return false;
  fecharVisualizacaoRapida();
  renderizarPostIts();
  return true;
}
async function importarPostItTxt(event){
  const arquivo=event?.target?.files&&event.target.files[0];
  if(event?.target)event.target.value='';
  if(!arquivo)return false;
  let texto='';
  try{ texto=await arquivo.text(); }
  catch(e){ alert('Não foi possível ler esse arquivo TXT.'); return false; }
  if(!String(texto||'').trim()){alert('Esse TXT está vazio: nenhum post-it foi criado.');return false;}
  const titulo=String(arquivo.name||'').replace(/\.[^.]+$/,'').trim();
  const criado=criarPostItDeTexto(texto,titulo,'amarelo');
  if(!criado)return false;
  alert(`Post-it criado do TXT "${arquivo.name}": ${criado.titulo}.`);
  return true;
}
function postItsParaTxt(lista){
  return postItsOrdenados(lista||[])
    .map(p=>[maiusculasTexto(p.titulo),'',maiusculasTexto(p.texto)].join('\r\n').trim())
    .join('\r\n\r\n----------------------------------------\r\n\r\n')+'\r\n';
}
async function baixarPostItsTxt(id){
  const todos=lerPostIts();
  const lista=id?todos.filter(p=>String(p.id)===String(id)):postItsOrdenados(todos);
  if(!lista.length){alert(id?'Post-it não encontrado.':'Nenhum post-it para baixar em TXT.');return false;}
  const nome=id
    ?'postit-'+String(lista[0].titulo||'sem-titulo').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)+'.txt'
    :'postits-pcm.txt';
  await salvarArquivoApp(new Blob(['\ufeff'+postItsParaTxt(lista)],{type:'text/plain;charset=utf-8;'}),nome);
  return true;
}
function baixarPostItSelecionadoTxt(){
  if(!postItSelecionadoId){alert('Selecione um post-it para baixar só ele em TXT.');return false;}
  return baixarPostItsTxt(postItSelecionadoId);
}


// ==================== LIMPAR FORMULÁRIO ====================
function limparFormulario() {
if (confirm('Limpar todos os campos do formulário?')) {
const inputs = document.querySelectorAll('#formulario input, #formulario textarea');
inputs.forEach(input => {
if (input.type !== 'button' && input.type !== 'submit') {
input.value = '';
}
});
document.getElementById('resultados').innerHTML = '';
alert('Formulário limpo.');
}
}

// ==================== DASHBOARD ====================

// ==================== BARRA SUPERIOR DO APP (topbar) ====================
// Desenho de Davidson (22/12/2026): igual página web — menu lateral com as
// telas e os botões da tela aberta na barra superior fixa do app. Revisão
// após os prints do tablet (mesma noite, "ficou bagunçado ainda"): a barra
// de ações fica em UMA linha, com um MENU SUSPENSO ROTULADO por grupo
// (Arquivo ▾, Dia ▾, Saída ▾, Semana ▾, Cadastro ▾...), o botão principal
// da tela visível fora do menu (ex.: Copiar para e-mail, Nova ordem,
// Calcular) e a busca inline com os filtros num menu "Filtros ▾". Assim
// não há 3 linhas de botões nem pares Excel/PDF sem rótulo confundindo
// saída do dia com a da semana. Implementação: o nó da barra de ações da
// tela é MOVIDO (não clonado) para a topbar, os grupos viram menus
// reaproveitando os mesmos botões/campos (ids e handlers idênticos) e
// tudo é desfeito/devolvido ao lugar de origem ao sair da tela. Menus
// fecham clicando fora ou com Esc. O que ainda não couber na largura vai
// para o menu "Mais". Botão inseparável do contexto (ícone da linha,
// Salvar/Cancelar do formulário, Adicionar/Puxar nas tabelas, cards de
// Configurações) continua no próprio lugar.
let topbarToolbarAtual=null;
let topbarAncoraAtual=null;
let topbarPaginaAtual='';

function topbarFecharMenus(exceto){
  document.querySelectorAll('.topbar-menu.aberto').forEach(menu=>{
    if(menu===exceto) return;
    menu.classList.remove('aberto');
    const botao=menu.querySelector(':scope > .topbar-menu-botao');
    if(botao) botao.setAttribute('aria-expanded','false');
  });
}
function topbarFecharMais(){
  const painel=document.getElementById('topbar-mais-painel');
  const botao=document.getElementById('topbar-mais');
  if(painel) painel.hidden=true;
  if(botao) botao.setAttribute('aria-expanded','false');
}
function alternarTopbarMais(evento){
  if(evento) evento.stopPropagation();
  const painel=document.getElementById('topbar-mais-painel');
  const botao=document.getElementById('topbar-mais');
  if(!painel||!botao) return;
  const abrir=painel.hidden;
  topbarFecharMenus();
  painel.hidden=!abrir;
  botao.setAttribute('aria-expanded',abrir?'true':'false');
}
function alternarTopbarMenu(evento,botao){
  if(evento) evento.stopPropagation();
  const menu=botao.closest('.topbar-menu');
  if(!menu) return;
  const abrir=!menu.classList.contains('aberto');
  topbarFecharMenus();
  topbarFecharMais();
  menu.classList.toggle('aberto',abrir);
  botao.setAttribute('aria-expanded',abrir?'true':'false');
  if(abrir){
    // Painel alinhado à esquerda do botão; se estourar a direita da tela,
    // alinha pela direita (tablet retrato).
    const painel=menu.querySelector(':scope > .topbar-menu-painel');
    if(painel){
      painel.classList.remove('alinhar-direita');
      const r=painel.getBoundingClientRect();
      if(r.right>window.innerWidth-8) painel.classList.add('alinhar-direita');
    }
  }
}
// Botão principal visível fora do menu, por tela/grupo. Sem entrada aqui,
// o grupo inteiro fica dentro do menu rotulado.
function topbarBotaoPrincipal(pageId,rotulo,botoes){
  const botoesBtn=Array.from(botoes.querySelectorAll(':scope > button, :scope > label.btn'));
  if(pageId==='programacao-dia'&&rotulo==='Saída') return botoes.querySelector('.pd-copiar-principal');
  if(rotulo==='Cadastro'||rotulo==='Relatório'||rotulo==='Anotação'||rotulo==='Post-it') return botoesBtn[0]||null;
  if(rotulo==='Cálculo') return botoesBtn.find(b=>b.classList.contains('btn-primary'))||null;
  if(pageId==='mapa52'&&rotulo==='Mapa') return botoesBtn.find(b=>b.classList.contains('btn-primary'))||null;
  if(pageId==='programacao'&&rotulo==='Semana') return botoesBtn.find(b=>b.classList.contains('btn-primary'))||null;
  return null;
}
function topbarCriarMenu(rotulo,conteudo){
  const menu=document.createElement('div');
  menu.className='topbar-menu';
  const botao=document.createElement('button');
  botao.type='button';
  botao.className='btn btn-outline-light topbar-menu-botao';
  botao.setAttribute('aria-haspopup','true');
  botao.setAttribute('aria-expanded','false');
  botao.innerHTML=`${rotulo} <i class="fas fa-chevron-down topbar-menu-seta" aria-hidden="true"></i>`;
  botao.addEventListener('click',(e)=>alternarTopbarMenu(e,botao));
  const painel=document.createElement('div');
  painel.className='topbar-menu-painel';
  painel.setAttribute('role','menu');
  painel.setAttribute('aria-label',rotulo);
  if(conteudo) painel.appendChild(conteudo);
  // Clicar numa ação fecha o menu; campo/select/data mantém aberto.
  painel.addEventListener('click',(e)=>{
    if(e.target.closest('button,label.btn')) topbarFecharMenus();
  });
  menu.appendChild(botao);
  menu.appendChild(painel);
  return menu;
}
// Transforma os grupos da barra em menus suspensos (uma vez por montagem).
// Guarda em toolbar._topbarMenus tudo o que precisa para desfazer.
function topbarMontarMenus(toolbar,pageId){
  if(toolbar._topbarMenus) return;
  const estado=[];
  toolbar._topbarMenus=estado;
  const filhos=Array.from(toolbar.children);
  filhos.forEach(grupo=>{
    if(!grupo.classList.contains('app-grupo')&&!grupo.classList.contains('pd-grupo')) return;
    const rotulo=(grupo.getAttribute('aria-label')||'').trim();
    const botoes=grupo.querySelector(':scope > .app-grupo-botoes, :scope > .pd-grupo-botoes');
    if(!botoes) return;
    // Buscar: campo de busca visível inline; selects/data vão para "Filtros ▾".
    if(grupo.classList.contains('app-grupo-busca')){
      const filtros=Array.from(botoes.querySelectorAll(':scope > select, :scope > input[type="date"]'));
      if(filtros.length){
        const caixa=document.createElement('div');
        caixa.className='topbar-filtros-caixa';
        filtros.forEach(campo=>caixa.appendChild(campo));
        const menu=topbarCriarMenu('Filtros',caixa);
        grupo.appendChild(menu);
        estado.push({tipo:'filtros',grupo,botoes,menu,caixa,campos:filtros});
      }
      grupo.classList.add('topbar-busca-inline');
      estado.push({tipo:'busca',grupo});
      return;
    }
    // Grupo único e curto (ex.: Código Python): botões direto na barra.
    if(filhos.length===1&&botoes.children.length<=2){
      grupo.classList.add('topbar-grupo-inline');
      const principalUnico=topbarBotaoPrincipal(pageId,rotulo,botoes);
      if(principalUnico) principalUnico.classList.add('topbar-principal');
      estado.push({tipo:'inline',grupo,principal:principalUnico});
      return;
    }
    const principal=topbarBotaoPrincipal(pageId,rotulo,botoes);
    const principalIndice=principal?Array.from(botoes.children).indexOf(principal):-1;
    if(principal) principal.classList.add('topbar-principal');
    // Grupo de um botão só e ele é o principal: fica visível, sem menu.
    if(principal&&botoes.children.length===1){
      grupo.classList.add('topbar-grupo-inline');
      estado.push({tipo:'inline',grupo,principal});
      return;
    }
    // Menu nunca nasce vazio: se nao sobrou item visivel alem do principal
    // (ex.: botoes escondidos ate alguma acao), o grupo fica inline na barra
    // em vez de abrir um painel fino sem nada dentro.
    const itemVisivel=(el)=>{
      let atual=el;
      while(atual&&atual!==botoes){
        if(atual.hidden||atual.classList?.contains('d-none')) return false;
        if((atual.getAttribute?.('style')||'').replace(/\s/g,'').includes('display:none')) return false;
        atual=atual.parentElement;
      }
      return true;
    };
    const restantesVisiveis=Array.from(botoes.querySelectorAll('button,label.btn,input:not([type="file"]),select,textarea'))
      .filter(el=>el!==principal&&itemVisivel(el));
    if(!restantesVisiveis.length){
      grupo.classList.add('topbar-grupo-inline');
      estado.push({tipo:'inline',grupo,principal});
      return;
    }
    const rotuloMenu=rotulo.startsWith('HH disponível')?'HH padrão':rotulo;
    const menu=topbarCriarMenu(rotuloMenu,null);
    const painel=menu.querySelector(':scope > .topbar-menu-painel');
    painel.appendChild(botoes);
    // Programação do Dia: Excel/PDF ganham sobrenome para não confundir
    // saída do dia com a da semana (rótulo original volta ao desmontar).
    const rotulosAlterados=[];
    if(pageId==='programacao-dia'&&(rotulo==='Saída'||rotulo==='Semana')){
      const sufixo=rotulo==='Saída'?'do dia':'da semana';
      painel.querySelectorAll('button').forEach(btn=>{
        const texto=btn.textContent.trim();
        if(texto==='Excel'||texto==='PDF'){
          rotulosAlterados.push({el:btn,html:btn.innerHTML});
          btn.innerHTML=btn.innerHTML.replace(texto,`${texto} ${sufixo}`);
        }
      });
    }
    grupo.appendChild(menu);
    if(principal) grupo.insertBefore(principal,menu);
    // Programação Semanal: o rótulo da semana fica visível ao lado do
    // botão principal, não escondido dentro do menu Semana.
    let infoInline=null;
    if(pageId==='programacao'&&rotulo==='Semana'){
      infoInline=botoes.querySelector('#pg-semana-label');
      if(infoInline){ infoInline.classList.add('topbar-info-inline'); grupo.insertBefore(infoInline,menu); }
    }
    grupo.classList.add('topbar-grupo-menu');
    estado.push({tipo:'menu',grupo,botoes,menu,principal,principalIndice,rotulosAlterados,infoInline});
  });
}
// Desfaz os menus: botões/campos voltam ao grupo e à ordem original.
function topbarDesmontarMenus(toolbar){
  if(!toolbar||!toolbar._topbarMenus) return;
  topbarFecharMenus();
  toolbar._topbarMenus.forEach(e=>{
    if(e.tipo==='menu'){
      (e.rotulosAlterados||[]).forEach(r=>{ r.el.innerHTML=r.html; });
      if(e.principal){
        e.principal.classList.remove('topbar-principal');
        const referencia=e.botoes.children[e.principalIndice]||null;
        e.botoes.insertBefore(e.principal,referencia);
      }
      if(e.infoInline){ e.infoInline.classList.remove('topbar-info-inline'); e.botoes.appendChild(e.infoInline); }
      e.grupo.appendChild(e.botoes);
      e.menu.remove();
      e.grupo.classList.remove('topbar-grupo-menu');
    }else if(e.tipo==='filtros'){
      e.campos.forEach(campo=>e.botoes.appendChild(campo));
      e.menu.remove();
    }else if(e.tipo==='busca'){
      e.grupo.classList.remove('topbar-busca-inline');
    }else if(e.tipo==='inline'){
      e.grupo.classList.remove('topbar-grupo-inline');
      if(e.principal) e.principal.classList.remove('topbar-principal');
    }
  });
  toolbar._topbarMenus=null;
}
function topbarRestaurarGrupos(toolbar){
  if(!toolbar||!toolbar._topbarFilhos) return;
  // Só volta quem saiu para o painel "Mais"; quem está dentro de um menu
  // suspenso fica onde está.
  toolbar._topbarFilhos.forEach(filho=>{
    if(filho.closest&&filho.closest('.topbar-menu-painel')) return;
    toolbar.appendChild(filho);
  });
}
function ajustarTopbarOverflow(){
  const toolbar=topbarToolbarAtual;
  const painel=document.getElementById('topbar-mais-painel');
  const botaoMais=document.getElementById('topbar-mais');
  if(!painel||!botaoMais) return;
  // Com campo focado na barra (ex.: data da Programação do Dia no menu
  // Dia), NÃO fechar menu nem mover grupo: mover o nó tira o foco e o
  // teclado do tablet fecha sozinho (25/12/2026: teclado aparecia e
  // sumia ao tentar trocar a data). O ajuste espera a próxima troca
  // de tela/redimensionamento de verdade.
  const focado=document.activeElement;
  if(focado&&/^(INPUT|SELECT|TEXTAREA)$/.test(focado.tagName)
    &&focado.closest&&focado.closest('#topbar-acoes,#topbar-mais-painel')) return;
  topbarFecharMais();
  topbarFecharMenus();
  if(!toolbar){ painel.replaceChildren(); botaoMais.hidden=true; return; }
  // Volta tudo para a barra e mede de novo (troca de tela/redimensionar).
  topbarRestaurarGrupos(toolbar);
  painel.replaceChildren();
  botaoMais.hidden=true;
  if(!toolbar.clientWidth) return;
  // Barra em UMA linha (menus suspensos): só vai para o "Mais" o que
  // realmente não couber; busca encolhe antes, principal sai por último.
  let guard=0;
  while(toolbar.scrollWidth>toolbar.clientWidth+1 && toolbar.children.length>1 && guard++<30){
    const filhos=Array.from(toolbar.children);
    const candidato=[...filhos].reverse().find(f=>!f.classList.contains('app-grupo-busca')&&!f.querySelector('.topbar-principal'))||filhos[filhos.length-1];
    painel.appendChild(candidato);
    botaoMais.hidden=false;
  }
  if(toolbar._topbarFilhos){
    Array.from(painel.children)
      .sort((a,b)=>toolbar._topbarFilhos.indexOf(a)-toolbar._topbarFilhos.indexOf(b))
      .forEach(filho=>painel.appendChild(filho));
  }
}
function atualizarTopbarAcoes(pageId){
  const slot=document.getElementById('topbar-acoes');
  if(!slot) return;
  topbarFecharMais();
  topbarFecharMenus();
  // Devolve a barra da tela anterior ao lugar de origem, sem os menus.
  if(topbarToolbarAtual){
    topbarRestaurarGrupos(topbarToolbarAtual);
    const painel=document.getElementById('topbar-mais-painel');
    if(painel) painel.replaceChildren();
    topbarDesmontarMenus(topbarToolbarAtual);
    topbarRestaurarGrupos(topbarToolbarAtual);
    topbarToolbarAtual.classList.remove('topbar-toolbar');
    if(topbarAncoraAtual&&topbarAncoraAtual.parentNode){
      topbarAncoraAtual.parentNode.insertBefore(topbarToolbarAtual,topbarAncoraAtual);
      topbarAncoraAtual.remove();
    }else{
      topbarToolbarAtual.remove();
    }
    topbarToolbarAtual=null;
    topbarAncoraAtual=null;
  }
  topbarPaginaAtual=pageId;
  // Título bem grande centralizado no topo (ícone azul + nome da tela),
  // no lugar onde ficava a busca; sem título pequeno duplicado na toolbar.
  const tituloTexto=document.getElementById('topbar-titulo-texto');
  const tituloIcone=document.getElementById('topbar-titulo-icone');
  const itemMenu=document.querySelector(`[data-page="${pageId}"]`);
  const nomeTela=itemMenu?itemMenu.querySelector('span')?.textContent.trim():'';
  if(tituloTexto) tituloTexto.textContent=nomeTela||'';
  const iconeMenu=itemMenu?itemMenu.querySelector('i'):null;
  if(tituloIcone&&iconeMenu) tituloIcone.className=iconeMenu.className;
  const pagina=document.getElementById(`page-${pageId}`);
  const toolbar=pagina?pagina.querySelector('.app-toolbar,.pd-toolbar'):null;
  const botaoMais=document.getElementById('topbar-mais');
  if(botaoMais) botaoMais.hidden=true;
  if(toolbar){
    if(!toolbar._topbarFilhos) toolbar._topbarFilhos=Array.from(toolbar.children);
    topbarAncoraAtual=document.createComment(`acoes-topbar-${pageId}`);
    toolbar.parentNode.insertBefore(topbarAncoraAtual,toolbar);
    toolbar.classList.add('topbar-toolbar');
    slot.appendChild(toolbar);
    topbarToolbarAtual=toolbar;
    topbarMontarMenus(toolbar,pageId);
  }
  requestAnimationFrame(()=>ajustarTopbarOverflow());
}
document.addEventListener('click',(e)=>{
  const painel=document.getElementById('topbar-mais-painel');
  if(painel&&!painel.hidden&&!e.target.closest('#topbar-mais-painel,#topbar-mais')) topbarFecharMais();
  if(!e.target.closest('.topbar-menu')) topbarFecharMenus();
});
document.addEventListener('keydown',(e)=>{ if(e.key==='Escape'){ topbarFecharMais(); topbarFecharMenus(); } });
function agendarAjusteTopbar(){ requestAnimationFrame(()=>ajustarTopbarOverflow()); }
let topbarResizeTimer=null;
let topbarLarguraConhecida=window.innerWidth;
window.addEventListener('resize',()=>{
  // Abrir o teclado no tablet/celular encolhe só a ALTURA da tela e
  // dispara resize: reagir a isso fechava o menu da barra e derrubava
  // o foco/teclado no meio da digitação (data da Programação do Dia).
  // A barra só precisa se reajustar quando a LARGURA muda (girar o
  // aparelho, redimensionar a janela).
  if(window.innerWidth===topbarLarguraConhecida) return;
  topbarLarguraConhecida=window.innerWidth;
  clearTimeout(topbarResizeTimer);
  topbarResizeTimer=setTimeout(()=>ajustarTopbarOverflow(),120);
});
window.addEventListener('load',()=>agendarAjusteTopbar());
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>agendarAjusteTopbar());

function alternarPagina(pageId) {
// Busca global do topo não aparece no Dashboard, em Indicadores, Equipamentos, Planos, Ordens de Manutenção, Programação Semanal, Programação do Dia, Técnicos, Sobressalentes, Itens do sistema, Análises PCM, Mapa 52 Semanas, Anotações, Histórico, Configurações e Importação, Documentação nem Agenda PCM, Códigos Python nem Dashboard Executivo
// (pedido de Davidson, 22/12/2026); nas outras telas continua igual:
// Enter filtra o Histórico.
const buscaWrap=document.getElementById('busca-global-wrap');
if(buscaWrap)buscaWrap.hidden=(pageId==='dashboard'||pageId==='metricas'||pageId==='equipamentos'||pageId==='planos'||pageId==='ordens'||pageId==='programacao'||pageId==='programacao-dia'||pageId==='tecnicos'||pageId==='sobressalentes'||pageId==='itens-sistema'||pageId==='analises'||pageId==='mapa52'||pageId==='postits'||pageId==='anotacoes'||pageId==='historico'||pageId==='config'||pageId==='documentacao'||pageId==='agenda'||pageId==='codigos'||pageId==='dashboard-executivo');
document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
document.getElementById(`page-${pageId}`).classList.add('active');

document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
document.querySelector(`[data-page="${pageId}"]`)?.classList.add('active');
const grupoFerramentas=['documentacao','agenda','codigos','dashboard-executivo'].includes(pageId);
document.getElementById('nav-ferramentas-toggle')?.classList.toggle('has-active',grupoFerramentas);
if(grupoFerramentas)definirMenuFerramentas(true);
const grupoSobressalentes=['sobressalentes','itens-sistema'].includes(pageId);
document.getElementById('nav-sobressalentes-toggle')?.classList.toggle('has-active',grupoSobressalentes);
if(grupoSobressalentes&&typeof definirMenuSobressalentes==='function')definirMenuSobressalentes(true);
if(typeof atualizarAlertaVencidas==='function')atualizarAlertaVencidas();

if (pageId === 'dashboard') atualizarDashboard();
if (pageId === 'metricas') atualizarRetrabalhoIndicadores();
if (pageId === 'historico') exibirHistorico();
if (pageId === 'postits') renderizarPostIts();
if (pageId === 'anotacoes') carregarAnotacoes();
if (pageId === 'ordens') renderizarOrdens();
if (pageId === 'equipamentos') renderizarEquipamentos();
if (pageId === 'planos') renderizarPlanos();
if (pageId === 'programacao') renderizarProgramacao();
if (pageId === 'programacao-dia') renderizarProgramacaoDia();
if (pageId === 'tecnicos') renderizarTecnicos();
if (pageId === 'sobressalentes') renderizarSobressalentes();
if (pageId === 'itens-sistema') renderizarItensSistema();
if (pageId === 'analises') renderizarAnalises();
if (pageId === 'config' && typeof atualizarBotaoLimpezaCatalogo==='function') { atualizarBotaoLimpezaCatalogo(); if(typeof atualizarBotaoDuplicadosItens==='function') atualizarBotaoDuplicadosItens(); if(typeof atualizarBotaoDuplicadosEquipamentos==='function') atualizarBotaoDuplicadosEquipamentos(); }
atualizarTopbarAcoes(pageId);
}

function formatarHorasMinutos(minutos) {
const total = Math.round(parseFloat(minutos));
if (!Number.isFinite(total)) return '--';
if (total < 60) return total + ' min';
return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0') + ' h:min';
}

function converterHorasMinutosParaMinutos(texto) {
const valor = String(texto ?? '').trim().replace(',', '.');
if (!valor) return NaN;
const minutosTexto = valor.match(/^(-?[\d.]+)\s*min$/i);
if (minutosTexto) return parseFloat(minutosTexto[1]);
const horasTexto = valor.match(/^(-?[\d.]+)\s*h$/i);
if (horasTexto) return parseFloat(horasTexto[1]) * 60;
const partes = valor.match(/^(-?\d+)(?:[:h](\d{1,2}))?$/i);
if (partes && (valor.includes(':') || /h/i.test(valor))) {
const sinal = partes[1].startsWith('-') ? -1 : 1;
return sinal * (Math.abs(parseInt(partes[1], 10)) * 60 + parseInt(partes[2] || '0', 10));
}
return parseFloat(valor);
}

function converterHorasTextoParaHoras(texto) {
const minutos = converterHorasMinutosParaMinutos(texto);
return Number.isFinite(minutos) && /[:h]|min/i.test(String(texto)) ? minutos / 60 : parseFloat(String(texto).replace(',', '.'));
}

function atualizarDashboard() {
atualizarAlertaVencidas();
atualizarDashboardOrdens();
carregarUltimosCalculos();
atualizarCardsDashboard();
atualizarGraficosDashboard();
}

// ===== Dashboard calculado pelas ordens =====
// Tudo sai das ordens lançadas (tipo, datas, HH, equipe, equipamento).
// Não mexe nos Indicadores manuais. Tempos na regra dele: <60 min, >=60 h:min.
function dashOrdensDataConclusao(o){
  return String(o?.dataHoraFim||o?.atualizadaEm||'').slice(0,10);
}
function dashOrdensCalculos(lista,hojeISO,mesRef){
  // mesRef: 'AAAA-MM' (um mês), lista de meses, objeto do período ou
  // vazio = período selecionado no topo do app.
  const periodo=Array.isArray(mesRef)?periodoNormalizar({meses:mesRef})
    :(mesRef&&typeof mesRef==='object'?periodoNormalizar(mesRef)
    :(mesRef?periodoNormalizar({meses:[mesRef]}):lerPeriodoSelecionado()));
  const ordensTodas=(lista||[]).filter(o=>o&&o.status!=='Cancelada');
  const ordens=ordensTodas.filter(o=>ordemNoPeriodo(o,periodo));
  const concluidas=ordensTodas.filter(o=>['Concluída','Encerrada'].includes(o.status));
  // Plano obsoleto não entra no planejamento: ordem ainda aberta dele
  // fica no histórico/Ordens, mas fora do backlog e da aderência.
  const abertas=ordens.filter(o=>!['Concluída','Encerrada'].includes(o.status)&&!ordemDePlanoObsoleto(o));
  const hoje=new Date(hojeISO+'T00:00:00');
  const segunda=new Date(hoje); segunda.setDate(hoje.getDate()-((hoje.getDay()+6)%7));
  const domingo=new Date(segunda); domingo.setDate(segunda.getDate()+6);
  const iniSemana=dataLocalISO(segunda), fimSemana=dataLocalISO(domingo);
  const equipes=equipesDasOrdens(ordensTodas);
  const porEquipe=(arr,fn)=>equipes.map(eq=>{
    const sub=arr.filter(o=>progEquipeOrdem(o)===eq);
    return sub.length?{equipe:eq,valor:fn(sub),qtd:sub.length}:null;
  }).filter(Boolean);
  // Backlog: ordens abertas + HH prevista total (prevista x técnicos)
  const backlogHH=abertas.reduce((s,o)=>s+hhTotalOrdem(o),0);
  // HH prevista x realizada: concluídas no período (pela data de conclusão)
  const concluidasMes=concluidas.filter(o=>periodoContemData(dashOrdensDataConclusao(o),periodo));
  const hhPrevMes=concluidasMes.reduce((s,o)=>s+hhTotalOrdem(o),0);
  const hhRealMes=concluidasMes.reduce((s,o)=>s+(Number(o.hhRealizada)||0),0);
  // Aderência da semana: previstas na semana x concluídas no prazo
  const previstasSemana=ordens.filter(o=>{
    if(!['Concluída','Encerrada'].includes(o.status)&&ordemDePlanoObsoleto(o))return false;
    const dp=String(o.dataPrevista||'').slice(0,10);
    return dp>=iniSemana&&dp<=fimSemana;
  });
  const concluidasNoPrazo=previstasSemana.filter(o=>{
    if(!['Concluída','Encerrada'].includes(o.status))return false;
    const dc=dashOrdensDataConclusao(o);
    return !!dc&&dc<=String(o.dataPrevista).slice(0,10);
  });
  // Idade média das abertas (abertura até hoje)
  const idades=abertas.map(o=>{
    const da=String(o.dataAbertura||'').slice(0,10);
    if(!da)return null;
    const d=new Date(da+'T00:00:00');
    return Number.isNaN(d.getTime())?null:Math.max(0,Math.round((hoje-d)/86400000));
  }).filter(v=>v!==null);
  // Preventiva x corretiva do período (pela data prevista; sem prevista, abertura)
  const doMes=ordens;
  const grupoTipo=(o)=>{
    const t=normalizarTextoEq(o.tipo);
    if(t.includes('preventiva')||t.includes('lubrificacao'))return 'Preventiva';
    if(t.includes('corretiva'))return 'Corretiva';
    if(t.includes('inspecao')||t.includes('preditiva'))return 'Inspeção / Preditiva';
    return 'Outros';
  };
  const tipos=['Preventiva','Corretiva','Inspeção / Preditiva','Outros'].map(nome=>{
    const qtd=doMes.filter(o=>grupoTipo(o)===nome).length;
    return {nome,qtd,pct:doMes.length?Math.round(qtd/doMes.length*100):0};
  }).filter(t=>t.qtd>0);
  // Equipamentos que mais quebram: corretivas do período
  const porEquip={};
  ordens.filter(o=>grupoTipo(o)==='Corretiva').forEach(o=>{
    const nome=rotuloEquipTag(o)||'Sem equipamento';
    porEquip[nome]=(porEquip[nome]||0)+1;
  });
  const topEquipamentos=Object.entries(porEquip)
    .map(([nome,qtd])=>({nome,qtd}))
    .sort((a,b)=>b.qtd-a.qtd||a.nome.localeCompare(b.nome))
    .slice(0,5);
  return {
    periodo,rotuloPeriodo:periodoRotulo(periodo),rotuloPeriodoCurto:periodoRotuloCurto(periodo),
    totalOrdens:ordens.length,
    backlog:{qtd:abertas.length,hh:backlogHH,equipes:porEquipe(abertas,sub=>sub.reduce((s,o)=>s+hhTotalOrdem(o),0))},
    hhMes:{prevista:hhPrevMes,realizada:hhRealMes,qtd:concluidasMes.length,
      pct:hhPrevMes>0?Math.round(hhRealMes/hhPrevMes*100):null,
      equipes:porEquipe(concluidasMes,sub=>({prevista:sub.reduce((s,o)=>s+hhTotalOrdem(o),0),realizada:sub.reduce((s,o)=>s+(Number(o.hhRealizada)||0),0)}))},
    aderencia:{previstas:previstasSemana.length,noPrazo:concluidasNoPrazo.length,
      pct:previstasSemana.length?Math.round(concluidasNoPrazo.length/previstasSemana.length*100):null,
      equipes:porEquipe(previstasSemana,sub=>sub.filter(o=>concluidasNoPrazo.includes(o)).length)},
    idadeMedia:{dias:idades.length?idades.reduce((s,v)=>s+v,0)/idades.length:null,qtd:idades.length,
      equipes:porEquipe(abertas.filter(o=>String(o.dataAbertura||'').slice(0,10)),sub=>{
        const ds=sub.map(o=>Math.max(0,Math.round((hoje-new Date(String(o.dataAbertura).slice(0,10)+'T00:00:00'))/86400000)));
        return ds.length?ds.reduce((s,v)=>s+v,0)/ds.length:null;
      })},
    tiposMes:{total:doMes.length,tipos},
    topEquipamentos
  };
}
function dashOrdensFmtHH(horas){return formatarHorasMinutos((Number(horas)||0)*60);}
function dashOrdensFmtDias(dias){
  if(dias===null||dias===undefined)return '--';
  const v=Math.round(dias*10)/10;
  return v.toLocaleString('pt-BR',{maximumFractionDigits:1})+(v===1?' dia':' dias');
}
function atualizarDashboardOrdens(){
  const area=document.getElementById('dashboard-ordens-conteudo');
  if(!area)return;
  if(!usuarioAtual){area.innerHTML='';return;}
  // Uma leitura de cada lista para o Dashboard inteiro: reler as
  // ordens/equipamentos em cada painel copiava dezenas de milhares
  // de registros por clique com o histórico de anos.
  const ordensDash=lerOrdens(), equipamentosDash=lerEquipamentos();
  const mapaRetrDash=retrabalhoMapa(ordensDash);
  const fontesDash={ordens:ordensDash,equipamentos:equipamentosDash,mapaRetrabalho:mapaRetrDash};
  const c=dashOrdensCalculos(ordensDash,dataLocalISO());
  const painelPrioridadeTotalEq=equipamentosDash.length;
  if(!c.totalOrdens&&!c.hhMes.qtd){
    area.innerHTML=painelPrioridadeDashboardHTML(fontesDash)+taxaFalhasPainelHTML(taxaFalhasResumo(ordensDash,null,null,equipamentosDash))+`<div class="dash-ordens-vazio">Nenhuma ordem em ${escapeHtml(c.rotuloPeriodo)}. Lance ou importe ordens deste período, ou troque o mês no seletor do topo do app (vários meses ou Todos os meses) para ver os outros meses. Nada foi apagado: é só o filtro do período.</div>`;
    return;
  }
  const quebra=(itens,fmt)=>itens.length?itens.map(i=>`${escapeHtml(i.equipe)}: ${fmt(i)}`).join(' · '):'—';
  const coresTipo={'Preventiva':'#2563eb','Corretiva':'#f97316','Inspeção / Preditiva':'#22c55e','Outros':'#94a3b8'};
  const barras=c.tiposMes.tipos.length?c.tiposMes.tipos.map(t=>`
    <div class="dash-ordens-barra-linha">
      <div class="dash-ordens-barra-topo"><span>${escapeHtml(t.nome)}</span><strong>${t.qtd} · ${t.pct}%</strong></div>
      <div class="dash-ordens-barra"><span style="width:${t.pct}%;background:${coresTipo[t.nome]||'#94a3b8'}"></span></div>
    </div>`).join('')
    :'<p class="dash-ordens-vazio">Nenhuma ordem com data prevista neste período.</p>';
  const top=c.topEquipamentos.length?c.topEquipamentos.map(e=>`
    <li><span class="dash-ordens-ponto"></span><div><strong>${escapeHtml(e.nome)}</strong><small>${e.qtd} corretiva${e.qtd===1?'':'s'}</small></div></li>`).join('')
    :'<li class="dash-ordens-vazio">Nenhuma corretiva registrada neste período.</li>';
  area.innerHTML=painelPrioridadeDashboardHTML(fontesDash)+`
  <div class="dash-ordens-cards">
    <div class="dash-ordens-card">
      <span class="dash-ordens-rotulo">Backlog · ${escapeHtml(c.rotuloPeriodoCurto)}</span>
      <strong>${c.backlog.qtd} ${c.backlog.qtd===1?'ordem aberta':'ordens abertas'}</strong>
      <small>HH prevista: ${dashOrdensFmtHH(c.backlog.hh)}</small>
      <small>${quebra(c.backlog.equipes,i=>`${i.qtd} · ${dashOrdensFmtHH(i.valor)}`)}</small>
    </div>
    <div class="dash-ordens-card">
      <span class="dash-ordens-rotulo">HH prevista × realizada (${escapeHtml(c.rotuloPeriodoCurto)})</span>
      <strong>${c.hhMes.pct===null?'--':c.hhMes.pct+'%'}</strong>
      <small>${dashOrdensFmtHH(c.hhMes.realizada)} realizada de ${dashOrdensFmtHH(c.hhMes.prevista)} prevista · ${c.hhMes.qtd} concluída${c.hhMes.qtd===1?'':'s'}</small>
      <small>${quebra(c.hhMes.equipes,i=>`${dashOrdensFmtHH(i.valor.realizada)} / ${dashOrdensFmtHH(i.valor.prevista)}`)}</small>
    </div>
    <div class="dash-ordens-card">
      <span class="dash-ordens-rotulo">Aderência da semana${infoIconeHTML('Ordens previstas da semana concluídas no prazo, sobre o total previsto.','Aderência')}</span>
      <strong>${c.aderencia.pct===null?'--':c.aderencia.pct+'%'}</strong>
      <small>${c.aderencia.noPrazo} de ${c.aderencia.previstas} previstas concluídas no prazo</small>
      <small>${quebra(c.aderencia.equipes,i=>`${i.valor}/${i.qtd}`)}</small>
    </div>
    <div class="dash-ordens-card">
      <span class="dash-ordens-rotulo">Criticidade dos equipamentos${infoIconeHTML('A = crítico, B = importante, C = baixo impacto, pela matriz de criticidade do cadastro.','Criticidade')}</span>
      <strong>${(()=>{const eqs=equipamentosDash;const cont={A:0,B:0,C:0};eqs.forEach(e=>cont[criticidadeLetraEq(e)]++);return `A: ${cont.A} · B: ${cont.B} · C: ${cont.C}`;})()}</strong>
      <small>${painelPrioridadeTotalEq} equipamento(s) cadastrado(s)</small>
    </div>
    <div class="dash-ordens-card">
      <span class="dash-ordens-rotulo">Idade média das abertas${infoIconeHTML('Tempo médio da abertura até hoje das ordens ainda abertas.','Idade média')}</span>
      <strong>${dashOrdensFmtDias(c.idadeMedia.dias)}</strong>
      <small>da abertura até hoje · ${c.idadeMedia.qtd} ${c.idadeMedia.qtd===1?'ordem':'ordens'}</small>
      <small>${quebra(c.idadeMedia.equipes,i=>dashOrdensFmtDias(i.valor))}</small>
    </div>
  </div>
  ${retrabalhoPainelHTML(retrabalhoResumo(ordensDash,null,mapaRetrDash),5)}
  ${taxaFalhasPainelHTML(taxaFalhasResumo(ordensDash,null,null,equipamentosDash))}
  <div class="dash-ordens-paineis">
    <div class="dash-ordens-painel">
      <h4>Preventiva × Corretiva (${escapeHtml(c.rotuloPeriodoCurto)})</h4>
      ${barras}
    </div>
    <div class="dash-ordens-painel">
      <h4>Equipamentos que mais quebram</h4>
      <ul class="dash-ordens-top">${top}</ul>
    </div>
  </div>`;
}


// ===== Relatório mensal em PDF =====
// Fechamento do mês num clique: resumo das ordens, dashboard calculado,
// indicadores salvos, análises PCM e sobressalentes abaixo do mínimo.
const REL_MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
function relatorioMesRotulo(mes){
  const [ano,m]=String(mes||'').split('-');
  const nome=REL_MESES[Number(m)-1];
  return nome?`${nome} de ${ano}`:String(mes||'');
}

function relatorioProgramacaoSemana(hojeISO,fontes){
  // Item 6 do relatório: programação da semana (Programação do Dia).
  // Escolha da semana: de sexta a domingo, se a próxima semana já tem
  // programação salva, ela é a semana útil que vem; senão a semana de
  // hoje; sem dados nela, a próxima semana com programação; por fim a
  // semana salva mais recente. O dia aberto ainda não salvo também conta.
  fontes=fontes||{};
  const hoje=/^\d{4}-\d{2}-\d{2}$/.test(String(hojeISO||''))?hojeISO:dataLocalISO();
  let historico=fontes.programacaoHistorico;
  if(historico===undefined){try{historico=lerProgramacaoDiaHistorico();}catch(e){historico=null;}}
  let diaAtual=fontes.programacaoDia;
  if(diaAtual===undefined){try{diaAtual=lerProgramacaoDia();}catch(e){diaAtual=null;}}
  const diasPorData={};
  const registrar=(diaBruto,dataChave)=>{
    if(!diaBruto||typeof diaBruto!=='object')return;
    const dia=pdNormalizarDiaHistorico(diaBruto,dataChave);
    const linhas=dia.linhas.filter(pdLinhaPreenchida);
    if(linhas.length)diasPorData[dia.data]={data:dia.data,linhas};
  };
  const histNorm=pdNormalizarHistorico(historico||{});
  Object.entries(histNorm.dias).forEach(([data,dia])=>registrar(dia,data));
  registrar(diaAtual,diaAtual&&diaAtual.data);
  const segundas=[...new Set(Object.keys(diasPorData).map(d=>pdSegundaDaSemana(d)))].sort();
  const segundaHoje=pdSegundaDaSemana(hoje);
  const proximaSegunda=pdSomarDiasISO(segundaHoje,7);
  const diaSemanaHoje=new Date(+hoje.slice(0,4),+hoje.slice(5,7)-1,+hoje.slice(8,10)).getDay();
  let segunda=null;
  if(diaSemanaHoje>=5||diaSemanaHoje===0){
    if(segundas.includes(proximaSegunda))segunda=proximaSegunda;
  }
  if(!segunda&&segundas.includes(segundaHoje))segunda=segundaHoje;
  if(!segunda)segunda=segundas.find(m=>m>segundaHoje)||null;
  if(!segunda&&segundas.length)segunda=segundas[segundas.length-1];
  if(!segunda)segunda=segundaHoje;
  const nomes=['SEGUNDA','TERÇA','QUARTA','QUINTA','SEXTA','SÁBADO','DOMINGO'];
  const datas=Array.from({length:7},(_,i)=>pdSomarDiasISO(segunda,i));
  const dias=datas.map((data,i)=>{
    const salvo=diasPorData[data];
    if(!salvo)return null;
    const linhas=salvo.linhas.map(l=>({
      ordem:maiusculasTexto(String(l.ordem||'').trim()),
      atividade:maiusculasTexto(String(l.atividade||'').trim()),
      hh:pdHHNumero(l.hh),
      tecnico:maiusculasTexto(String(l.tecnico||'').trim()),
      tipo:pdTipoLinha(l)
    }));
    const prev=linhas.filter(l=>l.tipo==='preventiva');
    const corr=linhas.filter(l=>l.tipo==='corretiva');
    const hhPrev=pdSomarHHLinhas(prev),hhCorr=pdSomarHHLinhas(corr);
    return {data,dataBR:pdDataBR(data),diaSemana:nomes[i],linhas,
      preventivas:prev.length,corretivas:corr.length,
      hhPreventivas:hhPrev,hhCorretivas:hhCorr,totalHH:hhPrev+hhCorr};
  }).filter(Boolean);
  const soma=campo=>dias.reduce((t,d)=>t+d[campo],0);
  return {segunda,domingo:datas[6],segundaBR:pdDataBR(segunda),domingoBR:pdDataBR(datas[6]),
    dias,totalPreventivas:soma('preventivas'),totalCorretivas:soma('corretivas'),
    hhPreventivas:soma('hhPreventivas'),hhCorretivas:soma('hhCorretivas'),
    totalHH:soma('totalHH')};
}
function relatorioMensalDados(mes,hojeISO,fontes){
  // mes: 'AAAA-MM', lista de meses ou objeto do período (incl. Todos).
  const periodo=Array.isArray(mes)?periodoNormalizar({meses:mes})
    :(mes&&typeof mes==='object'?periodoNormalizar(mes)
    :periodoNormalizar({meses:[mes||periodoMesAtual()]}));
  fontes=fontes||{};
  const ordensTodas=fontes.ordens||lerOrdens();
  const historico=fontes.historico||lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
  const analisesTodas=fontes.analises||lerAnalises();
  const ordens=(ordensTodas||[]).filter(o=>o&&o.status!=='Cancelada');
  const concluidas=ordens.filter(o=>['Concluída','Encerrada'].includes(o.status));
  const abertas=ordens.filter(o=>!['Concluída','Encerrada'].includes(o.status));
  const doMes=ordens.filter(o=>ordemNoPeriodo(o,periodo));
  const concluidasMes=concluidas.filter(o=>periodoContemData(dashOrdensDataConclusao(o),periodo));
  const abertasDoMes=doMes.filter(o=>!['Concluída','Encerrada'].includes(o.status)&&!ordemDePlanoObsoleto(o));
  const vencidas=ordensVencidas((ordensTodas||[]).filter(o=>ordemNoPeriodo(o,periodo)&&!ordemDePlanoObsoleto(o)),hojeISO);
  const equipes=equipesDasOrdens(ordensTodas).map(eq=>{
    const conta=arr=>arr.filter(o=>progEquipeOrdem(o)===eq).length;
    return {equipe:eq,total:conta(doMes),concluidas:conta(concluidasMes),abertas:conta(abertasDoMes),vencidas:vencidas.filter(o=>o._equipe===eq).length};
  }).filter(e=>e.total||e.concluidas||e.abertas||e.vencidas);
  // Dashboard calculado só do período selecionado.
  const dash=dashOrdensCalculos(ordensTodas,hojeISO,periodo);
  // Aderência do período: previstas no período concluídas no prazo.
  const previstasMes=ordens.filter(o=>periodoContemData(o.dataPrevista,periodo));
  const noPrazoMes=previstasMes.filter(o=>{
    if(!['Concluída','Encerrada'].includes(o.status))return false;
    const dc=dashOrdensDataConclusao(o);
    return !!dc&&dc<=String(o.dataPrevista).slice(0,10);
  });
  const aderenciaMes={previstas:previstasMes.length,noPrazo:noPrazoMes.length,
    pct:previstasMes.length?Math.round(noPrazoMes.length/previstasMes.length*100):null};
  // Equipamentos que mais quebraram no período: corretivas do período.
  const porEquip={};
  doMes.filter(o=>normalizarTextoEq(o.tipo).includes('corretiva')).forEach(o=>{
    const nome=rotuloEquipTag(o)||'Sem equipamento';
    porEquip[nome]=(porEquip[nome]||0)+1;
  });
  const topEquipamentos=Object.entries(porEquip)
    .map(([nome,qtd])=>({nome,qtd}))
    .sort((a,b)=>b.qtd-a.qtd||a.nome.localeCompare(b.nome))
    .slice(0,5);
  // Indicadores salvos: cálculo mais recente do período (pela data do cálculo).
  const doHistorico=historicoNoPeriodo((historico||[]).filter(h=>h&&h.resultados),periodo);
  doHistorico.sort((a,b)=>String(b.data||b.timestamp||'').localeCompare(String(a.data||a.timestamp||'')));
  const indicadores=doHistorico.length?doHistorico[0]:null;
  const analisesMes=analisesNoPeriodo(analisesTodas||[],periodo)
    .sort((a,b)=>String(a.data||'').localeCompare(String(b.data||'')));
  const programacaoSemana=relatorioProgramacaoSemana(hojeISO,fontes);
  return {
    mes:periodo.meses[0]||'',meses:periodo.meses,periodo,rotulo:periodoRotulo(periodo),
    temDadosMes:!!(doMes.length||concluidasMes.length||analisesMes.length||indicadores),
    resumo:{total:doMes.length,concluidas:concluidasMes.length,abertas:abertasDoMes.length,
      vencidas:vencidas.length,equipes},
    dash,aderenciaMes,topEquipamentos,indicadores,analisesMes,programacaoSemana
  };
}
async function gerarRelatorioMensalPDF(){
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const periodo=lerPeriodoSelecionado();
  const d=relatorioMensalDados(periodo,dataLocalISO());
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  const marinho=[15,23,42],azul=[30,64,175],escuro=[31,41,55],cinza=[100,116,139];
  const margem=16,largura=178;
  doc.setFillColor(...marinho);doc.rect(0,0,210,34,'F');
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(17);
  doc.text('Relatório de Manutenção — PCM Pro',margem,15);
  doc.setFont('helvetica','normal');doc.setFontSize(11);
  doc.text(`Período: ${d.rotulo}`,margem,23);
  doc.setFontSize(9);
  doc.text(`Emitido em ${new Date().toLocaleString('pt-BR')}`,margem,29.5);
  let y=44;
  const titulo=(texto)=>{
    if(y>262){doc.addPage();y=18;}
    doc.setFont('helvetica','bold');doc.setFontSize(12.5);doc.setTextColor(...escuro);
    doc.text(texto,margem,y);y+=4;
  };
  const aviso=(texto)=>{
    doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...cinza);
    const linhas=doc.splitTextToSize(texto,largura);
    doc.text(linhas,margem,y+4);y+=4+linhas.length*4.6+4;
  };
  const tabela=(head,body,colunas)=>{
    doc.autoTable({startY:y+2,head:[head],body,theme:'striped',
      styles:{fontSize:8.5,cellPadding:2.4,textColor:[45,55,72]},
      headStyles:{fillColor:azul,textColor:255,fontStyle:'bold'},
      columnStyles:colunas||{},margin:{left:margem,right:margem}});
    y=(doc.lastAutoTable?.finalY||y+10)+9;
  };
  if(!d.temDadosMes){
    doc.setFillColor(254,243,199);doc.roundedRect(margem,y-4,largura,13,2,2,'F');
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(146,64,14);
    doc.text(`Sem dados registrados para ${d.rotulo}.`,margem+4,y+4);
    y+=16;
  }
  // 1. Resumo das ordens
  titulo('1. Resumo das ordens');
  tabela(['','Quantidade'],[
    ['Ordens do período (data prevista ou abertura)',String(d.resumo.total)],
    ['Concluídas no período',String(d.resumo.concluidas)],
    ['Ainda abertas (do período)',String(d.resumo.abertas)],
    ['Vencidas hoje (abertas vencidas do período)',String(d.resumo.vencidas)]
  ],{0:{cellWidth:140},1:{cellWidth:38,halign:'center'}});
  if(d.resumo.equipes.length){
    tabela(['Equipe','Total do período','Concluídas','Abertas','Vencidas'],
      d.resumo.equipes.map(e=>[maiusculasTexto(e.equipe),String(e.total),String(e.concluidas),String(e.abertas),String(e.vencidas)]),
      {0:{cellWidth:58},1:{cellWidth:32,halign:'center'},2:{cellWidth:32,halign:'center'},3:{cellWidth:28,halign:'center'},4:{cellWidth:28,halign:'center'}});
  }
  // 2. Dashboard calculado pelas ordens
  titulo('2. Dashboard calculado pelas ordens');
  const quebraTxt=(itens,fmt)=>itens.length?itens.map(i=>`${i.equipe}: ${fmt(i)}`).join(' · '):'—';
  tabela(['Indicador','Resultado','Detalhe'],[
    ['Backlog do período',`${d.dash.backlog.qtd} ordem(ns) aberta(s)`,
      `HH prevista ${dashOrdensFmtHH(d.dash.backlog.hh)} · ${quebraTxt(d.dash.backlog.equipes,i=>`${i.qtd} · ${dashOrdensFmtHH(i.valor)}`)}`],
    ['HH prevista × realizada (período)',d.dash.hhMes.pct===null?'--':d.dash.hhMes.pct+'%',
      `${dashOrdensFmtHH(d.dash.hhMes.realizada)} realizada de ${dashOrdensFmtHH(d.dash.hhMes.prevista)} prevista · ${d.dash.hhMes.qtd} concluída(s)`],
    ['Aderência do período',d.aderenciaMes.pct===null?'--':d.aderenciaMes.pct+'%',
      `${d.aderenciaMes.noPrazo} de ${d.aderenciaMes.previstas} previstas concluídas no prazo`],
    ['Idade média das abertas',dashOrdensFmtDias(d.dash.idadeMedia.dias),
      `da abertura até hoje · ${d.dash.idadeMedia.qtd} ordem(ns)`]
  ],{0:{cellWidth:52},1:{cellWidth:42},2:{cellWidth:84}});
  if(d.dash.tiposMes.tipos.length){
    tabela(['Tipo de manutenção (período)','Quantidade','%'],
      d.dash.tiposMes.tipos.map(t=>[maiusculasTexto(t.nome),String(t.qtd),t.pct+'%']),
      {0:{cellWidth:90},1:{cellWidth:44,halign:'center'},2:{cellWidth:44,halign:'center'}});
  }else aviso('Nenhuma ordem com data prevista ou abertura neste período para preventiva × corretiva.');
  // 3. Equipamentos que mais quebraram
  titulo('3. Equipamentos que mais quebraram no período');
  if(d.topEquipamentos.length){
    tabela(['Equipamento','Corretivas no período'],
      d.topEquipamentos.map(e=>[maiusculasTexto(e.nome),String(e.qtd)]),
      {0:{cellWidth:130},1:{cellWidth:48,halign:'center'}});
  }else aviso('Nenhuma corretiva registrada neste período.');
  // 4. Indicadores salvos do período
  titulo('4. Indicadores salvos do período');
  if(d.indicadores){
    const r=d.indicadores.resultados||{};
    const pct=v=>Number.isFinite(Number(v))?Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%':'--';
    const linhas=[
      ['MTBF',r['MTBF']!==undefined?formatarHorasMinutos(r['MTBF']):'--'],
      ['MTTR',r['MTTR']!==undefined?formatarHorasMinutos(r['MTTR']):'--'],
      ['Disponibilidade',pct(r['Disponibilidade'])],
      ['FMP',pct(r['FMP'])],
      ['Cumprimento da programação',pct(r['Cumprimento Prog.'])],
      ['Backlog',Number.isFinite(Number(r['Backlog']))?Number(r['Backlog']).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' semanas':'--'],
      ['Taxa de atraso',pct(r['Taxa Atraso'])]
    ];
    const ref=[d.indicadores.equipamento,d.indicadores.data?anDataBR(d.indicadores.data):''].filter(Boolean).join(' · ');
    if(ref)aviso(`Cálculo mais recente do período: ${ref}.`);
    tabela(['Indicador','Resultado'],linhas,{0:{cellWidth:100},1:{cellWidth:78}});
  }else aviso('Nenhum cálculo de indicadores salvo neste período. Faça o cálculo em Indicadores para ele entrar no relatório.');
  // 5. Análises PCM do período
  titulo('5. Análises PCM do período');
  if(d.analisesMes.length){
    tabela(['Título','Tipo','Equipamento','Status'],
      d.analisesMes.map(a=>[maiusculasTexto(a.titulo||'(sem título)'),maiusculasTexto(AN_TIPOS[a.tipo]||a.tipo||''),maiusculasTexto(a.equipamento||'—'),maiusculasTexto(a.status||'Aberta')]),
      {0:{cellWidth:72},1:{cellWidth:38},2:{cellWidth:40},3:{cellWidth:28}});
  }else aviso('Nenhuma análise PCM registrada neste período.');
  // 6. Programação da semana (Programação do Dia)
  titulo('6. Programação da semana');
  const sem=d.programacaoSemana;
  const fmtHH=h=>formatarHorasMinutos((Number(h)||0)*60);
  if(sem&&sem.dias.length){
    aviso(`Semana de ${sem.segundaBR} a ${sem.domingoBR}: ${sem.totalPreventivas} preventiva(s) · ${sem.totalCorretivas} corretiva(s) · HH total ${fmtHH(sem.totalHH)} (preventivas ${fmtHH(sem.hhPreventivas)} · corretivas ${fmtHH(sem.hhCorretivas)}).`);
    tabela(['Dia','Preventivas','HH preventivas','Corretivas','HH corretivas','HH do dia'],
      [...sem.dias.map(dia=>[`${dia.diaSemana} ${dia.dataBR}`,String(dia.preventivas),fmtHH(dia.hhPreventivas),
        String(dia.corretivas),fmtHH(dia.hhCorretivas),fmtHH(dia.totalHH)]),
       ['TOTAL DA SEMANA',String(sem.totalPreventivas),fmtHH(sem.hhPreventivas),
        String(sem.totalCorretivas),fmtHH(sem.hhCorretivas),fmtHH(sem.totalHH)]],
      {0:{cellWidth:48},1:{cellWidth:26,halign:'center'},2:{cellWidth:30,halign:'center'},
       3:{cellWidth:26,halign:'center'},4:{cellWidth:30,halign:'center'},5:{cellWidth:18,halign:'center'}});
  }else aviso(`Nenhuma programação registrada na semana de ${sem?sem.segundaBR:''} a ${sem?sem.domingoBR:''}. Monte a programação em Programação do Dia (subindo o Excel das preventivas ou puxando as corretivas das Anotações) e salve o dia para ela entrar neste relatório.`);
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...cinza);
  if(y>272){doc.addPage();y=18;}
  doc.text('Tempos abaixo de 60 em minutos; de 60 em diante, em horas:minutos (h:min).',margem,y);
  const totalPaginas=doc.getNumberOfPages();
  for(let i=1;i<=totalPaginas;i++){
    doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...cinza);
    doc.text(`Página ${i} de ${totalPaginas}`,210-margem,290,{align:'right'});
  }
  await salvarPdfApp(doc,d.periodo.todos?'relatorio-todos-os-meses.pdf'
    :(d.meses.length===1?`relatorio-mensal-${d.meses[0]}.pdf`:`relatorio-periodo-${d.meses.join('_')}.pdf`));
}

function carregarUltimosCalculos() {
const historico = historicoNoPeriodo(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`));
const recentList = document.getElementById('recent-list');

if (historico.length === 0) {
recentList.innerHTML = `<div class="recent-item">Nenhum cálculo em ${escapeHtml(periodoRotulo())}. Troque o mês no seletor do topo para ver outros meses.</div>`;
return;
}

const ultimos = historico.slice(0, 5);
recentList.innerHTML = ultimos.map(item => {
const dataFormatada = new Date(item.timestamp).toLocaleString('pt-BR');
const principais = Object.entries(item.resultados).slice(0, 2);
const resumo = principais.map(([k, v]) => `${k}: ${(k === 'MTBF' || k === 'MTTR') ? formatarHorasMinutos(v) : v}`).join(' | ');
return `
<div class="recent-item" onclick="visualizarHistorico(${item.id})">
<div class="recent-info">
<strong>${textoSeguro(item.equipamento || 'Não especificado')}</strong><br>
<small>${textoSeguro(resumo)}</small>
</div>
<div class="recent-date">${textoSeguro(dataFormatada)}</div>
</div>
`;
}).join('');
}

function atualizarCardsDashboard() {
const historico = historicoNoPeriodo(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`));
if (historico.length === 0) {
['card-mtbf','card-mttr','card-disponibilidade','card-confiabilidade'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent='--'; });
return;
}

const ultimo = historico[0];
const resultados = ultimo.resultados;

document.getElementById('card-mtbf').textContent = resultados['MTBF'] !== undefined ? formatarHorasMinutos(resultados['MTBF']) : '--';
document.getElementById('card-mttr').textContent = resultados['MTTR'] !== undefined ? formatarHorasMinutos(resultados['MTTR']) : '--';
document.getElementById('card-disponibilidade').textContent = resultados['Disponibilidade'] !== undefined ? resultados['Disponibilidade'] + '%' : '--';
document.getElementById('card-confiabilidade').textContent = resultados['Confiabilidade'] !== undefined ? resultados['Confiabilidade'] + '%' : '--';
}

function atualizarGraficosDashboard() {
const historico = historicoNoPeriodo(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`));
if (historico.length === 0) {
['treemap-container','gauge-container','waterfall-container'].forEach(id => { const el=document.getElementById(id); if(el) el.innerHTML='<div class="text-muted text-center p-4">Nenhum dado disponível.</div>'; });
return;
}

const ultimo = historico[0];
const resultados = ultimo.resultados;

atualizarTreemap(resultados);
atualizarGauge(resultados);
atualizarWaterfall(historico);
}

function atualizarTreemap(resultados) {
const container = document.getElementById('treemap-container');
if (!container) return;

const dadosTreemap = [];

if (resultados['MTBF']) {
dadosTreemap.push({ name: 'MTBF', value: parseFloat(resultados['MTBF']), category: 'Tempo médio entre falhas', unidade: '', formatar: (v) => formatarHorasMinutos(v) });
}
if (resultados['MTTR']) {
dadosTreemap.push({ name: 'MTTR', value: parseFloat(resultados['MTTR']), category: 'Tempo médio de reparo', unidade: '', formatar: (v) => formatarHorasMinutos(v) });
}
if (resultados['Confiabilidade']) {
dadosTreemap.push({ name: 'Confiabilidade', value: parseFloat(resultados['Confiabilidade']), category: 'Probabilidade de operação sem falha', unidade: '%', formatar: (v) => v.toFixed(1) });
}
if (resultados['Disponibilidade']) {
dadosTreemap.push({ name: 'Disponibilidade', value: parseFloat(resultados['Disponibilidade']), category: 'Desempenho operacional', unidade: '%', formatar: (v) => v.toFixed(1) });
}
if (resultados['FMP']) {
dadosTreemap.push({ name: 'FMP', value: parseFloat(resultados['FMP']), category: 'Preventivas realizadas', unidade: '%', formatar: (v) => v.toFixed(1) });
}
if (resultados['Cumprimento Prog.']) {
dadosTreemap.push({ name: 'Cumprimento', value: parseFloat(resultados['Cumprimento Prog.']), category: 'HH executadas sobre planejadas', unidade: '%', formatar: (v) => v.toFixed(1) });
}
if (resultados['CPMV']) {
dadosTreemap.push({ name: 'CPMV', value: parseFloat(resultados['CPMV']), category: 'Custo', unidade: '%', formatar: (v) => v.toFixed(2) });
}
if (resultados['Backlog']) {
dadosTreemap.push({ name: 'Backlog', value: parseFloat(resultados['Backlog']), category: 'Backlog', unidade: 'semanas', formatar: (v) => v.toFixed(2) });
}
if (resultados['Taxa Atraso']) {
dadosTreemap.push({ name: 'Taxa Atraso', value: parseFloat(resultados['Taxa Atraso']), category: 'Ordens em atraso', unidade: '%', formatar: (v) => v.toFixed(1) });
}

if (dadosTreemap.length === 0) {
container.innerHTML = '<div class="text-muted text-center p-4">Nenhum dado disponível.</div>';
return;
}

const maxValue = Math.max(...dadosTreemap.map(d => d.value));
const colors = {
'MTBF': '#3b82f6', 'MTTR': '#8b5cf6', 'Confiabilidade': '#10b981',
'Disponibilidade': '#f59e0b', 'FMP': '#06b6d4', 'Cumprimento': '#ec489a',
'CPMV': '#f97316', 'Backlog': '#ef4444', 'Taxa Atraso': '#f59e0b'
};

container.innerHTML = `
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px;">
${dadosTreemap.map(d => {
const percentage = (d.value / maxValue) * 100;
const color = colors[d.name] || '#010710';
return `
<div style="background: ${color}10; border: 2px solid ${color}; border-radius: 12px; padding: 16px; text-align: center;">
<div style="font-size: 0.75rem; color: ${color}; text-transform: uppercase; font-weight: 600;">${d.name}</div>
<div style="font-size: 1.4rem; font-weight: bold; color: #f3f5f7; margin: 8px 0;">
${d.formatar(d.value)} <span style="font-size: 1.0rem; color: #ebedf1;">${d.unidade}</span>
</div>
<div style="font-size: 0.90rem; color: #f5f6f8;">${d.category}</div>
<div style="margin-top: 12px; height: 4px; background: ${color}30; border-radius: 2px;">
<div style="width: ${percentage}%; height: 100%; background: ${color}; border-radius: 2px;"></div>
</div>
</div>
`;
}).join('')}
</div>
`;
}

function atualizarGauge(resultados) {
const container = document.getElementById('gauge-container');
if (!container) return;

const disponibilidade = parseFloat(resultados['Disponibilidade']) || 0;
const meta = 85;
const percentage = Math.min(100, Math.max(0, disponibilidade));
const canvasId = 'gauge-canvas-' + Date.now();

container.innerHTML = `
<div style="text-align: center;">
<div style="position: relative; width: 200px; height: 100px; margin: 0 auto;">
<canvas id="${canvasId}" width="200" height="100" style="width: 200px; height: 100px;"></canvas>
<div style="position: absolute; bottom: 5px; left: 0; right: 0; text-align: center;">
<span style="font-size: 1.5rem; font-weight: bold; color: ${disponibilidade >= meta ? '#10b981' : '#f59e0b'}">${disponibilidade}%</span>
<div style="font-size: 0.7rem; color: #64748b;">Meta: ${meta}%</div>
</div>
</div>
<div style="display: flex; justify-content: center; gap: 20px; margin-top: 10px;">
<div><span style="color: #10b981;">●</span> Acima da Meta</div>
<div><span style="color: #f59e0b;">●</span> Abaixo da Meta</div>
</div>
</div>
`;

setTimeout(() => {
const canvas = document.getElementById(canvasId);
if (canvas) {
const ctx = canvas.getContext('2d');
const width = 200, height = 100;
const centerX = width / 2;
const centerY = height;
const radius = 75;

ctx.clearRect(0, 0, width, height);
ctx.beginPath();
ctx.arc(centerX, centerY, radius, Math.PI, 0, false);
ctx.strokeStyle = '#e2e8f0';
ctx.lineWidth = 12;
ctx.stroke();

const angle = (percentage / 100) * Math.PI;
ctx.beginPath();
ctx.arc(centerX, centerY, radius, Math.PI, Math.PI - angle, true);
ctx.strokeStyle = disponibilidade >= meta ? '#10b981' : '#f59e0b';
ctx.lineWidth = 12;
ctx.stroke();
}
}, 10);
}

function atualizarWaterfall(historico) {
const container = document.getElementById('waterfall-container');
if (!container) return;

if (historico.length < 2) {
container.innerHTML = '<div class="text-muted text-center p-4">Adicione mais cálculos para ver a evolução.</div>';
return;
}

const ultimos = historico.slice(0, 5).reverse();
const labels = ultimos.map((_, i) => `#${i+1}`);
const disponibilidades = ultimos.map(item => parseFloat(item.resultados['Disponibilidade']) || 0);
const canvasId = 'waterfall-canvas-' + Date.now();

container.innerHTML = `
<div><canvas id="${canvasId}" style="max-height: 200px; width: 100%;"></canvas></div>
<div style="display: flex; gap: 16px; justify-content: center; margin-top: 15px;">
<div><span style="display: inline-block; width: 12px; height: 12px; background: #10b981; border-radius: 2px;"></span> Aumento</div>
<div><span style="display: inline-block; width: 12px; height: 12px; background: #ef4444; border-radius: 2px;"></span> Queda</div>
</div>
`;

setTimeout(() => {
const canvas = document.getElementById(canvasId);
if (canvas && typeof Chart !== 'undefined') {
const variacoes = [];
for (let i = 1; i < disponibilidades.length; i++) {
variacoes.push(disponibilidades[i] - disponibilidades[i-1]);
}

if (window.waterfallChartInstance) window.waterfallChartInstance.destroy();

const ctx = canvas.getContext('2d');
window.waterfallChartInstance = new Chart(ctx, {
type: 'bar',
data: {
labels: labels.slice(1),
datasets: [{
label: 'Disponibilidade (%)',
data: disponibilidades.slice(1),
backgroundColor: variacoes.map(v => v >= 0 ? '#10b981' : '#ef4444'),
borderRadius: 6,
barPercentage: 0.7
}]
},
options: {
responsive: true,
maintainAspectRatio: true,
plugins: {
legend: { display: false },
tooltip: {
callbacks: {
label: (context) => {
const valor = context.raw;
const variacao = variacoes[context.dataIndex];
const seta = variacao >= 0 ? '↑' : '↓';
return `${valor}% (${seta} ${Math.abs(variacao).toFixed(1)}%)`;
}
}
}
},
scales: {
y: { beginAtZero: true, max: 100, grid: { color: '#e2e8f0' }, ticks: { color: '#64748b' } },
x: { grid: { display: false }, ticks: { color: '#64748b' } }
}
}
});
}
}, 10);
}

// ==================== CÁLCULOS ====================
function calcularMetricas() {
const equipamento = document.getElementById('equipamento').value || 'Não especificado';
const data = document.getElementById('data').value || dataLocalISO();
const notas = document.getElementById('notas').value || '';

const tempoOperacao = converterHorasMinutosParaMinutos(document.getElementById('tempo_operacao').value);
const falhasMTBF = parseFloat(document.getElementById('falhas_mtbf').value);
const tempoReparo = converterHorasMinutosParaMinutos(document.getElementById('tempo_reparo').value);
const falhasMTTR = parseFloat(document.getElementById('falhas_mttr').value);
const t = converterHorasMinutosParaMinutos(document.getElementById('t').value);
const custoManutencao = parseFloat(document.getElementById('custo_manutencao').value);
const valorAtivos = parseFloat(document.getElementById('valor_ativos').value);
const realizado = parseFloat(document.getElementById('realizado').value);
const programado = parseFloat(document.getElementById('programado').value);
const hhExecutada = converterHorasTextoParaHoras(document.getElementById('hhExecutada').value);
const hhPlanejada = converterHorasTextoParaHoras(document.getElementById('hhPlanejada').value);
const cargaHorariaOS = converterHorasTextoParaHoras(document.getElementById('carga_horaria_os').value);
const capacidadeHoras = converterHorasTextoParaHoras(document.getElementById('capacidade_horas').value);
const osAtrasadas = parseFloat(document.getElementById('os_atrasadas').value);
const totalOsBacklog = parseFloat(document.getElementById('total_os_backlog').value);

const resultados = {};
const camposNaoNegativos = [
['tempo_operacao', tempoOperacao], ['falhas_mtbf', falhasMTBF], ['tempo_reparo', tempoReparo],
['falhas_mttr', falhasMTTR], ['t', t], ['custo_manutencao', custoManutencao],
['valor_ativos', valorAtivos], ['realizado', realizado], ['programado', programado],
['hhExecutada', hhExecutada], ['hhPlanejada', hhPlanejada], ['carga_horaria_os', cargaHorariaOS],
['capacidade_horas', capacidadeHoras], ['os_atrasadas', osAtrasadas], ['total_os_backlog', totalOsBacklog]
];
const negativos = camposNaoNegativos.filter(([id, valor]) => !Number.isNaN(valor) && valor < 0);
if (negativos.length) {
alert('Existem valores negativos. Revise os campos: ' + negativos.map(([id]) => id).join(', '));
return;
}
if (!usuarioAtual) { alert('Faça login antes de calcular e salvar indicadores.'); return; }

let mtbf = null;
if (Number.isFinite(tempoOperacao) && Number.isFinite(falhasMTBF) && tempoOperacao > 0 && falhasMTBF > 0) {
mtbf = tempoOperacao / falhasMTBF;
resultados["MTBF"] = mtbf.toFixed(2);
document.getElementById('mtbf').value = formatarHorasMinutos(mtbf);
}

let mttr = null;
if (Number.isFinite(tempoReparo) && Number.isFinite(falhasMTTR) && falhasMTTR > 0) {
mttr = tempoReparo / falhasMTTR;
resultados["MTTR"] = mttr.toFixed(2);
document.getElementById('mttr').value = formatarHorasMinutos(mttr);
}

if (Number.isFinite(t) && t >= 0 && mtbf !== null && mtbf > 0) {
resultados["Confiabilidade"] = (Math.exp(-t / mtbf) * 100).toFixed(2);
}

if (Number.isFinite(custoManutencao) && Number.isFinite(valorAtivos) && valorAtivos > 0) {
resultados["CPMV"] = ((custoManutencao / valorAtivos) * 100).toFixed(2);
}

if (mtbf !== null && mttr !== null && (mtbf + mttr) > 0) {
resultados["Disponibilidade"] = ((mtbf / (mtbf + mttr)) * 100).toFixed(2);
document.getElementById('disp_mtbf').value = formatarHorasMinutos(mtbf);
document.getElementById('disp_mtbf_mttr').value = formatarHorasMinutos(mtbf + mttr);
}

if (Number.isFinite(realizado) && Number.isFinite(programado) && programado > 0) {
resultados["FMP"] = ((realizado / programado) * 100).toFixed(2);
document.getElementById('total_os').value = resultados["FMP"];
}

if (Number.isFinite(hhExecutada) && Number.isFinite(hhPlanejada) && hhPlanejada > 0) {
resultados["Cumprimento Prog."] = ((hhExecutada / hhPlanejada) * 100).toFixed(2);
document.getElementById('total_prog').value = resultados["Cumprimento Prog."];
}

if (Number.isFinite(cargaHorariaOS) && Number.isFinite(capacidadeHoras) && capacidadeHoras > 0) {
resultados["Backlog"] = (cargaHorariaOS / capacidadeHoras).toFixed(2);
document.getElementById('backlog').value = resultados["Backlog"];
}

if (Number.isFinite(osAtrasadas) && Number.isFinite(totalOsBacklog) && totalOsBacklog > 0) {
resultados["Taxa Atraso"] = ((osAtrasadas / totalOsBacklog) * 100).toFixed(2);
document.getElementById('taxa_atraso').value = resultados["Taxa Atraso"];
}

if (Object.keys(resultados).length === 0) {
document.getElementById('resultados').innerHTML = '<div class="alert alert-warning">Preencha pelo menos um campo.</div>';
return;
}

exibirResultados(resultados);

const dadosHistorico = {
id: Date.now(), equipamento, data, notas, resultados,
timestamp: new Date().toISOString(), usuario: usuarioAtual
};

salvarResultados(dadosHistorico);
if(typeof agendarAjusteTopbar==='function')agendarAjusteTopbar();
}

function exibirResultados(resultados) {
const div = document.getElementById('resultados');
const unidades = {
"MTBF": "", "MTTR": "", "Confiabilidade": "%", "CPMV": "%",
"Disponibilidade": "%", "FMP": "%", "Cumprimento Prog.": "%",
"Backlog": "semanas", "Taxa Atraso": "%"
};

div.innerHTML = `
<div class="row g-3 mt-2">
${Object.entries(resultados).map(([k, v]) => `
<div class="col-md-4 col-lg-3">
<div class="card p-3 text-center">
<small class="text-muted">${textoSeguro(k)}</small>
<h3 class="mb-0">${textoSeguro((k === 'MTBF' || k === 'MTTR') ? formatarHorasMinutos(v) : v)}</h3>
<small class="text-muted">${unidades[k] || ''}</small>
</div>
</div>
`).join('')}
</div>
`;
}

function salvarResultados(dados) {
let historico = lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
if(window.__colarIndicadores){historico=historico.filter(h=>!(h.equipamento===dados.equipamento&&h.data===dados.data));}
historico.unshift(dados);
// Mantém o histórico completo; faça exportações periódicas como cópia de segurança.
salvarLocalStorage(`historicoMetricas_${usuarioAtual}`, historico);
marcarDadosAlterados('indicadores');
exibirHistorico();
atualizarDashboard();
}

function exibirHistorico() {
const lista = document.getElementById("lista-historico");
const filtroEquipamento = document.getElementById('filtro-equipamento')?.value.toLowerCase() || '';
const filtroData = document.getElementById('filtro-data')?.value || '';
const historico = historicoNoPeriodo(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`));

const filtrados = historico.filter(item => {
const matchEquip = String(item.equipamento || '').toLowerCase().includes(filtroEquipamento);
const matchData = !filtroData || item.data === filtroData;
return matchEquip && matchData;
});

if (filtrados.length === 0) {
lista.innerHTML = '<li class="text-muted text-center p-4">Nenhum cálculo encontrado.</li>';
const totalRegistros = document.getElementById('total-registros');
if (totalRegistros) totalRegistros.innerText = historico.length;
return;
}

lista.innerHTML = filtrados.map(item => {
const dataCalc = new Date(item.timestamp).toLocaleString('pt-BR');
const resumo = Object.entries(item.resultados).slice(0, 3).map(([k, v]) => `${k}: ${(k === 'MTBF' || k === 'MTTR') ? formatarHorasMinutos(v) : v}`).join(' | ');
return `
<li>
<div>
<strong>${textoSeguro(item.equipamento || 'Não especificado')}</strong><br>
<small>${textoSeguro(dataCalc)} | Data Ref: ${textoSeguro(item.data)}</small><br>
<small class="text-muted">${textoSeguro(resumo)}</small>
</div>
<div>
<button onclick="visualizarHistorico(${item.id})" class="btn btn-sm btn-outline-primary"><i class="fas fa-eye"></i></button>
<button onclick="excluirHistorico(${item.id})" class="btn btn-sm btn-outline-danger"><i class="fas fa-trash"></i></button>
</div>
</li>
`;
}).join('');

const totalRegistros = document.getElementById('total-registros');
if (totalRegistros) totalRegistros.innerText = historico.length;
}

function visualizarHistorico(id) {
const historico = lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
const item = historico.find(h => Number(h.id) === Number(id));
if (item) {
alternarPagina('metricas');
exibirResultados(item.resultados);
document.getElementById('equipamento').value = item.equipamento;
document.getElementById('data').value = item.data;
document.getElementById('notas').value = item.notas || '';
}
}

function excluirHistorico(id) {
if (confirm('Excluir este cálculo?')) {
let historico = lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
historico = historico.filter(item => Number(item.id) !== Number(id));
salvarLocalStorage(`historicoMetricas_${usuarioAtual}`, historico);
exibirHistorico();
atualizarDashboard();
}
}

function atualizarInformacoes() {
if (confirm('Limpar TODO o histórico?')) {
salvarLocalStorage(`historicoMetricas_${usuarioAtual}`, []);
exibirHistorico();
atualizarDashboard();
alert('Histórico limpo.');
}
}

async function exportarHistorico() {
const lista = historicoNoPeriodo(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`));
if (!lista.length) return alert(`Nenhum histórico em ${periodoRotulo()}.`);
const blob = new Blob([JSON.stringify(lista)], { type: 'application/json;charset=utf-8;' });
const usuarioArquivo = String(usuarioAtual).replace(/[^a-zA-Z0-9_-]+/g, '_');
await salvarArquivoApp(blob,`historico_${usuarioArquivo}_${dataLocalISO()}.json`);
}

async function exportarCSV() {
const historico = historicoNoPeriodo(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`));
if (historico.length === 0) return alert(`Nenhum dado em ${periodoRotulo()}.`);

const todasMetricas = new Set();
historico.forEach(item => Object.keys(item.resultados).forEach(k => todasMetricas.add(k)));
const headers = ['Data', 'Equipamento', 'Data Ref.', ...todasMetricas];
const linhas = [headers];

historico.forEach(item => {
const linha = [new Date(item.timestamp).toLocaleString('pt-BR'), item.equipamento, item.data];
headers.slice(3).forEach(m => linha.push((m === 'MTBF' || m === 'MTTR') && item.resultados[m] ? formatarHorasMinutos(item.resultados[m]) : (item.resultados[m] || '')));
linhas.push(linha);
});

const csv = linhas.map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
const blob = new Blob(['\ufeff', csvEmMaiusculas(csv)], { type: 'text/csv;charset=utf-8;' });
const usuarioArquivo = String(usuarioAtual).replace(/[^a-zA-Z0-9_-]+/g, '_');
await salvarArquivoApp(blob,`metricas_${usuarioArquivo}_${dataLocalISO()}.csv`);
}

async function gerarPDF() {
if (!window.jspdf?.jsPDF) {
alert('A biblioteca de PDF não foi carregada. Verifique sua conexão com a internet e tente novamente.');
return;
}
const { jsPDF } = window.jspdf;
const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

const getValue = (id) => document.getElementById(id)?.value ?? '';
const equipamento = getValue('equipamento').trim() || 'Não especificado';
const data = getValue('data') || new Date().toISOString().slice(0, 10);
const notas = getValue('notas').trim();
const historico = lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
const registro = historico.find(item =>
  item.equipamento === equipamento && item.data === data &&
  item.timestamp && Math.abs(Date.now() - new Date(item.timestamp).getTime()) < 120000
) || historico[0];
const resultados = registro?.resultados || {};
if (!registro || Object.keys(resultados).length === 0) { alert('Calcule os indicadores antes de baixar o PDF.'); return; }
const fmt = (v, casas=2) => Number.isFinite(Number(v)) ? Number(v).toLocaleString('pt-BR',{minimumFractionDigits:casas,maximumFractionDigits:casas}) : 'Não informado';
const unidade = {
  'MTBF':'','MTTR':'','Confiabilidade':'%','CPMV':'%',
  'Disponibilidade':'%','FMP':'%','Cumprimento Prog.':'%',
  'Backlog':'semanas','Taxa Atraso':'%'
};
const definicoes = {
  'MTBF':['Tempo médio entre falhas','Tempo de operação ÷ número de paradas'],
  'MTTR':['Tempo médio para reparo','Tempo total de reparo ÷ número de reparos'],
  'Confiabilidade':['Probabilidade de operar sem falha no intervalo informado','R(t) = e elevado a (-t ÷ MTBF)'],
  'CPMV':['Custo de manutenção sobre o valor dos ativos','Custo de manutenção ÷ valor dos ativos × 100'],
  'Disponibilidade':['Disponibilidade calculada pelo MTBF e MTTR','MTBF ÷ (MTBF + MTTR) × 100'],
  'FMP':['Percentual de preventivas realizadas','Preventivas realizadas ÷ preventivas programadas × 100'],
  'Cumprimento Prog.':['Cumprimento da programação em horas','HH executadas ÷ HH planejadas × 100'],
  'Backlog':['Carga pendente em semanas de capacidade','HH pendentes ÷ capacidade semanal'],
  'Taxa Atraso':['Percentual de ordens atrasadas','OS atrasadas ÷ total de OS × 100']
};
const entradas = [
  ['Tempo de operação',formatarHorasMinutos(converterHorasMinutosParaMinutos(getValue('tempo_operacao'))) ,''],
  ['Número de paradas (MTBF)',getValue('falhas_mtbf'),'paradas'],
  ['Tempo total de reparo',formatarHorasMinutos(converterHorasMinutosParaMinutos(getValue('tempo_reparo'))) ,''],
  ['Número de reparos (MTTR)',getValue('falhas_mttr'),'reparos'],
  ['Intervalo t da confiabilidade',formatarHorasMinutos(converterHorasMinutosParaMinutos(getValue('t'))) ,''],
  ['Custo de manutenção',getValue('custo_manutencao'),'R$'],
  ['Valor dos ativos',getValue('valor_ativos'),'R$'],
  ['Preventivas realizadas',getValue('realizado'),'OS'],
  ['Preventivas programadas',getValue('programado'),'OS'],
  ['HH executadas',getValue('hhExecutada'),'HH'],
  ['HH planejadas',getValue('hhPlanejada'),'HH'],
  ['Carga horária pendente',formatarHorasMinutos(converterHorasTextoParaHoras(getValue('carga_horaria_os')) * 60),''],
  ['Capacidade semanal',formatarHorasMinutos(converterHorasTextoParaHoras(getValue('capacidade_horas')) * 60),''],
  ['OS atrasadas',getValue('os_atrasadas'),'OS'],
  ['Total de OS',getValue('total_os_backlog'),'OS']
];

const azul = [30,64,175], escuro=[31,41,55], cinza=[100,116,139];
const margem=16, largura=178;
doc.setFillColor(...escuro); doc.rect(0,0,210,38,'F');
doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(18);
doc.text('RELATÓRIO GERENCIAL DE PCM',margem,17);
doc.setFont('helvetica','normal'); doc.setFontSize(9);
doc.text('Indicadores de manutenção | Análise do equipamento',margem,25);
doc.text(`Emitido em ${new Date().toLocaleString('pt-BR')} | Usuário: ${usuarioAtual || 'local'}`,margem,32);

doc.setTextColor(escuro[0],escuro[1],escuro[2]); doc.setFont('helvetica','bold'); doc.setFontSize(13);
doc.text('1. Identificação da análise',margem,49);
doc.setFont('helvetica','normal'); doc.setFontSize(10);
doc.text(`Equipamento: ${equipamento}`,margem,57);
doc.text(`Data de referência: ${data.split('-').reverse().join('/')}`,margem,64);

const metricas = Object.entries(resultados).filter(([k,v]) => definicoes[k] && Number.isFinite(Number(v)));
doc.autoTable({
 startY:71, head:[['Indicador','Resultado','Unidade','Interpretação']],
 body:metricas.map(([k,v])=>[k,(k==='MTBF'||k==='MTTR')?formatarHorasMinutos(v):fmt(v,2),unidade[k],definicoes[k][0]]),
 theme:'striped', styles:{fontSize:8,cellPadding:2.5,textColor:[45,55,72]},
 headStyles:{fillColor:azul,textColor:255,fontStyle:'bold'},
 columnStyles:{0:{cellWidth:35},1:{cellWidth:25},2:{cellWidth:22},3:{cellWidth:96}},
 margin:{left:margem,right:margem}
});

let y=(doc.lastAutoTable?.finalY||75)+10;
if(y>235){doc.addPage();y=20;}
doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(...escuro);
doc.text('2. Dados utilizados no cálculo',margem,y);
doc.autoTable({
 startY:y+5, head:[['Dado de entrada','Valor informado','Unidade']],
 body:entradas.filter(row=>String(row[1]).trim()!=='').map(row=>[row[0],row[1],row[2]]),
 theme:'grid',styles:{fontSize:8,cellPadding:2.2},
 headStyles:{fillColor:escuro,textColor:255},
 columnStyles:{0:{cellWidth:85},1:{cellWidth:45},2:{cellWidth:48}},
 margin:{left:margem,right:margem}
});

y=(doc.lastAutoTable?.finalY||y+10)+10;
if(y>245){doc.addPage();y=20;}
doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(...escuro);
doc.text('3. Critérios de cálculo e leitura',margem,y);
const criterios = [
'Tempos abaixo de 60 são apresentados em minutos; de 60 em diante, em horas:minutos (h:min).',
'A confiabilidade utiliza o modelo exponencial, que pressupõe taxa de falhas constante no intervalo analisado.',
'O cumprimento da programação é calculado por HH executadas sobre HH planejadas.',
'O backlog é expresso em semanas usando a capacidade semanal informada.',
'As metas devem ser definidas conforme criticidade, processo e política de manutenção da unidade.'
];
doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(55,65,81);
doc.text(doc.splitTextToSize(criterios.map(t=>'• '+t).join('\n'),largura),margem,y+7);

if(notas){
  y += 34;
  if(y>265){doc.addPage();y=20;}
  doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(...escuro);
  doc.text('4. Observações do PCM',margem,y);
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(55,65,81);
  doc.text(doc.splitTextToSize(notas,largura),margem,y+7);
}
const paginas=doc.getNumberOfPages();
for(let pg=1;pg<=paginas;pg++){
 doc.setPage(pg); doc.setDrawColor(220,225,232); doc.line(margem,285,194,285);
 doc.setFontSize(8); doc.setTextColor(...cinza);
 doc.text('PCM 4.0 | Relatório de apoio à decisão — validar os dados de origem antes de tomar decisões.',margem,290);
 doc.text(`${pg}/${paginas}`,194,290,{align:'right'});
}
const nomeArquivo=String(equipamento).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'')||'equipamento';
await salvarPdfApp(doc,`relatorio_pcm_${nomeArquivo}_${data}.pdf`);
}

// ==================== MODAL ====================
function criarModalAlterar() {
const modal = document.createElement('div');
modal.id = 'modal-alterar';
modal.className = 'modal';
modal.innerHTML = `
<div class="modal-content">
<h3><i class="fas fa-edit"></i> Alterar Anotação</h3>
<textarea id="modal-alterar-texto" class="form-control" rows="3"></textarea>
<div class="anotacao-campos"><label>TAG do equipamento (opcional)<input id="modal-alterar-tag" class="form-control" placeholder="Digite a TAG ou o nome do equipamento"></label>
<label>Urgência<select id="modal-alterar-urgencia" class="form-control">${['Emergência','Urgente','Normal','Baixa'].map(u=>`<option>${u}</option>`).join('')}</select></label></div>
<div class="modal-actions" style="display: flex; gap: 10px; justify-content: flex-end;">
<button onclick="salvarAlteracao()" class="btn btn-primary">Salvar</button>
<button onclick="fecharModalAlterar()" class="btn btn-secondary">Cancelar</button>
</div>
</div>
`;
document.body.appendChild(modal);
}


// ==================== EQUIPAMENTOS (CADASTRO DE ATIVOS) ====================
function chaveEquipamentos(){ return `pcm_equipamentos_${usuarioAtual}`; }
function lerEquipamentos(){ return lerListaLocalStorage(chaveEquipamentos()); }
function salvarEquipamentos(lista){ const ok=salvarLocalStorage(chaveEquipamentos(), lista); if(ok)marcarDadosAlterados('equipamentos'); return ok; }
const normalizarTextoEqMemo=new Map();
function normalizarTextoEq(v){
  const bruto=String(v ?? '');
  let r=normalizarTextoEqMemo.get(bruto);
  if(r===undefined){
    r=bruto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
    if(normalizarTextoEqMemo.size>20000)normalizarTextoEqMemo.clear();
    normalizarTextoEqMemo.set(bruto,r);
  }
  return r;
}

// Identidade do item/sobressalente é o CÓDIGO, nunca a linha/coluna da
// planilha. A chave ignora o que o Excel muda ao mover/copiar células:
// maiúscula/minúscula, acento, espaço (inclusive interno e NBSP),
// apóstrofo de texto, zero à esquerda de código só numérico (texto
// "00123" virando número 123), ".0" de número e notação científica.
function chaveCodigoItem(v){
  let c=String(v ?? '').replace(/[\u200b-\u200d\ufeff]/g,'').trim().replace(/^'+/,'');
  if(/^[+-]?\d+(\.\d+)?[eE][+-]?\d+$/.test(c)){
    const n=Number(c.replace(',','.'));
    if(Number.isFinite(n)&&Number.isInteger(n))c=String(n);
  }
  c=normalizarTextoEq(c).replace(/\s+/g,'');
  if(/^\d+\.0+$/.test(c))c=c.split('.')[0];
  if(/^\d+$/.test(c))c=c.replace(/^0+(?=\d)/,'');
  return c;
}

// TAG pode se repetir na planta real (ex.: LP-120-TA para vários
// acabadores). A identidade do equipamento é TAG + Nome normalizados;
// o id interno novo é estável dessa identidade, sem inventar código.
// TAG sozinha só resolve vínculo quando é única no cadastro: se repete,
// quem liga é o Nome junto da TAG; sem nome exato, não liga em ninguém.
function eqParteIdentidade(v){ return normalizarTextoEq(v).replace(/\s+/g,' ').trim(); }
function eqChaveIdentidade(tag,nome){ return eqParteIdentidade(tag)+'\u0000'+eqParteIdentidade(nome); }
function eqIdentidadeRegistro(eq){ return eqChaveIdentidade(eq?.tag,eq?.nome??eq?.equipamento); }
function eqIdEstavel(tag,nome){
  const chave=eqChaveIdentidade(tag,nome);
  let h1=0xdeadbeef,h2=0x41c6ce57;
  for(let i=0;i<chave.length;i++){
    const c=chave.charCodeAt(i);
    h1=Math.imul(h1^c,2654435761); h2=Math.imul(h2^c,1597334677);
  }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return 'eq_'+(h2>>>0).toString(36)+(h1>>>0).toString(36);
}
function eqIdNovoEstavel(tag,nome,lista){
  const base=eqIdEstavel(tag,nome), chave=eqChaveIdentidade(tag,nome);
  const conflito=(lista||[]).find(e=>e.id===base&&eqIdentidadeRegistro(e)!==chave);
  return conflito?base+'_'+eqIdEstavel(nome,tag).slice(3):base;
}
function eqMesmaIdentidade(a,b){
  return !!a&&!!b&&eqChaveIdentidade(a.tag,a.nome??a.equipamento)===eqChaveIdentidade(b.tag,b.nome??b.equipamento);
}
// Troca TAG <-> Área/Setor (ou TAG <-> Pai) criada por importação com
// colunas mudadas de posição: mesmo Nome e os dois códigos cruzados
// (ex.: ARR001/ARRASTADOR-01/LP-115-TI e LP-115-TI/ARRASTADOR-01/ARR001).
// Nome vazio ou diferente nunca é troca: TAG pode repetir na planta e
// quem separa é o Nome, então sem Nome igual não se conclui nada.
function eqTrocaTagAreaPai(a,b){
  if(!a||!b)return null;
  const nomeA=eqParteIdentidade(a.nome??a.equipamento), nomeB=eqParteIdentidade(b.nome??b.equipamento);
  if(!nomeA||nomeA!==nomeB)return null;
  const tagA=eqParteIdentidade(a.tag), tagB=eqParteIdentidade(b.tag);
  if(!tagA||!tagB||tagA===tagB)return null;
  const areaA=eqParteIdentidade(a.area), areaB=eqParteIdentidade(b.area);
  if(areaA&&areaB&&tagA===areaB&&areaA===tagB)return 'area';
  const paiA=eqParteIdentidade(a.paiTag), paiB=eqParteIdentidade(b.paiTag);
  if(paiA&&paiB&&tagA===paiB&&paiA===tagB)return 'pai';
  return null;
}
function eqAcharTrocaNaLista(dados,lista){
  return (lista||[]).find(e=>e&&!eqMesmaIdentidade(e,dados)&&eqTrocaTagAreaPai(e,dados))||null;
}
function eqResolverNaLista(nome,tag,lista){
  const itens=(lista||[]).filter(e=>e&&(e.tag||e.nome));
  const nomeN=eqParteIdentidade(nome), tagN=eqParteIdentidade(tag);
  if(tagN&&nomeN&&nomeN!==tagN){
    const exato=itens.find(e=>eqIdentidadeRegistro(e)===eqChaveIdentidade(tag,nome));
    if(exato)return exato;
    const porNome=itens.filter(e=>eqParteIdentidade(e.nome)===nomeN);
    if(porNome.length===1)return porNome[0];
    const porTag=itens.filter(e=>eqParteIdentidade(e.tag)===tagN);
    return porTag.length===1?porTag[0]:null;
  }
  if(tagN){
    const porTag=itens.filter(e=>eqParteIdentidade(e.tag)===tagN);
    if(porTag.length===1)return porTag[0];
    if(porTag.length>1)return null;
  }
  if(nomeN){
    const porNome=itens.filter(e=>eqParteIdentidade(e.nome)===nomeN);
    if(porNome.length===1)return porNome[0];
  }
  return null;
}
function eqDoRegistro(reg,lista){
  if(!reg)return null;
  const itens=lista||lerEquipamentos();
  if(reg.equipamentoId){
    const porId=itens.find(e=>e.id===reg.equipamentoId);
    if(porId)return porId;
  }
  return eqResolverNaLista(reg.equipamento??reg.nome,reg.tag,itens);
}
function eqTagRepetida(tag,lista){
  const tagN=eqParteIdentidade(tag);
  return !!tagN&&(lista||lerEquipamentos()).filter(e=>eqParteIdentidade(e.tag)===tagN).length>1;
}
function eqRegistroLigaEquipamento(reg,eq,lista){
  if(!reg||!eq)return false;
  if(reg.equipamentoId)return reg.equipamentoId===eq.id;
  const nomeN=eqParteIdentidade(reg.equipamento??reg.nome), tagN=eqParteIdentidade(reg.tag);
  if(tagN&&tagN!==eqParteIdentidade(eq.tag))return false;
  if(nomeN&&nomeN!==tagN)return nomeN===eqParteIdentidade(eq.nome);
  // Só TAG: vale apenas se ela identifica um único equipamento.
  return !!tagN&&!eqTagRepetida(eq.tag,lista||lerEquipamentos());
}

// Nome para exibir/buscar/exportar: se o registro ficou só com o
// código (equipamento vazio, '—' ou igual à TAG, ex.: plano importado
// antes do equipamento existir com esse código), resolve o Nome pela
// TAG única no cadastro. TAG repetida sem nome não chuta nome nenhum.
function nomeEquipamentoRegistro(reg,lista){
  const nome=String(reg?.equipamento??reg?.nome??'').trim(), tag=String(reg?.tag||'').trim();
  if(nome&&nome!=='—'&&eqParteIdentidade(nome)!==eqParteIdentidade(tag))return nome;
  if(tag){
    const eq=eqResolverNaLista('',tag,lista||lerEquipamentos());
    if(eq?.nome)return eq.nome;
  }
  return nome==='—'?'':nome;
}
// Equipamento e TAG são campos SEPARADOS (como no ERP): equipamento = nome,
// tag = código. Registro antigo com os dois juntos ("BBA-01 - BOMBA...") é
// separado na leitura, sem perder nada, e gravado já separado.
function pareceTagEq(v){
  const t=String(v||'').trim();
  return /^[A-Za-z]{1,8}[-_/ ]?\d[\w\-/]*$/.test(t) && t.length<=30 && !/\s{2,}/.test(t);
}
function separarEquipamentoTag(valor,tagAtual){
  let equipamento=String(valor||'').trim();
  let tag=String(tagAtual||'').trim();
  // Cadastro so e lido quando a separacao realmente precisa dele
  // (antes: relia os 1.651 equipamentos para CADA ordem/plano lido).
  let indice=null;
  const carregarIndice=()=>{
    if(indice)return indice;
    let cadastro=[];
    try{cadastro=lerEquipamentos();}catch(e){}
    indice=eqIndice(cadastro);
    if(!indice.porNome)indice.porNome=new Map();
    return indice;
  };
  const porTag=t=>carregarIndice().porTag.get(normalizarTextoEq(t))||null;
  const porNome=n=>carregarIndice().porNome.get(normalizarTextoEq(n))||null;
  if(tag){
    // Ja separado (caso normal apos a importacao): nada a fazer, sem
    // regex nem leitura do cadastro para cada registro.
    const eqUpper=equipamento.toUpperCase(), tagUpper=tag.toUpperCase();
    if(equipamento&&eqUpper!==tagUpper&&!eqUpper.startsWith(tagUpper+' -')&&!eqUpper.startsWith(tagUpper+' —')&&!eqUpper.endsWith('- '+tagUpper)&&!eqUpper.endsWith('— '+tagUpper))return {equipamento,tag};
    const esc=tag.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    equipamento=equipamento.replace(new RegExp('^'+esc+'\\s*[-—–]\\s*','i'),'')
      .replace(new RegExp('\\s*[-—–]\\s*'+esc+'$','i'),'').trim();
    if(!equipamento||equipamento==='—'||normalizarTextoEq(equipamento)===normalizarTextoEq(tag)) equipamento=porTag(tag)?.nome||(equipamento==='—'?'':equipamento);
    return {equipamento,tag};
  }
  if(!equipamento) return {equipamento:'',tag:''};
  const eqTag=porTag(equipamento);
  if(eqTag) return {equipamento:eqTag.nome||'',tag:eqTag.tag};
  const eqNome=porNome(equipamento);
  if(eqNome) return {equipamento:eqNome.nome,tag:eqNome.tag};
  const partes=equipamento.split(/\s+[-—–]\s+/);
  if(partes.length>=2){
    const primeira=partes[0].trim(), resto=partes.slice(1).join(' - ').trim();
    const ultima=partes[partes.length-1].trim(), antes=partes.slice(0,-1).join(' - ').trim();
    const exato1=eqResolverNaLista(resto,primeira,carregarIndice().lista||[]);
    if(exato1&&eqParteIdentidade(exato1.tag)===eqParteIdentidade(primeira)) return {equipamento:exato1.nome||resto,tag:exato1.tag};
    const exato2=eqResolverNaLista(antes,ultima,carregarIndice().lista||[]);
    if(exato2&&eqParteIdentidade(exato2.tag)===eqParteIdentidade(ultima)) return {equipamento:exato2.nome||antes,tag:exato2.tag};
    if(porTag(primeira)) return {equipamento:porTag(primeira).nome||resto,tag:porTag(primeira).tag};
    if(porTag(ultima)) return {equipamento:porTag(ultima).nome||antes,tag:porTag(ultima).tag};
    if(pareceTagEq(primeira)) return {equipamento:resto,tag:primeira};
    if(pareceTagEq(ultima)) return {equipamento:antes,tag:ultima};
  }
  if(pareceTagEq(equipamento)) return {equipamento:'',tag:equipamento};
  return {equipamento,tag:''};
}
function normalizarEquipTagRegistro(reg){
  if(!reg||typeof reg!=='object') return reg;
  const sep=separarEquipamentoTag(reg.equipamento,reg.tag);
  if(sep.equipamento===(reg.equipamento||'')&&sep.tag===(reg.tag||''))return reg;
  return {...reg,equipamento:sep.equipamento,tag:sep.tag};
}
function migrarEquipTagLista(chave,lista){
  const migrada=(lista||[]).map(normalizarEquipTagRegistro);
  const mudou=migrada.some((r,i)=>r.equipamento!==(lista[i]?.equipamento||'')||r.tag!==(lista[i]?.tag||''));
  if(mudou){ try{salvarLocalStorage(chave,migrada);}catch(e){} }
  return migrada;
}
function chavePlanoEquip(p){ return eqParteIdentidade(p?.codigo)+'|'+eqChaveIdentidade(p?.tag,p?.equipamento); }
function rotuloEquipTag(r){
  const sep=separarEquipamentoTag(r?.equipamento,r?.tag);
  return [sep.equipamento,sep.tag?'TAG '+sep.tag:''].filter(Boolean).join(' · ');
}
function ordensDoEquipamento(eq, ordens, equipamentos){
  if(!eq) return [];
  const listaEq=equipamentos||lerEquipamentos();
  return (ordens || ordensNoPeriodo(lerOrdens())).filter(o => eqRegistroLigaEquipamento(o,eq,listaEq));
}
function criticidadeValidaEq(v){
  const n = normalizarTextoEq(v);
  if(n.startsWith('alt') || n === 'a' || n === '1') return 'Alta';
  if(n.startsWith('baix') || n === 'c' || n === '3') return 'Baixa';
  return 'Média'; // B / 2 / média
}
// ---- Matriz de criticidade (literatura PCM): A=Alta, B=Média, C=Baixa.
// 5 perguntas no cadastro: Segurança, Produção, Qualidade e Custo de
// reparo (Baixo=1, Médio=2, Alto=3) + Reserva (Não=+2, Sim=0).
// Total 4-14: A se >=11 OU (Segurança ou Produção Alto E sem reserva);
// B se 7-10; C se <=6. Respostas incompletas não calculam (null).
// criticidadeManual=true: vale o A/B/C definido na mão, matriz só registra.
const CRIT_PERGUNTAS=[
  ['critSeguranca','Segurança','Se falhar, machuca alguém?'],
  ['critProducao','Produção','Para a produção?'],
  ['critQualidade','Qualidade','Gera refugo/retrabalho?'],
  ['critCusto','Custo de reparo','É caro consertar?']
];
function critNivelValido(v){ const n=normalizarTextoEq(v); return n.startsWith('alt')?'alto':n.startsWith('baix')?'baixo':(n.startsWith('med')?'medio':''); }
function critReservaValida(v){ const n=normalizarTextoEq(v); return n==='sim'||n==='s'?'sim':(n==='nao'||n==='n'?'nao':''); }
function calcularCriticidadeEq(eq){
  const pts={baixo:1,medio:2,alto:3};
  const niveis=CRIT_PERGUNTAS.map(([k])=>critNivelValido(eq?.[k]));
  const reserva=critReservaValida(eq?.critReserva);
  if(niveis.some(n=>!n)||!reserva) return null;
  const pontos=niveis.reduce((t,n)=>t+pts[n],0)+(reserva==='nao'?2:0);
  const semReserva=reserva==='nao';
  const letra=(pontos>=11||(semReserva&&(niveis[0]==='alto'||niveis[1]==='alto')))?'A':(pontos>=7?'B':'C');
  return {letra,pontos,criticidade:criticidadeValidaEq(letra)};
}
function criticidadeEfetivaEq(eq){
  if(!eq) return 'Média';
  if(eq.criticidadeManual) return criticidadeValidaEq(eq.criticidade);
  const calc=calcularCriticidadeEq(eq);
  return calc?calc.criticidade:criticidadeValidaEq(eq.criticidade);
}
function criticidadeLetraEq(eq){ const c=criticidadeEfetivaEq(eq); return c==='Alta'?'A':c==='Baixa'?'C':'B'; }
function etiquetaCriticidadeHTML(eq,soLetra){
  const c=criticidadeEfetivaEq(eq), letra=criticidadeLetraEq(eq);
  return `<span class="eq-criticidade ${c}" title="Criticidade ${letra} (${c})">${soLetra?letra:letra+' · '+c}</span>`;
}
function registroNaCriticidadeEq(reg,critFiltro,listaEq){
  if(!critFiltro) return true;
  const eq=eqDoRegistro(reg,listaEq||lerEquipamentos());
  return !!eq&&criticidadeEfetivaEq(eq)===critFiltro;
}
function atualizarResultadoCriticidadeForm(){
  const form=document.getElementById('form-eq'); const caixa=document.getElementById('eq-crit-resultado');
  if(!form||!caixa) return;
  const dados=Object.fromEntries(new FormData(form).entries());
  const manual=dados.criticidadeModo&&dados.criticidadeModo!=='automatica';
  const calc=calcularCriticidadeEq(dados);
  const letra=manual?dados.criticidadeModo:(calc?calc.letra:'');
  const rotulos={A:'CRITICIDADE A — Crítico: plano apertado, prioridade máxima',B:'CRITICIDADE B — Importante: plano normal, acompanhar',C:'CRITICIDADE C — Baixo impacto: pode esperar'};
  caixa.className='eq-crit-resultado'+(letra?' crit-'+letra:'');
  caixa.textContent=letra?rotulos[letra]+(manual?' (definida manualmente)':` (${calc.pontos} pontos na matriz)`)
    :'Responda as 5 perguntas para o app calcular A, B ou C — ou defina manualmente abaixo.';
}

// ---- Priorização de corretivas (literatura PCM, cap. documentação):
// urgência do pedido x criticidade A/B/C do equipamento.
// Urgência: Emergência=40, Urgente=30, Normal=20, Baixa=10 (sem
// urgência lançada vale Normal). Criticidade: A=30, B=20, C=10
// (equipamento sem cadastro vale B, neutro). Pontos 20-70:
// P1 >=60, P2 50-59, P3 40-49, P4 <40. Fila: mais pontos primeiro;
// empate, quem chegou antes (data/id).
function urgenciaValida(v){
  const n=normalizarTextoEq(v);
  if(n.startsWith('emerg'))return 'Emergência';
  if(n.startsWith('urgent'))return 'Urgente';
  if(n.startsWith('baix'))return 'Baixa';
  if(n.startsWith('norm'))return 'Normal';
  return '';
}
function urgenciaEfetiva(item){ return urgenciaValida(item?.urgencia)||'Normal'; }
function prioridadeCalculada(item,eq){
  const urgencia=urgenciaEfetiva(item);
  const letra=eq?criticidadeLetraEq(eq):'B';
  const pontos={ 'Emergência':40,'Urgente':30,'Normal':20,'Baixa':10 }[urgencia]
    +{A:30,B:20,C:10}[letra];
  const classe=pontos>=60?'P1':pontos>=50?'P2':pontos>=40?'P3':'P4';
  return {urgencia,letra,pontos,classe,semCadastro:!eq};
}
function etiquetaPrioridadeHTML(item,eq){
  const pr=prioridadeCalculada(item,eq);
  return `<span class="prio-etiqueta prio-${pr.classe}" title="Prioridade ${pr.classe} · ${pr.pontos} pontos (urgência ${pr.urgencia} x criticidade ${pr.letra}${pr.semCadastro?', sem cadastro vale B':''})">${pr.classe} · ${pr.letra} · ${escapeHtml(pr.urgencia.toUpperCase())}</span>`;
}
// Só TAG: devolve equipamento apenas quando a TAG é única. Repetida = null.
function eqDaTag(tag,listaEq){ return eqMapaPorTag(listaEq||lerEquipamentos()).get(normalizarTextoEq(tag))||null; }
// TAG da anotação: campo tag quando preenchido; senão procura no texto
// uma TAG cadastrada (anotações antigas são só texto livre).
function anotacaoTagEfetiva(a,listaEq){
  if(a?.tag&&String(a.tag).trim())return String(a.tag).trim().toUpperCase();
  const texto=' '+normalizarTextoEq(a?.texto).replace(/[^a-z0-9]+/g,' ')+' ';
  const achado=(listaEq||lerEquipamentos()).find(e=>e.tag&&texto.includes(' '+normalizarTextoEq(e.tag).replace(/[^a-z0-9]+/g,' ')+' '));
  return achado?String(achado.tag).toUpperCase():'';
}
function ordenarFilaPrioridade(lista,tagDe,listaEq){
  const eqs=listaEq||lerEquipamentos();
  return lista.map((item,i)=>{const ref=tagDe(item);const eq=ref&&typeof ref==='object'?eqDoRegistro(ref,eqs):eqDoRegistro({equipamento:item?.equipamento,tag:ref},eqs);return {item,i,pr:prioridadeCalculada(item,eq)};})
    .sort((a,b)=>b.pr.pontos-a.pr.pontos||a.i-b.i).map(x=>x.item);
}

// ---- Retrabalho (literatura PCM: controle/indicadores) ----
// Mesma falha voltando pouco tempo depois do reparo: corretiva aberta
// com a mesma TAG e falha semelhante a outra corretiva encerrada/
// concluída em até 30 dias ganha a etiqueta RETRABALHO com os dias.
// O app marca sozinho e sugere; Davidson confirma ou descarta —
// descartado não entra no percentual. A decisão fica gravada na
// própria ordem (retrabalhoConfirmacao + retrato da ordem anterior),
// então vai no backup completo, sobrevive à reimportação da planilha
// e continua valendo mesmo se a ordem anterior for editada depois.
// Percentual do período = retrabalhos (confirmados + aguardando
// confirmação) ÷ corretivas do período. Sem falha semelhante ou
// passou de 30 dias, não marca nada: nada é inventado.
const RETRABALHO_DIAS=30;
const RETRABALHO_REGRA='Retrabalho: corretiva do mesmo equipamento (TAG + nome, pois a TAG pode repetir) e falha semelhante a outra corretiva encerrada/concluída em até 30 dias. O app marca sozinho; confirme ou descarte — descartado não entra no percentual. % do período = retrabalhos (confirmados + aguardando confirmação) ÷ corretivas do período.';
function retrabalhoEhCorretiva(o){ return normalizarTextoEq(o?.tipo).includes('corretiva'); }
function retrabalhoTextoFalha(o){ return String(o?.falha||'').trim()||String(o?.descricao||'').trim(); }
function retrabalhoTokens(texto){
  const parar=new Set(['de','da','do','das','dos','em','no','na','nos','nas','com','sem','por','para','que','foi','esta','este','essa','esse','uma','uns','umas','ao','aos','se','e','ou','a','o','as','os','um','volto','voltou','novamente','deu','dar','fazer','feito','trocar','troca','reparo','reparar','conserto','consertar','manutencao','corretiva','servico','verificar','verificacao']);
  return new Set(normalizarTextoEq(texto).replace(/[^a-z0-9]+/g,' ').split(' ')
    .filter(t=>t.length>=3&&!parar.has(t)));
}
function retrabalhoFalhasSemelhantes(a,b){
  const ta=retrabalhoTokens(a), tb=retrabalhoTokens(b);
  if(!ta.size||!tb.size)return false;
  let comuns=0; ta.forEach(t=>{ if(tb.has(t))comuns++; });
  if(!comuns)return false;
  const menor=Math.min(ta.size,tb.size);
  // Uma palavra-chave específica contida na outra já liga (ex.:
  // VAZAMENTO × VAZAMENTO DE ÓLEO); com 2+ palavras dos dois lados,
  // pede pelo menos 2 em comum e metade da menor descrição, para
  // "TROCAR ROLAMENTO" não virar retrabalho de "TROCAR CORREIA".
  if(menor===1)return comuns===1;
  return comuns>=2&&comuns/menor>=0.5;
}
function retrabalhoDataISO(v){
  const d=String(v||'').slice(0,10);
  return /^\d{4}-\d{2}-\d{2}$/.test(d)?d:'';
}
function retrabalhoDataConclusao(o){
  return retrabalhoDataISO(o?.dataHoraFim)||retrabalhoDataISO(o?.atualizadaEm);
}
function retrabalhoDataAbertura(o){
  return retrabalhoDataISO(o?.dataAbertura)||retrabalhoDataISO(o?.criadaEm)||retrabalhoDataISO(o?.dataPrevista);
}
function retrabalhoDiasEntre(deISO,ateISO){
  if(!deISO||!ateISO)return null;
  const dias=Math.round((new Date(ateISO+'T00:00:00')-new Date(deISO+'T00:00:00'))/86400000);
  return Number.isFinite(dias)?dias:null;
}
function retrabalhoSituacao(o){
  const s=normalizarTextoEq(o?.retrabalhoConfirmacao);
  return s==='confirmado'?'confirmado':(s==='descartado'?'descartado':'pendente');
}
// Detecta o retrabalho de UMA ordem contra a lista (todas as ordens,
// sem filtro de período: a anterior pode ser do mês passado).
function retrabalhoDaOrdem(ordem,lista){
  if(!ordem||ordem.status==='Cancelada'||!retrabalhoEhCorretiva(ordem))return null;
  const tagN=normalizarTextoEq(ordem.tag);
  const identidade=eqChaveIdentidade(ordem.tag,ordem.equipamento);
  const abertura=retrabalhoDataAbertura(ordem);
  const falha=retrabalhoTextoFalha(ordem);
  if(!tagN||!abertura||!falha)return null;
  let melhor=null;
  (lista||[]).forEach(anterior=>{
    if(!anterior||anterior.id===ordem.id||!retrabalhoEhCorretiva(anterior))return;
    if(!['Concluída','Encerrada'].includes(anterior.status))return;
    if(eqChaveIdentidade(anterior.tag,anterior.equipamento)!==identidade)return;
    const conclusao=retrabalhoDataConclusao(anterior);
    const dias=retrabalhoDiasEntre(conclusao,abertura);
    if(dias===null||dias<0||dias>RETRABALHO_DIAS)return;
    if(!retrabalhoFalhasSemelhantes(falha,retrabalhoTextoFalha(anterior)))return;
    if(!melhor||dias<melhor.dias)melhor={anterior,conclusao,dias};
  });
  const situacao=retrabalhoSituacao(ordem);
  if(!melhor){
    // Confirmado continua valendo pelo retrato gravado, mesmo se a
    // ordem anterior mudar/sair depois da confirmação.
    const retrato=ordem.retrabalhoInfo;
    if(situacao==='confirmado'&&retrato&&(retrato.deNumero||retrato.deId)){
      return {ordemId:ordem.id,situacao,dias:Number(retrato.dias)||0,
        deId:retrato.deId||'',deNumero:retrato.deNumero||'',
        deNumeroExterno:retrato.deNumeroExterno||'',
        falhaAnterior:retrato.falhaAnterior||'',dataConclusaoAnterior:retrato.dataConclusaoAnterior||'',
        falha,tag:String(ordem.tag||'').toUpperCase(),equipamento:String(ordem.equipamento||'').toUpperCase()};
    }
    return null;
  }
  return {ordemId:ordem.id,situacao,dias:melhor.dias,
    deId:melhor.anterior.id||'',deNumero:melhor.anterior.numero||'',
    deNumeroExterno:melhor.anterior.numeroExterno||'',
    falhaAnterior:retrabalhoTextoFalha(melhor.anterior),
    dataConclusaoAnterior:melhor.conclusao,
    falha,tag:String(ordem.tag||'').toUpperCase(),equipamento:String(ordem.equipamento||'').toUpperCase()};
}
// Mapa id -> retrabalho de todas as ordens, agrupando por TAG para
// não comparar todo mundo com todo mundo (planta com milhares).
function retrabalhoMapa(lista){
  const ordens=lista||lerOrdens();
  const porTag=new Map();
  ordens.forEach(o=>{
    const tagN=normalizarTextoEq(o?.tag);
    if(!tagN)return;
    const chave=eqChaveIdentidade(o.tag,o.equipamento);
    if(!porTag.has(chave))porTag.set(chave,[]);
    porTag.get(chave).push(o);
  });
  const mapa=new Map();
  ordens.forEach(o=>{
    const info=retrabalhoDaOrdem(o,porTag.get(eqChaveIdentidade(o?.tag,o?.equipamento))||[]);
    if(info)mapa.set(o.id,info);
  });
  return mapa;
}
function retrabalhoResumo(lista,periodo,mapaPronto){
  const ordens=lista||lerOrdens();
  const per=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  const corretivas=ordens.filter(o=>o&&o.status!=='Cancelada'&&retrabalhoEhCorretiva(o)&&ordemNoPeriodo(o,per));
  const mapa=mapaPronto||retrabalhoMapa(ordens);
  const linhas=corretivas.map(o=>({ordem:o,info:mapa.get(o.id)||null})).filter(l=>l.info)
    .sort((a,b)=>String(retrabalhoDataAbertura(b.ordem)).localeCompare(String(retrabalhoDataAbertura(a.ordem)))
      ||a.info.dias-b.info.dias);
  const contam=linhas.filter(l=>l.info.situacao!=='descartado');
  const confirmados=linhas.filter(l=>l.info.situacao==='confirmado').length;
  const pendentes=linhas.filter(l=>l.info.situacao==='pendente').length;
  const descartados=linhas.filter(l=>l.info.situacao==='descartado').length;
  const pct=corretivas.length?Math.round(contam.length/corretivas.length*1000)/10:null;
  return {periodo:per,rotuloPeriodo:periodoRotulo(per),rotuloPeriodoCurto:periodoRotuloCurto(per),
    totalCorretivas:corretivas.length,totalRetrabalho:contam.length,
    confirmados,pendentes,descartados,pct,linhas};
}
function retrabalhoPctTexto(pct){
  return pct===null||pct===undefined?'--':Number(pct).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
}
function retrabalhoEtiquetaHTML(info,comBotoes){
  if(!info)return '';
  const diasTxt=info.dias===0?'no mesmo dia':(info.dias===1?'1 dia depois':info.dias+' dias depois');
  if(info.situacao==='descartado')
    return `<span class="retrabalho-etiqueta descartado" title="Retrabalho descartado por você: não entra no percentual">RETRABALHO DESCARTADO</span>`;
  const titulo=`Mesma falha voltou ${diasTxt} da ordem ${info.deNumero||'anterior'} encerrada/concluída${info.situacao==='confirmado'?' · confirmado por você':' · aguardando sua confirmação'}`;
  let html=`<span class="retrabalho-etiqueta ${info.situacao}" title="${escapeHtml(titulo)}">RETRABALHO · ${escapeHtml(diasTxt.toUpperCase())}</span>`;
  if(comBotoes&&info.situacao==='pendente'){
    html+=` <button type="button" class="retrabalho-btn confirmar" title="Confirmar: foi retrabalho mesmo" onclick="confirmarRetrabalho('${info.ordemId}')"><i class="fas fa-check"></i> Confirmar</button>`
      +` <button type="button" class="retrabalho-btn descartar" title="Descartar: não foi retrabalho (não entra no percentual)" onclick="descartarRetrabalho('${info.ordemId}')"><i class="fas fa-times"></i> Descartar</button>`;
  }
  return html;
}
function retrabalhoDefinirSituacao(id,situacao){
  const lista=lerOrdens();
  const i=lista.findIndex(o=>o.id===id);
  if(i<0)return false;
  const info=retrabalhoDaOrdem(lista[i],lista);
  if(situacao==='confirmado'&&!info)return false;
  lista[i]={...lista[i],
    retrabalhoConfirmacao:situacao,
    retrabalhoInfo:situacao==='confirmado'&&info
      ?{deId:info.deId,deNumero:info.deNumero,deNumeroExterno:info.deNumeroExterno,
        dias:info.dias,falhaAnterior:info.falhaAnterior,
        dataConclusaoAnterior:info.dataConclusaoAnterior,
        confirmadoEm:new Date().toISOString()}
      :(situacao==='pendente'?undefined:lista[i].retrabalhoInfo),
    atualizadaEm:new Date().toISOString()};
  if(situacao==='pendente'){delete lista[i].retrabalhoConfirmacao;delete lista[i].retrabalhoInfo;}
  if(!salvarOrdens(lista))return false;
  // Redesenha o que estiver na tela, sem trocar de página.
  if(document.getElementById('page-ordens')?.classList.contains('active'))renderizarOrdens();
  if(document.getElementById('page-dashboard')?.classList.contains('active'))atualizarDashboard();
  if(document.getElementById('page-metricas')?.classList.contains('active'))atualizarRetrabalhoIndicadores();
  if(document.getElementById('page-equipamentos')?.classList.contains('active'))renderizarEquipamentos();
  return true;
}
function confirmarRetrabalho(id){
  if(retrabalhoDefinirSituacao(id,'confirmado'))alert('Retrabalho confirmado. Ele entra no percentual e no painel de prioridade do equipamento.');
}
function descartarRetrabalho(id){
  if(retrabalhoDefinirSituacao(id,'descartado'))alert('Retrabalho descartado. Ele não entra no percentual.');
}
function desfazerRetrabalho(id){
  if(retrabalhoDefinirSituacao(id,'pendente'))alert('Decisão desfeita: o retrabalho voltou a aguardar sua confirmação.');
}
function retrabalhoLinhaHTML(l){
  const o=l.ordem, info=l.info;
  return `<div class="retrabalho-linha">
    <span class="retrabalho-texto"><strong>${escapeHtml(info.equipamento||info.tag)}</strong>
    <small>${escapeHtml(info.tag)} · ${escapeHtml(o.numero||'')} · ${escapeHtml(info.falha)}</small>
    <small>Voltou ${info.dias===0?'no mesmo dia':(info.dias===1?'1 dia':info.dias+' dias')} depois da ${escapeHtml(info.deNumero||'ordem anterior')}${info.dataConclusaoAnterior?' ('+escapeHtml(dataBRPlano(info.dataConclusaoAnterior))+')':''}${info.situacao==='confirmado'?' · confirmado':(info.situacao==='descartado'?' · descartado (fora do %)':' · aguardando confirmação')}</small></span>
    <span class="retrabalho-acoes">${retrabalhoEtiquetaHTML(info,true)}${info.situacao!=='pendente'?` <button type="button" class="retrabalho-btn" title="Desfazer a decisão" onclick="desfazerRetrabalho('${o.id}')">Desfazer</button>`:''}</span>
  </div>`;
}
function retrabalhoPainelHTML(resumo,limite){
  const r=resumo||retrabalhoResumo();
  const visiveis=r.linhas.slice(0,limite||8);
  return `<div class="dash-ordens-painel retrabalho-painel">
    <div class="painel-prio-cab"><h4>Retrabalho (${escapeHtml(r.rotuloPeriodoCurto)})${infoIconeHTML('Mesmo equipamento (TAG + nome) e falha semelhante voltando em até 30 dias depois de uma corretiva encerrada/concluída. Confirme ou descarte cada um; descartado não entra no percentual.','Retrabalho')}</h4>
    <span class="retrabalho-botoes">
      <button type="button" class="btn btn-outline-light btn-sm" onclick="baixarRetrabalhoExcel()"><i class="fas fa-file-excel"></i> Excel</button>
      <button type="button" class="btn btn-outline-light btn-sm" onclick="baixarRetrabalhoPDF()"><i class="fas fa-file-pdf"></i> PDF</button>
    </span></div>
    <div class="retrabalho-resumo">
      <strong class="retrabalho-pct">${retrabalhoPctTexto(r.pct)}</strong>
      <span>${r.totalRetrabalho} de ${r.totalCorretivas} corretiva(s) foram retrabalho no período
      <small>${r.confirmados} confirmado(s) · ${r.pendentes} aguardando confirmação${r.descartados?' · '+r.descartados+' descartado(s), fora do %':''}</small></span>
    </div>
    ${visiveis.length?`<div class="retrabalho-lista">${visiveis.map(retrabalhoLinhaHTML).join('')}</div>`
      :'<p class="dash-ordens-vazio">Nenhum retrabalho detectado neste período.</p>'}
    ${r.linhas.length>visiveis.length?`<small class="retrabalho-mais">Mostrando ${visiveis.length} de ${r.linhas.length} — lista completa no Excel/PDF.</small>`:''}
  </div>`;
}
// ---- Taxa de falhas (literatura PCM, prévia aprovada 26/12/2026) ----
// Falha = ordem corretiva do período (tipo Corretiva OU plano com o
// código de corretiva configurado, mesma regra do retrabalho), sem
// canceladas, respeitando o período global do topo. Taxa geral =
// falhas ÷ dias decorridos do período: mês passado conta o mês
// cheio, mês atual conta até hoje (inclusive), mês futuro conta 0;
// vários meses somam. "Todos os meses": do mês da ordem mais antiga
// até hoje. Ranking: top 5 equipamentos (equipamento e TAG
// separados, criticidade A/B/C do cadastro quando houver).
function taxaFalhasEhCorretiva(o){
  return retrabalhoEhCorretiva(o)||ehPlanoCorretiva(planoOrdemTexto(o));
}
function taxaFalhasDiasMes(mes,hojeISO){
  const hoje=/^\d{4}-\d{2}-\d{2}$/.test(String(hojeISO||''))?hojeISO:dataLocalISO();
  const mesHoje=hoje.slice(0,7);
  if(mes>mesHoje)return 0;
  if(mes===mesHoje)return Number(hoje.slice(8,10));
  return new Date(Number(mes.slice(0,4)),Number(mes.slice(5,7)),0).getDate();
}
function taxaFalhasDiasPeriodo(periodo,lista,hojeISO){
  const per=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  const hoje=/^\d{4}-\d{2}-\d{2}$/.test(String(hojeISO||''))?hojeISO:dataLocalISO();
  if(!per.todos)return per.meses.reduce((t,m)=>t+taxaFalhasDiasMes(m,hoje),0);
  const meses=(lista||[]).map(o=>ordemMesReferencia(o)).filter(Boolean).sort();
  if(!meses.length)return taxaFalhasDiasMes(hoje.slice(0,7),hoje);
  let total=0, cursor=meses[0];
  const fim=hoje.slice(0,7);
  while(cursor<=fim){
    total+=taxaFalhasDiasMes(cursor,hoje);
    const d=new Date(Number(cursor.slice(0,4)),Number(cursor.slice(5,7)),1);
    cursor=dataLocalISO(d).slice(0,7);
  }
  return total;
}
function taxaFalhasResumo(lista,periodo,hojeISO,equipamentos){
  const ordens=lista||lerOrdens();
  const per=periodo?periodoNormalizar(periodo):lerPeriodoSelecionado();
  const falhas=ordens.filter(o=>o&&o.status!=='Cancelada'&&taxaFalhasEhCorretiva(o)&&ordemNoPeriodo(o,per));
  const dias=taxaFalhasDiasPeriodo(per,ordens,hojeISO);
  const taxa=dias>0?falhas.length/dias:null;
  const eqs=equipamentos||lerEquipamentos();
  const porChave=new Map();
  falhas.forEach(o=>{
    const sep=separarEquipamentoTag(o.equipamento,o.tag);
    const equipamento=maiusculasTexto(sep.equipamento||'SEM EQUIPAMENTO');
    const tag=maiusculasTexto(sep.tag||'');
    const chave=tag?eqChaveIdentidade(tag,equipamento):normalizarTextoEq(equipamento);
    const atual=porChave.get(chave)||{equipamento,tag,qtd:0};
    atual.qtd++;
    if(!atual.tag&&tag)atual.tag=tag;
    porChave.set(chave,atual);
  });
  const ranking=[...porChave.values()].map(item=>{
    const eq=eqResolverNaLista(item.equipamento,item.tag,eqs);
    return {...item,criticidade:eq?criticidadeLetraEq(eq):''};
  }).sort((a,b)=>b.qtd-a.qtd||a.equipamento.localeCompare(b.equipamento)||a.tag.localeCompare(b.tag)).slice(0,5);
  return {periodo:per,rotuloPeriodo:periodoRotulo(per),rotuloPeriodoCurto:periodoRotuloCurto(per),
    totalFalhas:falhas.length,dias,taxa,ranking};
}
function taxaFalhasTaxaTexto(taxa){
  if(taxa===null||taxa===undefined||!Number.isFinite(taxa))return '--';
  return Number(taxa).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2})+'/dia';
}
function taxaFalhasPainelHTML(resumo){
  const r=resumo||taxaFalhasResumo();
  const cores={A:'#f87171',B:'#fbbf24',C:'#4ade80'};
  const linhas=r.ranking.length?r.ranking.map(item=>`
      <div class="taxa-falhas-linha">
        <span>${escapeHtml(item.equipamento)}${item.tag?' · TAG '+escapeHtml(item.tag):''}${item.criticidade?' · <b style="color:'+cores[item.criticidade]+'">'+item.criticidade+'</b>':''}</span>
        <strong>${item.qtd} ${item.qtd===1?'falha':'falhas'}</strong>
      </div>`).join('')
    :'<p class="dash-ordens-vazio">Nenhuma falha (ordem corretiva) neste período.</p>';
  return `<div class="dash-ordens-painel taxa-falhas-painel">
    <h4>📉 Taxa de falhas — ${escapeHtml(r.rotuloPeriodoCurto)}${infoIconeHTML('Calculado das ordens corretivas do período (tipo Corretiva ou código de corretiva configurado). Dias: mês passado conta o mês cheio, mês atual até hoje.','Taxa de falhas')}</h4>
    <div class="taxa-falhas-cards">
      <div class="taxa-falhas-card"><span>Falhas no período</span><strong>${r.totalFalhas}</strong><small>ordens corretivas</small></div>
      <div class="taxa-falhas-card"><span>Taxa geral</span><strong>${taxaFalhasTaxaTexto(r.taxa)}</strong><small>${r.totalFalhas} ${r.totalFalhas===1?'falha':'falhas'} em ${r.dias} ${r.dias===1?'dia':'dias'}</small></div>
    </div>
    <div class="taxa-falhas-ranking-titulo">Equipamentos que mais falham</div>
    ${linhas}
  </div>`;
}
function atualizarTaxaFalhasIndicadores(){
  const area=document.getElementById('indicadores-taxa-falhas');
  if(!area)return;
  area.innerHTML=usuarioAtual?taxaFalhasPainelHTML(taxaFalhasResumo()):'';
}
function atualizarRetrabalhoIndicadores(){
  atualizarTaxaFalhasIndicadores();
  const area=document.getElementById('indicadores-retrabalho');
  if(!area)return;
  area.innerHTML=usuarioAtual?retrabalhoPainelHTML(retrabalhoResumo(),8):'';
}
const RETRABALHO_COLUNAS=['TAG','Equipamento','Ordem (retrabalho)','Nº externo','Abertura','Falha que voltou','Ordem anterior','Conclusão da anterior','Dias depois','Falha anterior','Situação'];
function retrabalhoLinhaArray(l){
  const o=l.ordem, info=l.info;
  return [info.tag,info.equipamento,o.numero||'',o.numeroExterno||'',
    retrabalhoDataAbertura(o)?dataBRPlano(retrabalhoDataAbertura(o)):'',
    info.falha,info.deNumero||'',
    info.dataConclusaoAnterior?dataBRPlano(info.dataConclusaoAnterior):'',
    info.dias,info.falhaAnterior||'',
    info.situacao==='confirmado'?'Confirmado':(info.situacao==='descartado'?'Descartado (fora do %)':'Aguardando confirmação')];
}
async function baixarRetrabalhoExcel(){
  const r=retrabalhoResumo();
  if(!r.linhas.length){alert(`Nenhum retrabalho detectado em ${r.rotuloPeriodo} para baixar.`);return;}
  if(typeof XLSX==='undefined'){alert('Biblioteca de planilha ainda carregando. Tente de novo em instantes.');return;}
  const aoa=[
    ['Retrabalho — mesma falha voltando em até 30 dias'],
    [`Gerado em ${new Date().toLocaleDateString('pt-BR')} · Período: ${r.rotuloPeriodo} · ${retrabalhoPctTexto(r.pct)} (${r.totalRetrabalho} de ${r.totalCorretivas} corretivas) · Confirmados: ${r.confirmados} · Aguardando: ${r.pendentes} · Descartados (fora do %): ${r.descartados}`],
    [],
    RETRABALHO_COLUNAS,
    ...r.linhas.map(retrabalhoLinhaArray),
    [],
    [RETRABALHO_REGRA]
  ];
  const wb=XLSX.utils.book_new();
  wb.Props={Title:'Retrabalho',Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
  const ws=XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols']=[{wch:16},{wch:34},{wch:18},{wch:14},{wch:12},{wch:44},{wch:18},{wch:16},{wch:12},{wch:44},{wch:24}];
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:10}},{s:{r:1,c:0},e:{r:1,c:10}},{s:{r:aoa.length-1,c:0},e:{r:aoa.length-1,c:10}}];
  ws['!autofilter']={ref:`A4:K${4+r.linhas.length}`};
  ws['!freeze']={xSplit:0,ySplit:4,topLeftCell:'A5',activePane:'bottomLeft',state:'frozen'};
  ws['!sheetViews']=[{showGridLines:false}];
  ws['!printTitleRows']='1:4';
  ws.pageSetup={orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
  ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
  const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
  'ABCDEFGHIJK'.split('').forEach(col=>{
    const c1=ws[col+'1']; if(c1)c1.s={font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'7F1D1D'}},alignment:{vertical:'center'}};
    const c2=ws[col+'2']; if(c2)c2.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'44546A'}},alignment:{vertical:'center'}};
    const c4=ws[col+'4']; if(c4)c4.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'7F1D1D'}},alignment:{vertical:'center',horizontal:'center',wrapText:true},border:borda};
  });
  ws['!rows']=[{hpt:26},{hpt:18},{hpt:6},{hpt:32}];
  r.linhas.forEach((l,i)=>{
    const linha=5+i, descartado=l.info.situacao==='descartado';
    'ABCDEFGHIJK'.split('').forEach((col,ci)=>{
      const celula=ws[col+linha]; if(!celula)return;
      celula.s={
        font:{name:'Calibri',sz:11,bold:ci===0||ci===8,color:{rgb:descartado?'6B7280':'1F2937'},strike:descartado},
        fill:{fgColor:{rgb:descartado?'F3F4F6':'FCE4E4'}},
        border:borda,
        alignment:{vertical:'center',wrapText:ci===1||ci===5||ci===9,horizontal:(ci===1||ci===5||ci===9)?'left':'center'}
      };
    });
  });
  const rodape=ws['A'+aoa.length];
  if(rodape)rodape.s={font:{name:'Calibri',sz:10,italic:true,color:{rgb:'44546A'}},alignment:{vertical:'center',wrapText:true}};
  XLSX.utils.book_append_sheet(wb,ws,'Retrabalho');
  await salvarPlanilhaApp(wb,'retrabalho.xlsx');
}
async function baixarRetrabalhoPDF(){
  const r=retrabalhoResumo();
  if(!r.linhas.length){alert(`Nenhum retrabalho detectado em ${r.rotuloPeriodo} para baixar.`);return;}
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  doc.setFontSize(16);doc.setFont(undefined,'bold');
  doc.text('Retrabalho — mesma falha voltando em até 30 dias',14,14);
  doc.setFontSize(11);doc.setFont(undefined,'normal');
  doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} · Período: ${r.rotuloPeriodo} · ${retrabalhoPctTexto(r.pct)} (${r.totalRetrabalho} de ${r.totalCorretivas} corretivas) · Confirmados: ${r.confirmados} · Aguardando: ${r.pendentes} · Descartados (fora do %): ${r.descartados}`,14,21);
  doc.autoTable({
    startY:25,
    head:[RETRABALHO_COLUNAS],
    body:r.linhas.map(retrabalhoLinhaArray),
    theme:'grid',
    styles:{fontSize:7.5,cellPadding:1.5,valign:'middle'},
    headStyles:{fillColor:[127,29,29],textColor:[255,255,255],fontStyle:'bold',halign:'center'},
    columnStyles:{0:{cellWidth:20,fontStyle:'bold'},1:{cellWidth:38},2:{cellWidth:24},3:{cellWidth:18},4:{cellWidth:20,halign:'center'},5:{cellWidth:48},6:{cellWidth:24},7:{cellWidth:24,halign:'center'},8:{halign:'center',fontStyle:'bold'},9:{cellWidth:48},10:{cellWidth:30}},
    didParseCell(dados){
      if(dados.section!=='body')return;
      const descartado=r.linhas[dados.row.index].info.situacao==='descartado';
      dados.cell.styles.fillColor=descartado?[243,244,246]:[252,228,228];
      if(descartado)dados.cell.styles.textColor=[107,114,128];
    }
  });
  const fimY=(doc.lastAutoTable?.finalY||25)+7;
  doc.setFontSize(8.5);
  doc.text(doc.splitTextToSize(RETRABALHO_REGRA,269),14,fimY);
  await salvarPdfApp(doc,'retrabalho.pdf');
}


// ---- Autocomplete de equipamento (TAG/nome) ----
// Pedido de Davidson (26/12/2026): nas Anotações a TAG tinha que puxar
// a lista de equipamentos — digitar na mão ele pode não lembrar. O
// datalist nativo é fraco no tablet (some, não mostra nome direito),
// então a lista é própria: digita parte da TAG ou do nome e as opções
// aparecem embaixo, tocáveis, com TAG + nome + criticidade A/B/C.
// Vale nas Anotações (lançar e alterar) e nos formulários com
// Equipamento/TAG separados (ordem, plano, análise): selecionar um
// lado preenche o outro. Texto livre continua valendo.
let eqAutoCache={bruto:null,itens:null};
function eqAutoItens(){
  let bruto=''; try{bruto=localStorage.getItem(chaveEquipamentos())||'';}catch(e){}
  if(eqAutoCache.bruto===bruto&&eqAutoCache.itens)return eqAutoCache.itens;
  const itens=lerEquipamentos().filter(e=>e&&(e.tag||e.nome))
    .map(e=>({e,tag:normalizarTextoEq(e.tag),nome:normalizarTextoEq(e.nome),area:normalizarTextoEq(e.area)}));
  itens.forEach(x=>x.tudo=x.tag+' '+x.nome+' '+x.area);
  eqAutoCache={bruto,itens};
  return itens;
}
function buscarEquipamentosAutocomplete(termo,listaEq,limite){
  const itens=listaEq
    ? listaEq.filter(e=>e&&(e.tag||e.nome)).map(e=>{const tag=normalizarTextoEq(e.tag),nome=normalizarTextoEq(e.nome),area=normalizarTextoEq(e.area);return{e,tag,nome,area,tudo:tag+' '+nome+' '+area};})
    : eqAutoItens();
  const lista=itens.map(x=>x.e);
  const t=normalizarTextoEq(termo);
  const max=limite||12;
  if(!t){
    return [...lista].sort((a,b)=>String(a.tag||'').localeCompare(String(b.tag||''),'pt-BR',{numeric:true})).slice(0,max);
  }
  const palavras=t.split(/\s+/).filter(Boolean);
  const pontuados=[];
  itens.forEach(({e,tag,nome,tudo})=>{
    if(!palavras.every(w=>tudo.includes(w)))return;
    let pontos=0;
    if(tag===t)pontos+=100; else if(tag.startsWith(t))pontos+=60; else if(tag.includes(t))pontos+=40;
    if(nome===t)pontos+=80; else if(nome.startsWith(t))pontos+=50; else if(nome.includes(t))pontos+=30;
    palavras.forEach(w=>{ if(tag.startsWith(w))pontos+=8; if(nome.split(/\s+/).some(p=>p.startsWith(w)))pontos+=6; });
    pontuados.push({e,pontos});
  });
  return pontuados.sort((a,b)=>b.pontos-a.pontos||String(a.e.tag||'').localeCompare(String(b.e.tag||''),'pt-BR',{numeric:true}))
    .slice(0,max).map(x=>x.e);
}
function eqAutoSelecionado(campo){
  const v=normalizarTextoEq(campo?.value);
  if(!v)return null;
  const form=campo?.closest?.('form');
  const nome=form?.querySelector('[name="equipamento"]')?.value||'';
  const tag=form?.querySelector('[name="tag"]')?.value||'';
  const lista=eqAutoItens().map(x=>x.e);
  if(nome&&tag){
    const exato=eqResolverNaLista(nome,tag,lista);
    if(exato&&(eqParteIdentidade(exato.tag)===eqParteIdentidade(tag)||eqParteIdentidade(exato.nome)===eqParteIdentidade(nome)))return exato;
  }
  const achados=eqAutoItens().filter(x=>x.tag===v||x.nome===v);
  return achados.length===1?achados[0].e:null;
}
function anexarAutocompleteEquipamento(campo,modo){
  if(!campo||campo.dataset.eqAuto)return campo;
  campo.dataset.eqAuto=modo||'tag';
  campo.removeAttribute('list');
  campo.setAttribute('autocomplete','off');
  const wrap=document.createElement('span'); wrap.className='eq-auto-wrap';
  campo.parentNode.insertBefore(wrap,campo); wrap.appendChild(campo);
  const lista=document.createElement('span'); lista.className='eq-auto-lista'; lista.hidden=true;
  lista.setAttribute('role','listbox');
  const nomeSel=document.createElement('small'); nomeSel.className='eq-auto-nome'; nomeSel.hidden=true;
  wrap.appendChild(lista); wrap.appendChild(nomeSel);
  let opcoes=[],ativo=-1,selecionando=false;
  const mostrarNome=eq=>{
    if(eq&&(eq.nome||eq.tag)){
      nomeSel.innerHTML=`${escapeHtml(maiusculasTexto(eq.nome||''))}${eq.tag?' · TAG '+escapeHtml(maiusculasTexto(eq.tag)):''} ${etiquetaCriticidadeHTML(eq,true)}`;
      nomeSel.hidden=false;
    }else nomeSel.hidden=true;
  };
  const fechar=()=>{ lista.hidden=true; ativo=-1; };
  const selecionar=eq=>{
    if(!eq)return;
    const form=campo.closest('form');
    if((modo||'tag')==='equipamento'){
      campo.value=maiusculasTexto(eq.nome||eq.tag||'');
      const tag=form?.querySelector('[name="tag"]');
      if(tag&&eq.tag){ tag.value=maiusculasTexto(eq.tag); tag.dispatchEvent(new Event('input',{bubbles:true})); tag.dispatchEvent(new Event('change',{bubbles:true})); }
    }else{
      campo.value=maiusculasTexto(eq.tag||'');
      const equip=form?.querySelector('[name="equipamento"]');
      if(equip&&eq.nome){ equip.value=maiusculasTexto(eq.nome); equip.dispatchEvent(new Event('input',{bubbles:true})); equip.dispatchEvent(new Event('change',{bubbles:true})); }
    }
    selecionando=true;
    campo.dispatchEvent(new Event('input',{bubbles:true}));
    campo.dispatchEvent(new Event('change',{bubbles:true}));
    selecionando=false;
    mostrarNome(eq); fechar();
    campo.focus({preventScroll:true});
  };
  const render=()=>{
    opcoes=buscarEquipamentosAutocomplete(campo.value);
    if(!opcoes.length){
      lista.innerHTML='<span class="eq-auto-vazio">Nenhum equipamento encontrado no cadastro.</span>';
      lista.hidden=false; return;
    }
    lista.innerHTML=opcoes.map((e,i)=>`<button type="button" class="eq-auto-item${i===ativo?' ativo':''}" role="option" data-i="${i}"><strong>${escapeHtml(maiusculasTexto(e.tag||'—'))}</strong><span class="eq-auto-item-nome">${escapeHtml(maiusculasTexto(e.nome||''))}</span>${etiquetaCriticidadeHTML(e,true)}</button>`).join('');
    lista.hidden=false;
    lista.querySelectorAll('.eq-auto-item').forEach(btn=>{
      btn.addEventListener('pointerdown',ev=>{ ev.preventDefault(); selecionar(opcoes[Number(btn.dataset.i)]); });
    });
  };
  campo.addEventListener('focus',()=>{ const sel=eqAutoSelecionado(campo); mostrarNome(sel); if(sel)fechar(); else render(); });
  campo.addEventListener('input',()=>{ if(selecionando)return; ativo=-1; const sel=eqAutoSelecionado(campo); mostrarNome(sel); if(sel)fechar(); else render(); });
  campo.addEventListener('blur',()=>setTimeout(fechar,180));
  campo.addEventListener('keydown',ev=>{
    if(lista.hidden)return;
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
      ev.preventDefault();
      ativo=ev.key==='ArrowDown'?Math.min(ativo+1,opcoes.length-1):Math.max(ativo-1,0);
      render();
    }else if(ev.key==='Enter'&&ativo>=0&&opcoes[ativo]){
      ev.preventDefault(); selecionar(opcoes[ativo]);
    }else if(ev.key==='Escape'){ fechar(); }
  });
  campo._eqAutoMostrar=mostrarNome;
  mostrarNome(eqAutoSelecionado(campo));
  return campo;
}
function eqAutoAtualizarNome(campo){ if(campo&&campo._eqAutoMostrar)campo._eqAutoMostrar(eqAutoSelecionado(campo)); }
function inicializarAutocompleteEquipamentos(raiz){
  const base=raiz||document;
  base.querySelectorAll('#nova-anotacao-tag,#modal-alterar-tag').forEach(c=>anexarAutocompleteEquipamento(c,'tag'));
  base.querySelectorAll('form input[name="tag"],form input[name="equipamento"]').forEach(c=>{
    if(c.closest('#form-eq'))return; // cadastro do equipamento: identidade é TAG + Nome
    anexarAutocompleteEquipamento(c,c.name==='equipamento'?'equipamento':'tag');
  });
}
let eqAutoObserverPronto=false;
function iniciarAutocompleteEquipamentos(){
  if(typeof document==='undefined')return;
  inicializarAutocompleteEquipamentos(document);
  if(eqAutoObserverPronto||typeof MutationObserver==='undefined')return;
  eqAutoObserverPronto=true;
  // Formulários de ordem/plano/análise e o modal de alterar anotação
  // nascem depois: o observador anexa o autocomplete quando aparecem.
  let pendente=false;
  new MutationObserver(muts=>{
    const entrou=muts.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('input[name="tag"],input[name="equipamento"],#modal-alterar-tag,#nova-anotacao-tag')||n.querySelector?.('input[name="tag"],input[name="equipamento"],#modal-alterar-tag,#nova-anotacao-tag'))));
    if(!entrou||pendente)return; pendente=true;
    setTimeout(()=>{ pendente=false; inicializarAutocompleteEquipamentos(document); },60);
  }).observe(document.body,{childList:true,subtree:true});
}
if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciarAutocompleteEquipamentos);
  else iniciarAutocompleteEquipamentos();
}

// ---- Árvore estrutural (literatura PCM): PLANTA -> Área/Setor ->
// Equipamento -> componentes. O componente aponta o pai pela TAG
// (paiTag, opcional); sem pai é raiz da área. Área vazia no componente
// herda a do pai. Ciclo nunca entra: form, importação e leitura quebram.
// Índice por TAG reaproveitado enquanto a lista for a mesma (WeakMap):
// antes, cada consulta reconstruía o mapa com os 1.651 equipamentos —
// numa tela só isso acontecia milhares de vezes e travava o clique.
const eqIndices=new WeakMap();
let eqIndiceVersao={bruto:null,idx:null};
function eqIndice(lista){
  const arr=Array.isArray(lista)?lista:[];
  const bruto=arr._pcmBruto;
  if(bruto&&eqIndiceVersao.bruto===bruto)return eqIndiceVersao.idx;
  let idx=eqIndices.get(arr);
  if(!idx){
    const porTagLista=new Map(), porNomeLista=new Map(), porIdentidade=new Map(), porId=new Map();
    arr.forEach(e=>{
      if(!e)return;
      const tagN=eqParteIdentidade(e.tag), nomeN=eqParteIdentidade(e.nome);
      if(tagN){if(!porTagLista.has(tagN))porTagLista.set(tagN,[]);porTagLista.get(tagN).push(e);}
      if(nomeN){if(!porNomeLista.has(nomeN))porNomeLista.set(nomeN,[]);porNomeLista.get(nomeN).push(e);}
      const chave=eqIdentidadeRegistro(e);
      if(!porIdentidade.has(chave))porIdentidade.set(chave,[]);
      porIdentidade.get(chave).push(e);
      if(e.id)porId.set(e.id,e);
    });
    const unicos=mapa=>new Map([...mapa.entries()].filter(([,v])=>v.length===1).map(([k,v])=>[k,v[0]]));
    idx={lista:arr,porTag:unicos(porTagLista),porTagLista,porNome:unicos(porNomeLista),porNomeLista,
      porIdentidade,porId,areaMemo:new Map(),areas:null};
    eqIndices.set(arr,idx);
  }
  if(bruto)eqIndiceVersao={bruto,idx};
  return idx;
}
function eqMapaPorTag(lista){ return eqIndice(lista).porTag; } // só TAGs únicas
function eqAreasDisponiveis(lista){
  const idx=eqIndice(lista);
  if(!idx.areas)idx.areas=[...new Set((lista||[]).map(e=>eqAreaEfetiva(e,lista)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  return idx.areas;
}
function eqPaiDe(eq,lista){
  if(!eq)return null;
  const itens=Array.isArray(lista)?lista:lerEquipamentos();
  let pai=null;
  if(eq.paiId)pai=itens.find(e=>e.id===eq.paiId)||null;
  if(!pai&&(eq.paiTag||eq.paiNome))pai=eqResolverNaLista(eq.paiNome,eq.paiTag,itens);
  if(!pai||pai.id===eq.id||eqMesmaIdentidade(pai,eq))return null;
  return pai;
}
function eqAncestrais(eq,lista){
  const itens=lista||lerEquipamentos(); const saida=[];
  const vistos=new Set([eq?.id||eqIdentidadeRegistro(eq)]);
  let atual=eqPaiDe(eq,itens);
  while(atual&&!vistos.has(atual.id||eqIdentidadeRegistro(atual))){
    saida.push(atual); vistos.add(atual.id||eqIdentidadeRegistro(atual));
    atual=eqPaiDe(atual,itens);
  }
  return saida;
}
function eqAreaEfetiva(eq,lista){
  if(String(eq?.area||'').trim()) return String(eq.area).trim();
  const idx=eqIndice(lista), chave=eq?.id||eqIdentidadeRegistro(eq);
  if(chave&&idx.areaMemo.has(chave))return idx.areaMemo.get(chave);
  const anc=eqAncestrais(eq,lista).find(a=>String(a.area||'').trim());
  const area=anc?String(anc.area).trim():'';
  if(chave)idx.areaMemo.set(chave,area);
  return area;
}
function eqFilhosDe(eq,lista){
  return (lista||[]).filter(e=>e&&e.id!==eq?.id&&eqPaiDe(e,lista)?.id===eq?.id);
}
function eqDescendentesIds(eq,lista){
  const itens=lista||[]; const saida=new Set(); const fila=[eq];
  while(fila.length){
    const atual=fila.shift();
    eqFilhosDe(atual,itens).forEach(f=>{
      const chave=f.id||eqIdentidadeRegistro(f);
      if(!saida.has(chave)){saida.add(chave);fila.push(f);}
    });
  }
  return saida;
}
function eqDescendentesTags(tag,lista){
  // Compatibilidade: descendentes de TODOS os equipamentos com a TAG.
  const saida=new Set();
  (lista||[]).filter(e=>eqParteIdentidade(e.tag)===eqParteIdentidade(tag)).forEach(eq=>{
    eqDescendentesIds(eq,lista).forEach(id=>{
      const filho=(lista||[]).find(e=>(e.id||eqIdentidadeRegistro(e))===id);
      if(filho)saida.add(eqParteIdentidade(filho.tag));
    });
  });
  return saida;
}
function eqCriaCiclo(tag,paiTag,lista,paiNome,atualId){
  const itens=lista||[];
  const pai=eqResolverNaLista(paiNome,paiTag,itens);
  if(!pai)return false;
  const atual=atualId?itens.find(e=>e.id===atualId):null;
  if(atual&&(pai.id===atual.id||eqMesmaIdentidade(pai,atual)))return true;
  if(!atual&&eqParteIdentidade(tag)===eqParteIdentidade(paiTag)&&!paiNome)return true;
  // Subir pelos pais do pai proposto: se chegar no atual, é ciclo.
  const vistos=new Set(); let cursor=pai;
  while(cursor){
    const chave=cursor.id||eqIdentidadeRegistro(cursor);
    if(vistos.has(chave))return true;
    vistos.add(chave);
    if(atual&&(cursor.id===atual.id||eqMesmaIdentidade(cursor,atual)))return true;
    cursor=eqPaiDe(cursor,itens);
  }
  return false;
}
// Monta a árvore pura (testável): nós por id/identidade TAG+Nome, raízes
// agrupadas por área efetiva, SEM ÁREA por último; pai ambíguo (só TAG
// repetida, sem nome), inexistente/self/ciclo vira raiz, ninguém some.
function montarArvoreEquipamentos(lista){
  const itens=(lista||[]).filter(e=>e&&String(e.tag||'').trim());
  const chaveNo=e=>e.id||eqIdentidadeRegistro(e);
  const paiValido=new Map();
  itens.forEach(e=>{ const pai=eqPaiDe(e,itens); paiValido.set(chaveNo(e),pai?chaveNo(pai):''); });
  itens.forEach(e=>{
    const inicio=chaveNo(e); const vistos=new Set(); let atual=inicio;
    while(paiValido.get(atual)){
      if(vistos.has(atual)){ paiValido.set(inicio,''); break; }
      vistos.add(atual); atual=paiValido.get(atual);
      if(atual===inicio){ paiValido.set(inicio,''); break; }
    }
  });
  const nos=new Map(itens.map(e=>[chaveNo(e),{eq:e,filhos:[]}]));
  const raizes=[];
  itens.forEach(e=>{
    const pai=paiValido.get(chaveNo(e));
    if(pai&&nos.has(pai)) nos.get(pai).filhos.push(nos.get(chaveNo(e)));
    else raizes.push(nos.get(chaveNo(e)));
  });
  const ordenar=arr=>arr.sort((a,b)=>String(a.eq.tag||'').localeCompare(String(b.eq.tag||''),'pt-BR',{numeric:true})
    ||String(a.eq.nome||'').localeCompare(String(b.eq.nome||''),'pt-BR',{numeric:true}));
  nos.forEach(no=>ordenar(no.filhos));
  const grupos=new Map();
  raizes.forEach(no=>{
    const area=eqAreaEfetiva(no.eq,itens)||'SEM ÁREA';
    if(!grupos.has(area))grupos.set(area,[]);
    grupos.get(area).push(no);
  });
  return [...grupos.entries()]
    .sort((a,b)=>(a[0]==='SEM ÁREA')-(b[0]==='SEM ÁREA')||a[0].localeCompare(b[0],'pt-BR'))
    .map(([area,listaRaizes])=>({area,raizes:ordenar(listaRaizes)}));
}
let eqVisaoAtual='lista';
const eqArvoreFechados=new Set();
function definirVisaoEquipamentos(visao){ eqVisaoAtual=['arvore','prioridade'].includes(visao)?visao:'lista'; renderizarEquipamentos(); }
function alternarNoArvore(chave){ if(eqArvoreFechados.has(chave))eqArvoreFechados.delete(chave); else eqArvoreFechados.add(chave); renderizarEquipamentos(); }
function eqNoArvoreHTML(no,nivel,ordensPorEq){
  const e=no.eq; const chave='eq:'+(e.id||eqIdentidadeRegistro(e));
  const fechado=eqArvoreFechados.has(chave);
  const seta=no.filhos.length?`<button type="button" class="eq-arvore-seta" aria-label="${fechado?'Abrir':'Fechar'} ${escapeHtml(e.tag)}" onclick="event.stopPropagation();alternarNoArvore('${chave.replace(/'/g,"\\'")}')">${fechado?'▶':'▼'}</button>`:'<span class="eq-arvore-seta eq-arvore-sem-filho"></span>';
  const filhos=(!fechado&&no.filhos.length)?no.filhos.map(f=>eqNoArvoreHTML(f,nivel+1,ordensPorEq)).join(''):'';
  return `<div class="eq-arvore-no" style="margin-left:${Math.min(nivel,8)*34}px">
    <div class="eq-arvore-linha" role="button" tabindex="0" title="Abrir cadastro" onclick="novoEquipamento('${e.id}')" onkeydown="if(event.key==='Enter')novoEquipamento('${e.id}')">
      ${seta}<span class="eq-arvore-nome">${escapeHtml(e.nome||e.tag)}</span>
      ${etiquetaCriticidadeHTML(e,true)}<span class="eq-arvore-tag">${escapeHtml(e.tag)}</span>
      ${ordensPorEq.get(e.id)?`<span class="eq-arvore-ordens">${ordensPorEq.get(e.id)} ordem(ns)</span>`:''}
      <button type="button" class="eq-arvore-ficha" title="Ficha técnica" onclick="event.stopPropagation();abrirFichaTecnica('${e.id}')"><i class="fas fa-id-card"></i> Ficha</button>
    </div>${filhos}</div>`;
}
function eqArvoreHTML(lista,filtrados,ordensPorEq){
  if(!lista.length) return '<p class="om-empty">Nenhum equipamento cadastrado. Clique em “Novo equipamento” ou importe a lista da planta.</p>';
  // Com filtro/busca, mostra quem casou + os ancestrais (contexto da árvore).
  const manter=new Set();
  filtrados.forEach(e=>{ manter.add(e.id||eqIdentidadeRegistro(e)); eqAncestrais(e,lista).forEach(a=>manter.add(a.id||eqIdentidadeRegistro(a))); });
  const visiveis=lista.filter(e=>manter.has(e.id||eqIdentidadeRegistro(e)));
  if(!visiveis.length) return '<p class="om-empty">Nenhum equipamento encontrado para os filtros selecionados.</p>';
  const grupos=montarArvoreEquipamentos(visiveis);
  const contar=no=>1+no.filhos.reduce((t,f)=>t+contar(f),0);
  return `<div class="eq-arvore-planta"><i class="fas fa-industry"></i> PLANTA</div>`+grupos.map(g=>{
    const chave='area:'+normalizarTextoEq(g.area); const fechado=eqArvoreFechados.has(chave);
    const total=g.raizes.reduce((t,no)=>t+contar(no),0);
    return `<div class="eq-arvore-area">
      <div class="eq-arvore-linha eq-arvore-area-linha" role="button" tabindex="0" onclick="alternarNoArvore('${chave.replace(/'/g,"\\'")}')" onkeydown="if(event.key==='Enter')alternarNoArvore('${chave.replace(/'/g,"\\'")}')">
        <span class="eq-arvore-seta">${fechado?'▶':'▼'}</span><span class="eq-arvore-area-nome">${escapeHtml(g.area)}</span>
        <span class="eq-arvore-tag">${g.area==='SEM ÁREA'?total+' equipamento(s)':'ÁREA'}</span>
      </div>${fechado?'':g.raizes.map(no=>eqNoArvoreHTML(no,1,ordensPorEq)).join('')}
    </div>`;
  }).join('');
}
// Filtro por área (Ordens/Planos): área vem do cadastro do equipamento
// (pela TAG, herdando do pai); sem cadastro, vale o setor da ordem.
function atualizarFiltroAreasEq(idSelect){
  const sel=document.getElementById(idSelect); if(!sel) return;
  const atual=sel.value||'';
  const lista=lerEquipamentos();
  const areas=eqAreasDisponiveis(lista);
  sel.innerHTML='<option value="">Todas as áreas</option>'+areas.map(a=>`<option ${a===atual?'selected':''}>${escapeHtml(a)}</option>`).join('');
  if(atual&&!areas.includes(atual)) sel.value='';
}
function registroNaAreaEq(reg,areaFiltro,listaEq){
  if(!areaFiltro) return true;
  const lista=listaEq||lerEquipamentos();
  const eq=eqDoRegistro(reg,lista);
  const area=eq?eqAreaEfetiva(eq,lista):String(reg?.setor||'').trim();
  return normalizarTextoEq(area)===normalizarTextoEq(areaFiltro);
}
// ===== Seleção múltipla para excluir: Equipamentos, Planos e Ordens =====
// Marcar um ou vários, selecionar todos os filtrados, contador e botão
// Excluir selecionados: confirmação simples (sem download, sem listar
// itens), NÃO apaga em cascata. Desfazer logo depois, enquanto a
// página não recarregar.
const selExclusao={equipamentos:new Set(),planos:new Set(),ordens:new Set()};
const selFiltrados={equipamentos:[],planos:[],ordens:[]};
let desfazerExclusaoPendente=null;
function selRotuloTipo(tipo){return tipo==='equipamentos'?'equipamento(s)':tipo==='planos'?'plano(s)':'ordem(ns)';}
function selCheckboxHTML(tipo,id){
  const marcado=selExclusao[tipo].has(id);
  return `<td class="sel-exclusao-cel"><input type="checkbox" class="sel-exclusao-check" data-sel-tipo="${tipo}" data-sel-id="${escapeHtml(id)}" ${marcado?'checked':''} aria-label="Selecionar para excluir" onchange="selAlternar('${tipo}',this.dataset.selId,this)"></td>`;
}
function selAlternar(tipo,id,el){
  if(el.checked)selExclusao[tipo].add(id);else selExclusao[tipo].delete(id);
  const tr=el.closest('tr'); if(tr)tr.classList.toggle('sel-exclusao-marcada',el.checked);
  selAtualizarBarra(tipo);
}
function selAlternarTodos(tipo,marcar){
  if(marcar)selFiltrados[tipo].forEach(id=>selExclusao[tipo].add(id));
  else selFiltrados[tipo].forEach(id=>selExclusao[tipo].delete(id));
  document.querySelectorAll(`input.sel-exclusao-check[data-sel-tipo="${tipo}"]`).forEach(c=>{
    c.checked=selExclusao[tipo].has(c.dataset.selId);
    const tr=c.closest('tr'); if(tr)tr.classList.toggle('sel-exclusao-marcada',c.checked);
  });
  selAtualizarBarra(tipo);
}
function selLimpar(tipo){
  selExclusao[tipo].clear();
  document.querySelectorAll(`input.sel-exclusao-check[data-sel-tipo="${tipo}"]`).forEach(c=>{
    c.checked=false; const tr=c.closest('tr'); if(tr)tr.classList.remove('sel-exclusao-marcada');
  });
  selAtualizarBarra(tipo);
}
function selAtualizarBarra(tipo){
  const n=selExclusao[tipo].size;
  const filtrados=selFiltrados[tipo];
  const nFiltradosMarcados=filtrados.filter(id=>selExclusao[tipo].has(id)).length;
  const contador=document.getElementById('sel-contador-'+tipo);
  if(contador)contador.textContent=`${n} selecionado(s)`;
  const btn=document.getElementById('sel-excluir-'+tipo);
  if(btn){btn.disabled=false; btn.title=n?'Excluir os marcados':'Marque a caixinha na primeira coluna primeiro'; btn.innerHTML=`<i class="fas fa-trash"></i> Excluir selecionados${n?` (${n})`:''}`;}
  const limpar=document.getElementById('sel-limpar-'+tipo);
  if(limpar)limpar.disabled=!n;
  const todos=document.getElementById('sel-todos-'+tipo);
  if(todos){todos.checked=filtrados.length>0&&nFiltradosMarcados===filtrados.length;
    todos.indeterminate=nFiltradosMarcados>0&&nFiltradosMarcados<filtrados.length;}
}
function selRegistrarFiltrados(tipo,ids,existentes){
  selFiltrados[tipo]=ids.slice();
  if(existentes){const vivos=new Set(existentes); [...selExclusao[tipo]].forEach(id=>{if(!vivos.has(id))selExclusao[tipo].delete(id);});}
  selAtualizarBarra(tipo);
}
function selAvisoVinculos(tipo,registros){
  const ids=new Set(registros.map(r=>r.id));
  if(tipo==='equipamentos'){
    const todos=lerEquipamentos(), planos=lerPlanos(), ordens=lerOrdens();
    const nPlanos=planos.filter(p=>registros.some(eq=>eqRegistroLigaEquipamento(p,eq,todos))).length;
    const nOrdens=ordens.filter(o=>registros.some(eq=>eqRegistroLigaEquipamento(o,eq,todos))).length;
    const nFilhos=todos.filter(e=>!ids.has(e.id)&&registros.some(eq=>eqPaiDe(e,todos)?.id===eq.id)).length;
    const nFMEA=registros.reduce((s,eq)=>s+fmeaDoEquipamento(eq).length,0);
    let t='\n\nSó o cadastro do equipamento é excluído: planos e ordens NÃO são apagados junto.';
    if(nPlanos)t+=`\n• ${nPlanos} plano(s) ligado(s) continuam, sem o cadastro do equipamento.`;
    if(nOrdens)t+=`\n• ${nOrdens} ordem(ns) no histórico continuam.`;
    if(nFilhos)t+=`\n• ${nFilhos} componente(s) da árvore ficam sem pai (raiz da área).`;
    if(nFMEA)t+=`\n• ${nFMEA} modo(s) de falha do FMEA continuam guardados; recadastrar a mesma TAG + Nome traz de volta.`;
    return t;
  }
  if(tipo==='planos'){
    const ordens=lerOrdens();
    const nOrdens=ordens.filter(o=>registros.some(p=>ordemEhDoPlano(o,p))).length;
    return '\n\nSó o plano é excluído: as ordens já geradas NÃO são apagadas junto.'
      +(nOrdens?`\n• ${nOrdens} ordem(ns) gerada(s) desse(s) plano(s) continuam em Ordens.`:'');
  }
  const nAnexos=registros.reduce((s,o)=>s+anexosOrdem(o).length,0);
  const nItens=registros.reduce((s,o)=>s+itensVinculadosOrdem(o).length,0);
  let t='\n\nA ordem sai inteira, com apontamentos e histórico dela.';
  if(nAnexos)t+=`\n• ${nAnexos} anexo(s) de foto/desenho vão junto.`;
  if(nItens)t+=`\n• ${nItens} item(ns) vinculado(s): a baixa de estoque já feita NÃO volta sozinha — confira o estoque se precisar estornar.`;
  return t;
}
async function excluirSelecionados(tipo){
  const ids=new Set(selExclusao[tipo]);
  if(!ids.size){alert('Marque primeiro a caixinha na primeira coluna de cada linha que quer excluir (ou toque em Selecionar filtrados). Depois toque em Excluir selecionados.');return;}
  const listaAtual=tipo==='equipamentos'?lerEquipamentos():tipo==='planos'?lerPlanos():lerOrdens();
  const registros=listaAtual.filter(r=>ids.has(r.id));
  if(!registros.length){selLimpar(tipo);return;}
  if(!confirm(`Deseja excluir ${registros.length} ${selRotuloTipo(tipo)} selecionado(s)?`))return;
  const antes={equipamentos:lerEquipamentos(),planos:lerPlanos(),ordens:lerOrdens()};
  let ok=false;
  if(tipo==='equipamentos'){
    const restantes=antes.equipamentos.filter(e=>!ids.has(e.id))
      .map(e=>ids.has(eqPaiDe(e,antes.equipamentos)?.id)?{...e,paiId:'',paiTag:'',paiNome:''}:e);
    ok=salvarEquipamentos(restantes);
    if(ok){const det=document.getElementById('eq-detalhe-area'); if(det)det.innerHTML='';}
  }else if(tipo==='planos'){
    ok=salvarPlanos(antes.planos.filter(p=>!ids.has(p.id)));
  }else{
    ok=salvarOrdens(antes.ordens.filter(o=>!ids.has(o.id)));
  }
  if(!ok){alert('Não foi possível salvar a exclusão neste aparelho. Nada foi excluído.');return;}
  selExclusao[tipo].clear();
  desfazerExclusaoPendente={tipo,antes,qtd:registros.length};
  if(tipo==='equipamentos')renderizarEquipamentos();
  else if(tipo==='planos')renderizarPlanos();
  else renderizarOrdens();
  selMostrarDesfazer();
}
function selMostrarDesfazer(){
  document.getElementById('desfazer-exclusao-barra')?.remove();
  if(!desfazerExclusaoPendente)return;
  const {tipo,qtd}=desfazerExclusaoPendente;
  const barra=document.createElement('div');
  barra.id='desfazer-exclusao-barra'; barra.className='desfazer-exclusao-barra';
  barra.innerHTML=`<span>${qtd} ${selRotuloTipo(tipo)} excluído(s).</span>`
    +`<button type="button" class="btn btn-warning btn-sm" onclick="desfazerUltimaExclusao()"><i class="fas fa-rotate-left"></i> Desfazer</button>`
    +`<button type="button" class="btn btn-outline-light btn-sm" onclick="fecharDesfazerExclusao()">Fechar</button>`;
  document.body.appendChild(barra);
}
function fecharDesfazerExclusao(){
  desfazerExclusaoPendente=null;
  document.getElementById('desfazer-exclusao-barra')?.remove();
}
function desfazerUltimaExclusao(){
  if(!desfazerExclusaoPendente)return;
  const {tipo,antes}=desfazerExclusaoPendente;
  let ok=true;
  if(tipo==='equipamentos')ok=salvarEquipamentos(antes.equipamentos);
  else if(tipo==='planos')ok=salvarPlanos(antes.planos);
  else ok=salvarOrdens(antes.ordens);
  if(!ok){alert('Não foi possível desfazer neste aparelho.');return;}
  fecharDesfazerExclusao();
  renderizarEquipamentos(); renderizarPlanos(); renderizarOrdens();
  alert('Exclusão desfeita: os registros voltaram como estavam.');
}
function renderizarEquipamentos(){
  const lista = lerEquipamentos();
  const busca = normalizarTextoEq(document.getElementById('eq-busca')?.value || '');
  const areaSel = document.getElementById('eq-filtro-area');
  const areaFiltro = areaSel?.value || '';
  const critFiltro = document.getElementById('eq-filtro-criticidade')?.value || '';
  // Áreas disponíveis no filtro, preservando a seleção atual
  if(areaSel){
    const areas = eqAreasDisponiveis(lista);
    areaSel.innerHTML = '<option value="">Todas as áreas</option>' + areas.map(a=>`<option ${a===areaFiltro?'selected':''}>${escapeHtml(a)}</option>`).join('');
  }
  const ordensPeriodo = ordensNoPeriodo(lerOrdens());
  // Contagem em uma passada só (antes: varria as 641 ordens para cada
  // um dos 1.651 equipamentos).
  const ordensPorEq = new Map(lista.map(e => [e.id, 0]));
  ordensPeriodo.forEach(o=>{
    const eq=eqDoRegistro(o,lista);
    if(eq)ordensPorEq.set(eq.id,(ordensPorEq.get(eq.id)||0)+1);
  });
  const setTxt = (id,v)=>{ const el=document.getElementById(id); if(el) el.textContent=v; };
  setTxt('eq-total', lista.length);
  setTxt('eq-total-alta', lista.filter(e=>criticidadeEfetivaEq(e)==='Alta').length);
  setTxt('eq-total-areas', new Set(lista.map(e=>normalizarTextoEq(e.area)).filter(Boolean)).size);
  setTxt('eq-total-com-ordens', lista.filter(e=>(ordensPorEq.get(e.id)||0)>0).length);
  const filtrados = lista
    .filter(e => { const areaEfetiva=eqAreaEfetiva(e,lista);
      return (!areaFiltro || areaEfetiva===areaFiltro)
      && (!critFiltro || criticidadeEfetivaEq(e)===critFiltro)
      && (!busca || [e.tag,e.nome,e.area,areaEfetiva,e.paiTag,e.paiNome,e.centroCusto,e.fabricanteModelo,e.observacoes].some(x=>normalizarTextoEq(x).includes(busca))); })
    .sort((a,b)=>String(a.tag||'').localeCompare(String(b.tag||''),'pt-BR',{numeric:true})||String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR',{numeric:true}));
  const btnLista=document.getElementById('eq-visao-lista'), btnArvore=document.getElementById('eq-visao-arvore'), btnPrioridade=document.getElementById('eq-visao-prioridade');
  if(btnLista)btnLista.classList.toggle('eq-visao-ativa',eqVisaoAtual==='lista');
  if(btnArvore)btnArvore.classList.toggle('eq-visao-ativa',eqVisaoAtual==='arvore');
  if(btnPrioridade)btnPrioridade.classList.toggle('eq-visao-ativa',eqVisaoAtual==='prioridade');
  const wrapLista=document.getElementById('eq-lista-wrap'), wrapArvore=document.getElementById('eq-arvore-wrap'), wrapPrioridade=document.getElementById('eq-prioridade-wrap');
  if(wrapLista)wrapLista.style.display=eqVisaoAtual==='lista'?'':'none';
  if(wrapArvore){ wrapArvore.style.display=eqVisaoAtual==='arvore'?'':'none';
    if(eqVisaoAtual==='arvore')wrapArvore.innerHTML=eqArvoreHTML(lista,filtrados,ordensPorEq); }
  if(wrapPrioridade){ wrapPrioridade.style.display=eqVisaoAtual==='prioridade'?'':'none';
    if(eqVisaoAtual==='prioridade')wrapPrioridade.innerHTML=painelPrioridadeHTML(lista,filtrados); }
  selRegistrarFiltrados('equipamentos',filtrados.map(e=>e.id),lista.map(e=>e.id));
  const tbody = document.getElementById('eq-tabela');
  if(!tbody) return;
  if(!filtrados.length){
    tbody.innerHTML = `<tr><td colspan="7" class="om-empty">${lista.length ? 'Nenhum equipamento encontrado para os filtros selecionados.' : 'Nenhum equipamento cadastrado. Clique em “Novo equipamento” ou importe a lista da planta.'}</td></tr>`;
    return;
  }
  renderizarLinhasEmLotes(tbody, filtrados, e=>`<tr class="${selExclusao.equipamentos.has(e.id)?'sel-exclusao-marcada':''}">${selCheckboxHTML('equipamentos',e.id)}
    <td><span class="eq-tag">${escapeHtml(e.tag)}</span></td>
    <td>${escapeHtml(e.nome || '—')}${e.fabricanteModelo?`<br><small class="text-muted">${escapeHtml(e.fabricanteModelo)}${e.ano?' · '+escapeHtml(e.ano):''}</small>`:''}</td>
    <td>${escapeHtml(eqAreaEfetiva(e,lista) || '—')}${e.centroCusto?`<br><small class="text-muted">CC ${escapeHtml(e.centroCusto)}</small>`:''}${e.paiTag?`<br><small class="text-muted">↳ pai: ${escapeHtml(e.paiTag)}${e.paiNome?' — '+escapeHtml(e.paiNome):''}</small>`:''}</td>
    <td>${etiquetaCriticidadeHTML(e)}</td>
    <td>${ordensPorEq.get(e.id) || 0}</td>
    <td><button class="om-icon-btn" title="Ficha técnica" onclick="abrirFichaTecnica('${e.id}')"><i class="fas fa-id-card"></i></button><button class="om-icon-btn" title="Visualização rápida" onclick="verEquipamentoRapido('${e.id}')"><i class="fas fa-eye"></i></button><button class="om-icon-btn" title="Editar" onclick="novoEquipamento('${e.id}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirEquipamento('${e.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`);
}
// Formulário do equipamento em janela suspensa na frente da lista
// (editar e novo equipamento), mesmo padrão aprovado em Ordens/Planos:
// modal com X, clique fora/Esc fecham, rolagem interna e, ao
// fechar/salvar, a posição e o foco da lista são restaurados — sem
// abrir lá embaixo. A área de Importar continua na página e usa o
// mesmo fechar (limpa a área), sem modal.
let formEquipamentoEstado=null;
function teclaFormEquipamento(event){ if(event.key==='Escape')fecharFormEquipamento(); }
function fecharFormEquipamento(){
  const modal=document.getElementById('eq-form-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaFormEquipamento);
  const area=document.getElementById('eq-form-area'); if(area)area.innerHTML='';
  if(formEquipamentoEstado){
    document.body.style.overflow=formEquipamentoEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=formEquipamentoEstado;
    formEquipamentoEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
function novoEquipamento(id=null){
  fecharFormEquipamento();
  const atual = id ? lerEquipamentos().find(e=>e.id===id) : null;
  const v = (k)=>escapeHtml(atual?.[k] ?? '');
  const todosEq=lerEquipamentos();
  const descendentes=atual?eqDescendentesIds(atual,todosEq):new Set();
  const paiAtual=atual?eqPaiDe(atual,todosEq):null;
  const opcoesPai=todosEq.filter(e=>e.id!==atual?.id&&!descendentes.has(e.id||eqIdentidadeRegistro(e)))
    .sort((a,b)=>String(a.tag||'').localeCompare(String(b.tag||''),'pt-BR',{numeric:true})||String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR',{numeric:true}))
    .map(e=>`<option value="${escapeHtml(e.id)}" ${paiAtual?.id===e.id?'selected':''}>${escapeHtml(e.tag)}${e.nome?' — '+escapeHtml(e.nome):''}</option>`).join('');
  formEquipamentoEstado={overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null};
  const modal=document.createElement('div');
  modal.id='eq-form-modal';
  modal.className='item-detalhe-modal om-form-modal eq-form-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','eq-form-titulo');
  modal.innerHTML = `<section class="item-detalhe-janela om-form-janela eq-form-janela"><section class="om-form" id="eq-editor"><div class="om-form-topo"><h3 id="eq-form-titulo"><i class="fas fa-industry"></i> ${atual?'Editar equipamento':'Novo equipamento'}${atual&&atual.tag?' · '+escapeHtml(atual.tag):''}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar formulário do equipamento" title="Fechar" onclick="fecharFormEquipamento()"><i class="fas fa-times"></i></button></div>
  <form id="form-eq" onsubmit="salvarEquipamento(event, ${atual?`'${atual.id}'`:'null'})"><div class="om-form-grid">
  <div><label>Tag / Código *</label><input class="form-control" name="tag" value="${v('tag')}" required maxlength="60" placeholder="Ex.: PR-01"></div>
  <div class="om-span-2"><label>Nome / Descrição</label><input class="form-control" name="nome" value="${v('nome')}" maxlength="160" placeholder="Ex.: Prensa Hidráulica 100t"></div>
  <div><label>Área / Setor</label><input class="form-control" name="area" value="${v('area')}" maxlength="100" placeholder="Ex.: Utilidades" list="eq-areas"><datalist id="eq-areas">${[...new Set(todosEq.map(e=>String(e.area||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(a=>`<option value="${escapeHtml(a)}"></option>`).join('')}</datalist></div>
  <div><label>Equipamento-pai (árvore)</label><select class="form-control" name="paiId"><option value="">Sem pai — raiz da área</option>${opcoesPai}</select></div>
  <div class="om-span-2 eq-crit-matriz"><label>Matriz de criticidade (A/B/C)${infoIconeHTML('Cinco perguntas calculam A (mais crítico), B ou C: Baixo=1, Médio=2, Alto=3, sem reserva +2. A com 11+ pontos ou Segurança/Produção Alto sem reserva; B 7–10; C até 6. Dá para ajustar na mão; na planilha entra só a letra.','Matriz de criticidade')}</label>
  <div class="eq-crit-perguntas">${CRIT_PERGUNTAS.map(([k,titulo,pergunta])=>`<div><label>${titulo}${infoIconeHTML(pergunta,titulo)}</label><select class="form-control" name="${k}" onchange="atualizarResultadoCriticidadeForm()"><option value="">—</option>${[['baixo','Baixo'],['medio','Médio'],['alto','Alto']].map(([v,r])=>`<option value="${v}" ${critNivelValido(atual?.[k])===v?'selected':''}>${r}</option>`).join('')}</select></div>`).join('')}
  <div><label>Reserva${infoIconeHTML('Tem equipamento reserva para assumir se este parar? Sem reserva soma 2 pontos.','Reserva')}</label><select class="form-control" name="critReserva" onchange="atualizarResultadoCriticidadeForm()"><option value="">—</option><option value="sim" ${critReservaValida(atual?.critReserva)==='sim'?'selected':''}>Sim</option><option value="nao" ${critReservaValida(atual?.critReserva)==='nao'?'selected':''}>Não</option></select></div></div>
  <div id="eq-crit-resultado" class="eq-crit-resultado"></div>
  <label class="eq-crit-manual-rotulo">Criticidade</label><select class="form-control" name="criticidadeModo" onchange="atualizarResultadoCriticidadeForm()">
  <option value="automatica" ${!atual?.criticidadeManual?'selected':''}>Automática — calculada pela matriz</option>
  ${['A','B','C'].map(l=>`<option value="${l}" ${atual?.criticidadeManual&&criticidadeLetraEq(atual)===l?'selected':''}>Manual: ${l} (${criticidadeValidaEq(l)})</option>`).join('')}</select>
</div>
  <div><label>Centro de Custo</label><input class="form-control" name="centroCusto" value="${v('centroCusto')}" maxlength="40" placeholder="Ex.: 203605"></div>
  <div><label>Fabricante / Modelo</label><input class="form-control" name="fabricanteModelo" value="${v('fabricanteModelo')}" maxlength="120" placeholder="Opcional"></div>
  <div><label>Ano</label><input class="form-control" name="ano" type="number" min="1900" max="2100" step="1" value="${v('ano')}" placeholder="Opcional"></div>
  <div><label>Horímetro atual</label><input class="form-control" name="horimetroAtual" type="number" min="0" step="any" value="${v('horimetroAtual')}" placeholder="Equipamento móvel"></div>
  <div class="om-span-2"><label>Observações</label><textarea class="form-control" name="observacoes" maxlength="1500" placeholder="Dados técnicos, particularidades, acesso...">${v('observacoes')}</textarea></div>
  </div><div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Salvar equipamento</button><button class="btn btn-outline-light" type="button" onclick="fecharFormEquipamento()">Cancelar</button></div></form></section></section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharFormEquipamento();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaFormEquipamento);
  atualizarResultadoCriticidadeForm();
  modal.querySelector('input[name="tag"]')?.focus({preventScroll:true});
}
function salvarEquipamento(event,id){
  event.preventDefault();
  const dados = Object.fromEntries(new FormData(event.target).entries());
  dados.tag = String(dados.tag || '').trim();
  if(!dados.tag){ alert('Informe a tag/código do equipamento.'); return; }
  ['nome','area','centroCusto','fabricanteModelo','observacoes'].forEach(k=>{ dados[k]=String(dados[k]||'').trim(); });
  dados.area=maiusculasTexto(dados.area);
  dados.nome=maiusculasTexto(dados.nome);
  dados.tag=maiusculasTexto(dados.tag);
  const listaPrevia=lerEquipamentos();
  const paiEscolhido=dados.paiId?listaPrevia.find(e=>e.id===dados.paiId):null;
  dados.paiId=paiEscolhido?.id||'';
  dados.paiTag=paiEscolhido?maiusculasTexto(paiEscolhido.tag||''):'';
  dados.paiNome=paiEscolhido?maiusculasTexto(paiEscolhido.nome||''):'';
  CRIT_PERGUNTAS.forEach(([k])=>{ dados[k]=critNivelValido(dados[k]); });
  dados.critReserva=critReservaValida(dados.critReserva);
  dados.criticidadeManual=!!(dados.criticidadeModo&&dados.criticidadeModo!=='automatica');
  if(dados.criticidadeManual) dados.criticidade=criticidadeValidaEq(dados.criticidadeModo);
  else { const calc=calcularCriticidadeEq(dados); dados.criticidade=calc?calc.criticidade:criticidadeValidaEq((id?(lerEquipamentos().find(e=>e.id===id)?.criticidade||''):'')||'Média'); }
  delete dados.criticidadeModo;
  dados.horimetroAtual=numeroHorimetro(dados.horimetroAtual); if(dados.horimetroAtual===null)dados.horimetroAtual='';
  if(dados.horimetroAtual!==''&&dados.horimetroAtual<0){alert('Horímetro atual não pode ser negativo.');return;}
  dados.ano = dados.ano ? Number(dados.ano) : '';
  if(dados.ano !== '' && (!Number.isInteger(dados.ano) || dados.ano < 1900 || dados.ano > 2100)){ alert('Confira o ano do equipamento.'); return; }
  const lista = lerEquipamentos();
  if(!dados.nome&&lista.some(e=>e.id!==id&&eqParteIdentidade(e.tag)===eqParteIdentidade(dados.tag))){
    alert('Essa TAG já existe para outro equipamento. Informe também o Nome: a identidade é TAG + Nome.'); return;
  }
  const duplicado = lista.find(e => eqMesmaIdentidade(e,dados) && e.id!==id);
  if(duplicado){ alert(`Já existe o equipamento “${duplicado.nome||duplicado.tag}” com a TAG “${duplicado.tag}”. TAG pode repetir, mas TAG + Nome não.`); return; }
  if(dados.paiId){
    if(dados.paiId===id){ alert('O equipamento não pode ser pai dele mesmo.'); return; }
    if(eqCriaCiclo(dados.tag,dados.paiTag,lista,dados.paiNome,id)){ alert('Esse pai criaria um ciclo na árvore (um componente não pode ser pai do próprio equipamento).'); return; }
  }
  const agora = new Date().toISOString();
  if(id){
    const i = lista.findIndex(e=>e.id===id);
    if(i<0){ alert('Equipamento não encontrado.'); return; }
    lista[i] = {...lista[i], ...dados, atualizadaEm:agora};
  } else {
    lista.unshift({id:eqIdNovoEstavel(dados.tag,dados.nome,lista), ...dados, criadaEm:agora, atualizadaEm:agora});
  }
  if(salvarEquipamentos(lista)){ fecharFormEquipamento(); renderizarEquipamentos(); alert(id?'Equipamento atualizado com sucesso.':'Equipamento cadastrado com sucesso.'); }
}
function excluirEquipamento(id){
  const eq = lerEquipamentos().find(e=>e.id===id);
  if(!eq) return;
  const nOrdens = ordensDoEquipamento(eq).length;
  const filhosEq=eqFilhosDe(eq,lerEquipamentos());
  const nFMEA = fmeaDoEquipamento(eq).length;
  const aviso = (nOrdens ? `\n\nEle tem ${nOrdens} ordem(ns) no histórico — as ordens NÃO serão excluídas, só o cadastro.` : '')
    + (filhosEq.length ? `\n\nEle tem ${filhosEq.length} componente(s) na árvore — eles NÃO serão excluídos; ficam sem pai (raiz da área).` : '')
    + (nFMEA ? `\n\nEle tem ${nFMEA} modo(s) de falha no FMEA — eles NÃO serão excluídos; se recadastrar a mesma TAG + Nome, o FMEA volta a aparecer.` : '');
  if(!confirm(`Excluir o equipamento ${eq.tag}${eq.nome?' — '+eq.nome:''}?${aviso}`)) return;
  if(salvarEquipamentos(lerEquipamentos().filter(e=>e.id!==id).map(e=>eqPaiDe(e,lerEquipamentos())?.id===id?{...e,paiId:'',paiTag:'',paiNome:''}:e))){
    document.getElementById('eq-detalhe-area').innerHTML='';
    renderizarEquipamentos();
  }
}
function abrirEquipamento(id){
  const eq = lerEquipamentos().find(e=>e.id===id);
  if(!eq) return;
  const ordens = ordensDoEquipamento(eq)
    .slice()
    .sort((a,b)=>String(b.dataAbertura||'').localeCompare(String(a.dataAbertura||'')));
  const area = document.getElementById('eq-detalhe-area');
  const linhas = ordens.length ? ordens.map(o=>`<tr>
      <td><strong>${escapeHtml(o.numero||'—')}</strong><br><small class="text-muted">${escapeHtml(o.dataAbertura||'')}</small></td>
      <td>${escapeHtml(o.descricao||'—')}<br><small class="text-muted">${escapeHtml(o.equipamento||'')}</small></td>
      <td>${escapeHtml(o.tipo||'—')}</td>
      <td><span class="om-status" data-status="${escapeHtml(o.status||'')}">${escapeHtml(o.status||'—')}</span></td>
      <td>${escapeHtml(o.dataPrevista||'—')}${ordemVencida(o,hojeISO)?`<br><span class="om-atraso">${diasAtrasoOrdem(o,hojeISO)} dia${diasAtrasoOrdem(o,hojeISO)===1?'':'s'} de atraso</span>`:''}</td>
    </tr>`).join('')
    : '<tr><td colspan="5" class="om-empty">Nenhuma ordem de manutenção ligada a este equipamento (TAG + nome).</td></tr>';
  area.innerHTML = `<section class="eq-detalhe" id="eq-detalhe">
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
      <h3><i class="fas fa-industry"></i> ${escapeHtml(eq.tag)}${eq.nome?' — '+escapeHtml(eq.nome):''}</h3>
      <span><button class="btn btn-sm btn-outline-light" onclick="abrirFichaTecnica('${eq.id}')"><i class="fas fa-id-card"></i> Ficha técnica</button>
      <button class="btn btn-sm btn-outline-light" onclick="abrirFMEA('${eq.id}')"><i class="fas fa-triangle-exclamation"></i> FMEA</button>
      <button class="btn btn-sm btn-outline-light" onclick="novoEquipamento('${eq.id}')"><i class="fas fa-edit"></i> Editar</button>
      <button class="btn btn-sm btn-outline-light" onclick="document.getElementById('eq-detalhe-area').innerHTML=''">Fechar</button></span>
    </div>
    <p class="text-muted mb-2">Área/setor: <strong>${escapeHtml(eqAreaEfetiva(eq,lerEquipamentos())||'—')}</strong>${eq.paiTag?' · Equipamento-pai: <strong>'+escapeHtml(eq.paiTag)+(eq.paiNome?' — '+escapeHtml(eq.paiNome):'')+'</strong>':''} · Criticidade: ${etiquetaCriticidadeHTML(eq)}${eq.centroCusto?' · Centro de Custo: <strong>'+escapeHtml(eq.centroCusto)+'</strong>':''}${eq.fabricanteModelo?' · Fabricante/modelo: <strong>'+escapeHtml(eq.fabricanteModelo)+'</strong>':''}${eq.ano?' · Ano: <strong>'+escapeHtml(eq.ano)+'</strong>':''}</p>
    ${eq.observacoes?`<p class="mb-3">${escapeHtml(eq.observacoes)}</p>`:''}
    <h4 class="mb-2">Histórico de ordens (${ordens.length})</h4>
    <div class="table-responsive"><table class="table table-hover align-middle"><thead><tr><th>Ordem</th><th>Descrição</th><th>Tipo</th><th>Status</th><th>Data prevista</th></tr></thead><tbody>${linhas}</tbody></table></div>
  </section>`;
  if(tipo==='oee')anAtualizarOEE();
  area.scrollIntoView({behavior:'smooth',block:'start'});
}
function abrirImportarEquipamentos(){
  fecharFormEquipamento();
  const area = document.getElementById('eq-form-area');
  area.innerHTML = `<section class="om-form eq-importar" id="eq-importar"><div class="d-flex justify-content-between align-items-center flex-wrap gap-2"><h3><i class="fas fa-file-import"></i> Importar equipamentos</h3><button class="btn btn-sm btn-outline-light" onclick="fecharFormEquipamento()">Fechar</button></div>
  <p class="text-muted">Cole uma linha por equipamento, no formato <strong>tag;nome;área;criticidade (A, B, C ou Alta/Média/Baixa)</strong> (aceita também tabulação, como ao colar do Excel, e colunas extras <strong>;fabricante/modelo;ano;observações;pai (TAG);pai (nome)</strong>). TAG pode repetir: quem identifica é TAG + nome; mesmo TAG + nome atualiza, nome diferente com a mesma TAG entra como outro equipamento. Linha sem TAG é ignorada.</p>
  <textarea id="eq-importar-texto" class="form-control" rows="9" placeholder="PR-01;Prensa Hidráulica 100t;Prensas;Alta&#10;CM-02;Compressor de ar;Utilidades;Média&#10;BT-03;Bomba de transferência;Utilidades;Baixa"></textarea>
  <div class="om-actions mt-2"><button class="btn btn-primary" onclick="importarEquipamentos()"><i class="fas fa-file-import"></i> Importar agora</button><button class="btn btn-outline-light" onclick="fecharFormEquipamento()">Cancelar</button></div></section>`;
  area.scrollIntoView({behavior:'smooth',block:'start'});
  document.getElementById('eq-importar-texto')?.focus();
}
function importarEquipamentos(){
  const texto = document.getElementById('eq-importar-texto')?.value || '';
  const linhas = texto.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!linhas.length){ alert('Cole a lista de equipamentos primeiro.'); return; }
  const lista = lerEquipamentos();
  const porIdentidade = new Map(lista.map(e=>[eqIdentidadeRegistro(e), e]));
  let novos=0, atualizados=0, ignorados=0;
  const agora = new Date().toISOString();
  // Com cabeçalho colado (TAG*, Nome, Área/Local...), a posição da
  // coluna não manda: mapeia pelo nome exato do cabeçalho, igual à
  // planilha. Sem cabeçalho, vale a ordem tag;nome;área;... do texto.
  let mapaColunas=null;
  linhas.forEach((linha,idx)=>{
    const sep = linha.includes('\t') ? '\t' : (linha.includes(';') ? ';' : ',');
    const cols = linha.split(sep).map(c=>c.trim().replace(/^"|"$/g,''));
    if(idx===0&&typeof impMapearCabecalho==='function'){
      const normas=cols.map(c=>impNorm(c));
      if(normas.includes('nome')&&(normas.includes('tag')||normas.includes('equipamento')||normas.includes('equipamento tag'))){
        mapaColunas=impMapearCabecalho('equipamentos',cols);
        return; // cabeçalho
      }
    }
    const pegar=(campo,pos)=>mapaColunas?(cols[mapaColunas[campo]]||''):(cols[pos]||'');
    const tag = pegar('tag',0);
    if(!tag){ ignorados++; return; }
    if(idx===0 && ['tag','codigo','código','equipamento'].includes(normalizarTextoEq(tag)) && normalizarTextoEq(cols[1]||'').includes('nome')) return; // cabeçalho
    const dados = {
      tag,
      nome: pegar('nome',1),
      area: pegar('area',2),
      criticidade: criticidadeValidaEq(pegar('criticidade',3) || 'Média'), criticidadeManual: !!pegar('criticidade',3).trim(),
      fabricanteModelo: pegar('fabricanteModelo',4),
      ano: pegar('ano',5) && Number.isFinite(Number(pegar('ano',5))) ? Number(pegar('ano',5)) : '',
      observacoes: pegar('observacoes',6),
      paiTag: pegar('paiTag',7), paiNome: pegar('paiNome',8), centroCusto: pegar('centroCusto',9)
    };
    if(!dados.nome&&lista.some(e=>eqParteIdentidade(e.tag)===eqParteIdentidade(tag))){ ignorados++; return; }
    let existente = porIdentidade.get(eqChaveIdentidade(tag,dados.nome));
    if(!existente){
      // Linha com TAG e Área/Pai trocados em relação ao cadastro:
      // atualiza o equipamento certo, não cria o duplicado trocado.
      const trocado=eqAcharTrocaNaLista(dados,lista);
      if(trocado){ existente=trocado; dados.tag=trocado.tag; dados.area=trocado.area||dados.area; dados.paiTag=trocado.paiTag||''; dados.paiNome=trocado.paiNome||''; }
    }
    if(!existente&&dados.nome){
      // Nome único + código novo: migra o código do mesmo cadastro.
      const mesmoNome=lista.filter(e=>eqParteIdentidade(e.nome)===eqParteIdentidade(dados.nome));
      if(mesmoNome.length===1)existente=mesmoNome[0];
    }
    if(existente){
      Object.assign(existente, dados, {atualizadaEm:agora});
      atualizados++;
    } else {
      const novo = {id:eqIdNovoEstavel(tag,dados.nome,lista), ...dados, criadaEm:agora, atualizadaEm:agora};
      lista.unshift(novo);
      porIdentidade.set(eqIdentidadeRegistro(novo), novo);
      novos++;
    }
  });
  // Pai inexistente/ciclo no colar: ignora o elo, não trava a importação.
  lista.forEach(e=>{
    if(e.paiTag||e.paiNome){
      const pai=eqResolverNaLista(e.paiNome,e.paiTag,lista);
      if(!pai||pai.id===e.id||eqCriaCiclo(e.tag,e.paiTag,lista,e.paiNome,e.id)){ e.paiId=''; e.paiTag=''; e.paiNome=''; }
      else { e.paiId=pai.id; e.paiTag=pai.tag; e.paiNome=pai.nome||''; }
    }
  });
  if(salvarEquipamentos(lista)){
    fecharFormEquipamento();
    renderizarEquipamentos();
    alert(`Importação concluída: ${novos} equipamento(s) novo(s), ${atualizados} atualizado(s)${ignorados?`, ${ignorados} linha(s) ignorada(s) sem TAG ou sem nome com TAG repetida`:''}.`);
  }
}

// ---- Baixar a matriz de criticidade de todos os equipamentos ----
// Excel e PDF com as 5 respostas, pontos e A/B/C de cada equipamento,
// ordenado A -> B -> C, depois área e TAG, com resumo de contagem.
// Salva pela pasta lembrada com dia/hora no nome (salvarArquivoApp).
function matrizCriticidadeDados(){
  const lista=lerEquipamentos();
  const rotuloNivel=v=>({alto:'ALTO',medio:'MÉDIO',baixo:'BAIXO'})[critNivelValido(v)]||'—';
  const linhas=lista.map(e=>{
    const calc=calcularCriticidadeEq(e);
    return {
      tag:String(e.tag||'').toUpperCase(),
      equipamento:String(e.nome||'').toUpperCase(),
      area:String(eqAreaEfetiva(e,lista)||'').toUpperCase(),
      pai:(String(e.paiTag||'')+(e.paiNome?' — '+String(e.paiNome):'')).toUpperCase(),
      seguranca:rotuloNivel(e.critSeguranca),
      producao:rotuloNivel(e.critProducao),
      qualidade:rotuloNivel(e.critQualidade),
      custo:rotuloNivel(e.critCusto),
      reserva:critReservaValida(e.critReserva)==='sim'?'SIM':(critReservaValida(e.critReserva)==='nao'?'NÃO':'—'),
      pontos:calc?calc.pontos:'',
      letra:criticidadeLetraEq(e),
      origem:e.criticidadeManual?'MANUAL':(calc?'AUTOMÁTICA':'SEM MATRIZ')
    };
  });
  const ordemLetra={A:0,B:1,C:2};
  linhas.sort((a,b)=>ordemLetra[a.letra]-ordemLetra[b.letra]
    ||a.area.localeCompare(b.area,'pt-BR',{numeric:true})
    ||a.tag.localeCompare(b.tag,'pt-BR',{numeric:true})||a.equipamento.localeCompare(b.equipamento,'pt-BR',{numeric:true}));
  const resumo={total:linhas.length,
    A:linhas.filter(l=>l.letra==='A').length,
    B:linhas.filter(l=>l.letra==='B').length,
    C:linhas.filter(l=>l.letra==='C').length,
    semMatriz:linhas.filter(l=>l.origem==='SEM MATRIZ').length};
  return {linhas,resumo};
}
const MATRIZ_CRIT_COLUNAS=['TAG','Equipamento','Área/Setor','Pai (TAG — Nome)','Segurança','Produção','Qualidade','Custo de reparo','Reserva','Pontos','Criticidade','Origem'];
function matrizCriticidadeLinhaArray(l){
  return [l.tag,l.equipamento,l.area,l.pai,l.seguranca,l.producao,l.qualidade,l.custo,l.reserva,l.pontos,l.letra,l.origem];
}
async function baixarMatrizCriticidadeExcel(){
  const {linhas,resumo}=matrizCriticidadeDados();
  if(!linhas.length){alert('Não existem equipamentos cadastrados para baixar a matriz de criticidade.');return;}
  if(typeof XLSX==='undefined'){alert('Biblioteca de planilha ainda carregando. Tente de novo em instantes.');return;}
  const hoje=new Date();
  const dataBR=hoje.toLocaleDateString('pt-BR');
  const aoa=[
    ['Matriz de Criticidade dos Equipamentos'],
    [`Gerada em ${dataBR} · Total: ${resumo.total} · A (alta): ${resumo.A} · B (média): ${resumo.B} · C (baixa): ${resumo.C}${resumo.semMatriz?` · Sem matriz respondida: ${resumo.semMatriz}`:''}`],
    [],
    MATRIZ_CRIT_COLUNAS,
    ...linhas.map(matrizCriticidadeLinhaArray),
    [],
    ['Regra: Baixo=1, Médio=2, Alto=3, sem reserva +2. A com 11+ pontos ou Segurança/Produção Alto sem reserva; B com 7–10; C até 6. Origem MANUAL = letra definida na mão; SEM MATRIZ = perguntas ainda não respondidas (vale a criticidade do cadastro).']
  ];
  const wb=XLSX.utils.book_new();
  wb.Props={Title:'Matriz de Criticidade dos Equipamentos',Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
  const ws=XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols']=[{wch:16},{wch:38},{wch:22},{wch:14},{wch:13},{wch:13},{wch:13},{wch:15},{wch:11},{wch:10},{wch:13},{wch:15}];
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:11}},{s:{r:1,c:0},e:{r:1,c:11}},{s:{r:aoa.length-1,c:0},e:{r:aoa.length-1,c:11}}];
  ws['!autofilter']={ref:`A4:L${4+linhas.length}`};
  ws['!freeze']={xSplit:0,ySplit:4,topLeftCell:'A5',activePane:'bottomLeft',state:'frozen'};
  ws['!sheetViews']=[{showGridLines:false}];
  ws['!printTitleRows']='1:4';
  ws.pageSetup={orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
  ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
  const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
  const coresLetra={A:{forte:'C0392B',clara:'FCE4E4',texto:'FFFFFF'},B:{forte:'F1C40F',clara:'FFF6D6',texto:'1F2937'},C:{forte:'27AE60',clara:'E2EFDA',texto:'FFFFFF'}};
  const colsLetras='ABCDEFGHIJKL'.split('');
  const estiloCelula=(celula,estilo)=>{if(celula)celula.s=estilo;};
  colsLetras.forEach(col=>{
    estiloCelula(ws[col+'1'],{font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'}});
    estiloCelula(ws[col+'2'],{font:{name:'Calibri',sz:11,bold:true,color:{rgb:'44546A'}},alignment:{vertical:'center'}});
    estiloCelula(ws[col+'4'],{font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center',horizontal:'center',wrapText:true},border:borda});
  });
  ws['!rows']=[{hpt:26},{hpt:18},{hpt:6},{hpt:30}];
  linhas.forEach((l,i)=>{
    const r=5+i, cor=coresLetra[l.letra];
    colsLetras.forEach((col,ci)=>{
      const celula=ws[col+r]; if(!celula)return;
      const ehLetra=ci===10;
      celula.s={
        font:{name:'Calibri',sz:11,bold:ehLetra||ci===0,color:{rgb:ehLetra?cor.texto:'1F2937'}},
        fill:{fgColor:{rgb:ehLetra?cor.forte:cor.clara}},
        border:borda,
        alignment:{vertical:'center',wrapText:ci===1||ci===2,horizontal:(ci===1||ci===2)?'left':'center'}
      };
    });
  });
  estiloCelula(ws['A'+aoa.length],{font:{name:'Calibri',sz:10,italic:true,color:{rgb:'44546A'}},alignment:{vertical:'center',wrapText:true}});
  XLSX.utils.book_append_sheet(wb,ws,'Matriz de Criticidade');
  await salvarPlanilhaApp(wb,'matriz-criticidade-equipamentos.xlsx');
}
async function baixarMatrizCriticidadePDF(){
  const {linhas,resumo}=matrizCriticidadeDados();
  if(!linhas.length){alert('Não existem equipamentos cadastrados para baixar a matriz de criticidade.');return;}
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  const hoje=new Date();
  doc.setFontSize(16);doc.setFont(undefined,'bold');
  doc.text('Matriz de Criticidade dos Equipamentos',14,14);
  doc.setFontSize(11);doc.setFont(undefined,'normal');
  doc.text(`Gerada em ${hoje.toLocaleDateString('pt-BR')} · Total: ${resumo.total} · A (alta): ${resumo.A} · B (média): ${resumo.B} · C (baixa): ${resumo.C}${resumo.semMatriz?` · Sem matriz respondida: ${resumo.semMatriz}`:''}`,14,21);
  const coresLetra={A:{forte:[192,57,43],clara:[252,228,228],texto:[255,255,255]},B:{forte:[241,196,15],clara:[255,246,214],texto:[31,41,55]},C:{forte:[39,174,96],clara:[226,239,218],texto:[255,255,255]}};
  doc.autoTable({
    startY:25,
    head:[MATRIZ_CRIT_COLUNAS],
    body:linhas.map(matrizCriticidadeLinhaArray),
    theme:'grid',
    styles:{fontSize:8,cellPadding:1.6,valign:'middle'},
    headStyles:{fillColor:[30,58,95],textColor:[255,255,255],fontStyle:'bold',halign:'center'},
    columnStyles:{0:{cellWidth:20,fontStyle:'bold'},1:{cellWidth:52},2:{cellWidth:32},3:{cellWidth:18,halign:'center'},4:{halign:'center'},5:{halign:'center'},6:{halign:'center'},7:{halign:'center'},8:{halign:'center'},9:{halign:'center'},10:{halign:'center',fontStyle:'bold'},11:{halign:'center'}},
    didParseCell(dados){
      if(dados.section!=='body')return;
      const cor=coresLetra[linhas[dados.row.index].letra];
      if(dados.column.index===10){dados.cell.styles.fillColor=cor.forte;dados.cell.styles.textColor=cor.texto;}
      else dados.cell.styles.fillColor=cor.clara;
    }
  });
  const fimY=(doc.lastAutoTable?.finalY||25)+7;
  doc.setFontSize(9);
  doc.text('Regra: Baixo=1, Médio=2, Alto=3, sem reserva +2. A com 11+ pontos ou Segurança/Produção Alto sem reserva; B com 7–10; C até 6.',14,fimY);
  doc.text('Origem MANUAL = letra definida na mão; SEM MATRIZ = perguntas ainda não respondidas (vale a criticidade do cadastro).',14,fimY+5);
  await salvarPdfApp(doc,'matriz-criticidade-equipamentos.pdf');
}



// ---- Painel de prioridade dos equipamentos ----
// Uma lista só, do que pede atenção primeiro para o último, juntando
// o que já existe no app. Pontuação transparente (máx. 100), dado
// ausente vale 0 — nada é inventado:
//   Criticidade: A=25, B=15, C=5
//   FMEA (maior RPN): 150+=20, 80-149=12, 1-79=5, sem FMEA=0
//   Corretiva aberta mais urgente (ordem ou anotação, classe P1-P4
//     da fila urgência x criticidade): P1=25, P2=18, P3=10, P4=4
//   Plano: vencido=15, vence em até 7 dias=8, em dia/sem data=0
//   Ordens: atrasada(s)=6 (2 ou mais=10); aberta(s) sem atraso=3
//     (3 ou mais=5); o componente vale no máximo 10
//   Paradas recentes: corretivas dos últimos 30 dias: 1=1, 2=3, 3+=5
//   Retrabalho recente (confirmado ou aguardando, aberto em 30 dias,
//     descartado fora): 1=6, 2 ou mais=10; total com teto de 100
// Faixas: 70+ vermelho (alta), 45-69 laranja, 25-44 amarelo, <25 verde.
// Aparece resumido no Dashboard (5 primeiros) e completo em
// Equipamentos > Visão > Prioridade. Clicar abre a ficha técnica.
const PAINEL_PRIORIDADE_REGRA='Pontos (máx. 100): Criticidade A=25, B=15, C=5 · FMEA maior RPN 150+=20, 80–149=12, 1–79=5 · Corretiva aberta mais urgente P1=25, P2=18, P3=10, P4=4 · Plano vencido=15, vence em até 7 dias=8 · Ordens atrasadas=6 (2 ou mais=10), abertas=3 (3 ou mais=5), teto 10 · Paradas recentes (corretivas de 30 dias) 1=1, 2=3, 3 ou mais=5 · Retrabalho recente (confirmado ou aguardando confirmação, descartado fora) 1=6, 2 ou mais=10, com teto de 100 no total. Dado ausente vale 0. Faixas: 70+ alta (vermelho), 45–69 laranja, 25–44 amarelo, abaixo de 25 verde.';
function painelPrioridadeFaixa(pontos){
  const n=Number(pontos)||0;
  if(n>=70)return {classe:'alta',rotulo:'ALTA'};
  if(n>=45)return {classe:'media-alta',rotulo:'MÉDIA-ALTA'};
  if(n>=25)return {classe:'media',rotulo:'MÉDIA'};
  return {classe:'baixa',rotulo:'BAIXA'};
}
function painelPrioridadeDados(fontes,hojeISO){
  const f=fontes||{};
  const equipamentos=f.equipamentos||lerEquipamentos();
  const ordens=f.ordens||lerOrdens();
  const planos=f.planos||lerPlanos();
  const anotacoes=f.anotacoes||lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
  const fmea=f.fmea||lerFMEA();
  const hoje=/^\d{4}-\d{2}-\d{2}$/.test(String(hojeISO||''))?hojeISO:dataLocalISO();
  const hojeData=new Date(hoje+'T00:00:00');
  const limite30=new Date(hojeData); limite30.setDate(limite30.getDate()-29);
  const limite30ISO=dataLocalISO(limite30);
  const aberta=o=>!['Concluída','Encerrada','Cancelada'].includes(o?.status);
  const ehCorretiva=o=>normalizarTextoEq(o?.tipo).includes('corretiva');
  const mapaRetrabalho=f.mapaRetrabalho||retrabalhoMapa(ordens);
  // Agrupa por equipamento resolvido (TAG + nome; só TAG quando única)
  // em uma passada só, sem varrer tudo para cada equipamento.
  const agruparPorEquipamento=(itens,registroDe)=>{
    const m=new Map();
    (itens||[]).forEach(x=>{
      const eq=eqDoRegistro(registroDe(x),equipamentos);
      if(!eq)return;
      if(!m.has(eq.id))m.set(eq.id,[]);
      m.get(eq.id).push(x);
    });
    return m;
  };
  const ordensPorEqPrio=agruparPorEquipamento(ordens,o=>o);
  const planosPorEqPrio=agruparPorEquipamento((planos||[]).filter(planoAtivo),p=>p);
  const anotacoesPorEqPrio=agruparPorEquipamento((anotacoes||[]).filter(a=>!a?.concluida),
    a=>({equipamento:a.equipamento,tag:anotacaoTagEfetiva(a,equipamentos)}));
  const fmeaPorEqPrio=agruparPorEquipamento(fmea,f=>f);
  const linhas=equipamentos.map(eq=>{
    const letra=criticidadeLetraEq(eq);
    const motivos=[];
    const detalhe={};
    // Criticidade
    detalhe.criticidade={A:25,B:15,C:5}[letra];
    motivos.push(`Criticidade ${letra} (+${detalhe.criticidade})`);
    // FMEA: maior RPN
    const maiorRPN=(fmeaPorEqPrio.get(eq.id)||[])
      .reduce((m,x)=>Math.max(m,fmeaRPN(x)),0);
    detalhe.fmea=maiorRPN>=150?20:(maiorRPN>=80?12:(maiorRPN>0?5:0));
    if(maiorRPN>0)motivos.push(`RPN ${maiorRPN} (+${detalhe.fmea})`);
    // Corretiva aberta mais urgente: ordem corretiva aberta ou anotação aberta
    const ordensEq=ordensPorEqPrio.get(eq.id)||[];
    const candidatas=[
      ...ordensEq.filter(o=>aberta(o)&&ehCorretiva(o)).map(o=>({item:o,origem:'ordem'})),
      ...(anotacoesPorEqPrio.get(eq.id)||[]).map(a=>({item:a,origem:'anotação'}))
    ].map(c=>({...c,pr:prioridadeCalculada(c.item,eq)}))
      .sort((a,b)=>b.pr.pontos-a.pr.pontos);
    const topo=candidatas[0]||null;
    detalhe.corretiva=topo?{P1:25,P2:18,P3:10,P4:4}[topo.pr.classe]:0;
    if(topo)motivos.push(`Corretiva ${topo.pr.classe} aberta (${topo.origem} · ${topo.pr.urgencia.toLowerCase()}) (+${detalhe.corretiva})`);
    // Plano vencido / vencendo (o pior plano do equipamento)
    let planoPts=0, planoMotivo='';
    (planosPorEqPrio.get(eq.id)||[]).forEach(p=>{
      const st=planoStatus(p);
      if(st.classe==='vencido'&&planoPts<15){planoPts=15;planoMotivo=`Plano ${String(p.codigo||'').toUpperCase()} ${st.rotulo.toLowerCase()} (+15)`;}
      else if(st.classe==='vence7'&&planoPts<8){planoPts=8;planoMotivo=`Plano ${String(p.codigo||'').toUpperCase()} ${st.rotulo.toLowerCase()} (+8)`;}
    });
    detalhe.plano=planoPts;
    if(planoMotivo)motivos.push(planoMotivo);
    // Ordens atrasadas/abertas (teto 10)
    const atrasadas=ordensEq.filter(o=>ordemVencida(o,hoje));
    const abertasSemAtraso=ordensEq.filter(o=>aberta(o)&&!ordemVencida(o,hoje));
    const ptsAtraso=atrasadas.length>=2?10:(atrasadas.length===1?6:0);
    const ptsAbertas=abertasSemAtraso.length>=3?5:(abertasSemAtraso.length>0?3:0);
    detalhe.ordens=Math.min(10,ptsAtraso+ptsAbertas);
    if(atrasadas.length)motivos.push(`${atrasadas.length} ordem(ns) atrasada(s)`);
    if(abertasSemAtraso.length)motivos.push(`${abertasSemAtraso.length} ordem(ns) aberta(s)`);
    if(detalhe.ordens>0&&(atrasadas.length||abertasSemAtraso.length))
      motivos[motivos.length-1]+= ` (+${detalhe.ordens})`;
    // Paradas recentes: corretivas dos últimos 30 dias
    const paradas=ordensEq.filter(o=>{
      if(!ehCorretiva(o)||o.status==='Cancelada')return false;
      const d=String(o.dataAbertura||o.dataPrevista||o.criadaEm||'').slice(0,10);
      return d>=limite30ISO&&d<=hoje;
    }).length;
    detalhe.paradas=paradas>=3?5:(paradas===2?3:(paradas===1?1:0));
    if(paradas>0)motivos.push(`${paradas} corretiva(s) em 30 dias (+${detalhe.paradas})`);
    // Retrabalho recente: mesma falha voltando em até 30 dias, aberto
    // nos últimos 30 dias, confirmado ou aguardando (descartado fora).
    const retrabalhos=ordensEq.filter(o=>{
      const info=mapaRetrabalho.get(o.id);
      if(!info||info.situacao==='descartado')return false;
      const d=retrabalhoDataAbertura(o);
      return d>=limite30ISO&&d<=hoje;
    });
    detalhe.retrabalho=retrabalhos.length>=2?10:(retrabalhos.length===1?6:0);
    if(retrabalhos.length){
      const menorDias=Math.min(...retrabalhos.map(o=>mapaRetrabalho.get(o.id).dias));
      motivos.push(`Retrabalho: falha voltou em ${menorDias} dia(s)${retrabalhos.length>1?' ('+retrabalhos.length+' em 30 dias)':''} (+${detalhe.retrabalho})`);
    }
    const pontos=Math.min(100,detalhe.criticidade+detalhe.fmea+detalhe.corretiva
      +detalhe.plano+detalhe.ordens+detalhe.paradas+detalhe.retrabalho);
    const faixa=painelPrioridadeFaixa(pontos);
    const pendencia=detalhe.fmea+detalhe.corretiva+detalhe.plano+detalhe.ordens+detalhe.paradas+detalhe.retrabalho;
    return {
      id:eq.id,tag:String(eq.tag||'').toUpperCase(),
      equipamento:String(eq.nome||'').toUpperCase(),
      area:String(eqAreaEfetiva(eq,equipamentos)||'').toUpperCase(),
      letra,pontos,faixa:faixa.classe,faixaRotulo:faixa.rotulo,
      maiorRPN,classeCorretiva:topo?topo.pr.classe:'',
      ordensAtrasadas:atrasadas.length,ordensAbertas:abertasSemAtraso.length,
      paradas30:paradas,retrabalhos30:retrabalhos.length,detalhe,
      motivos:pendencia>0?motivos:[motivos[0],'Sem pendência crítica']
    };
  });
  const ordemLetra={A:0,B:1,C:2};
  linhas.sort((a,b)=>b.pontos-a.pontos||ordemLetra[a.letra]-ordemLetra[b.letra]
    ||a.tag.localeCompare(b.tag,'pt-BR',{numeric:true}));
  const resumo={total:linhas.length,
    alta:linhas.filter(l=>l.faixa==='alta').length,
    mediaAlta:linhas.filter(l=>l.faixa==='media-alta').length,
    media:linhas.filter(l=>l.faixa==='media').length,
    baixa:linhas.filter(l=>l.faixa==='baixa').length};
  return {linhas,resumo,hoje};
}
function painelPrioridadeLinhaHTML(l,posicao){
  return `<div class="painel-prio-linha faixa-${l.faixa}" role="button" tabindex="0" title="Abrir ficha técnica" onclick="abrirFichaTecnica('${l.id}')" onkeydown="if(event.key==='Enter')abrirFichaTecnica('${l.id}')">
    <span class="painel-prio-pos">${posicao}</span>
    <span class="eq-criticidade ${criticidadeValidaEq(l.letra)}" title="Criticidade ${l.letra}">${l.letra}</span>
    <span class="painel-prio-texto"><strong>${escapeHtml(l.equipamento||l.tag)}</strong>
    <small>${escapeHtml(l.tag)}${l.area?' · '+escapeHtml(l.area):''}</small>
    <small class="painel-prio-motivos">${escapeHtml(l.motivos.join(' · '))}</small></span>
    <span class="painel-prio-pontos" title="Prioridade ${l.faixaRotulo}">${l.pontos} pts</span>
  </div>`;
}
function painelPrioridadeDashboardHTML(fontes){
  const {linhas}=painelPrioridadeDados(fontes);
  if(!linhas.length)return '';
  const top=linhas.slice(0,5);
  return `<div class="dash-ordens-painel painel-prio-dash">
    <div class="painel-prio-cab"><h4>Prioridade dos equipamentos${infoIconeHTML('Onde atacar primeiro nesta semana. Clique num equipamento abre a ficha técnica.','Prioridade dos equipamentos')}</h4>
    <button type="button" class="btn btn-outline-light btn-sm" onclick="irParaPainelPrioridade()">Ver todos</button></div>
    <div class="painel-prio-lista">${top.map((l,i)=>painelPrioridadeLinhaHTML(l,i+1)).join('')}</div>
  </div>`;
}
function irParaPainelPrioridade(){
  eqVisaoAtual='prioridade';
  alternarPagina('equipamentos');
}
let painelPrioLimite=100;
function mostrarMaisPainelPrioridade(){ painelPrioLimite+=200; renderizarEquipamentos(); }
function painelPrioridadeHTML(lista,filtrados){
  if(!lista.length)return '<p class="om-empty">Nenhum equipamento cadastrado. Clique em “Novo equipamento” ou importe a lista da planta.</p>';
  const ids=new Set((filtrados||lista).map(e=>e.id));
  const {linhas,resumo}=painelPrioridadeDados();
  const visiveis=linhas.filter(l=>ids.has(l.id));
  if(!visiveis.length)return '<p class="om-empty">Nenhum equipamento encontrado para os filtros selecionados.</p>';
  const posicaoPorId=new Map(linhas.map((l,i)=>[l.id,i+1]));
  const exibidas=visiveis.slice(0,painelPrioLimite);
  const mais=visiveis.length>exibidas.length
    ?`<button type="button" class="btn btn-outline-light painel-prio-mais" onclick="mostrarMaisPainelPrioridade()">Mostrar mais (${exibidas.length} de ${visiveis.length})</button>`:'';
  return `<div class="painel-prio-cab"><h4>Prioridade dos equipamentos${infoIconeHTML('Onde atacar primeiro nesta semana — clique abre a ficha técnica. '+PAINEL_PRIORIDADE_REGRA,'Prioridade dos equipamentos')}</h4>
    <span class="painel-prio-resumo">${resumo.total} equipamento(s) · alta: ${resumo.alta} · média-alta: ${resumo.mediaAlta} · média: ${resumo.media} · baixa: ${resumo.baixa}</span></div>
    <div class="painel-prio-lista">${exibidas.map(l=>painelPrioridadeLinhaHTML(l,posicaoPorId.get(l.id))).join('')}</div>${mais}`;
}
const PAINEL_PRIO_COLUNAS=['Posição','TAG','Equipamento','Área/Setor','Criticidade','Pontos','Faixa','Maior RPN (FMEA)','Corretiva aberta','Ordens atrasadas','Ordens abertas','Corretivas 30 dias','Retrabalhos 30 dias','Motivos'];
function painelPrioridadeLinhaArray(l,posicao){
  return [posicao,l.tag,l.equipamento,l.area,l.letra,l.pontos,l.faixaRotulo,
    l.maiorRPN||'',l.classeCorretiva||'',l.ordensAtrasadas,l.ordensAbertas,l.paradas30,
    l.retrabalhos30||0,l.motivos.join(' · ')];
}
async function baixarPainelPrioridadeExcel(){
  const {linhas,resumo}=painelPrioridadeDados();
  if(!linhas.length){alert('Não existem equipamentos cadastrados para baixar o painel de prioridade.');return;}
  if(typeof XLSX==='undefined'){alert('Biblioteca de planilha ainda carregando. Tente de novo em instantes.');return;}
  const aoa=[
    ['Painel de Prioridade dos Equipamentos'],
    [`Gerado em ${new Date().toLocaleDateString('pt-BR')} · Total: ${resumo.total} · Alta: ${resumo.alta} · Média-alta: ${resumo.mediaAlta} · Média: ${resumo.media} · Baixa: ${resumo.baixa}`],
    [],
    PAINEL_PRIO_COLUNAS,
    ...linhas.map((l,i)=>painelPrioridadeLinhaArray(l,i+1)),
    [],
    [PAINEL_PRIORIDADE_REGRA]
  ];
  const wb=XLSX.utils.book_new();
  wb.Props={Title:'Painel de Prioridade dos Equipamentos',Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
  const ws=XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols']=[{wch:9},{wch:16},{wch:36},{wch:20},{wch:12},{wch:10},{wch:13},{wch:15},{wch:15},{wch:15},{wch:14},{wch:16},{wch:17},{wch:70}];
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:13}},{s:{r:1,c:0},e:{r:1,c:13}},{s:{r:aoa.length-1,c:0},e:{r:aoa.length-1,c:13}}];
  ws['!autofilter']={ref:`A4:N${4+linhas.length}`};
  ws['!freeze']={xSplit:0,ySplit:4,topLeftCell:'A5',activePane:'bottomLeft',state:'frozen'};
  ws['!sheetViews']=[{showGridLines:false}];
  ws['!printTitleRows']='1:4';
  ws.pageSetup={orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
  ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
  const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
  const coresFaixa={'alta':{forte:'C0392B',clara:'FCE4E4',texto:'FFFFFF'},'media-alta':{forte:'E67E22',clara:'FDEBD0',texto:'FFFFFF'},'media':{forte:'F1C40F',clara:'FFF6D6',texto:'1F2937'},'baixa':{forte:'27AE60',clara:'E2EFDA',texto:'FFFFFF'}};
  const colsLetras='ABCDEFGHIJKLMN'.split('');
  colsLetras.forEach(col=>{
    const c1=ws[col+'1']; if(c1)c1.s={font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'}};
    const c2=ws[col+'2']; if(c2)c2.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'44546A'}},alignment:{vertical:'center'}};
    const c4=ws[col+'4']; if(c4)c4.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center',horizontal:'center',wrapText:true},border:borda};
  });
  ws['!rows']=[{hpt:26},{hpt:18},{hpt:6},{hpt:32}];
  linhas.forEach((l,i)=>{
    const r=5+i, cor=coresFaixa[l.faixa];
    colsLetras.forEach((col,ci)=>{
      const celula=ws[col+r]; if(!celula)return;
      const ehPontos=ci===5;
      celula.s={
        font:{name:'Calibri',sz:11,bold:ehPontos||ci===1,color:{rgb:ehPontos?cor.texto:'1F2937'}},
        fill:{fgColor:{rgb:ehPontos?cor.forte:cor.clara}},
        border:borda,
        alignment:{vertical:'center',wrapText:ci===2||ci===3||ci===13,horizontal:(ci===2||ci===3||ci===13)?'left':'center'}
      };
    });
  });
  const rodape=ws['A'+aoa.length];
  if(rodape)rodape.s={font:{name:'Calibri',sz:10,italic:true,color:{rgb:'44546A'}},alignment:{vertical:'center',wrapText:true}};
  XLSX.utils.book_append_sheet(wb,ws,'Prioridade');
  await salvarPlanilhaApp(wb,'painel-prioridade-equipamentos.xlsx');
}
async function baixarPainelPrioridadePDF(){
  const {linhas,resumo}=painelPrioridadeDados();
  if(!linhas.length){alert('Não existem equipamentos cadastrados para baixar o painel de prioridade.');return;}
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  doc.setFontSize(16);doc.setFont(undefined,'bold');
  doc.text('Painel de Prioridade dos Equipamentos',14,14);
  doc.setFontSize(11);doc.setFont(undefined,'normal');
  doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} · Total: ${resumo.total} · Alta: ${resumo.alta} · Média-alta: ${resumo.mediaAlta} · Média: ${resumo.media} · Baixa: ${resumo.baixa}`,14,21);
  const coresFaixa={'alta':{forte:[192,57,43],clara:[252,228,228],texto:[255,255,255]},'media-alta':{forte:[230,126,34],clara:[253,235,208],texto:[255,255,255]},'media':{forte:[241,196,15],clara:[255,246,214],texto:[31,41,55]},'baixa':{forte:[39,174,96],clara:[226,239,218],texto:[255,255,255]}};
  doc.autoTable({
    startY:25,
    head:[PAINEL_PRIO_COLUNAS],
    body:linhas.map((l,i)=>painelPrioridadeLinhaArray(l,i+1)),
    theme:'grid',
    styles:{fontSize:7.5,cellPadding:1.5,valign:'middle'},
    headStyles:{fillColor:[30,58,95],textColor:[255,255,255],fontStyle:'bold',halign:'center'},
    columnStyles:{0:{halign:'center',fontStyle:'bold'},1:{cellWidth:20,fontStyle:'bold'},2:{cellWidth:42},3:{cellWidth:26},4:{halign:'center'},5:{halign:'center',fontStyle:'bold'},6:{halign:'center'},7:{halign:'center'},8:{halign:'center'},9:{halign:'center'},10:{halign:'center'},11:{halign:'center'},12:{halign:'center'},13:{cellWidth:72}},
    didParseCell(dados){
      if(dados.section!=='body')return;
      const cor=coresFaixa[linhas[dados.row.index].faixa];
      if(dados.column.index===5){dados.cell.styles.fillColor=cor.forte;dados.cell.styles.textColor=cor.texto;}
      else dados.cell.styles.fillColor=cor.clara;
    }
  });
  const fimY=(doc.lastAutoTable?.finalY||25)+7;
  doc.setFontSize(8.5);
  doc.text(doc.splitTextToSize(PAINEL_PRIORIDADE_REGRA,269),14,fimY);
  await salvarPdfApp(doc,'painel-prioridade-equipamentos.pdf');
}


// ---- Ficha técnica do equipamento (literatura PCM) ----
// Uma folha só com tudo do equipamento: cabeçalho (TAG, nome, área,
// criticidade A/B/C, fabricante/modelo, ano), componentes da árvore,
// planos ligados por TAG + nome, últimas ordens, sobressalentes ligados e
// observações. Só dado que existe no app: seção sem vínculo sai vazia
// com aviso honesto, nada é inventado. Baixar PDF salva na pasta
// lembrada com dia/hora no nome; Imprimir abre a folha limpa.
function fichaPeriodicidadePlano(planoOuFt){
  const plano=(planoOuFt&&typeof planoOuFt==='object')?planoOuFt:{ft:planoOuFt};
  const ft=Number(plano.ft);
  if(!Number.isFinite(ft)||ft<=0) return 'Sem FT';
  if(planoEhHoras(plano)) return 'FT '+fmtHorimetro(ft)+' horas (horímetro)';
  const dias=parseInt(ft,10);
  const nomes={1:'Diária',7:'Semanal',15:'Quinzenal',30:'Mensal',60:'Bimestral',90:'Trimestral',180:'Semestral',365:'Anual'};
  return (nomes[dias]?nomes[dias]+' · ':'')+'FT '+dias+' dia'+(dias===1?'':'s');
}
function fichaTecnicaDados(eq,fontes){
  if(!eq) return null;
  const f=fontes||{};
  const equipamentos=f.equipamentos||lerEquipamentos();
  const planos=f.planos||lerPlanos();
  const ordens=f.ordens||lerOrdens();
  const sobressalentes=f.sobressalentes||lerSobressalentes();
  // Componentes: filhos diretos e netos pela identidade do pai
  // (TAG pode repetir; pai ambíguo sem nome não entra em ninguém).
  const componentes=[];
  const visitados=new Set([eq.id||eqIdentidadeRegistro(eq)]);
  const coletar=(pai,nivel)=>{
    eqFilhosDe(pai,equipamentos)
      .filter(e=>!visitados.has(e.id||eqIdentidadeRegistro(e)))
      .sort((a,b)=>String(a.tag||'').localeCompare(String(b.tag||''),'pt-BR',{numeric:true})||String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR',{numeric:true}))
      .forEach(filho=>{
        visitados.add(filho.id||eqIdentidadeRegistro(filho));
        componentes.push({tag:String(filho.tag||''),nome:String(filho.nome||''),nivel,letra:criticidadeLetraEq(filho)});
        coletar(filho,nivel+1);
      });
  };
  coletar(eq,1);
  const planosLigados=planos
    .filter(p=>eqRegistroLigaEquipamento(p,eq,equipamentos))
    .map(p=>{
      const st=planoStatus(p);
      return {codigo:String(p.codigo||''),descricao:String(p.descricao||''),equipe:equipeValidaPlano(p.equipe),
        periodicidade:fichaPeriodicidadePlano(p),proxima:st.proxima?dataBRPlano(st.proxima):(st.proximoHorimetro!=null?'horímetro '+fmtHorimetro(st.proximoHorimetro):''),
        proximaISO:st.proxima?st.proxima.toISOString().slice(0,10):'',status:st.rotulo,_p:p};
    })
    .sort((a,b)=>((a._p&&planoEhHoras(a._p)?0:1)-(b._p&&planoEhHoras(b._p)?0:1))||(a.proximaISO||'9999').localeCompare(b.proximaISO||'9999')
      ||a.codigo.localeCompare(b.codigo,'pt-BR',{numeric:true}));
  const ordensDoEq=ordens
    .filter(o=>eqRegistroLigaEquipamento(o,eq,equipamentos))
    .slice()
    .sort((a,b)=>String(b.dataAbertura||b.dataPrevista||b.criadaEm||'').localeCompare(String(a.dataAbertura||a.dataPrevista||a.criadaEm||'')));
  const ultimasOrdens=ordensDoEq.slice(0,8).map(o=>({
    numero:String(o.numero||''),numeroExterno:String(o.numeroExterno||''),
    descricao:String(o.descricao||o.tipo||''),tipo:String(o.tipo||''),status:String(o.status||''),
    data:o.dataAbertura?dataBRPlano(String(o.dataAbertura).slice(0,10)):'',
    prevista:o.dataPrevista?dataBRPlano(String(o.dataPrevista).slice(0,10)):''
  }));
  // Sobressalentes ligados: vínculo direto no cadastro da peça (campo
  // Equipamento(s) ligado(s), tags separadas) ou peça necessária de um
  // plano ligado a este equipamento. TAG repetida sem nome não liga direto.
  const codigosDosPlanos=new Set();
  planosLigados.filter(pl=>planoAtivo(pl._p)).forEach(pl=>String(pl._p.pecasNecessarias||'').split(/\r?\n/)
    .map(l=>normalizarTextoEq(String(l).split(';')[0])).filter(Boolean)
    .forEach(c=>codigosDosPlanos.add(c)));
  const sobLigados=[];
  const sobVistos=new Set();
  sobressalentes.filter(ehSobressalente).forEach(p=>{
    const direto=sobLigaEquipamento(p,eq,equipamentos);
    const viaPlano=codigosDosPlanos.has(normalizarTextoEq(p.codigo));
    if(!direto&&!viaPlano) return;
    const chave=normalizarTextoEq(p.codigo)||String(p.id||'');
    if(sobVistos.has(chave)) return;
    sobVistos.add(chave);
    sobLigados.push({codigo:String(p.codigo||''),descricao:String(p.descricao||''),
      estoque:fmtQtdEstoque(p.estoque),unidade:String(p.unidade||'un'),
      minimo:fmtQtdEstoque(p.minimo),local:String(p.local||''),
      origem:direto&&viaPlano?'Cadastro da peça e plano':(direto?'Cadastro da peça':'Plano de manutenção')});
  });
  sobLigados.sort((a,b)=>a.codigo.localeCompare(b.codigo,'pt-BR',{numeric:true}));
  planosLigados.forEach(pl=>delete pl._p);
  // Retrabalhos desta TAG (descartado fora): mesma falha voltando em
  // até 30 dias, mais recentes primeiro.
  const mapaRetrabalhoFicha=retrabalhoMapa(ordens);
  const retrabalhos=ordensDoEq.map(o=>({ordem:o,info:mapaRetrabalhoFicha.get(o.id)||null}))
    .filter(l=>l.info&&l.info.situacao!=='descartado')
    .map(l=>({numero:String(l.ordem.numero||''),falha:l.info.falha,dias:l.info.dias,
      deNumero:l.info.deNumero||'',situacao:l.info.situacao,
      data:retrabalhoDataAbertura(l.ordem)?dataBRPlano(retrabalhoDataAbertura(l.ordem)):''}));
  const calc=calcularCriticidadeEq(eq);
  return {
    tag:String(eq.tag||''),nome:String(eq.nome||''),
    area:String(eqAreaEfetiva(eq,equipamentos)||''),
    paiTag:String(eq.paiTag||''),paiNome:String(eq.paiNome||''),
    letra:criticidadeLetraEq(eq),criticidade:criticidadeEfetivaEq(eq),
    critOrigem:eq.criticidadeManual?'Manual':(calc?calc.pontos+' pontos na matriz':'Cadastro'),
    centroCusto:String(eq.centroCusto||''),fabricanteModelo:String(eq.fabricanteModelo||''),ano:eq.ano?String(eq.ano):'',
    observacoes:String(eq.observacoes||''),
    componentes,planos:planosLigados,ordens:ultimasOrdens,totalOrdens:ordensDoEq.length,retrabalhos,
    sobressalentes:sobLigados
  };
}
function fichaSecaoHTML(titulo,linhasHTML,vazio){
  const corpo=linhasHTML.length
    ? linhasHTML.map(l=>`<div class="ficha-linha">${l}</div>`).join('')
    : `<div class="ficha-linha ficha-vazia">${escapeHtml(vazio)}</div>`;
  return `<h4 class="ficha-secao-titulo">${escapeHtml(titulo)}</h4><div class="ficha-secao">${corpo}</div>`;
}
function abrirFichaTecnica(id){
  const eq=lerEquipamentos().find(e=>e.id===id);
  if(!eq){alert('Equipamento não encontrado.');return;}
  const d=fichaTecnicaDados(eq);
  const corpo=`
    <div class="ficha-cabecalho">
      <span class="ficha-letra crit-${d.letra}" title="Criticidade ${d.letra} (${escapeHtml(d.criticidade)})">${d.letra}</span>
      <div class="ficha-cab-texto">
        <strong>${escapeHtml(d.nome||d.tag)}</strong>
        <span>${escapeHtml(d.tag)}${d.area?' · '+escapeHtml(d.area):''} · Criticidade ${d.letra} (${escapeHtml(d.criticidade)} · ${escapeHtml(d.critOrigem)})</span>
        ${(d.centroCusto||d.fabricanteModelo||d.ano||d.paiTag)?`<small>${[d.centroCusto?'Centro de Custo: '+escapeHtml(d.centroCusto):'',d.fabricanteModelo?'Fabricante/Modelo: '+escapeHtml(d.fabricanteModelo):'',d.ano?'Ano '+escapeHtml(d.ano):'',d.paiTag?'Equipamento-pai: '+escapeHtml(d.paiTag)+(d.paiNome?' — '+escapeHtml(d.paiNome):''):''].filter(Boolean).join(' · ')}</small>`:''}
      </div>
    </div>
    ${fichaSecaoHTML('Componentes (árvore)',
      d.componentes.map(c=>`<span style="margin-left:${Math.min(c.nivel-1,6)*22}px">${escapeHtml(c.nome||c.tag)} &nbsp;•&nbsp; ${escapeHtml(c.tag)}</span><span class="eq-criticidade ${criticidadeValidaEq(c.letra)}">${c.letra}</span>`),
      'Nenhum componente ligado na árvore. Para ligar, edite o componente e escolha este equipamento como pai.')}
    ${fichaSecaoHTML('Planos de manutenção',
      d.planos.map(p=>`<span><strong>${escapeHtml(p.codigo)}</strong>${p.descricao?' · '+escapeHtml(p.descricao):''} &nbsp;•&nbsp; ${escapeHtml(p.periodicidade)} &nbsp;•&nbsp; ${p.proxima?'próxima '+escapeHtml(p.proxima):'sem próxima data'} <small>(${escapeHtml(p.status)} · ${escapeHtml(p.equipe)})</small></span>`),
      'Nenhum plano de manutenção ligado a este equipamento (TAG + nome).')}
    ${fichaSecaoHTML('Últimas ordens'+(d.totalOrdens>d.ordens.length?` (${d.ordens.length} de ${d.totalOrdens})`:''),
      d.ordens.map(o=>`<span><strong>${escapeHtml(o.numero||'—')}</strong>${o.numeroExterno?' · Nº externo: '+escapeHtml(o.numeroExterno):''} &nbsp;•&nbsp; ${escapeHtml(o.descricao||'—')} &nbsp;•&nbsp; ${escapeHtml(o.status||'—')}${o.data?' <small>· '+escapeHtml(o.data)+'</small>':''}</span>`),
      'Nenhuma ordem de manutenção ligada a este equipamento (TAG + nome).')}
    ${fichaSecaoHTML('Retrabalho (mesma falha voltando em até 30 dias)',
      d.retrabalhos.map(r=>`<span><strong>${escapeHtml(r.numero||'—')}</strong> &nbsp;•&nbsp; ${escapeHtml(r.falha||'—')} <small>· voltou ${r.dias===0?'no mesmo dia':(r.dias===1?'1 dia':r.dias+' dias')} depois da ${escapeHtml(r.deNumero||'ordem anterior')}${r.data?' · '+escapeHtml(r.data):''} · ${r.situacao==='confirmado'?'confirmado':'aguardando confirmação'}</small></span><span class="retrabalho-etiqueta ${r.situacao}">RETRABALHO</span>`),
      'Nenhum retrabalho detectado neste equipamento.')}
    ${fichaSecaoHTML('Sobressalentes ligados',
      d.sobressalentes.map(s=>`<span><strong>${escapeHtml(s.codigo)}</strong> · ${escapeHtml(s.descricao||'—')} &nbsp;•&nbsp; estoque ${escapeHtml(s.estoque)} ${escapeHtml(s.unidade)} <small>(mín. ${escapeHtml(s.minimo)}${s.local?' · '+escapeHtml(s.local):''} · ${escapeHtml(s.origem)})</small></span>`),
      'Nenhum sobressalente ligado. Ligue no cadastro da peça (Equipamento(s) ligado(s)) ou nas peças necessárias de um plano deste equipamento. Se a TAG repete, informe TAG|Nome na peça.')}
    ${d.observacoes?fichaSecaoHTML('Observações',[`<span class="ficha-obs">${escapeHtml(d.observacoes)}</span>`],''):''}
    ${(()=>{const fm=fmeaDados(eq.id);return fichaSecaoHTML('FMEA — modos de falha (maior RPN primeiro)',
      fm.linhas.slice(0,5).map(l=>`<span><strong>${escapeHtml(l.modo||'—')}</strong>${l.acao?' &nbsp;•&nbsp; '+escapeHtml(l.acao):''} <small>(G ${l.gravidade} × O ${l.ocorrencia} × D ${l.deteccao})</small></span><span class="fmea-rpn rpn-${l.classe}">RPN ${l.rpn}</span>`),
      'Nenhum modo de falha cadastrado. Abra o FMEA e liste como este equipamento pode falhar.');})()}
    <div class="ficha-acoes">
      <button type="button" class="btn btn-outline-light" onclick="abrirFMEA('${eq.id}')"><i class="fas fa-triangle-exclamation"></i> Abrir FMEA</button>
      <button type="button" class="btn btn-primary" onclick="baixarFichaTecnicaPDF('${eq.id}')"><i class="fas fa-file-pdf"></i> Baixar PDF</button>
      <button type="button" class="btn btn-outline-light" onclick="imprimirFichaTecnica('${eq.id}')"><i class="fas fa-print"></i> Imprimir</button>
    </div>`;
  abrirVisualizacaoRapida('Ficha técnica','fa-id-card',corpo,vrBotaoEditar('equipamento',eq.id));
}
async function baixarFichaTecnicaPDF(id){
  const eq=lerEquipamentos().find(e=>e.id===id);
  if(!eq){alert('Equipamento não encontrado.');return;}
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const d=fichaTecnicaDados(eq);
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  const coresLetra={A:[192,57,43],B:[241,196,15],C:[39,174,96]};
  doc.setFillColor(30,58,95);doc.rect(0,0,210,22,'F');
  doc.setTextColor(255,255,255);doc.setFontSize(16);doc.setFont(undefined,'bold');
  doc.text('Ficha técnica do equipamento',14,10);
  doc.setFontSize(10);doc.setFont(undefined,'normal');
  doc.text(`Gerada em ${new Date().toLocaleDateString('pt-BR')}`,14,16.5);
  const cor=coresLetra[d.letra];
  doc.setFillColor(cor[0],cor[1],cor[2]);
  doc.roundedRect(14,27,16,16,2,2,'F');
  doc.setTextColor(d.letra==='B'?31:255,d.letra==='B'?41:255,d.letra==='B'?55:255);
  doc.setFontSize(18);doc.setFont(undefined,'bold');
  doc.text(d.letra,22,38.5,{align:'center'});
  doc.setTextColor(17,24,39);doc.setFontSize(15);
  doc.text(String(d.nome||d.tag).toUpperCase(),35,34);
  doc.setFontSize(11);doc.setFont(undefined,'normal');doc.setTextColor(71,85,105);
  doc.text([d.tag,d.area,'Criticidade '+d.letra+' ('+d.criticidade+' · '+d.critOrigem+')'].filter(Boolean).join(' · '),35,40.5);
  const linhaFab=[d.centroCusto?'Centro de Custo: '+d.centroCusto:'',d.fabricanteModelo?'Fabricante/Modelo: '+d.fabricanteModelo:'',d.ano?'Ano '+d.ano:'',d.paiTag?'Equipamento-pai: '+d.paiTag+(d.paiNome?' — '+d.paiNome:''):''].filter(Boolean).join(' · ');
  if(linhaFab)doc.text(linhaFab,35,46);
  let y=linhaFab?52:48;
  const secao=(titulo,cabecalho,linhas,vazio)=>{
    doc.setFontSize(12);doc.setFont(undefined,'bold');doc.setTextColor(30,58,95);
    if(y>272){doc.addPage();y=16;}
    doc.text(titulo,14,y);y+=2;
    doc.autoTable({
      startY:y,head:[cabecalho],
      body:linhas.length?linhas:[[vazio,...cabecalho.slice(1).map(()=>'')]],
      theme:'grid',margin:{left:14,right:14},
      styles:{fontSize:9,cellPadding:1.8,valign:'middle'},
      headStyles:{fillColor:[30,58,95],textColor:[255,255,255],fontStyle:'bold'}
    });
    y=(doc.lastAutoTable?.finalY||y)+8;
  };
  secao('Componentes (árvore)',['Componente','TAG','Criticidade'],
    d.componentes.map(c=>['  '.repeat(Math.min(c.nivel-1,6))+(c.nome||c.tag),c.tag,c.letra]),
    'Nenhum componente ligado na árvore.');
  secao('Planos de manutenção',['Plano','Periodicidade','Próxima','Status','Equipe'],
    d.planos.map(p=>[p.codigo+(p.descricao?' — '+p.descricao:''),p.periodicidade,p.proxima||'—',p.status,p.equipe]),
    'Nenhum plano de manutenção ligado a esta TAG.');
  secao('Últimas ordens'+(d.totalOrdens>d.ordens.length?` (${d.ordens.length} de ${d.totalOrdens})`:''),
    ['Ordem','Descrição','Status','Data'],
    d.ordens.map(o=>[o.numero+(o.numeroExterno?' (ext. '+o.numeroExterno+')':''),o.descricao,o.status,o.data||'—']),
    'Nenhuma ordem de manutenção com esta TAG.');
  secao('Retrabalho (mesma falha voltando em até 30 dias)',['Ordem','Falha que voltou','Dias depois','Ordem anterior','Situação'],
    d.retrabalhos.map(r=>[r.numero,r.falha,String(r.dias),r.deNumero,r.situacao==='confirmado'?'Confirmado':'Aguardando confirmação']),
    'Nenhum retrabalho detectado neste equipamento.');
  secao('Sobressalentes ligados',['Código','Descrição','Estoque','Mínimo','Local'],
    d.sobressalentes.map(s=>[s.codigo,s.descricao,s.estoque+' '+s.unidade,s.minimo+' '+s.unidade,s.local||'—']),
    'Nenhum sobressalente ligado a este equipamento.');
  {const fm=fmeaDados(eq.id);
  secao('FMEA — modos de falha (maior RPN primeiro)',['Modo de falha','Ação recomendada','G','O','D','RPN'],
    fm.linhas.map(l=>[l.modo,l.acao||'—',l.gravidade,l.ocorrencia,l.deteccao,l.rpn+' ('+l.classeRotulo+')']),
    'Nenhum modo de falha cadastrado no FMEA.');}
  if(d.observacoes){
    doc.setFontSize(12);doc.setFont(undefined,'bold');doc.setTextColor(30,58,95);
    if(y>272){doc.addPage();y=16;}
    doc.text('Observações',14,y);y+=5;
    doc.setFontSize(10);doc.setFont(undefined,'normal');doc.setTextColor(17,24,39);
    const linhasObs=doc.splitTextToSize(d.observacoes,182);
    doc.text(linhasObs,14,y);y+=linhasObs.length*4.5+4;
  }
  const tagArquivo=String(d.tag||'equipamento').replace(/[^\w-]+/g,'-');
  await salvarPdfApp(doc,`ficha-tecnica-${tagArquivo}.pdf`);
}
function imprimirFichaTecnica(id){
  const eq=lerEquipamentos().find(e=>e.id===id);
  if(!eq){alert('Equipamento não encontrado.');return;}
  const d=fichaTecnicaDados(eq);
  const tabela=(titulo,cabecalho,linhas,vazio)=>`<h2>${escapeHtml(titulo)}</h2><table><thead><tr>${cabecalho.map(c=>`<th>${escapeHtml(c)}</th>`).join('')}</tr></thead><tbody>${
    linhas.length
      ? linhas.map(l=>`<tr>${l.map(c=>`<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${cabecalho.length}" class="vazio">${escapeHtml(vazio)}</td></tr>`
  }</tbody></table>`;
  const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Ficha técnica — ${escapeHtml(d.tag)}</title>
  <style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0}
  .topo{background:#1e3a5f;color:#fff;padding:10px 14px;border-radius:8px}.topo h1{font-size:16pt;margin:0}.topo p{font-size:9pt;margin:2px 0 0}
  .cab{display:flex;gap:14px;align-items:center;margin:14px 0}.letra{width:52px;height:52px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:24pt;font-weight:800;color:#fff}
  .letra.A{background:#c0392b}.letra.B{background:#f1c40f;color:#1f2937}.letra.C{background:#27ae60}
  .cab strong{font-size:15pt;display:block}.cab span{color:#475569;font-size:10.5pt;display:block}.cab small{color:#64748b;font-size:9.5pt}
  h2{font-size:12pt;color:#1e3a5f;margin:16px 0 6px}table{width:100%;border-collapse:collapse;font-size:9.5pt}
  th{background:#1e3a5f;color:#fff;text-align:left}th,td{border:1px solid #94a3b8;padding:5px 7px;vertical-align:top}
  .vazio{color:#64748b;font-style:italic}.obs{white-space:pre-wrap;font-size:10pt}</style></head><body>
  <div class="topo"><h1>Ficha técnica do equipamento</h1><p>Gerada em ${escapeHtml(new Date().toLocaleDateString('pt-BR'))}</p></div>
  <div class="cab"><span class="letra ${d.letra}">${d.letra}</span><div>
    <strong>${escapeHtml(d.nome||d.tag)}</strong>
    <span>${escapeHtml([d.tag,d.area,'Criticidade '+d.letra+' ('+d.criticidade+' · '+d.critOrigem+')'].filter(Boolean).join(' · '))}</span>
    ${[d.centroCusto?'Centro de Custo: '+d.centroCusto:'',d.fabricanteModelo?'Fabricante/Modelo: '+d.fabricanteModelo:'',d.ano?'Ano '+d.ano:'',d.paiTag?'Equipamento-pai: '+d.paiTag+(d.paiNome?' — '+d.paiNome:''):''].filter(Boolean).length?`<small>${escapeHtml([d.centroCusto?'Centro de Custo: '+d.centroCusto:'',d.fabricanteModelo?'Fabricante/Modelo: '+d.fabricanteModelo:'',d.ano?'Ano '+d.ano:'',d.paiTag?'Equipamento-pai: '+d.paiTag+(d.paiNome?' — '+d.paiNome:''):''].filter(Boolean).join(' · '))}</small>`:''}
  </div></div>
  ${tabela('Componentes (árvore)',['Componente','TAG','Criticidade'],
    d.componentes.map(c=>['  '.repeat(Math.min(c.nivel-1,6))+(c.nome||c.tag),c.tag,c.letra]),
    'Nenhum componente ligado na árvore.')}
  ${tabela('Planos de manutenção',['Plano','Periodicidade','Próxima','Status','Equipe'],
    d.planos.map(p=>[p.codigo+(p.descricao?' — '+p.descricao:''),p.periodicidade,p.proxima||'—',p.status,p.equipe]),
    'Nenhum plano de manutenção ligado a esta TAG.')}
  ${tabela('Últimas ordens'+(d.totalOrdens>d.ordens.length?` (${d.ordens.length} de ${d.totalOrdens})`:''),
    ['Ordem','Descrição','Status','Data'],
    d.ordens.map(o=>[o.numero+(o.numeroExterno?' (ext. '+o.numeroExterno+')':''),o.descricao,o.status,o.data||'—']),
    'Nenhuma ordem de manutenção com esta TAG.')}
  ${tabela('Retrabalho (mesma falha voltando em até 30 dias)',['Ordem','Falha que voltou','Dias depois','Ordem anterior','Situação'],
    d.retrabalhos.map(r=>[r.numero,r.falha,String(r.dias),r.deNumero,r.situacao==='confirmado'?'Confirmado':'Aguardando confirmação']),
    'Nenhum retrabalho detectado neste equipamento.')}
  ${tabela('Sobressalentes ligados',['Código','Descrição','Estoque','Mínimo','Local'],
    d.sobressalentes.map(s=>[s.codigo,s.descricao,s.estoque+' '+s.unidade,s.minimo+' '+s.unidade,s.local||'—']),
    'Nenhum sobressalente ligado a este equipamento.')}
  ${(()=>{const fm=fmeaDados(eq.id);return tabela('FMEA — modos de falha (maior RPN primeiro)',['Modo de falha','Ação recomendada','G','O','D','RPN'],
    fm.linhas.map(l=>[l.modo,l.acao||'—',String(l.gravidade),String(l.ocorrencia),String(l.deteccao),l.rpn+' ('+l.classeRotulo+')']),
    'Nenhum modo de falha cadastrado no FMEA.');})()}
  ${d.observacoes?`<h2>Observações</h2><p class="obs">${escapeHtml(d.observacoes)}</p>`:''}
  <script>window.addEventListener('load',()=>{window.focus();window.print();});<\/script></body></html>`;
  const w=window.open('','_blank');
  if(!w){alert('O navegador bloqueou a janela de impressão. Libere pop-ups para o PCM Pro.');return;}
  w.document.write(html);w.document.close();w.focus();
}



// ---- Assistente de sugestões do FMEA (teste local e reversível) ----
// Não é IA externa: nenhuma API, nuvem ou envio de dados. Uma base local
// de regras de manutenção lê o modo/efeito/equipamento digitados e sugere
// causas, verificações e ações para conferir e editar antes de salvar.
// Desligar em Configurações esconde o botão/painel e volta ao FMEA como
// era, sem apagar nem alterar nenhum dado já cadastrado.
function chaveAssistenteSugestoes(){ return `pcm_assistente_sugestoes_${usuarioAtual||'geral'}`; }
function assistenteSugestoesAtivo(){
  try{return localStorage.getItem(chaveAssistenteSugestoes())!=='0';}catch(e){return true;}
}
function aplicarAssistenteSugestoesUI(){
  const ativo=assistenteSugestoesAtivo();
  if(typeof document!=='undefined'&&document.body)document.body.classList.toggle('assistente-sugestoes-desligado',!ativo);
  const campo=typeof document!=='undefined'?document.getElementById('config-assistente-sugestoes'):null;
  if(campo)campo.checked=ativo;
  return ativo;
}
function preencherAssistenteSugestoesConfig(){ return aplicarAssistenteSugestoesUI(); }
function salvarAssistenteSugestoes(ativo){
  try{
    if(ativo)localStorage.removeItem(chaveAssistenteSugestoes());
    else localStorage.setItem(chaveAssistenteSugestoes(),'0');
  }catch(e){alert('Não foi possível salvar esta preferência neste aparelho.');return false;}
  aplicarAssistenteSugestoesUI();
  if(!ativo){
    const painel=document.getElementById('fmea-assistente-resultado');
    if(painel)painel.innerHTML='';
    document.querySelectorAll('.fmea-sugestoes-inline,.an-sugestoes-inline').forEach(el=>{el.innerHTML='';el.hidden=true;});
  }
  alert(ativo
    ?'Assistente de sugestões (teste) ligado no FMEA e nas Análises PCM. As sugestões são locais e devem ser conferidas antes de salvar.'
    :'Assistente de sugestões desligado. Os chips somem do FMEA e das Análises PCM e os dados continuam como estavam.');
  return true;
}
const ASSISTENTE_REGRAS_FMEA=[
 {id:'vazamento',titulo:'Vazamento / vedação',termos:['vazamento','vaza','vedacao','retentor','junta','gaxeta','oring','o-ring','selo mecanico','pingando'],
  causas:['VEDAÇÃO OU RETENTOR DESGASTADO','APERTO INCORRETO OU JUNTA DANIFICADA','EIXO/FLANGE COM RISCO, CORROSÃO OU EMPENO'],
  verificacoes:['IDENTIFICAR O PONTO EXATO DO VAZAMENTO COM O EQUIPAMENTO LIMPO','CONFERIR APERTO, JUNTA, RETENTOR E ESTADO DO EIXO/FLANGE','VERIFICAR PRESSÃO, TEMPERATURA E COMPATIBILIDADE DO FLUIDO COM A VEDAÇÃO'],
  acoes:['TROCAR VEDAÇÃO/RETENTOR E REAPERTAR COM O TORQUE CORRETO','CORRIGIR RISCO/EMPENO DO EIXO OU FLANGE ANTES DE MONTAR A VEDAÇÃO NOVA','INSPECIONAR O PONTO APÓS O TESTE E INCLUIR A VEDAÇÃO NA PREVENTIVA']},
 {id:'rolamento',titulo:'Rolamento',termos:['rolamento','mancal','bucha','folga no eixo','eixo travando','rolamento trava'],
  causas:['FALTA OU EXCESSO DE LUBRIFICAÇÃO','DESGASTE/FADIGA DO ROLAMENTO','CONTAMINAÇÃO, DESALINHAMENTO OU MONTAGEM INCORRETA'],
  verificacoes:['MEDIR FOLGA, TEMPERATURA E RUÍDO DO MANCAL','CONFERIR QUANTIDADE E ESTADO DO LUBRIFICANTE','INSPECIONAR PISTA, ESFERAS/ROLOS, VEDAÇÃO E ALINHAMENTO DO EIXO'],
  acoes:['TROCAR O ROLAMENTO E CORRIGIR A CAUSA DO DESGASTE','PADRONIZAR TIPO, QUANTIDADE E INTERVALO DE LUBRIFICAÇÃO','INCLUIR MEDIÇÃO DE TEMPERATURA/VIBRAÇÃO NA INSPEÇÃO PERIÓDICA']},
 {id:'correia',titulo:'Correia / transmissão',termos:['correia','polia','corrente','engrenagem','acoplamento','transmissao'],
  causas:['CORREIA DESGASTADA, RESSECADA OU COM TENSÃO INCORRETA','POLIAS DESALINHADAS OU COM CANAL DANIFICADO','SOBRECARGA, TRAVAMENTO OU PARTIDA COM CARGA EXCESSIVA'],
  verificacoes:['CONFERIR TENSÃO, TRINCAS, DESGASTE E ALINHAMENTO DAS POLIAS','VERIFICAR SE O EQUIPAMENTO ACIONADO GIRA LIVRE SEM CARGA','CONFERIR PROTEÇÃO, FIXAÇÃO E ESTADO DO ACOPLAMENTO/CHAVETA'],
  acoes:['TROCAR O JOGO DE CORREIAS E AJUSTAR TENSÃO/ALINHAMENTO','CORRIGIR SOBRECARGA OU TRAVAMENTO DO EQUIPAMENTO ACIONADO','INCLUIR INSPEÇÃO DE CORREIA E TENSÃO NO PLANO PREVENTIVO']},
 {id:'vibracao',titulo:'Vibração',termos:['vibracao','vibrando','trepidacao','oscilacao','desbalanceamento'],
  causas:['DESBALANCEAMENTO DO ROTOR/PEÇA GIRANTE','DESALINHAMENTO OU FOLGA EM MANCAL/ACOPLAMENTO','BASE, FIXAÇÃO OU ESTRUTURA SOLTA/TRINCADA'],
  verificacoes:['MEDIR VIBRAÇÃO NOS MANCAIS NAS DIREÇÕES HORIZONTAL, VERTICAL E AXIAL','CONFERIR APERTO DA BASE, PARAFUSOS, ACOPLAMENTO E FOLGAS','INSPECIONAR ROTOR QUANTO A DEPÓSITO, DESGASTE E PEÇA SOLTA'],
  acoes:['BALANCEAR O CONJUNTO GIRANTE E RECONFERIR A VIBRAÇÃO','ALINHAR EIXOS E CORRIGIR FOLGAS/FIXAÇÕES','CRIAR TENDÊNCIA DE VIBRAÇÃO NA INSPEÇÃO PARA AGIR ANTES DA QUEBRA']},
 {id:'ruido',titulo:'Ruído anormal',termos:['ruido','barulho','chiado','rangido','batida','estalo','zumbido'],
  causas:['DESGASTE OU FOLGA EM ROLAMENTO/ENGRENAGEM','PEÇA SOLTA, ROÇANDO OU COM CONTATO INDEVIDO','LUBRIFICAÇÃO INSUFICIENTE OU CONTAMINADA'],
  verificacoes:['LOCALIZAR A ORIGEM DO RUÍDO E RELACIONAR COM ROTAÇÃO/CARGA','CONFERIR FOLGAS, FIXAÇÕES, PROTEÇÕES E PEÇAS ROÇANDO','VERIFICAR LUBRIFICANTE E TEMPERATURA DO MANCAL/REDUTOR'],
  acoes:['CORRIGIR FOLGA/PEÇA SOLTA E TROCAR O COMPONENTE DESGASTADO','RESTABELECER A LUBRIFICAÇÃO CORRETA E MONITORAR O RUÍDO','REGISTRAR O PADRÃO SONORO APÓS O REPARO PARA COMPARAR NAS INSPEÇÕES']},
 {id:'temperatura',titulo:'Temperatura / superaquecimento',termos:['temperatura','superaquecimento','esquentando','aquecimento','quente demais','sobretemperatura'],
  causas:['LUBRIFICAÇÃO INSUFICIENTE, EXCESSIVA OU DEGRADADA','SOBRECARGA, ATRITO OU DESALINHAMENTO','VENTILAÇÃO/REFRIGERAÇÃO OBSTRUÍDA OU AMBIENTE MUITO QUENTE'],
  verificacoes:['MEDIR TEMPERATURA E COMPARAR COM O LIMITE DO FABRICANTE','CONFERIR LUBRIFICANTE, CARGA, CORRENTE E ALINHAMENTO','INSPECIONAR VENTILADOR, ALETAS, FILTROS E PASSAGENS DE AR/ÁGUA'],
  acoes:['ELIMINAR A FONTE DE ATRITO/SOBRECARGA E RESTABELECER A REFRIGERAÇÃO','TROCAR LUBRIFICANTE DEGRADADO E CONFERIR A QUANTIDADE','INCLUIR LIMITE E REGISTRO DE TEMPERATURA NA INSPEÇÃO']},
 {id:'eletrico',titulo:'Elétrico / motor',termos:['motor','eletrico','eletrica','queima','curto','disjuntor','contator','inversor','sobrecorrente','nao liga','nao parte'],
  causas:['SOBRECARGA OU ROTOR TRAVADO AUMENTANDO A CORRENTE','FALHA DE ISOLAÇÃO, CONEXÃO SOLTA OU CONTATOR DESGASTADO','ALIMENTAÇÃO, FASE OU PARAMETRIZAÇÃO DO INVERSOR INCORRETA'],
  verificacoes:['MEDIR CORRENTE, TENSÃO DAS FASES E ISOLAÇÃO DO MOTOR','CONFERIR APERTO/AQUECIMENTO DE BORNES, CABOS E CONTATOR','VERIFICAR SE O EIXO GIRA LIVRE E SE A PROTEÇÃO ESTÁ REGULADA'],
  acoes:['CORRIGIR SOBRECARGA/TRAVAMENTO E REAJUSTAR A PROTEÇÃO','REFAZER CONEXÕES DANIFICADAS E TROCAR COMPONENTE ELÉTRICO DESGASTADO','INCLUIR MEDIÇÃO DE CORRENTE E TERMOGRAFIA NA PREVENTIVA']},
 {id:'lubrificacao',titulo:'Lubrificação',termos:['lubrificacao','lubrificante','graxa','oleo baixo','sem oleo','falta de oleo','nivel de oleo'],
  causas:['INTERVALO OU QUANTIDADE DE LUBRIFICAÇÃO INCORRETO','LUBRIFICANTE ERRADO, CONTAMINADO OU DEGRADADO','PONTO DE LUBRIFICAÇÃO OBSTRUÍDO OU INACESSÍVEL'],
  verificacoes:['CONFERIR NÍVEL, COR, VISCOSIDADE E CONTAMINAÇÃO DO LUBRIFICANTE','VERIFICAR SE A GRAXA/ÓLEO CHEGA AO PONTO DE ATRITO','REVISAR PLANO, QUANTIDADE E RESPONSÁVEL PELA LUBRIFICAÇÃO'],
  acoes:['TROCAR/FILTRAR O LUBRIFICANTE E LIMPAR O CIRCUITO','PADRONIZAR PRODUTO, QUANTIDADE E INTERVALO POR PONTO','IDENTIFICAR OS PONTOS E CRIAR ROTA DE LUBRIFICAÇÃO CONFERÍVEL']},
 {id:'desalinhamento',titulo:'Desalinhamento',termos:['desalinhamento','desalinhado','alinhamento','eixo torto','empeno'],
  causas:['MONTAGEM OU BASE FORA DE NÍVEL/ALINHAMENTO','CALÇO, FIXAÇÃO OU ACOPLAMENTO INCORRETO','MOVIMENTAÇÃO DA BASE, TUBULAÇÃO FORÇANDO O EQUIPAMENTO'],
  verificacoes:['MEDIR ALINHAMENTO PARALELO E ANGULAR DO ACOPLAMENTO','CONFERIR NÍVEL, CALÇOS, APERTO E PÉ MANCO DA BASE','VERIFICAR ESFORÇO DE TUBULAÇÃO/CABOS SOBRE O EQUIPAMENTO'],
  acoes:['REALINHAR O CONJUNTO E RECONFERIR VIBRAÇÃO/TEMPERATURA','CORRIGIR BASE, CALÇOS E ESFORÇOS EXTERNOS','EXIGIR REGISTRO DE ALINHAMENTO APÓS TODA INTERVENÇÃO NO ACOPLAMENTO']},
 {id:'sujeira-filtro',titulo:'Sujeira / filtro',termos:['sujeira','filtro','entupimento','entupido','contaminacao','poeira','obstruido','saturado'],
  causas:['FILTRO SATURADO OU INTERVALO DE TROCA VENCIDO','ENTRADA DE POEIRA/ÁGUA POR VEDAÇÃO OU RESPIRO DANIFICADO','LIMPEZA INADEQUADA OU MATERIAL ACUMULADO NO PROCESSO'],
  verificacoes:['MEDIR PERDA DE CARGA/VAZÃO E INSPECIONAR O ELEMENTO FILTRANTE','CONFERIR VEDAÇÕES, RESPIROS E PONTOS DE ENTRADA DE CONTAMINAÇÃO','VERIFICAR HISTÓRICO E INTERVALO REAL DE LIMPEZA/TROCA'],
  acoes:['LIMPAR/TROCAR O FILTRO E CORRIGIR A ENTRADA DE CONTAMINAÇÃO','AJUSTAR INTERVALO PELA CONDIÇÃO REAL E MANTER SOBRESSALENTE','INCLUIR INDICADOR/INSPEÇÃO DE SATURAÇÃO NA ROTINA']},
 {id:'trinca-solda',titulo:'Trinca / solda / estrutura',termos:['trinca','solda','rachadura','estrutura','suporte quebrado','quebra do suporte','fadiga'],
  causas:['FADIGA POR VIBRAÇÃO OU ESFORÇO CÍCLICO','SOLDA COM DEFEITO, PENETRAÇÃO INSUFICIENTE OU MATERIAL INADEQUADO','SOBRECARGA, IMPACTO OU CONCENTRAÇÃO DE TENSÃO NO DETALHE'],
  verificacoes:['MAPEAR EXTENSÃO DA TRINCA COM LIMPEZA E ENSAIO VISUAL/LÍQUIDO PENETRANTE','CONFERIR VIBRAÇÃO, APOIOS, CARGAS E MUDANÇAS RECENTES NO PROCESSO','INSPECIONAR SOLDAS VIZINHAS E PONTOS DE CONCENTRAÇÃO DE TENSÃO'],
  acoes:['REPARAR COM PROCEDIMENTO DE SOLDA QUALIFICADO E REFORÇO QUANDO NECESSÁRIO','ELIMINAR VIBRAÇÃO/SOBRECARGA QUE ORIGINOU A FADIGA','INCLUIR INSPEÇÃO PERIÓDICA DAS SOLDAS CRÍTICAS']},
 {id:'pressao',titulo:'Pressão / vazão',termos:['pressao','vazao','sem pressao','pressao baixa','pressao alta','bomba fraca','nao bombeia','cavitacao'],
  causas:['DESGASTE INTERNO, FOLGA OU CAVITAÇÃO NA BOMBA/COMPRESSOR','FILTRO, VÁLVULA OU LINHA PARCIALMENTE OBSTRUÍDA','VAZAMENTO, AR NA SUCÇÃO OU INSTRUMENTO DESCALIBRADO'],
  verificacoes:['MEDIR PRESSÃO E VAZÃO E COMPARAR COM A CURVA DO EQUIPAMENTO','CONFERIR FILTROS, VÁLVULAS, NÍVEL E CONDIÇÃO DA SUCÇÃO','CALIBRAR/CONFRONTAR O INSTRUMENTO COM OUTRO MEDIDOR CONFIÁVEL'],
  acoes:['CORRIGIR OBSTRUÇÃO/VAZAMENTO E RESTABELECER A CONDIÇÃO DE SUCÇÃO','REVISAR COMPONENTE DESGASTADO E TESTAR PRESSÃO/VAZÃO APÓS O REPARO','REGISTRAR PRESSÃO/VAZÃO DE REFERÊNCIA PARA A INSPEÇÃO']},
 {id:'sensor',titulo:'Sensor / instrumentação',termos:['sensor','instrumento','transmissor','termopar','pt100','sinal','leitura errada','alarme falso','chave de nivel'],
  causas:['SENSOR DESCALIBRADO, DANIFICADO OU FORA DA FAIXA','CABO, CONECTOR OU ALIMENTAÇÃO COM MAU CONTATO','INSTALAÇÃO INADEQUADA, SUJEIRA OU INTERFERÊNCIA NO SINAL'],
  verificacoes:['CONFRONTAR A LEITURA COM INSTRUMENTO PORTÁTIL CALIBRADO','CONFERIR CABO, CONECTOR, ALIMENTAÇÃO E ATERRAMENTO','INSPECIONAR POSIÇÃO, LIMPEZA E CONDIÇÃO DO ELEMENTO SENSOR'],
  acoes:['CALIBRAR OU TROCAR O SENSOR E TESTAR A MALHA COMPLETA','REFAZER CONEXÃO/CABO DANIFICADO E PROTEGER CONTRA UMIDADE/VIBRAÇÃO','INCLUIR CALIBRAÇÃO PERIÓDICA E REGISTRO DO DESVIO ENCONTRADO']}
];
const ASSISTENTE_REGRA_GENERICA={id:'generica',titulo:'Investigação geral',
 causas:['DESGASTE NATURAL DO COMPONENTE','FALTA OU ATRASO DE PREVENTIVA/INSPEÇÃO','OPERAÇÃO, MONTAGEM OU MATERIAL FORA DO PADRÃO'],
 verificacoes:['CONFERIR HISTÓRICO DE ORDENS E SE A FALHA JÁ ACONTECEU ANTES','INSPECIONAR COMPONENTE, FIXAÇÕES, LUBRIFICAÇÃO E CONDIÇÃO DE OPERAÇÃO','COMPARAR COM EQUIPAMENTO SEMELHANTE QUE ESTEJA FUNCIONANDO BEM'],
 acoes:['CORRIGIR A CAUSA CONFIRMADA E TESTAR EM OPERAÇÃO','AJUSTAR PLANO/INSPEÇÃO PARA DETECTAR A FALHA ANTES DA QUEBRA','REGISTRAR O ACHADO PARA COMPARAR SE A FALHA VOLTAR']};
function assistenteNormalizarTexto(v){
  return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}
function gerarSugestoesFMEA(texto){
  const alvo=' '+assistenteNormalizarTexto(texto).replace(/[^a-z0-9]+/g,' ').trim()+' ';
  if(!alvo.trim())return {categorias:[],causas:[],verificacoes:[],acoes:[],generica:false};
  const encontradas=ASSISTENTE_REGRAS_FMEA.map(regra=>{
    let pontos=0; const termos=[];
    regra.termos.forEach(termo=>{
      const t=assistenteNormalizarTexto(termo);
      if(alvo.includes(' '+t+' ')||alvo.includes(t)){pontos+=t.includes(' ')?3:2;termos.push(termo);}
    });
    return {...regra,pontos,termos};
  }).filter(r=>r.pontos>0).sort((a,b)=>b.pontos-a.pontos||a.titulo.localeCompare(b.titulo,'pt-BR')).slice(0,3);
  const regras=encontradas.length?encontradas:[{...ASSISTENTE_REGRA_GENERICA,pontos:0,termos:[]}];
  const montar=campo=>{
    const vistos=new Set(),itens=[];
    regras.forEach(regra=>(regra[campo]||[]).forEach(textoItem=>{
      const chave=assistenteNormalizarTexto(textoItem);
      if(vistos.has(chave)||itens.length>=6)return;
      vistos.add(chave);
      itens.push({texto:maiusculasTexto(textoItem),categoria:regra.titulo});
    }));
    return itens;
  };
  return {categorias:regras.map(r=>r.titulo),categoriasIds:regras.map(r=>r.id),causas:montar('causas'),
    verificacoes:montar('verificacoes'),acoes:montar('acoes'),generica:!encontradas.length};
}

// Pontuação sugerida G/O/D (mesmo assistente local/teste): regras
// transparentes sobre o texto digitado + histórico de ordens da TAG.
// Nada é aplicado sozinho: o botão Aplicar pontuação preenche os 3
// campos e Davidson edita depois. Sem histórico, a base é declarada
// fraca em vez de inventar frequência.
function assistenteTemTermo(textoNorm,termos){
  return termos.filter(t=>textoNorm.includes(assistenteNormalizarTexto(t)));
}
function sugerirPontuacaoFMEA(entrada){
  const e=entrada||{};
  const texto=assistenteNormalizarTexto([e.equipamento,e.modo,e.efeito,e.causa,e.acao].filter(Boolean).join(' '));
  const criticidade=['A','B','C'].includes(String(e.criticidade||'').toUpperCase())
    ?String(e.criticidade).toUpperCase():'B';
  const limitar=n=>Math.max(1,Math.min(10,Math.round(n)));

  // --- Gravidade: segurança > parada de produção > qualidade/dano,
  // com a criticidade A/B/C do cadastro como ponto de partida.
  let gNota={A:7,B:5,C:3}[criticidade];
  const gMotivos=[`criticidade ${criticidade} do equipamento (base ${gNota})`];
  const faixasG=[
    [10,['acidente','machuca','ferimento','lesao','explosao','incendio','pega fogo','choque eletrico','risco de vida'],
     'risco de acidente/ferimento citado no texto'],
    [9,['vazamento de gas','produto quimico','produto perigoso','para a planta','para a fabrica','para tudo','parada geral'],
     'risco grave ou parada geral citada no texto'],
    [8,['para a producao','parada de producao','linha para','para a linha','sem ar comprimido','producao sem','gargalo','sem reserva','equipamento unico'],
     'parada de produção, gargalo ou falta de reserva citada no texto'],
    [7,['refugo','defeito no produto','qualidade do produto','rejeicao','quebra maior','dano ao equipamento','danifica'],
     'impacto em qualidade ou dano maior citado no texto'],
    [6,['reduz a producao','producao reduzida','capacidade reduzida','atrasa a producao'],
     'redução de produção citada no texto'],
    [5,['desempenho','mais lento','perda de eficiencia','consumo maior'],
     'perda de desempenho citada no texto'],
    [4,['ruido','vazamento pequeno','pingando','sujeira'],
     'efeito leve citado no texto']
  ];
  faixasG.forEach(([nota,termos,motivo])=>{
    if(assistenteTemTermo(texto,termos).length&&nota>gNota){gNota=nota;gMotivos.push(motivo);}
  });
  if(assistenteTemTermo(texto,['tem reserva','equipamento reserva','reserva disponivel']).length){
    gNota=limitar(gNota-1);gMotivos.push('há equipamento reserva (−1)');
  }
  gNota=limitar(gNota);

  // --- Ocorrência: histórico de corretivas do mesmo equipamento (TAG + nome) com falha
  // semelhante nos últimos 12 meses (+ retrabalho), palavras de
  // frequência no texto como ajuste declarado.
  const hoje=e.hoje?new Date(e.hoje):new Date();
  const limite12=new Date(hoje);limite12.setMonth(limite12.getMonth()-12);
  const limite90=new Date(hoje);limite90.setDate(limite90.getDate()-90);
  const tagN=normalizarTextoEq(e.tag||'');
  const daTag=(e.ordens||[]).filter(o=>o&&o.status!=='Cancelada'
    &&tagN&&eqChaveIdentidade(o.tag,o.equipamento)===eqChaveIdentidade(e.tag,e.equipamento)
    &&retrabalhoEhCorretiva(o));
  const dataOrdem=o=>retrabalhoDataAbertura(o)||retrabalhoDataConclusao(o);
  const recentes=daTag.filter(o=>{const d=dataOrdem(o);return d&&new Date(d+'T00:00:00')>=limite12;});
  const textoFalha=[e.modo,e.efeito].filter(Boolean).join(' ');
  const semelhantes=recentes.filter(o=>retrabalhoFalhasSemelhantes(textoFalha,retrabalhoTextoFalha(o)));
  const recentes90=semelhantes.filter(o=>new Date(dataOrdem(o)+'T00:00:00')>=limite90).length;
  let retrabalhos=0;
  semelhantes.forEach(o=>{
    const info=retrabalhoDaOrdem(o,daTag);
    if(info&&info.situacao!=='descartado')retrabalhos++;
  });
  const n=semelhantes.length;
  let oNota, oMotivos=[];
  if(!daTag.length){
    oNota=3;
    oMotivos.push('sem histórico de ordens corretivas deste equipamento no app — base fraca, nota neutra-baixa para conferir');
  }else if(!n){
    oNota=2;
    oMotivos.push(`nenhuma corretiva semelhante deste equipamento nos últimos 12 meses (${recentes.length} corretiva(s) do equipamento no período)`);
  }else{
    oNota=n===1?4:n===2?5:n===3?6:n<=5?7:n<=8?8:n<=12?9:10;
    oMotivos.push(`${n} corretiva(s) com falha semelhante neste equipamento nos últimos 12 meses${recentes90?`, ${recentes90} nos últimos 90 dias`:''}`);
  }
  if(retrabalhos){oNota=limitar(oNota+1);oMotivos.push(`${retrabalhos} retrabalho(s) no histórico (+1)`);}
  const freqAlta=assistenteTemTermo(texto,['toda semana','todo dia','diariamente','frequente','frequentemente','repetido','repetindo','sempre acontece','toda hora','recorrente']);
  if(freqAlta.length&&oNota<8){oNota=8;oMotivos.push('texto diz que acontece com frequência (mínimo 8)');}
  const freqBaixa=assistenteTemTermo(texto,['primeira vez','raramente','raro','quase nunca','uma vez por ano']);
  if(freqBaixa.length&&oNota>3){oNota=3;oMotivos.push('texto diz que é raro/primeira vez (máximo 3)');}
  oNota=limitar(oNota);

  // --- Detecção: 1 = percebe fácil, 10 = só quando quebra.
  let dNota=6;const dMotivos=['sem sinal de monitoramento ou inspeção no texto (nota média para conferir)'];
  const faixasD=[
    [10,['so percebe quando quebra','so quando quebra','falha oculta','nao detecta','sem como detectar'],
     'falha oculta / só percebe quando quebra'],
    [9,['sem monitoramento','sem sensor','sem alarme','interna','sem acesso','escondida'],
     'sem monitoramento/sensor ou ponto sem acesso'],
    [7,['intermitente','as vezes aparece','dificil de perceber','dificil perceber'],
     'falha intermitente ou difícil de perceber'],
    [5,['inspecao mensal','inspecao periodica','preventiva mensal','ronda semanal'],
     'inspeção periódica citada'],
    [4,['inspecao diaria','ronda diaria','operador percebe','visivel','cheiro','ruido','barulho','vibracao'],
     'sinal perceptível na rotina (ruído/vibração/visível/inspeção diária)'],
    [3,['alarme','sensor de temperatura','sensor de vibracao','termografia','analise de vibracao'],
     'alarme/sensor/medição citada'],
    [2,['monitoramento continuo','monitoramento online','supervisorio','sensor online'],
     'monitoramento contínuo citado']
  ];
  // A faixa mais forte (maior dificuldade) vence se houver sinal de
  // falha oculta; senão vale a menor nota entre os meios de detecção.
  const achadas=faixasD.filter(([,termos])=>assistenteTemTermo(texto,termos).length);
  if(achadas.length){
    const oculta=achadas.filter(([nota])=>nota>=9);
    const escolhida=oculta.length?oculta[0]:achadas[achadas.length-1];
    dNota=escolhida[0];dMotivos.length=0;dMotivos.push(escolhida[2]);
  }
  dNota=limitar(dNota);

  const rpn=gNota*oNota*dNota;
  const confianca=!daTag.length?'baixa (base fraca: sem histórico da TAG)'
    :(n>=2?'alta (histórico da TAG + texto)':(n===1||achadas.length?'média':'média-baixa (histórico sem falha semelhante)'));
  return {
    gravidade:{nota:gNota,justificativa:gMotivos.join('; ')},
    ocorrencia:{nota:oNota,justificativa:oMotivos.join('; ')},
    deteccao:{nota:dNota,justificativa:dMotivos.join('; ')},
    rpn,classe:fmeaClasseRPN(rpn),confianca,
    base:`Base: texto digitado + criticidade ${criticidade} + ${daTag.length} corretiva(s) do equipamento no app (${n} semelhante(s) em 12 meses${retrabalhos?`, ${retrabalhos} retrabalho(s)`:''}). Sugestão para conferir — a nota final é sua.`
  };
}
let assistenteAplicandoSugestao=false;
let assistenteInlineTimer=null;
let anSugestaoTimer=null;
const assistenteSugestoesFechadas=new WeakSet();
function fecharSugestoesInlineAssistente(campo){
  if(campo&&typeof campo==='object')assistenteSugestoesFechadas.add(campo);
  clearTimeout(assistenteInlineTimer);
  clearTimeout(anSugestaoTimer);
  if(typeof document!=='undefined'){
    document.querySelectorAll('.fmea-sugestoes-inline,.an-sugestoes-inline')
      .forEach(el=>{el.hidden=true;});
  }
}
function assistenteSugestoesDevemFicarFechadas(campo){
  return assistenteAplicandoSugestao||
    !!(campo&&typeof campo==='object'&&assistenteSugestoesFechadas.has(campo));
}
function aplicarPontuacaoFMEA(){
  if(!assistenteSugestoesAtivo()||!assistenteSugestoesAtual?.pontuacao)return false;
  const form=document.getElementById('form-fmea');
  if(!form)return false;
  const p=assistenteSugestoesAtual.pontuacao;
  assistenteAplicandoSugestao=true;
  try{
    [['gravidade',p.gravidade.nota],['ocorrencia',p.ocorrencia.nota],['deteccao',p.deteccao.nota]]
      .forEach(([nome,nota])=>{
        const campo=form.querySelector(`[name="${nome}"]`);
        if(campo){
          fecharSugestoesInlineAssistente(campo);
          campo.value=String(nota);
          campo.dispatchEvent(new Event('change',{bubbles:true}));
        }
      });
    if(typeof atualizarRPNFormFMEA==='function')atualizarRPNFormFMEA();
  }finally{
    assistenteAplicandoSugestao=false;
    fecharSugestoesInlineAssistente();
  }
  const btn=document.getElementById('fmea-aplicar-pontuacao');
  if(btn)btn.innerHTML='<i class="fas fa-check"></i> Pontuação aplicada — edite se precisar';
  return true;
}

let assistenteSugestoesAtual=null;
function assistenteSugestoesFMEAHTML(eq){
  if(!assistenteSugestoesAtivo())return '';
  return `<div class="assistente-sugestoes-ui fmea-assistente" data-equipamento="${escapeHtml(eq?.nome||'')}" data-tag="${escapeHtml(eq?.tag||'')}" data-criticidade="${escapeHtml(eq?criticidadeLetraEq(eq):'')}">
    <button type="button" class="btn btn-outline-light" onclick="mostrarSugestoesFMEA()"><i class="fas fa-lightbulb"></i> Sugestões</button>${infoIconeHTML('Teste local: clique num campo e as sugestões aparecem logo abaixo dele — um toque preenche. Este botão mostra tudo junto, com a pontuação G/O/D. Confira antes de salvar; nada sai do aparelho.','Sugestões')}
    <div id="fmea-assistente-resultado" aria-live="polite"></div>
  </div>`;
}
function mostrarSugestoesFMEA(){
  if(!assistenteSugestoesAtivo())return null;
  const form=document.getElementById('form-fmea');
  const caixa=document.getElementById('fmea-assistente-resultado');
  if(!form||!caixa)return null;
  const painel=form.querySelector('.fmea-assistente');
  const valor=nome=>form.querySelector(`[name="${nome}"]`)?.value||'';
  const texto=[painel?.dataset.equipamento,painel?.dataset.tag,valor('modo'),valor('efeito'),valor('causa'),valor('acao')].filter(Boolean).join(' ');
  const resultado=gerarSugestoesFMEA(texto);
  resultado.pontuacao=sugerirPontuacaoFMEA({
    equipamento:painel?.dataset.equipamento,tag:painel?.dataset.tag,
    criticidade:painel?.dataset.criticidade,
    modo:valor('modo'),efeito:valor('efeito'),causa:valor('causa'),acao:valor('acao'),
    ordens:typeof lerOrdens==='function'?lerOrdens():[]});
  assistenteSugestoesAtual=resultado;
  if(!resultado.categorias.length){
    caixa.innerHTML='<div class="fmea-assistente-aviso">Digite primeiro o modo de falha ou o efeito. Ex.: ROLAMENTO TRAVA, VAZAMENTO DE ÓLEO, MOTOR ESQUENTANDO.</div>';
    return resultado;
  }
  const secao=(titulo,tipo,itens)=>`<section class="fmea-assistente-secao"><h5>${titulo}</h5>${itens.map((item,i)=>`
    <div class="fmea-assistente-item"><span><strong>${escapeHtml(item.categoria)}</strong>${escapeHtml(item.texto)}</span>
    <button type="button" class="btn btn-sm btn-outline-light" onclick="inserirSugestaoFMEA('${tipo}',${i})">Inserir</button></div>`).join('')}</section>`;
  const pont=resultado.pontuacao;
  const cartao=(titulo,item)=>`<div class="fmea-pontuacao-cartao"><strong>${titulo}</strong><span class="fmea-pontuacao-nota">${item.nota}</span><small>${escapeHtml(item.justificativa)}</small></div>`;
  const pontuacaoHTML=`<section class="fmea-assistente-secao fmea-pontuacao">
    <h5>Pontuação sugerida (G × O × D)</h5>
    <div class="fmea-pontuacao-grade">
      ${cartao('Gravidade',pont.gravidade)}${cartao('Ocorrência',pont.ocorrencia)}${cartao('Detecção',pont.deteccao)}
    </div>
    <p class="fmea-pontuacao-rpn rpn-${pont.classe.classe}">RPN resultante: <strong>${pont.rpn}</strong> — risco ${pont.classe.rotulo.toLowerCase()} · Confiança: ${escapeHtml(pont.confianca)}</p>
    <small class="fmea-pontuacao-base">${escapeHtml(pont.base)}</small>
    <button type="button" id="fmea-aplicar-pontuacao" class="btn btn-primary" onclick="aplicarPontuacaoFMEA()"><i class="fas fa-wand-magic-sparkles"></i> Aplicar pontuação</button>
    <small>Preenche Gravidade, Ocorrência e Detecção; depois você edita qualquer nota antes de salvar.</small>
  </section>`;
  caixa.innerHTML=`<div class="fmea-assistente-painel">
    ${pontuacaoHTML}
    <p><strong>Sugestões para conferir</strong> — ${escapeHtml(resultado.categorias.join(' · '))}. Clique em Inserir para colocar no campo certo; depois edite do seu jeito antes de salvar.${resultado.generica?' Nenhuma palavra conhecida foi encontrada, então estas são sugestões gerais de investigação.':''}</p>
    ${secao('Causas prováveis','causas',resultado.causas)}
    ${secao('Verificações','verificacoes',resultado.verificacoes)}
    ${secao('Ações / soluções','acoes',resultado.acoes)}
  </div>`;
  return resultado;
}
function assistenteInserirTextoCampo(campo,texto){
  if(!campo)return false;
  const novo=maiusculasTexto(String(texto||'').trim());
  const atual=String(campo.value||'').trim();
  if(!novo)return false;
  if(assistenteNormalizarTexto(atual).includes(assistenteNormalizarTexto(novo))){
    campo.focus({preventScroll:true});
    return true;
  }
  campo.value=atual?`${atual.replace(/[;\s]+$/,'')}; ${novo}`:novo;
  campo.dispatchEvent(new Event('input',{bubbles:true}));
  campo.focus({preventScroll:true});
  return true;
}
function inserirSugestaoFMEA(tipo,indice){
  if(!assistenteSugestoesAtivo()||!assistenteSugestoesAtual)return false;
  const item=assistenteSugestoesAtual[tipo]?.[indice];
  const form=document.getElementById('form-fmea');
  if(!item||!form)return false;
  const campoNome=tipo==='causas'?'causa':'acao';
  const texto=item.texto; // sem prefixo: a verificação já começa com o verbo (evita 'VERIFICAR: VERIFICAR')
  const campo=form.querySelector(`[name="${campoNome}"]`);
  assistenteAplicandoSugestao=true;
  fecharSugestoesInlineAssistente(campo);
  let ok=false;
  try{
    ok=assistenteInserirTextoCampo(campo,texto);
    if(ok&&typeof atualizarRPNFormFMEA==='function')atualizarRPNFormFMEA();
  }finally{
    assistenteAplicandoSugestao=false;
    fecharSugestoesInlineAssistente(campo);
  }
  return ok;
}

// ---- Sugestões inline no próprio campo do FMEA ----
// Pedido de Davidson (26/12/2026): clicar/focar no campo faz a sugestão
// aparecer logo abaixo dele; um toque no chip preenche automaticamente
// e fecha a lista (só reabre ao tocar/focar no campo de novo), sem
// depender do painel de baixo. Atualiza ao digitar, usa o contexto
// já digitado + equipamento/TAG/histórico, continua editável e some
// tudo com o interruptor do teste desligado.
const FMEA_SUGESTOES_POR_CATEGORIA={
  vazamento:{modos:['VAZAMENTO DE ÓLEO/FLUIDO','VEDAÇÃO/RETENTOR VAZANDO','VAZAMENTO NA JUNTA/FLANGE'],
    efeitos:['PERDA DE FLUIDO E SUJEIRA NA ÁREA','NÍVEL BAIXO PREJUDICA A LUBRIFICAÇÃO','RISCO DE ESCORREGÃO E CONTAMINAÇÃO']},
  rolamento:{modos:['ROLAMENTO TRAVA','ROLAMENTO COM FOLGA/RUÍDO','MANCAL SUPERAQUECE'],
    efeitos:['EQUIPAMENTO PARA','VIBRAÇÃO E RUÍDO AUMENTAM ATÉ TRAVAR','DANO AO EIXO E AO MANCAL']},
  correia:{modos:['CORREIA ARREBENTA','CORREIA PATINA/DESALINHA','TRANSMISSÃO PERDE FORÇA'],
    efeitos:['EQUIPAMENTO ACIONADO PARA','PRODUÇÃO PARA SEM O ACIONAMENTO','DESGASTE ACELERADO DAS POLIAS']},
  vibracao:{modos:['VIBRAÇÃO EXCESSIVA','EQUIPAMENTO TREME EM OPERAÇÃO'],
    efeitos:['SOLTA FIXAÇÕES E TRINCA ESTRUTURA','DESGASTE ACELERADO DE ROLAMENTOS','PARADA NÃO PLANEJADA']},
  ruido:{modos:['RUÍDO ANORMAL EM OPERAÇÃO','BATIDA/ESTALO NO CONJUNTO'],
    efeitos:['SINAL DE DESGASTE QUE PODE TRAVAR O EQUIPAMENTO','DESCONFORTO E RISCO DE QUEBRA MAIOR']},
  temperatura:{modos:['SUPERAQUECIMENTO EM OPERAÇÃO','TEMPERATURA ACIMA DO LIMITE'],
    efeitos:['DEGRADA LUBRIFICANTE E VEDAÇÃO','DESARME/QUEIMA DO MOTOR','PARADA PARA RESFRIAR']},
  eletrico:{modos:['MOTOR NÃO PARTE','MOTOR DESARMA/QUEIMA','FALHA ELÉTRICA INTERMITENTE'],
    efeitos:['EQUIPAMENTO PARADO SEM ACIONAMENTO','PRODUÇÃO PARA ATÉ REPARAR','RISCO DE DANO MAIOR NO MOTOR']},
  lubrificacao:{modos:['FALTA DE LUBRIFICAÇÃO','LUBRIFICANTE CONTAMINADO/DEGRADADO','PONTO SEM GRAXA/ÓLEO'],
    efeitos:['DESGASTE ACELERADO E SUPERAQUECIMENTO','ROLAMENTO TRAVA','VIDA ÚTIL DO COMPONENTE CAI']},
  desalinhamento:{modos:['DESALINHAMENTO DE EIXOS','ACOPLAMENTO FORÇANDO O CONJUNTO'],
    efeitos:['VIBRAÇÃO, RUÍDO E DESGASTE DE ROLAMENTO','QUEBRA DE ACOPLAMENTO','SUPERAQUECIMENTO DO MANCAL']},
  'sujeira-filtro':{modos:['FILTRO SATURADO/ENTUPIDO','CONTAMINAÇÃO DO SISTEMA'],
    efeitos:['PERDA DE VAZÃO/PRESSÃO','DESGASTE INTERNO ACELERADO','PARADA PARA LIMPEZA/TROCA']},
  'trinca-solda':{modos:['TRINCA NA ESTRUTURA/SOLDA','SUPORTE QUEBRA'],
    efeitos:['RISCO DE QUEDA/QUEBRA MAIOR','EQUIPAMENTO FORA DE OPERAÇÃO','RISCO DE ACIDENTE']},
  pressao:{modos:['PRESSÃO/VAZÃO BAIXA','BOMBA/COMPRESSOR NÃO ATINGE A PRESSÃO','CAVITAÇÃO'],
    efeitos:['PROCESSO SEM PRESSÃO/VAZÃO SUFICIENTE','PRODUÇÃO REDUZIDA OU PARADA','DANO INTERNO POR CAVITAÇÃO']},
  sensor:{modos:['SENSOR COM LEITURA ERRADA','ALARME FALSO/SEM SINAL'],
    efeitos:['OPERAÇÃO SEM CONFIAR NO INSTRUMENTO','PARADA DESNECESSÁRIA POR ALARME FALSO','FALHA REAL SEM DETECÇÃO']},
  generica:{modos:['FALHA AO PARTIR','PARADA INESPERADA EM OPERAÇÃO','VAZAMENTO','VIBRAÇÃO EXCESSIVA','SUPERAQUECIMENTO','RUÍDO ANORMAL'],
    efeitos:['EQUIPAMENTO PARA','PRODUÇÃO REDUZIDA OU PARADA','DANO MAIOR SE CONTINUAR OPERANDO','RISCO DE ACIDENTE']}
};
let assistenteInlineAtual={};
function fmeaSugestoesInlineHTML(campo){
  if(!assistenteSugestoesAtivo())return '';
  return `<div class="assistente-sugestoes-ui fmea-sugestoes-inline" data-campo="${campo}" hidden></div>`;
}
function contextoFMEAAtual(){
  const form=document.getElementById('form-fmea');
  if(!form)return null;
  const painel=form.querySelector('.fmea-assistente');
  const valor=nome=>form.querySelector(`[name="${nome}"]`)?.value||'';
  const valores={modo:valor('modo'),efeito:valor('efeito'),causa:valor('causa'),acao:valor('acao')};
  const texto=[painel?.dataset.equipamento,painel?.dataset.tag,valores.modo,valores.efeito,valores.causa,valores.acao].filter(Boolean).join(' ');
  let resultado=gerarSugestoesFMEA(texto);
  if(!resultado.categorias.length){
    resultado=gerarSugestoesFMEA('investigacao geral sem palavra conhecida');
    resultado.categoriasIds=['generica'];
  }
  const pontuacao=sugerirPontuacaoFMEA({
    equipamento:painel?.dataset.equipamento,tag:painel?.dataset.tag,
    criticidade:painel?.dataset.criticidade,
    modo:valores.modo,efeito:valores.efeito,causa:valores.causa,acao:valores.acao,
    ordens:typeof lerOrdens==='function'?lerOrdens():[]});
  return {form,valores,resultado,pontuacao};
}
function itensSugestaoInlineFMEA(campo,ctx){
  const ids=(ctx.resultado.categoriasIds&&ctx.resultado.categoriasIds.length)?ctx.resultado.categoriasIds:['generica'];
  const dedup=lista=>{const v=new Set(),out=[];lista.forEach(t=>{const k=assistenteNormalizarTexto(t);if(t&&!v.has(k)){v.add(k);out.push(maiusculasTexto(t));}});return out;};
  if(campo==='modo'||campo==='efeito'){
    const chave=campo==='modo'?'modos':'efeitos';
    let itens=dedup(ids.flatMap(id=>(FMEA_SUGESTOES_POR_CATEGORIA[id]||FMEA_SUGESTOES_POR_CATEGORIA.generica)[chave]));
    const digitado=assistenteNormalizarTexto(ctx.valores[campo]).trim();
    if(digitado){
      const filtrados=itens.filter(t=>assistenteNormalizarTexto(t).includes(digitado));
      if(filtrados.length)itens=filtrados;
    }
    return itens.slice(0,6).map(texto=>({texto}));
  }
  if(campo==='causa')return ctx.resultado.causas.slice(0,6).map(i=>({texto:i.texto,grupo:i.categoria}));
  if(campo==='acao'){
    return [...ctx.resultado.verificacoes.map(i=>({texto:i.texto,grupo:'Verificar · '+i.categoria})),
            ...ctx.resultado.acoes.map(i=>({texto:i.texto,grupo:'Ação · '+i.categoria}))].slice(0,8);
  }
  if(['gravidade','ocorrencia','deteccao'].includes(campo)){
    const item=ctx.pontuacao[campo];
    return [{texto:`Sugerido: ${item.nota}`,nota:item.nota,justificativa:item.justificativa}];
  }
  return [];
}
function mostrarSugestoesInlineFMEA(campo){
  if(!assistenteSugestoesAtivo()||assistenteAplicandoSugestao)return null;
  const ctx=contextoFMEAAtual();
  if(!ctx)return null;
  const alvo=ctx.form.querySelector(`[name="${campo}"]`);
  if(assistenteSugestoesDevemFicarFechadas(alvo))return null;
  const caixa=ctx.form.querySelector(`.fmea-sugestoes-inline[data-campo="${campo}"]`);
  if(!caixa)return null;
  ctx.form.querySelectorAll('.fmea-sugestoes-inline').forEach(el=>{if(el!==caixa)el.hidden=true;});
  const itens=itensSugestaoInlineFMEA(campo,ctx);
  assistenteInlineAtual[campo]=itens;
  assistenteSugestoesAtual={...ctx.resultado,pontuacao:ctx.pontuacao};
  const atual=assistenteNormalizarTexto(ctx.form.querySelector(`[name="${campo}"]`)?.value||'');
  const rotulos={modo:'Toque para preencher o modo de falha',efeito:'Toque para preencher o efeito',
    causa:'Toque para acrescentar a causa',acao:'Toque para acrescentar à ação recomendada',
    gravidade:'Toque para aplicar a nota sugerida',ocorrencia:'Toque para aplicar a nota sugerida',
    deteccao:'Toque para aplicar a nota sugerida'};
  caixa.innerHTML=`<small class="fmea-inline-rotulo"><i class="fas fa-lightbulb"></i> ${rotulos[campo]||'Sugestões'} — confira e edite</small>
    <div class="fmea-inline-chips">${itens.map((item,i)=>{
      const ja= item.nota? String(ctx.form.querySelector(`[name="${campo}"]`)?.value||'')===String(item.nota)
        : atual.includes(assistenteNormalizarTexto(item.texto));
      return `<button type="button" class="fmea-inline-chip${ja?' ja-inserido':''}" title="${escapeHtml(item.grupo||item.justificativa||'')}" onclick="aplicarSugestaoInlineFMEA('${campo}',${i})">${ja?'✓ ':''}${escapeHtml(item.texto)}</button>`;
    }).join('')}</div>
    ${itens[0]?.justificativa?`<small class="fmea-inline-justificativa">${escapeHtml(itens[0].justificativa)} · RPN sugerido ${ctx.pontuacao.rpn} · confiança ${escapeHtml(ctx.pontuacao.confianca)}</small>`:''}`;
  caixa.hidden=false;
  return itens;
}
function abrirSugestoesInlineFMEA(campo){
  if(assistenteAplicandoSugestao)return null;
  const alvo=document.getElementById('form-fmea')?.querySelector(`[name="${campo}"]`);
  if(alvo)assistenteSugestoesFechadas.delete(alvo);
  return mostrarSugestoesInlineFMEA(campo);
}
function agendarSugestoesInlineFMEA(campo){
  if(!assistenteSugestoesAtivo()||assistenteAplicandoSugestao)return;
  const alvo=document.getElementById('form-fmea')?.querySelector(`[name="${campo}"]`);
  if(assistenteSugestoesDevemFicarFechadas(alvo))return;
  clearTimeout(assistenteInlineTimer);
  assistenteInlineTimer=setTimeout(()=>mostrarSugestoesInlineFMEA(campo),220);
}
function aplicarSugestaoInlineFMEA(campo,indice){
  if(!assistenteSugestoesAtivo())return false;
  const item=assistenteInlineAtual[campo]?.[indice];
  const form=document.getElementById('form-fmea');
  const alvo=form?.querySelector(`[name="${campo}"]`);
  if(!item||!alvo)return false;
  assistenteAplicandoSugestao=true;
  fecharSugestoesInlineAssistente(alvo);
  try{
    if(item.nota){
      alvo.value=String(item.nota);
      alvo.dispatchEvent(new Event('change',{bubbles:true}));
      if(typeof atualizarRPNFormFMEA==='function')atualizarRPNFormFMEA();
    }else if(campo==='modo'||campo==='efeito'){
      alvo.value=maiusculasTexto(item.texto);
      alvo.dispatchEvent(new Event('input',{bubbles:true}));
      alvo.focus({preventScroll:true});
    }else{
      assistenteInserirTextoCampo(alvo,item.texto);
    }
  }finally{
    assistenteAplicandoSugestao=false;
    fecharSugestoesInlineAssistente(alvo);
  }
  return true;
}


// ---- Sugestões inline nas Análises PCM (mesmo assistente local/teste) ----
// Pedido de Davidson (27/12/2026): a mesma coisa do FMEA nas outras
// ferramentas — 5 Porquês, Espinha de Peixe 6M, 5W2H e PDCA. Clicar/
// focar num campo mostra chips logo abaixo dele; um toque preenche ou
// acrescenta sem duplicar, sempre editável. Reusa a base local de
// regras do FMEA + contexto (problema, equipamento/TAG, histórico de
// ordens da TAG e respostas anteriores). Sem API/nuvem; o interruptor
// do teste desliga tudo e volta ao formulário original, sem apagar dados.
function anSugestoesDedup(lista,limite){
  const vistos=new Set(),saida=[];
  (lista||[]).forEach(item=>{
    const texto=typeof item==='string'?item:item?.texto;
    if(!texto)return;
    const chave=assistenteNormalizarTexto(texto);
    if(vistos.has(chave)||saida.length>=(limite||6))return;
    vistos.add(chave);
    saida.push(typeof item==='string'?{texto:maiusculasTexto(texto)}:{...item,texto:maiusculasTexto(texto)});
  });
  return saida;
}
const AN_APROFUNDAR=[
 [['lubrifica','graxa','oleo'],['ROTA DE LUBRIFICAÇÃO NÃO FOI EXECUTADA OU ESTÁ SEM RESPONSÁVEL','INTERVALO/QUANTIDADE DE LUBRIFICAÇÃO NÃO ESTÁ DEFINIDO NO PLANO','PONTO DE LUBRIFICAÇÃO DE DIFÍCIL ACESSO NÃO ENTRA NA ROTINA']],
 [['plano','preventiva','inspecao','rota'],['PLANO DE MANUTENÇÃO INCOMPLETO: SEM FREQUÊNCIA, TAREFA OU RESPONSÁVEL DEFINIDOS','CADASTRO DO EQUIPAMENTO/PLANO DESATUALIZADO','EXECUÇÃO DO PLANO NÃO É CONFERIDA NEM REGISTRADA']],
 [['desgaste','vida util','fadiga'],['PREVENTIVA/INSPEÇÃO NÃO DETECTOU O DESGASTE A TEMPO','COMPONENTE TRABALHOU ALÉM DA VIDA ÚTIL ESPERADA','NÃO HÁ LIMITE DE TROCA/MEDIÇÃO DEFINIDO PARA O COMPONENTE']],
 [['montagem','instalacao','aperto','alinhamento'],['PROCEDIMENTO DE MONTAGEM NÃO FOI SEGUIDO OU NÃO EXISTE PADRÃO','FALTOU CONFERÊNCIA FINAL DA MONTAGEM (APERTO/ALINHAMENTO)','EQUIPE SEM TREINAMENTO NESTE TIPO DE MONTAGEM']],
 [['treinamento','capacitacao','conhecimento'],['NÃO HÁ MATRIZ DE CAPACITAÇÃO PARA ESTA TAREFA','PADRÃO DE TRABALHO NÃO ESTÁ DOCUMENTADO PARA TREINAR','TREINAMENTO NÃO É RECICLADO NEM CONFERIDO NA PRÁTICA']],
 [['material','peca','qualidade','sobressalente','fornecedor'],['ESPECIFICAÇÃO DE COMPRA DA PEÇA/MATERIAL ESTÁ INCOMPLETA OU ERRADA','PEÇA RECEBIDA NÃO É INSPECIONADA ANTES DE IR PARA O ESTOQUE','SOBRESSALENTE CADASTRADO NÃO É O CORRETO PARA O EQUIPAMENTO']],
 [['contamina','sujeira','poeira','filtro'],['ENTRADA DE CONTAMINAÇÃO POR VEDAÇÃO/RESPIRO DANIFICADO','LIMPEZA DO LOCAL/EQUIPAMENTO NÃO ESTÁ NA ROTINA','INTERVALO DE TROCA DO FILTRO NÃO ACOMPANHA A CONDIÇÃO REAL']],
 [['operacao','sobrecarga','operador','uso incorreto'],['LIMITE DE OPERAÇÃO NÃO É CONHECIDO OU NÃO ESTÁ SINALIZADO','OPERADOR SEM TREINAMENTO/ORIENTAÇÃO NESTE EQUIPAMENTO','PROTEÇÃO/ALARME NÃO ATUOU OU ESTÁ REGULADO ERRADO']],
 [['sensor','medicao','calibra','instrumento'],['CALIBRAÇÃO VENCIDA OU SEM PLANO DE CALIBRAÇÃO','LEITURA DO INSTRUMENTO NÃO É CONFRONTADA NA ROTINA','FALTA ALARME/LIMITE PARA AVISAR ANTES DA FALHA']],
 [['vazamento','vedacao','retentor','junta'],['EIXO/FLANGE DANIFICADO ESTÁ DESTRUINDO A VEDAÇÃO','PRESSÃO/TEMPERATURA ACIMA DO QUE A VEDAÇÃO SUPORTA','MATERIAL DA VEDAÇÃO INCOMPATÍVEL COM O FLUIDO']],
 [['eletric','motor','corrente','disjuntor'],['PROTEÇÃO ELÉTRICA REGULADA ERRADA OU SEM REVISÃO','SOBRECARGA DO EQUIPAMENTO ACIONADO NÃO FOI TRATADA','PREVENTIVA ELÉTRICA NÃO MEDE CORRENTE/ISOLAÇÃO']],
 [['responsavel','dono','acompanhamento'],['NÃO HÁ RESPONSÁVEL DEFINIDO POR ESTA ROTINA','NÃO HÁ INDICADOR/ACOMPANHAMENTO PARA COBRAR A EXECUÇÃO']],
 [['padrao','procedimento','documento'],['PADRÃO DE TRABALHO NÃO FOI CRIADO PARA ESTA ATIVIDADE','PADRÃO EXISTE, MAS NÃO É AUDITADO NEM ATUALIZADO']]
];
function anAprofundarPorque(anterior,nivel,regras){
  const texto=assistenteNormalizarTexto(anterior||'');
  const achadas=[];
  AN_APROFUNDAR.forEach(([termos,sugestoes])=>{
    if(termos.some(t=>texto.includes(t)))achadas.push(...sugestoes);
  });
  if(achadas.length)return achadas;
  if(nivel<=0)return (regras?.causas||[]).map(i=>i.texto);
  const porNivel=[
   ['PREVENTIVA/INSPEÇÃO NÃO DETECTOU O PROBLEMA A TEMPO','PADRÃO/PROCEDIMENTO NÃO FOI SEGUIDO','CONDIÇÃO DE OPERAÇÃO FORA DO LIMITE'],
   ['PLANO/CADASTRO INCOMPLETO OU DESATUALIZADO','EQUIPE SEM TREINAMENTO OU SEM PADRÃO DOCUMENTADO','PEÇA/MATERIAL FORA DA ESPECIFICAÇÃO'],
   ['FALTA PADRÃO DEFINIDO PARA ESTA ROTINA','FALTA RESPONSÁVEL E ACOMPANHAMENTO DA EXECUÇÃO','INDICADOR NÃO É ACOMPANHADO PARA AGIR ANTES'],
   ['PROCESSO DE PCM NÃO PADRONIZADO PARA ESTE TIPO DE FALHA','NÃO HÁ ROTINA DE ANÁLISE DAS FALHAS REPETIDAS','PLANEJAMENTO NÃO PRIORIZA ESTE EQUIPAMENTO']
  ];
  return porNivel[Math.min(nivel-1,porNivel.length-1)];
}
function gerarSugestoesAnalise(chave,ctx){
  ctx=ctx||{};
  const eq=[ctx.equipamento,ctx.tag].filter(Boolean).join(' ');
  const problema=ctx.problema||ctx.fato||ctx.titulo||'';
  const textoContexto=[ctx.titulo,ctx.equipamento,ctx.tag,problema,ctx.descricao,ctx.fato,ctx.componente,
    ...(ctx.porques||[]),...Object.values(ctx.seisM||{}).flat(),...(ctx.acoes||[]).map(a=>a?.oque),
    ctx.planejar,ctx.executar,ctx.verificar,ctx.agir].filter(Boolean).join(' ');
  let regras=gerarSugestoesFMEA(textoContexto);
  if(!regras.categorias.length){
    regras=gerarSugestoesFMEA('investigacao geral sem palavra conhecida');
    regras.categoriasIds=['generica'];
  }
  const ids=(regras.categoriasIds&&regras.categoriasIds.length)?regras.categoriasIds:['generica'];
  const modos=ids.flatMap(id=>(FMEA_SUGESTOES_POR_CATEGORIA[id]||FMEA_SUGESTOES_POR_CATEGORIA.generica).modos);
  const efeitos=ids.flatMap(id=>(FMEA_SUGESTOES_POR_CATEGORIA[id]||FMEA_SUGESTOES_POR_CATEGORIA.generica).efeitos);
  const causas=regras.causas.map(i=>i.texto);
  const verificacoes=regras.verificacoes.map(i=>i.texto);
  const acoes=regras.acoes.map(i=>i.texto);
  const hist=ctx.historico||{};
  const histTexto=hist.total?`HISTÓRICO DA TAG NO APP: ${hist.total} CORRETIVA(S)${hist.semelhantes?`, ${hist.semelhantes} COM FALHA SEMELHANTE NOS ÚLTIMOS 12 MESES`:''}`:'';
  const [grupo,sub]=String(chave||'').split(':');

  if(chave==='titulo')return anSugestoesDedup([
    problema&&eq?`${problema} — ${eq}`:'',modos[0]&&eq?`${modos[0]} — ${eq}`:'',
    eq?`FALHA REPETIDA — ${eq}`:'',...modos],5);
  if(chave==='descricao')return anSugestoesDedup([
    problema?`OCORRÊNCIA: ${problema}${eq?' EM '+eq:''}. PERCEBIDO EM OPERAÇÃO, COM IMPACTO NA PRODUÇÃO.`:'',
    histTexto?histTexto+'.':'',...efeitos.map(e=>'IMPACTO: '+e+'.'),
    'CONFERIR HORÁRIO, TURNO, CONDIÇÃO DE OPERAÇÃO E QUEM PERCEBEU PRIMEIRO.'],5);
  if(chave==='fato'||chave==='problema')return anSugestoesDedup([
    ...modos.map(m=>eq?`${m} — ${eq}`:m),...efeitos],6);
  if(chave==='componente'){
    const porCategoria={vazamento:['VEDAÇÃO/RETENTOR','JUNTA/FLANGE'],rolamento:['ROLAMENTO','MANCAL'],
      correia:['CORREIA','POLIA','ACOPLAMENTO'],vibracao:['ROTOR','ACOPLAMENTO','BASE/FIXAÇÃO'],
      ruido:['ROLAMENTO','ENGRENAGEM'],temperatura:['MANCAL','MOTOR','SISTEMA DE REFRIGERAÇÃO'],
      eletrico:['MOTOR','CONTATOR','CABO/CONEXÃO'],lubrificacao:['PONTO DE LUBRIFICAÇÃO','LUBRIFICANTE'],
      desalinhamento:['ACOPLAMENTO','BASE/CALÇOS'],['sujeira-filtro']:['FILTRO','ELEMENTO FILTRANTE'],
      'trinca-solda':['ESTRUTURA/SOLDA','SUPORTE'],pressao:['BOMBA/COMPRESSOR','VÁLVULA','LINHA'],
      sensor:['SENSOR','CABO/CONECTOR'],generica:['COMPONENTE PRINCIPAL']};
    return anSugestoesDedup(ids.flatMap(id=>porCategoria[id]||[]),6);
  }
  if(chave==='causa'){
    const mapa={vazamento:'Outro',rolamento:'Desgaste natural',correia:'Desgaste natural',
      vibracao:'Instalação/montagem',ruido:'Desgaste natural',temperatura:'Falta de preventiva',
      eletrico:'Elétrica',lubrificacao:'Falta de lubrificação',desalinhamento:'Instalação/montagem',
      'sujeira-filtro':'Contaminação','trinca-solda':'Desgaste natural',pressao:'Falta de preventiva',
      sensor:'Elétrica',generica:'Outro'};
    const ordenadas=anSugestoesDedup(ids.map(id=>mapa[id]).filter(Boolean),3)
      .map(i=>({texto:i.texto,valor:(typeof AN_CAUSAS!=='undefined'?AN_CAUSAS:[]).find(c=>assistenteNormalizarTexto(c)===assistenteNormalizarTexto(i.texto))||i.texto}));
    const resto=(typeof AN_CAUSAS!=='undefined'?AN_CAUSAS:[]).filter(c=>!ordenadas.some(o=>o.valor===c))
      .map(c=>({texto:c,valor:c}));
    return [...ordenadas,...resto].slice(0,6);
  }
  if(grupo==='porque'){
    const nivel=parseInt(sub,10)||0;
    const anterior=nivel>0?(ctx.porques||[])[nivel-1]:(ctx.fato||problema);
    const base=nivel===0?causas:anAprofundarPorque(anterior,nivel,regras);
    return anSugestoesDedup([...base,...(nivel>0?anAprofundarPorque('',nivel,regras):[])],6);
  }
  if(chave==='causaRaiz'){
    const ultimo=[...(ctx.porques||[])].map(p=>String(p||'').trim()).filter(Boolean).pop()||'';
    return anSugestoesDedup([ultimo,...anAprofundarPorque(ultimo,4,regras),...causas],6);
  }
  if(chave==='corretiva')return anSugestoesDedup([
    ...acoes,...verificacoes,'TESTAR EM OPERAÇÃO E LIBERAR COM ACOMPANHAMENTO'],6);
  if(chave==='preventiva')return anSugestoesDedup([
    ...acoes,'CRIAR/ATUALIZAR PLANO PREVENTIVO COM TAREFA, FREQUÊNCIA E RESPONSÁVEL',
    'INCLUIR INSPEÇÃO PERIÓDICA COM LIMITE E REGISTRO',...verificacoes],6);
  if(chave==='responsavelAcao')return anSugestoesDedup([
    ctx.responsavel,...(ctx.tecnicos||[]),'PCM','EQUIPE MECÂNICA','EQUIPE ELÉTRICA'],6);
  if(grupo==='6m'){
    const porM={
      maquina:[...causas,...modos],
      metodo:['PLANO PREVENTIVO INCOMPLETO OU VENCIDO','PROCEDIMENTO DE MONTAGEM/OPERAÇÃO NÃO PADRONIZADO','INSPEÇÃO SEM TAREFA, LIMITE OU FREQUÊNCIA DEFINIDOS',...verificacoes],
      material:['PEÇA/MATERIAL FORA DA ESPECIFICAÇÃO','LUBRIFICANTE ERRADO, CONTAMINADO OU DEGRADADO','SOBRESSALENTE SEM QUALIDADE CONFERIDA NO RECEBIMENTO'],
      maoObra:['EQUIPE SEM TREINAMENTO NESTA TAREFA','EXECUÇÃO SEM CONFERÊNCIA FINAL','OPERADOR SEM ORIENTAÇÃO SOBRE O LIMITE DE OPERAÇÃO'],
      meioAmbiente:['POEIRA/SUJEIRA DO AMBIENTE ACELERANDO O DESGASTE','TEMPERATURA/UMIDADE DO LOCAL FORA DO ADEQUADO','VIBRAÇÃO OU ESFORÇO DE EQUIPAMENTOS VIZINHOS'],
      medicao:['SEM MEDIÇÃO/INSPEÇÃO PARA DETECTAR ANTES DA QUEBRA','SENSOR/INSTRUMENTO DESCALIBRADO OU SEM ALARME','NÃO HÁ REGISTRO/TENDÊNCIA DA CONDIÇÃO DO EQUIPAMENTO',...verificacoes]
    };
    return anSugestoesDedup(porM[sub]||causas,6);
  }
  if(chave==='conclusao'){
    const preenchidas=Object.entries(ctx.seisM||{}).flatMap(([m,itens])=>(itens||[]).filter(Boolean).map(t=>({m,t})));
    return anSugestoesDedup([
      ...preenchidas.map(({t})=>'CAUSA MAIS PROVÁVEL: '+t),
      causas[0]?'CAUSA MAIS PROVÁVEL: '+causas[0]:'',
      histTexto,hist.semelhantes?'FALHA REPETIDA: TRATAR A CAUSA, NÃO SÓ O SINTOMA':''],6);
  }
  if(grupo==='5w'){
    if(sub==='oque')return anSugestoesDedup([...acoes,...verificacoes,
      'CRIAR/ATUALIZAR PLANO PREVENTIVO DO EQUIPAMENTO'],6);
    if(sub==='porque')return anSugestoesDedup([
      problema?'EVITAR A RECORRÊNCIA: '+problema:'EVITAR A RECORRÊNCIA DA FALHA',
      'REDUZIR PARADA NÃO PLANEJADA DA PRODUÇÃO','ELIMINAR RISCO DE DANO MAIOR E DE ACIDENTE',
      hist.semelhantes?`FALHA JÁ ACONTECEU ${hist.semelhantes} VEZ(ES) SEMELHANTE(S) EM 12 MESES`:''],5);
    if(sub==='onde')return anSugestoesDedup([eq,ctx.area,ctx.equipamento,ctx.tag],5);
    if(sub==='quando'){
      const hoje=ctx.hoje?new Date(ctx.hoje+'T00:00:00'):new Date();
      return [7,15,30,60].map(dias=>{
        const d=new Date(hoje);d.setDate(d.getDate()+dias);
        const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        return {texto:`EM ${dias} DIAS (${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()})`,valor:iso};
      });
    }
    if(sub==='quem')return anSugestoesDedup([ctx.responsavel,...(ctx.tecnicos||[]),'PCM','EQUIPE MECÂNICA','EQUIPE ELÉTRICA'],6);
    if(sub==='como')return anSugestoesDedup([...verificacoes,...acoes,
      'EXECUTAR COM O EQUIPAMENTO BLOQUEADO E TESTAR EM OPERAÇÃO'],6);
    if(sub==='quanto')return anSugestoesDedup([
      'A ORÇAR','SEM CUSTO DE MATERIAL (MÃO DE OBRA INTERNA)','CUSTO DO SOBRESSALENTE A CONFIRMAR NO ESTOQUE'],4);
  }
  if(grupo==='pdca'){
    const alvo=problema||modos[0]||'A FALHA';
    const porEtapa={
      problema:[...modos.map(m=>eq?`${m} — ${eq}`:m),...efeitos],
      planejar:[`META: ELIMINAR/REDUZIR ${alvo} E ACOMPANHAR POR 90 DIAS`,
        'LEVANTAR CAUSAS COM 5 PORQUÊS/ESPINHA DE PEIXE ANTES DE AGIR',histTexto,
        ...causas.map(c=>'CAUSA A TRATAR: '+c)],
      executar:[...acoes,...verificacoes,'REGISTRAR O QUE FOI FEITO, QUANDO E POR QUEM'],
      verificar:['COMPARAR PARADAS/CORRETIVAS ANTES X DEPOIS (30/60/90 DIAS)',
        'CONFERIR SE A FALHA VOLTOU E REGISTRAR HH E TEMPO DE PARADA',
        hist.semelhantes?`BASE ANTES: ${hist.semelhantes} FALHA(S) SEMELHANTE(S) EM 12 MESES`:'',
        ...verificacoes],
      agir:['PADRONIZAR: ATUALIZAR PLANO PREVENTIVO, INSPEÇÃO E TREINAMENTO',
        'SE NÃO RESOLVEU, ABRIR NOVO CICLO PDCA COM A PRÓXIMA CAUSA',
        'INCLUIR O ITEM NA ROTA DE INSPEÇÃO COM LIMITE E RESPONSÁVEL'],
      resultado:['FALHA ELIMINADA — ACOMPANHAR RECORRÊNCIA POR 90 DIAS',
        'FALHA REDUZIDA — MANTER ACOMPANHAMENTO E PADRONIZAR',
        'SEM MELHORA — REABRIR A ANÁLISE COM OUTRA CAUSA']
    };
    return anSugestoesDedup(porEtapa[sub]||[],6);
  }
  if(chave==='oeeConclusao'){
    const r=ctx.oee||{};
    const partes=[['DISPONIBILIDADE',r.disponibilidade],['PERFORMANCE',r.performance],['QUALIDADE',r.qualidade]]
      .filter(([,v])=>v!==null&&v!==undefined).sort((a,b)=>a[1]-b[1]);
    const menor=partes[0];
    return anSugestoesDedup([
      menor?`MAIOR PERDA NA ${menor[0]} (${String(Math.round(menor[1]*10)/10).replace('.',',')}%): ATACAR ESTE COMPONENTE PRIMEIRO`:'',
      r.oee!==null&&r.oee!==undefined?`OEE DE ${String(Math.round(r.oee*10)/10).replace('.',',')}% NO PERÍODO — COMPARAR COM O MÊS ANTERIOR`:'',
      'REDUZIR PARADAS NÃO PLANEJADAS: TRATAR AS CORRETIVAS REPETIDAS DA TAG',
      'CONFERIR VELOCIDADE REAL X META E PEQUENAS PARADAS NÃO REGISTRADAS',
      'ATACAR REFUGO/RETRABALHO NA ORIGEM E REGISTRAR A CAUSA',
      histTexto],6);
  }
  if(chave==='observacoes')return anSugestoesDedup([histTexto,
    'SUGESTÕES DO ASSISTENTE CONFERIDAS E AJUSTADAS NA ANÁLISE',
    'ACOMPANHAR RECORRÊNCIA NOS PRÓXIMOS 90 DIAS'],4);
  return [];
}
function anCampoSugestao(el){
  if(!el||!el.closest||!el.closest('#form-analise'))return null;
  const id=el.id||'',cls=el.classList;
  const tem=c=>cls&&cls.contains(c);
  if(el.name==='titulo')return{chave:'titulo',modo:'substituir',rotulo:'Toque para preencher o título'};
  if(id==='an-descricao')return{chave:'descricao',modo:'acrescentar',rotulo:'Toque para acrescentar à descrição'};
  if(id==='an-fato')return{chave:'fato',modo:'substituir',rotulo:'Toque para preencher o fato'};
  if(id==='an-componente')return{chave:'componente',modo:'substituir',rotulo:'Toque para preencher o componente'};
  if(id==='an-causa')return{chave:'causa',modo:'valor',rotulo:'Toque para escolher a causa do ranking'};
  if(tem('an-porque')){
    const indice=[...document.querySelectorAll('#form-analise .an-porque')].indexOf(el);
    return{chave:'porque:'+Math.max(0,indice),modo:'substituir',rotulo:'Toque para preencher este porquê (causa encadeada)'};
  }
  if(id==='an-causa-raiz')return{chave:'causaRaiz',modo:'substituir',rotulo:'Toque para preencher a causa raiz'};
  if(tem('an-corr-acao'))return{chave:'corretiva',modo:'acrescentar',rotulo:'Toque para acrescentar à corretiva'};
  if(tem('an-prev-acao'))return{chave:'preventiva',modo:'acrescentar',rotulo:'Toque para acrescentar à preventiva'};
  if(tem('an-corr-resp')||tem('an-prev-resp'))return{chave:'responsavelAcao',modo:'substituir',rotulo:'Toque para preencher o responsável'};
  if(id==='an-problema')return{chave:'problema',modo:'substituir',rotulo:'Toque para preencher o problema'};
  const m6=(typeof AN_6M!=='undefined'?AN_6M:[]).find(([c])=>tem('an-6m-'+c));
  if(m6)return{chave:'6m:'+m6[0],modo:'acrescentar',rotulo:'Toque para acrescentar causa em '+m6[1]};
  if(id==='an-conclusao')return{chave:'conclusao',modo:'acrescentar',rotulo:'Toque para acrescentar à conclusão'};
  const w5=['oque','porque','onde','quando','quem','como','quanto'].find(n=>tem('an-5w-'+n));
  if(w5)return{chave:'5w:'+w5,modo:(w5==='quando'?'valor':(w5==='como'?'acrescentar':'substituir')),
    rotulo:'Toque para preencher '+(w5==='quando'?'a data':w5)};
  const pdca=['problema','planejar','executar','verificar','agir','resultado'].find(n=>id==='an-pdca-'+n);
  if(pdca)return{chave:'pdca:'+pdca,modo:pdca==='problema'?'substituir':'acrescentar',
    rotulo:'Toque para '+(pdca==='problema'?'preencher o problema':'acrescentar nesta etapa do PDCA')};
  if(id==='an-oee-conclusao')return{chave:'oeeConclusao',modo:'acrescentar',rotulo:'Toque para acrescentar à conclusão do OEE'};
  if(el.name==='observacoes')return{chave:'observacoes',modo:'acrescentar',rotulo:'Toque para acrescentar às observações'};
  if(el.name==='responsavel')return{chave:'responsavelAcao',modo:'substituir',rotulo:'Toque para preencher o responsável'};
  return null;
}
function contextoAnaliseAtual(){
  const form=document.getElementById('form-analise');
  if(!form)return null;
  const val=sel=>form.querySelector(sel)?.value||'';
  const vals=sel=>[...form.querySelectorAll(sel)].map(i=>i.value);
  const equipamento=val('[name="equipamento"]'),tag=val('[name="tag"]');
  const seisM={};
  (typeof AN_6M!=='undefined'?AN_6M:[]).forEach(([c])=>seisM[c]=vals('.an-6m-'+c));
  let historico={total:0,semelhantes:0};
  try{
    const tagN=normalizarTextoEq(tag||'');
    const daTag=tagN?(typeof lerOrdens==='function'?lerOrdens():[])
      .filter(o=>o&&o.status!=='Cancelada'&&eqChaveIdentidade(o.tag,o.equipamento)===eqChaveIdentidade(tag,equipamento)&&retrabalhoEhCorretiva(o)):[];
    const limite=new Date();limite.setMonth(limite.getMonth()-12);
    const textoFalha=[val('#an-problema'),val('#an-fato'),val('[name="titulo"]')].filter(Boolean).join(' ');
    historico={total:daTag.length,semelhantes:daTag.filter(o=>{
      const d=retrabalhoDataAbertura(o)||retrabalhoDataConclusao(o);
      return d&&new Date(d+'T00:00:00')>=limite&&retrabalhoFalhasSemelhantes(textoFalha,retrabalhoTextoFalha(o));
    }).length};
  }catch(e){}
  let area='';
  try{
    const eq=eqResolverNaLista(equipamento,tag,typeof lerEquipamentos==='function'?lerEquipamentos():[]);
    area=eq?.area||eq?.setor||'';
  }catch(e){}
  return {form,tipo:form.dataset.tipo,titulo:val('[name="titulo"]'),equipamento,tag,area,
    responsavel:val('[name="responsavel"]'),
    problema:val('#an-problema')||val('#an-pdca-problema'),descricao:val('#an-descricao'),
    fato:val('#an-fato'),componente:val('#an-componente'),porques:vals('.an-porque'),seisM,
    acoes:[...form.querySelectorAll('.an-5w-item')].map(r=>({oque:r.querySelector('.an-5w-oque')?.value||''})),
    planejar:val('#an-pdca-planejar'),executar:val('#an-pdca-executar'),
    verificar:val('#an-pdca-verificar'),agir:val('#an-pdca-agir'),
    oee:(typeof anDadosOEEForm==='function'&&document.getElementById('an-oee-resultado'))?calcularOEE(anDadosOEEForm()):null,
    tecnicos:(typeof tecnicosAtivos==='function'?tecnicosAtivos():[]).map(t=>t.nome).filter(Boolean).slice(0,4),
    historico,hoje:dataLocalISO()};
}
let anSugestaoAtual=null;
function mostrarSugestoesInlineAnalise(el,reabrir){
  if(!assistenteSugestoesAtivo()||assistenteAplicandoSugestao)return null;
  if(reabrir)assistenteSugestoesFechadas.delete(el);
  else if(assistenteSugestoesDevemFicarFechadas(el))return null;
  const desc=anCampoSugestao(el);
  const ctx=contextoAnaliseAtual();
  if(!desc||!ctx)return null;
  const itens=gerarSugestoesAnalise(desc.chave,ctx);
  if(!itens.length)return null;
  ctx.form.querySelectorAll('.an-sugestoes-inline').forEach(c=>{c.hidden=true;});
  let caixa=el._anSugestoesCaixa;
  if(!caixa||!caixa.isConnected){
    caixa=document.createElement('div');
    caixa.className='assistente-sugestoes-ui an-sugestoes-inline fmea-sugestoes-inline';
    const linha=el.closest('.an-lista-item');
    if(linha)linha.insertAdjacentElement('afterend',caixa);
    else el.insertAdjacentElement('afterend',caixa);
    el._anSugestoesCaixa=caixa;
  }
  anSugestaoAtual={el,desc,itens};
  const atual=assistenteNormalizarTexto(el.value||'');
  caixa.innerHTML=`<small class="fmea-inline-rotulo"><i class="fas fa-lightbulb"></i> ${escapeHtml(desc.rotulo)} — confira e edite</small>
    <div class="fmea-inline-chips">${itens.map((item,i)=>{
      const ja=item.valor?String(el.value||'')===String(item.valor):atual.includes(assistenteNormalizarTexto(item.texto));
      return `<button type="button" class="fmea-inline-chip${ja?' ja-inserido':''}" onclick="aplicarSugestaoInlineAnalise(${i})">${ja?'✓ ':''}${escapeHtml(item.texto)}</button>`;
    }).join('')}</div>`;
  caixa.hidden=false;
  return itens;
}
function aplicarSugestaoInlineAnalise(indice){
  if(!assistenteSugestoesAtivo()||!anSugestaoAtual)return false;
  const {el,desc,itens}=anSugestaoAtual;
  const item=itens[indice];
  if(!item||!el||!el.isConnected)return false;
  assistenteAplicandoSugestao=true;
  fecharSugestoesInlineAssistente(el);
  try{
    if(desc.modo==='valor'||item.valor){
      el.value=item.valor??item.texto;
      el.dispatchEvent(new Event('change',{bubbles:true}));
      el.dispatchEvent(new Event('input',{bubbles:true}));
    }else if(desc.modo==='acrescentar'){
      assistenteInserirTextoCampo(el,item.texto);
    }else{
      el.value=maiusculasTexto(item.texto);
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.focus({preventScroll:true});
    }
    if(el.classList?.contains('an-porque')&&typeof anSugerirCausaRaiz==='function')anSugerirCausaRaiz();
    if(el.id==='an-problema'){
      const area=document.getElementById('an-espinha-area');
      if(area&&typeof anEspinhaSVG==='function')area.innerHTML=anEspinhaSVG({problema:el.value});
    }
  }finally{
    assistenteAplicandoSugestao=false;
    fecharSugestoesInlineAssistente(el);
  }
  return true;
}
let anSugestoesLigadas=false;
function ligarSugestoesAnalises(){
  if(anSugestoesLigadas||typeof document==='undefined')return;
  anSugestoesLigadas=true;
  document.addEventListener('focusin',evento=>{
    if(anCampoSugestao(evento.target))mostrarSugestoesInlineAnalise(evento.target,true);
  });
  document.addEventListener('click',evento=>{
    if(anCampoSugestao(evento.target))mostrarSugestoesInlineAnalise(evento.target,true);
  });
  document.addEventListener('input',evento=>{
    const el=evento.target;
    if(assistenteSugestoesDevemFicarFechadas(el))return;
    if(!anSugestaoAtual||anSugestaoAtual.el!==el)return;
    if(!el._anSugestoesCaixa||el._anSugestoesCaixa.hidden)return;
    clearTimeout(anSugestaoTimer);
    anSugestaoTimer=setTimeout(()=>mostrarSugestoesInlineAnalise(el),220);
  });
}
if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ligarSugestoesAnalises);
  else ligarSugestoesAnalises();
}


// ---- FMEA do equipamento (literatura PCM: planos centrados em
// confiabilidade) ----
// Pensar antes de quebrar: para cada modo de falha do equipamento,
// Gravidade x Ocorrência x Detecção (1 a 10) = RPN. Maior RPN ataca
// primeiro: >=150 vermelho (alto), 80-149 amarelo (médio), <80 verde
// (baixo). A ação recomendada pode virar plano ou ordem pelo botão,
// sempre manual: nada é gerado sozinho. Fica em lista própria por
// usuário, ligada ao equipamento (id + TAG), entra no backup completo
// e na aba FMEA da planilha completa. Tudo em maiúsculas, como o resto.
function chaveFMEA(){ return `pcm_fmea_${usuarioAtual}`; }
function lerFMEA(){ return lerListaLocalStorage(chaveFMEA()); }
function salvarFMEA(lista){ const ok=salvarLocalStorage(chaveFMEA(),lista); if(ok)marcarDadosAlterados('fmea'); return ok; }
function fmeaNotaValida(v){
  const n=parseInt(v,10);
  return Number.isInteger(n)&&n>=1&&n<=10?n:0;
}
function fmeaRPN(f){
  const g=fmeaNotaValida(f?.gravidade),o=fmeaNotaValida(f?.ocorrencia),d=fmeaNotaValida(f?.deteccao);
  return (g&&o&&d)?g*o*d:0;
}
function fmeaClasseRPN(rpn){
  const n=Number(rpn)||0;
  if(n>=150)return {classe:'alto',rotulo:'Alto'};
  if(n>=80)return {classe:'medio',rotulo:'Médio'};
  return {classe:'baixo',rotulo:'Baixo'};
}
function fmeaDoEquipamento(eq,lista){
  if(!eq)return [];
  const todos=lista||lerFMEA();
  // Liga pelo id; sem id, por TAG + nome (ou TAG única). Se o cadastro
  // for excluído e recadastrado com a mesma TAG + nome, volta a aparecer.
  const listaEq=lerEquipamentos();
  return todos.filter(f=>f&&(f.equipamentoId===eq.id
    ||(!f.equipamentoId&&eqRegistroLigaEquipamento(f,eq,listaEq))));
}
function fmeaOrdenados(lista){
  return (lista||[]).slice().sort((a,b)=>fmeaRPN(b)-fmeaRPN(a)
    ||String(a.modo||'').localeCompare(String(b.modo||''),'pt-BR',{numeric:true}));
}
function fmeaLinhaDados(f,eqPorId,eqPorTag){
  const listaEq=eqPorId?[...eqPorId.values()]:lerEquipamentos();
  const eq=eqDoRegistro(f,listaEq);
  const rpn=fmeaRPN(f), classe=fmeaClasseRPN(rpn);
  return {
    id:f.id||'',equipamentoId:f.equipamentoId||(eq?eq.id:''),
    tag:String(eq?.tag||f.tag||'').toUpperCase(),
    equipamento:String(eq?.nome||f.equipamento||'').toUpperCase(),
    area:eq?String(eqAreaEfetiva(eq,[...eqPorId.values()])||'').toUpperCase():'',
    criticidade:eq?criticidadeLetraEq(eq):'',
    modo:String(f.modo||'').toUpperCase(),
    efeito:String(f.efeito||'').toUpperCase(),
    causa:String(f.causa||'').toUpperCase(),
    acao:String(f.acao||'').toUpperCase(),
    gravidade:fmeaNotaValida(f.gravidade)||'',
    ocorrencia:fmeaNotaValida(f.ocorrencia)||'',
    deteccao:fmeaNotaValida(f.deteccao)||'',
    rpn,classe:classe.classe,classeRotulo:classe.rotulo.toUpperCase(),
    criadaEm:f.criadaEm||'',atualizadaEm:f.atualizadaEm||''
  };
}
function fmeaDados(eqId){
  const equipamentos=lerEquipamentos();
  const eqPorId=new Map(equipamentos.map(e=>[e.id,e]));
  const eqPorTag=eqMapaPorTag(equipamentos); // só TAGs únicas
  const eq=eqId?eqPorId.get(eqId):null;
  const base=eq?fmeaDoEquipamento(eq):lerFMEA();
  const linhas=fmeaOrdenados(base).map(f=>fmeaLinhaDados(f,eqPorId,eqPorTag));
  // Sem equipamento (todos): ordem global é RPN desc
  // só na planilha completa; aqui a ordem global é RPN desc.
  const resumo={total:linhas.length,
    alto:linhas.filter(l=>l.classe==='alto').length,
    medio:linhas.filter(l=>l.classe==='medio').length,
    baixo:linhas.filter(l=>l.classe==='baixo').length,
    maiorRPN:linhas.length?Math.max(...linhas.map(l=>l.rpn)):0};
  return {eq,linhas,resumo};
}
const FMEA_AJUDAS=[
  ['gravidade','Gravidade','Se falhar, o estrago é grande? 1 = quase nada · 10 = para tudo / machuca alguém'],
  ['ocorrencia','Ocorrência','Acontece com frequência? 1 = quase nunca · 10 = toda hora'],
  ['deteccao','Detecção','É difícil perceber antes de quebrar? 1 = percebe fácil · 10 = só percebe quando quebra']
];
function fmeaOpcoesNota(atual){
  return '<option value="">—</option>'+Array.from({length:10},(_,i)=>i+1)
    .map(n=>`<option value="${n}" ${fmeaNotaValida(atual)===n?'selected':''}>${n}</option>`).join('');
}
function atualizarRPNFormFMEA(){
  const form=document.getElementById('form-fmea'); if(!form)return;
  const rpn=fmeaRPN({
    gravidade:form.querySelector('[name="gravidade"]')?.value,
    ocorrencia:form.querySelector('[name="ocorrencia"]')?.value,
    deteccao:form.querySelector('[name="deteccao"]')?.value});
  const caixa=document.getElementById('fmea-rpn-resultado'); if(!caixa)return;
  if(!rpn){
    caixa.className='fmea-rpn-resultado';
    caixa.textContent='Responda as 3 notas (1 a 10) e o RPN sai sozinho: Gravidade × Ocorrência × Detecção.';
    return;
  }
  const c=fmeaClasseRPN(rpn);
  caixa.className='fmea-rpn-resultado rpn-'+c.classe;
  caixa.textContent=`RPN ${rpn} — risco ${c.rotulo.toLowerCase()}${c.classe==='alto'?' · atacar primeiro':''} (150+ vermelho · 80–149 amarelo · abaixo de 80 verde)`;
}
function abrirFMEA(eqId,editarId){
  const eq=lerEquipamentos().find(e=>e.id===eqId);
  if(!eq){alert('Equipamento não encontrado.');return;}
  const {linhas,resumo}=fmeaDados(eqId);
  const editando=editarId?lerFMEA().find(f=>f.id===editarId):null;
  const v=k=>escapeHtml(editando?.[k]??'');
  const listaHTML=linhas.length?linhas.map(l=>`
    <div class="fmea-item rpn-${l.classe}">
      <div class="fmea-item-texto">
        <strong>${escapeHtml(l.modo||'—')}</strong>
        ${l.efeito?`<span>${escapeHtml(l.efeito)}</span>`:''}
        ${l.causa?`<small>Causa: ${escapeHtml(l.causa)}</small>`:''}
        ${l.acao?`<small>Ação recomendada: ${escapeHtml(l.acao)}</small>`:''}
        <small>Gravidade ${l.gravidade} × Ocorrência ${l.ocorrencia} × Detecção ${l.deteccao}</small>
      </div>
      <div class="fmea-item-lado">
        <span class="fmea-rpn rpn-${l.classe}">RPN ${l.rpn}</span>
        <span class="fmea-item-acoes">
          <button type="button" class="btn btn-sm btn-outline-light" title="Editar modo de falha" onclick="abrirFMEA('${eq.id}','${l.id}')"><i class="fas fa-edit"></i></button>
          <button type="button" class="btn btn-sm btn-outline-light" title="Excluir modo de falha" onclick="excluirFMEA('${l.id}','${eq.id}')"><i class="fas fa-trash"></i></button>
        </span>
        <button type="button" class="btn btn-sm btn-outline-light" onclick="fmeaVirarPlano('${l.id}')"><i class="fas fa-calendar-check"></i> Virar plano</button>
        <button type="button" class="btn btn-sm btn-outline-light" onclick="fmeaVirarOrdem('${l.id}')"><i class="fas fa-clipboard-list"></i> Virar ordem</button>
      </div>
    </div>`).join('')
    :'<div class="ficha-linha ficha-vazia">Nenhum modo de falha cadastrado. Pense antes de quebrar: de que jeitos este equipamento pode falhar? Cadastre o primeiro abaixo.</div>';
  const corpo=`
    <div class="ficha-cabecalho">
      <span class="ficha-letra crit-${criticidadeLetraEq(eq)}" title="Criticidade ${criticidadeLetraEq(eq)}">${criticidadeLetraEq(eq)}</span>
      <div class="ficha-cab-texto">
        <strong>${escapeHtml(eq.nome||eq.tag)}</strong>
        <span>${escapeHtml(eq.tag)}${eqAreaEfetiva(eq,lerEquipamentos())?' · '+escapeHtml(eqAreaEfetiva(eq,lerEquipamentos())):''} · Criticidade ${criticidadeLetraEq(eq)}</span>
        ${resumo.total?`<small>${resumo.total} modo(s) de falha · maior RPN ${resumo.maiorRPN} · ${resumo.alto} alto(s), ${resumo.medio} médio(s), ${resumo.baixo} baixo(s)</small>`:''}
      </div>
    </div>
    <div class="fmea-lista">${listaHTML}</div>
    <h4 class="ficha-secao-titulo">${editando?'Editar modo de falha':'Novo modo de falha'}${infoIconeHTML('FMEA: liste como o equipamento pode falhar e pontue Gravidade, Ocorrência e Detecção. RPN = G × O × D: 150+ vermelho (atacar primeiro), 80–149 amarelo, abaixo de 80 verde.','FMEA')}</h4>
    <form id="form-fmea" onsubmit="salvarFMEAForm(event,'${eq.id}',${editando?`'${editando.id}'`:'null'})">
      <div class="om-form-grid">
        <div class="om-span-2"><label>Modo de falha *${infoIconeHTML('Como ele pode falhar? Ex.: rolamento trava','Modo de falha')}</label><input class="form-control" name="modo" value="${v('modo')}" required maxlength="200" placeholder="Ex.: ROLAMENTO TRAVA" onfocus="abrirSugestoesInlineFMEA('modo')" onclick="abrirSugestoesInlineFMEA('modo')" oninput="agendarSugestoesInlineFMEA('modo')">${fmeaSugestoesInlineHTML('modo')}</div>
        <div class="om-span-2"><label>Efeito da falha${infoIconeHTML('O que acontece se falhar? Ex.: compressor para, produção sem ar','Efeito da falha')}</label><input class="form-control" name="efeito" value="${v('efeito')}" maxlength="300" placeholder="Ex.: COMPRESSOR PARA, PRODUÇÃO SEM AR" onfocus="abrirSugestoesInlineFMEA('efeito')" onclick="abrirSugestoesInlineFMEA('efeito')" oninput="agendarSugestoesInlineFMEA('efeito')">${fmeaSugestoesInlineHTML('efeito')}</div>
        <div class="om-span-2"><label>Causa provável${infoIconeHTML('Por que isso acontece? Ex.: falta de lubrificação','Causa provável')}</label><input class="form-control" name="causa" value="${v('causa')}" maxlength="300" placeholder="Ex.: FALTA DE LUBRIFICAÇÃO" onfocus="abrirSugestoesInlineFMEA('causa')" onclick="abrirSugestoesInlineFMEA('causa')" oninput="agendarSugestoesInlineFMEA('causa')">${fmeaSugestoesInlineHTML('causa')}</div>
        <div class="om-span-2"><label>Ação recomendada${infoIconeHTML('O que fazer para evitar ou perceber antes? Pode virar plano ou ordem depois, pelo botão.','Ação recomendada')}</label><input class="form-control" name="acao" value="${v('acao')}" maxlength="300" placeholder="Ex.: INSPECIONAR E LUBRIFICAR TODO MÊS" onfocus="abrirSugestoesInlineFMEA('acao')" onclick="abrirSugestoesInlineFMEA('acao')" oninput="agendarSugestoesInlineFMEA('acao')">${fmeaSugestoesInlineHTML('acao')}</div>
        ${FMEA_AJUDAS.map(([k,titulo,ajuda])=>`<div><label>${titulo} (1 a 10) *${infoIconeHTML(ajuda,titulo)}</label><select class="form-control" name="${k}" required onfocus="abrirSugestoesInlineFMEA('${k}')" onclick="abrirSugestoesInlineFMEA('${k}')" onchange="atualizarRPNFormFMEA();mostrarSugestoesInlineFMEA('${k}')">${fmeaOpcoesNota(editando?.[k])}</select>${fmeaSugestoesInlineHTML(k)}</div>`).join('')}
      </div>
      ${assistenteSugestoesFMEAHTML(eq)}
      <div id="fmea-rpn-resultado" class="fmea-rpn-resultado"></div>
      <div class="om-actions">
        <button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> ${editando?'Salvar modo de falha':'Adicionar modo de falha'}</button>
        ${editando?`<button class="btn btn-outline-light" type="button" onclick="abrirFMEA('${eq.id}')">Cancelar edição</button>`:''}
      </div>
    </form>
    <div class="ficha-acoes">
      <button type="button" class="btn btn-primary" onclick="baixarFMEAExcel('${eq.id}')"><i class="fas fa-file-excel"></i> Baixar FMEA (Excel)</button>
      <button type="button" class="btn btn-outline-light" onclick="baixarFMEAPDF('${eq.id}')"><i class="fas fa-file-pdf"></i> Baixar FMEA (PDF)</button>
    </div>
`;
  abrirVisualizacaoRapida('FMEA do equipamento','fa-triangle-exclamation',corpo,
    `<button type="button" class="btn btn-sm btn-outline-light" onclick="abrirFichaTecnica('${eq.id}')"><i class="fas fa-id-card"></i> Ficha técnica</button>`);
  atualizarRPNFormFMEA();
  if(editando)document.querySelector('#form-fmea [name="modo"]')?.focus({preventScroll:true});
}
function salvarFMEAForm(event,eqId,id){
  event.preventDefault();
  const eq=lerEquipamentos().find(e=>e.id===eqId);
  if(!eq){alert('Equipamento não encontrado.');return;}
  const dados=Object.fromEntries(new FormData(event.target).entries());
  ['modo','efeito','causa','acao'].forEach(k=>{dados[k]=maiusculasTexto(String(dados[k]||'').trim());});
  dados.gravidade=fmeaNotaValida(dados.gravidade);
  dados.ocorrencia=fmeaNotaValida(dados.ocorrencia);
  dados.deteccao=fmeaNotaValida(dados.deteccao);
  if(!dados.modo){alert('Informe o modo de falha: como o equipamento pode falhar.');return;}
  if(!dados.gravidade||!dados.ocorrencia||!dados.deteccao){
    alert('Responda as 3 notas de 1 a 10: Gravidade, Ocorrência e Detecção. É a multiplicação delas que dá o RPN.');return;
  }
  const lista=lerFMEA();
  const agora=new Date().toISOString();
  if(id){
    const i=lista.findIndex(f=>f.id===id);
    if(i<0){alert('Modo de falha não encontrado.');return;}
    lista[i]={...lista[i],...dados,equipamentoId:eq.id,tag:eq.tag,equipamento:eq.nome||'',atualizadaEm:agora};
  }else{
    lista.unshift({id:`fmea_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      equipamentoId:eq.id,tag:eq.tag,equipamento:eq.nome||'',...dados,criadaEm:agora,atualizadaEm:agora});
  }
  if(salvarFMEA(lista)){abrirFMEA(eqId);renderizarAnaliseFMEALista();if(document.getElementById('an-filtro-tipo')?.value==='fmea')renderizarAnalises();}
}
function excluirFMEA(id,eqId){
  const f=lerFMEA().find(x=>x.id===id);
  if(!f)return;
  if(!confirm(`Excluir o modo de falha “${f.modo||''}” (RPN ${fmeaRPN(f)}) do FMEA?`))return;
  if(salvarFMEA(lerFMEA().filter(x=>x.id!==id))){abrirFMEA(eqId);renderizarAnaliseFMEALista();if(document.getElementById('an-filtro-tipo')?.value==='fmea')renderizarAnalises();}
}
function fmeaRegistroEEquipamento(id){
  const f=lerFMEA().find(x=>x.id===id);
  if(!f)return null;
  const eq=eqDoRegistro(f,lerEquipamentos());
  return {f,eq,rpn:fmeaRPN(f)};
}
// Ação recomendada vira plano/ordem só pelo botão (manual, nada
// automático): abre o formulário já preenchido para o PCM conferir,
// completar (FT/código do plano, datas) e salvar.
function fmeaVirarPlano(id){
  const r=fmeaRegistroEEquipamento(id);
  if(!r||!r.eq){alert('Equipamento do FMEA não encontrado no cadastro.');return;}
  const {f,eq,rpn}=r;
  fecharVisualizacaoRapida();
  novoPlano();
  const form=document.getElementById('form-pl'); if(!form)return;
  const por=(nome,valor)=>{const c=form.querySelector(`[name="${nome}"]`);if(c)c.value=valor||'';};
  por('equipamento',eq.nome||eq.tag);
  por('tag',eq.tag);
  por('descricao',f.acao||f.modo||'');
  por('tarefas',[f.acao,f.modo?'MODO DE FALHA (FMEA RPN '+rpn+'): '+f.modo:'',f.causa?'CAUSA PROVÁVEL: '+f.causa:''].filter(Boolean).join('\n'));
  form.querySelector('[name="codigo"]')?.focus({preventScroll:true});
  alert(`Plano aberto a partir do FMEA (RPN ${rpn}), já preenchido com equipamento, TAG e ação recomendada. Confira, informe código, FT e unidade (Dias/Horas) e salve — nada foi criado ainda.`);
}
function fmeaVirarOrdem(id){
  const r=fmeaRegistroEEquipamento(id);
  if(!r||!r.eq){alert('Equipamento do FMEA não encontrado no cadastro.');return;}
  const {f,eq,rpn}=r;
  fecharVisualizacaoRapida();
  novaOrdemManutencao();
  const form=document.getElementById('form-om'); if(!form)return;
  const por=(nome,valor)=>{const c=form.querySelector(`[name="${nome}"]`);if(c)c.value=valor||'';};
  por('equipamento',eq.nome||eq.tag);
  por('tag',eq.tag);
  por('setor',eqAreaEfetiva(eq,lerEquipamentos()));
  por('tipo','Preventiva');
  por('plano','');
  por('prioridade',rpn>=150?'Alta':(rpn>=80?'Média':'Baixa'));
  por('solicitante','FMEA RPN '+rpn);
  por('descricao',f.acao||f.modo||'');
  por('falha',['MODO DE FALHA: '+(f.modo||''),f.efeito?'EFEITO: '+f.efeito:'',f.causa?'CAUSA PROVÁVEL: '+f.causa:''].filter(Boolean).join('\n'));
  form.querySelector('[name="descricao"]')?.focus({preventScroll:true});
  alert(`Ordem aberta a partir do FMEA (RPN ${rpn}), já preenchida com equipamento, TAG, ação recomendada e prioridade pela cor do RPN. Confira e salve — nada foi criado ainda.`);
}
const FMEA_COLUNAS=['TAG','Equipamento','Área/Setor','Criticidade','Modo de falha','Efeito da falha','Causa provável','Ação recomendada','Gravidade','Ocorrência','Detecção','RPN','Risco'];
function fmeaLinhaArray(l){
  return [l.tag,l.equipamento,l.area,l.criticidade,l.modo,l.efeito,l.causa,l.acao,l.gravidade,l.ocorrencia,l.deteccao,l.rpn,l.classeRotulo];
}
async function baixarFMEAExcel(eqId){
  const {eq,linhas,resumo}=fmeaDados(eqId||null);
  if(!linhas.length){alert(eq?'Este equipamento ainda não tem FMEA cadastrado. Cadastre um modo de falha primeiro.':'Nenhum FMEA cadastrado nos equipamentos.');return;}
  if(typeof XLSX==='undefined'){alert('Biblioteca de planilha ainda carregando. Tente de novo em instantes.');return;}
  const titulo=eq?`FMEA — ${eq.nome||eq.tag} (${eq.tag})`:'FMEA de todos os equipamentos';
  const aoa=[
    [titulo],
    [`Gerado em ${new Date().toLocaleDateString('pt-BR')} · Modos de falha: ${resumo.total} · Alto (RPN 150+): ${resumo.alto} · Médio (80–149): ${resumo.medio} · Baixo (abaixo de 80): ${resumo.baixo} · Maior RPN: ${resumo.maiorRPN}`],
    [],
    FMEA_COLUNAS,
    ...linhas.map(fmeaLinhaArray),
    [],
    ['RPN = Gravidade × Ocorrência × Detecção (notas de 1 a 10). Maior RPN = atacar primeiro. Cores: 150 ou mais vermelho (alto), 80 a 149 amarelo (médio), abaixo de 80 verde (baixo). Gravidade: se falhar, o estrago é grande? Ocorrência: acontece com frequência? Detecção: é difícil perceber antes de quebrar? (1 = percebe fácil, 10 = só percebe quando quebra).']
  ];
  const wb=XLSX.utils.book_new();
  wb.Props={Title:titulo,Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
  const ws=XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols']=[{wch:15},{wch:32},{wch:20},{wch:12},{wch:34},{wch:38},{wch:32},{wch:38},{wch:12},{wch:12},{wch:12},{wch:10},{wch:11}];
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:12}},{s:{r:1,c:0},e:{r:1,c:12}},{s:{r:aoa.length-1,c:0},e:{r:aoa.length-1,c:12}}];
  ws['!autofilter']={ref:`A4:M${4+linhas.length}`};
  ws['!freeze']={xSplit:0,ySplit:4,topLeftCell:'A5',activePane:'bottomLeft',state:'frozen'};
  ws['!sheetViews']=[{showGridLines:false}];
  ws['!printTitleRows']='1:4';
  ws.pageSetup={orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
  ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
  const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
  const cores={alto:{forte:'C0392B',clara:'FCE4E4',texto:'FFFFFF'},medio:{forte:'F1C40F',clara:'FFF6D6',texto:'1F2937'},baixo:{forte:'27AE60',clara:'E2EFDA',texto:'FFFFFF'}};
  const colsLetras='ABCDEFGHIJKLM'.split('');
  colsLetras.forEach(col=>{
    if(ws[col+'1'])ws[col+'1'].s={font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'}};
    if(ws[col+'2'])ws[col+'2'].s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'44546A'}},alignment:{vertical:'center'}};
    if(ws[col+'4'])ws[col+'4'].s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center',horizontal:'center',wrapText:true},border:borda};
  });
  ws['!rows']=[{hpt:26},{hpt:18},{hpt:6},{hpt:30}];
  linhas.forEach((l,i)=>{
    const r=5+i,cor=cores[l.classe];
    colsLetras.forEach((col,ci)=>{
      const celula=ws[col+r]; if(!celula)return;
      const ehRPN=ci===11;
      celula.s={
        font:{name:'Calibri',sz:11,bold:ehRPN||ci===0||ci===4,color:{rgb:ehRPN?cor.texto:'1F2937'}},
        fill:{fgColor:{rgb:ehRPN?cor.forte:cor.clara}},
        border:borda,
        alignment:{vertical:'center',wrapText:[1,2,4,5,6,7].includes(ci),horizontal:[1,2,4,5,6,7].includes(ci)?'left':'center'}
      };
    });
  });
  if(ws['A'+aoa.length])ws['A'+aoa.length].s={font:{name:'Calibri',sz:10,italic:true,color:{rgb:'44546A'}},alignment:{vertical:'center',wrapText:true}};
  XLSX.utils.book_append_sheet(wb,ws,'FMEA');
  const tagArquivo=eq?'-'+String(eq.tag||'equipamento').replace(/[^\w-]+/g,'-'):'-todos-equipamentos';
  await salvarPlanilhaApp(wb,`fmea${tagArquivo}.xlsx`);
}
async function baixarFMEAPDF(eqId){
  const {eq,linhas,resumo}=fmeaDados(eqId||null);
  if(!linhas.length){alert(eq?'Este equipamento ainda não tem FMEA cadastrado. Cadastre um modo de falha primeiro.':'Nenhum FMEA cadastrado nos equipamentos.');return;}
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  doc.setFontSize(16);doc.setFont(undefined,'bold');
  doc.text(eq?`FMEA — ${eq.nome||eq.tag} (${eq.tag})`:'FMEA de todos os equipamentos',14,14);
  doc.setFontSize(11);doc.setFont(undefined,'normal');
  doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')} · Modos de falha: ${resumo.total} · Alto (RPN 150+): ${resumo.alto} · Médio (80–149): ${resumo.medio} · Baixo (abaixo de 80): ${resumo.baixo} · Maior RPN: ${resumo.maiorRPN}`,14,21);
  const cores={alto:{forte:[192,57,43],clara:[252,228,228],texto:[255,255,255]},medio:{forte:[241,196,15],clara:[255,246,214],texto:[31,41,55]},baixo:{forte:[39,174,96],clara:[226,239,218],texto:[255,255,255]}};
  doc.autoTable({
    startY:25,
    head:[FMEA_COLUNAS],
    body:linhas.map(fmeaLinhaArray),
    theme:'grid',
    styles:{fontSize:7.5,cellPadding:1.5,valign:'middle'},
    headStyles:{fillColor:[30,58,95],textColor:[255,255,255],fontStyle:'bold',halign:'center'},
    columnStyles:{0:{cellWidth:17,fontStyle:'bold'},1:{cellWidth:30},2:{cellWidth:20},3:{halign:'center'},4:{cellWidth:34,fontStyle:'bold'},5:{cellWidth:36},6:{cellWidth:30},7:{cellWidth:36},8:{halign:'center'},9:{halign:'center'},10:{halign:'center'},11:{halign:'center',fontStyle:'bold'},12:{halign:'center'}},
    didParseCell(dados){
      if(dados.section!=='body')return;
      const cor=cores[linhas[dados.row.index].classe];
      if(dados.column.index===11){dados.cell.styles.fillColor=cor.forte;dados.cell.styles.textColor=cor.texto;}
      else dados.cell.styles.fillColor=cor.clara;
    }
  });
  const fimY=(doc.lastAutoTable?.finalY||25)+7;
  doc.setFontSize(9);
  doc.text('RPN = Gravidade × Ocorrência × Detecção (1 a 10). Maior RPN = atacar primeiro. 150+ vermelho (alto) · 80–149 amarelo (médio) · abaixo de 80 verde (baixo).',14,fimY);
  const tagArquivo=eq?'-'+String(eq.tag||'equipamento').replace(/[^\w-]+/g,'-'):'-todos-equipamentos';
  await salvarPdfApp(doc,`fmea${tagArquivo}.pdf`);
}

async function exportarEquipamentosCSV(){
  const lista = lerEquipamentos().slice().sort((a,b)=>String(a.tag||'').localeCompare(String(b.tag||''),'pt-BR',{numeric:true})||String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR',{numeric:true}));
  if(!lista.length){ alert('Não existem equipamentos para exportar.'); return; }
  const cols = ['tag','nome','area','paiTag','paiNome','criticidade','centroCusto','fabricanteModelo','ano','observacoes'];
  const linhaEqCSV=e=>cols.map(k=>k==='criticidade'?criticidadeLetraEq(e):(e[k] ?? ''));
  const csv = '\uFEFF' + [cols.join(';'), ...lista.map(e=>linhaEqCSV(e).map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';'))].join('\r\n');
  await salvarArquivoApp(new Blob([csvEmMaiusculas(csv)],{type:'text/csv;charset=utf-8;'}),'Equipamentos_PCM.csv');
}



// ---- FMEA dentro das Análises PCM: mesma base do FMEA dos equipamentos,
// sem duplicar dados. Escolher o equipamento aqui abre o mesmo FMEA da
// ficha/lista; salvar/excluir reflete nos dois lugares na hora.
let anFmeaEqId='';
// Todas as ferramentas de Análises PCM (5 Porquês, Espinha, 5W2H, PDCA,
// OEE e FMEA) abrem em janela suspensa na frente da tela, mesmo padrão
// aprovado em Ordens/Equipamentos: X, clique fora/Esc fecham, rolagem
// interna, fundo parado e, ao fechar/salvar, a posição e o foco da lista
// são restaurados — nada abre embaixo da lista. Os chips do assistente
// continuam dentro da janela (ouvintes delegados no documento).
let formAnaliseEstado=null;
function teclaFormAnalise(event){
  if(event.key!=='Escape')return;
  // Com outra janela por cima (FMEA do equipamento, plano/ordem a partir
  // do FMEA) ou o ℹ️ aberto, o Esc fecha só a de cima.
  if(document.getElementById('visualizacao-rapida-modal'))return;
  if(typeof infoPopupAtual!=='undefined'&&infoPopupAtual&&!infoPopupAtual.hidden)return;
  fecharFormAnalise();
}
function fecharFormAnalise(){
  const modal=document.getElementById('an-form-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaFormAnalise);
  const area=document.getElementById('an-form-area'); if(area)area.innerHTML='';
  if(formAnaliseEstado){
    document.body.style.overflow=formAnaliseEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=formAnaliseEstado;
    formAnaliseEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
function abrirJanelaAnalise(conteudoHTML){
  fecharFormAnalise();
  formAnaliseEstado={overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null};
  const modal=document.createElement('div');
  modal.id='an-form-modal';
  modal.className='item-detalhe-modal om-form-modal an-form-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','an-form-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela om-form-janela an-form-janela">${conteudoHTML}</section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharFormAnalise();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaFormAnalise);
  return modal;
}
function anFmeaEquipamentoSelecionado(){
  const tag=document.getElementById('an-fmea-tag')?.value||'';
  const nome=document.getElementById('an-fmea-equipamento')?.value||'';
  const lista=lerEquipamentos();
  const resolvido=eqResolverNaLista(nome,tag,lista);
  if(resolvido)return resolvido;
  const atual=lista.find(e=>e.id===anFmeaEqId)||null;
  // Só mantém o anterior se os campos ainda são os dele; TAG repetida
  // digitada sem nome não escolhe um dos equipamentos sozinha.
  if(atual&&eqParteIdentidade(atual.tag)===eqParteIdentidade(tag)
    &&eqParteIdentidade(atual.nome)===eqParteIdentidade(nome))return atual;
  return null;
}
function abrirAnaliseFMEA(eqId){
  if(eqId)anFmeaEqId=eqId;
  const eq=lerEquipamentos().find(e=>e.id===anFmeaEqId)||null;
  const modal=abrirJanelaAnalise(`<section class="om-form" id="an-fmea-editor"><div class="om-form-topo"><h3 id="an-form-titulo"><i class="fas fa-triangle-exclamation"></i> FMEA${infoIconeHTML('Mesmo FMEA dos equipamentos, sem duplicar: o que cadastrar ou editar aqui aparece na ficha e na lista de Equipamentos, e o que estiver lá aparece aqui. RPN = Gravidade × Ocorrência × Detecção; maior RPN, atacar primeiro.','FMEA nas Análises')}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar FMEA das Análises" title="Fechar" onclick="fecharFormAnalise()"><i class="fas fa-times"></i></button></div>
  <form id="form-an-fmea" onsubmit="event.preventDefault();anFmeaAbrirSelecionado()">
  <div class="om-form-grid">
    <div><label>Equipamento</label><input class="form-control" name="equipamento" id="an-fmea-equipamento" value="${escapeHtml(eq?.nome||'')}" maxlength="120" placeholder="Digite o nome do equipamento" onchange="anFmeaAoEscolher()"></div>
    <div><label>TAG</label><input class="form-control" name="tag" id="an-fmea-tag" value="${escapeHtml(eq?.tag||'')}" maxlength="60" placeholder="Digite a TAG" onchange="anFmeaAoEscolher()"></div>
  </div>
  <div class="om-actions">
    <button class="btn btn-primary" type="submit"><i class="fas fa-plus"></i> Novo modo de falha</button>
    <button class="btn btn-outline-light" type="button" onclick="baixarFMEAWord(anFmeaEqId||null)"><i class="fas fa-file-word"></i> Baixar Word</button>
    <button class="btn btn-outline-light" type="button" onclick="baixarFMEAExcel(anFmeaEqId||null)"><i class="fas fa-file-excel"></i> Baixar Excel</button>
    <button class="btn btn-outline-light" type="button" onclick="baixarFMEAPDF(anFmeaEqId||null)"><i class="fas fa-file-pdf"></i> Baixar PDF</button>
  </div></form>
  <div id="an-fmea-lista"></div></section>`);
  renderizarAnaliseFMEALista();
  // Sem equipamento, o teclado abre já no campo de escolha; com
  // equipamento, o foco vai para Novo modo de falha, sem abrir teclado.
  if(eq)modal.querySelector('#form-an-fmea button[type="submit"]')?.focus({preventScroll:true});
  else modal.querySelector('#an-fmea-tag')?.focus({preventScroll:true});
}
function anFmeaAoEscolher(){
  const eq=anFmeaEquipamentoSelecionado();
  anFmeaEqId=eq?eq.id:'';
  renderizarAnaliseFMEALista();
}
function anFmeaAbrirSelecionado(editarId){
  const eq=anFmeaEquipamentoSelecionado();
  if(!eq){alert(lerEquipamentos().length?'Escolha um equipamento do cadastro (digite o nome e a TAG e toque na sugestão; se a TAG repete, o nome é quem separa) para abrir o FMEA dele.':'Ainda não há equipamento cadastrado neste aparelho. Cadastre em Equipamentos (ou suba a planilha em Configurações e Importação) e depois volte aqui: o FMEA é por equipamento.');document.getElementById('an-fmea-tag')?.focus();return;}
  anFmeaEqId=eq.id;
  abrirFMEA(eq.id,editarId||undefined);
}
function anFmeaLinhaHTML(l){
  const eqId=l.equipamentoId||'';
  return `<div class="fmea-item rpn-${l.classe}">
    <div class="fmea-item-texto"><strong>${escapeHtml(l.modo||'—')}</strong>
    <span>${escapeHtml(l.equipamento||'—')}${l.tag?' · TAG '+escapeHtml(l.tag):''}${l.area?' · '+escapeHtml(l.area):''}</span>
    ${l.causa?`<small>Causa: ${escapeHtml(l.causa)}</small>`:''}
    ${l.acao?`<small>Ação recomendada: ${escapeHtml(l.acao)}</small>`:''}
    <small>Gravidade ${l.gravidade} × Ocorrência ${l.ocorrencia} × Detecção ${l.deteccao}</small></div>
    <div class="fmea-item-lado"><span class="fmea-rpn rpn-${l.classe}">RPN ${l.rpn}</span>
    <span class="fmea-item-acoes">
      <button type="button" class="btn btn-sm btn-outline-light" title="Editar modo de falha" onclick="anFmeaEditar('${l.id}','${eqId}')"><i class="fas fa-edit"></i></button>
      <button type="button" class="btn btn-sm btn-outline-light" title="Excluir modo de falha" onclick="excluirFMEA('${l.id}','${eqId}')"><i class="fas fa-trash"></i></button>
    </span>
    <button type="button" class="btn btn-sm btn-outline-light" onclick="fmeaVirarPlano('${l.id}')"><i class="fas fa-calendar-check"></i> Virar plano</button>
    <button type="button" class="btn btn-sm btn-outline-light" onclick="fmeaVirarOrdem('${l.id}')"><i class="fas fa-clipboard-list"></i> Virar ordem</button>
    </div></div>`;
}
function anFmeaEditar(id,eqId){
  const eq=lerEquipamentos().find(e=>e.id===eqId)||fmeaRegistroEEquipamento(id)?.eq;
  if(!eq){alert('Equipamento deste FMEA não está no cadastro. Recadastre a mesma TAG + Nome para editar.');return;}
  anFmeaEqId=eq.id;
  if(!document.getElementById('an-fmea-editor'))abrirAnaliseFMEA(eq.id);
  abrirFMEA(eq.id,id);
}
function renderizarAnaliseFMEALista(){
  const area=document.getElementById('an-fmea-lista'); if(!area)return;
  const eq=lerEquipamentos().find(e=>e.id===anFmeaEqId)||null;
  const {linhas,resumo}=fmeaDados(eq?eq.id:null);
  const titulo=eq?`Modos de falha de ${escapeHtml(eq.nome||eq.tag)} · TAG ${escapeHtml(eq.tag)}`:'Todos os modos de falha (maior RPN primeiro)';
  area.innerHTML=`<h4 class="ficha-secao-titulo">${titulo}</h4>
  ${resumo.total?`<p class="text-muted"><small>${resumo.total} modo(s) · maior RPN ${resumo.maiorRPN} · ${resumo.alto} alto(s), ${resumo.medio} médio(s), ${resumo.baixo} baixo(s)${linhas.length>100?' · mostrando os 100 maiores RPN (Excel/PDF/Word levam todos)':''}</small></p>`:''}
  <div class="fmea-lista">${linhas.length?linhas.slice(0,100).map(anFmeaLinhaHTML).join(''):'<div class="ficha-linha ficha-vazia">'+(lerEquipamentos().length?'Nenhum modo de falha cadastrado'+(eq?' neste equipamento':'')+'. Escolha o equipamento acima e toque em Novo modo de falha.':'Ainda não há equipamento cadastrado neste aparelho. Cadastre em Equipamentos (ou suba a planilha em Configurações e Importação) e depois volte aqui: o FMEA é por equipamento.')+'</div>'}</div>`;
}
function renderizarAnalisesFMEA(busca){
  const tbody=document.getElementById('an-tabela'); if(!tbody)return;
  const {linhas}=fmeaDados(null);
  const filtradas=linhas.filter(l=>!busca||[l.modo,l.equipamento,l.tag,l.causa,l.acao,l.efeito].some(x=>String(x||'').toLowerCase().includes(busca)));
  if(!filtradas.length){tbody.innerHTML='<tr><td colspan="6" class="om-empty">Nenhum modo de falha do FMEA encontrado. Toque em FMEA em Nova análise para cadastrar.</td></tr>';return;}
  renderizarLinhasEmLotes(tbody,filtradas,l=>`<tr>
    <td><strong>${escapeHtml(l.modo||'—')}</strong>${l.causa?`<br><small class="text-muted">Causa: ${escapeHtml(l.causa)}</small>`:''}</td>
    <td><span class="an-tipo">FMEA</span></td>
    <td>${escapeHtml(l.equipamento||'—')}${l.tag?`<br><small class="text-muted">TAG ${escapeHtml(l.tag)}</small>`:''}</td>
    <td><span class="fmea-rpn rpn-${l.classe}">RPN ${l.rpn}</span><br><small class="text-muted">G ${l.gravidade} × O ${l.ocorrencia} × D ${l.deteccao}</small></td>
    <td><span class="an-status ${l.classe==='alto'?'Aberta':(l.classe==='medio'?'revisao':'concluida')}">Risco ${escapeHtml(l.classeRotulo.toLowerCase())}</span></td>
    <td><button class="om-icon-btn" title="Abrir FMEA do equipamento" onclick="abrirAnaliseFMEA('${l.equipamentoId}')"><i class="fas fa-eye"></i></button><button class="om-icon-btn" title="Baixar Word do equipamento" onclick="baixarFMEAWord('${l.equipamentoId}')"><i class="fas fa-file-word"></i></button><button class="om-icon-btn" title="Editar" onclick="anFmeaEditar('${l.id}','${l.equipamentoId}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirFMEA('${l.id}','${l.equipamentoId}')"><i class="fas fa-trash"></i></button></td></tr>`);
}
async function baixarFMEAWord(eqId){
  const {eq,linhas,resumo}=fmeaDados(eqId||null);
  if(!linhas.length){alert(eq?'Este equipamento ainda não tem FMEA cadastrado. Cadastre um modo de falha primeiro.':'Nenhum FMEA cadastrado nos equipamentos.');return;}
  const titulo=eq?`FMEA — ${eq.nome||eq.tag} (${eq.tag})`:'FMEA de todos os equipamentos';
  const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${escapeHtml(titulo)}</title><style>body{font-family:Calibri,Arial,sans-serif;text-transform:uppercase;color:#111827;font-size:11pt}h1{color:#172554;font-size:18pt}h2{color:#172554;font-size:13pt}</style></head><body>
  <h1>${escapeHtml(titulo)}</h1>
  <p>Modos de falha: ${resumo.total} · Alto (RPN 150+): ${resumo.alto} · Médio (80–149): ${resumo.medio} · Baixo (abaixo de 80): ${resumo.baixo} · Maior RPN: ${resumo.maiorRPN}</p>
  ${anWordTabela(FMEA_COLUNAS,linhas.map(fmeaLinhaArray))}
  <p>RPN = Gravidade × Ocorrência × Detecção (notas de 1 a 10). Maior RPN = atacar primeiro.</p></body></html>`;
  const tagArquivo=eq?'-'+String(eq.tag||'equipamento').replace(/[^\w-]+/g,'-'):'-todos-equipamentos';
  await salvarArquivoApp(new Blob(['\ufeff'+html],{type:'application/msword;charset=utf-8;'}),`fmea${tagArquivo}.doc`);
}

// ==================== TÉCNICOS (CADASTRO DA EQUIPE) ====================
// Base da equipe: alimenta as sugestões de responsável/executante na ordem
// (texto livre antigo continua valendo) e a sugestão de quantidade de
// técnicos por equipe na Programação Semanal, sem sobrescrever o ajuste
// manual de um dia (férias/afastamento).
function chaveTecnicos(){ return `pcm_tecnicos_${usuarioAtual}`; }
function lerTecnicos(){ return lerListaLocalStorage(chaveTecnicos()); }
function salvarTecnicos(lista){ const ok=salvarLocalStorage(chaveTecnicos(), lista); if(ok)marcarDadosAlterados('tecnicos'); return ok; }
function tecnicoAtivo(t){ return t && t.ativo!==false; }
function tecnicosAtivos(){ return lerTecnicos().filter(tecnicoAtivo); }
function tecnicosAtivosPorEquipe(equipe){
  return tecnicosAtivos().filter(t=>equipeValidaPlano(t.equipe)===equipe).length;
}
function rotuloTecnico(t){
  return [t.nome,t.chapa?'chapa '+t.chapa:'',equipeValidaPlano(t.equipe)].filter(Boolean).join(' · ');
}
function acharTecnicoPorTexto(texto,chapa){
  const nomeN=normalizarTextoEq(texto), chapaN=normalizarTextoEq(chapa);
  const lista=lerTecnicos();
  if(chapaN){ const porChapa=lista.find(t=>normalizarTextoEq(t.chapa)===chapaN); if(porChapa)return porChapa; }
  if(!nomeN) return null;
  return lista.find(t=>normalizarTextoEq(t.nome)===nomeN||normalizarTextoEq(rotuloTecnico(t))===nomeN)||null;
}
function ordensDoTecnico(t){
  const nomeN=normalizarTextoEq(t.nome), chapaN=normalizarTextoEq(t.chapa);
  return ordensNoPeriodo(lerOrdens()).filter(o=>
    (t.id&&(o.tecnicoId===t.id||o.responsavelTecnicoId===t.id))||
    (chapaN&&(normalizarTextoEq(o.tecnicoChapa)===chapaN||normalizarTextoEq(o.responsavelChapa)===chapaN))||
    (nomeN&&(normalizarTextoEq(o.tecnicoNome)===nomeN||normalizarTextoEq(o.responsavel)===nomeN)));
}
function renderizarTecnicos(){
  const lista=lerTecnicos();
  const busca=normalizarTextoEq(document.getElementById('tec-busca')?.value||'');
  const equipeFiltro=document.getElementById('tec-filtro-equipe')?.value||'';
  const ativoFiltro=document.getElementById('tec-filtro-ativo')?.value||'';
  const setTxt=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  setTxt('tec-total',lista.length);
  setTxt('tec-ativos-mecanica',tecnicosAtivosPorEquipe('Mecânica'));
  setTxt('tec-ativos-eletrica',tecnicosAtivosPorEquipe('Elétrica'));
  setTxt('tec-inativos',lista.filter(t=>!tecnicoAtivo(t)).length);
  const filtrados=lista
    .filter(t=>(!equipeFiltro||equipeValidaPlano(t.equipe)===equipeFiltro)
      &&(!ativoFiltro||(ativoFiltro==='ativos'?tecnicoAtivo(t):!tecnicoAtivo(t)))
      &&(!busca||[t.nome,t.chapa,t.equipe,t.funcao,t.turno,t.telefone].some(x=>normalizarTextoEq(x).includes(busca))))
    .sort((a,b)=>(equipeValidaPlano(a.equipe).localeCompare(equipeValidaPlano(b.equipe),'pt-BR'))||String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR'));
  const tbody=document.getElementById('tec-tabela');
  if(!tbody)return;
  if(!filtrados.length){
    tbody.innerHTML=`<tr><td colspan="8" class="om-empty">${lista.length?'Nenhum técnico encontrado para os filtros selecionados.':'Nenhum técnico cadastrado. Clique em “Novo técnico” — o cadastro de técnicos é só aqui no app.'}</td></tr>`;
    return;
  }
  renderizarLinhasEmLotes(tbody, filtrados, t=>`<tr>
    <td><strong>${escapeHtml(t.nome||'—')}</strong></td>
    <td>${escapeHtml(t.chapa||'—')}</td>
    <td><span class="pl-equipe ${escapeHtml(equipeValidaPlano(t.equipe))}">${escapeHtml(equipeValidaPlano(t.equipe))}</span></td>
    <td>${escapeHtml(t.funcao||'—')}</td>
    <td>${escapeHtml(t.turno||'—')}</td>
    <td>${escapeHtml(t.telefone||'—')}</td>
    <td><span class="tec-status ${tecnicoAtivo(t)?'ativo':'inativo'}">${tecnicoAtivo(t)?'Ativo':'Inativo'}</span></td>
    <td><button class="om-icon-btn" title="Visualização rápida" onclick="verTecnicoRapido('${t.id}')"><i class="fas fa-eye"></i></button><button class="om-icon-btn" title="Editar" onclick="novoTecnico('${t.id}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirTecnico('${t.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`);
}
// Formulário do técnico em janela suspensa na frente da lista
// (editar e novo técnico), mesmo padrão de Ordens/Planos/Equipamentos:
// modal com X, clique fora/Esc fecham, rolagem interna e, ao
// fechar/salvar, a posição e o foco da lista são restaurados.
let formTecnicoEstado=null;
function teclaFormTecnico(event){ if(event.key==='Escape')fecharFormTecnico(); }
function fecharFormTecnico(){
  const modal=document.getElementById('tec-form-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaFormTecnico);
  const area=document.getElementById('tec-form-area'); if(area)area.innerHTML='';
  if(formTecnicoEstado){
    document.body.style.overflow=formTecnicoEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=formTecnicoEstado;
    formTecnicoEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
function novoTecnico(id=null){
  fecharFormTecnico();
  const atual=id?lerTecnicos().find(t=>t.id===id):null;
  const v=(k)=>escapeHtml(atual?.[k]??'');
  formTecnicoEstado={overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null};
  const modal=document.createElement('div');
  modal.id='tec-form-modal';
  modal.className='item-detalhe-modal om-form-modal tec-form-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','tec-form-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela om-form-janela tec-form-janela"><section class="om-form" id="tec-editor"><div class="om-form-topo"><h3 id="tec-form-titulo"><i class="fas fa-users"></i> ${atual?'Editar técnico':'Novo técnico'}${atual&&atual.nome?' · '+escapeHtml(atual.nome):''}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar formulário do técnico" title="Fechar" onclick="fecharFormTecnico()"><i class="fas fa-times"></i></button></div>
  <form id="form-tec" onsubmit="salvarTecnico(event, ${atual?`'${atual.id}'`:'null'})"><div class="om-form-grid">
  <div class="om-span-2"><label>Nome *</label><input class="form-control" name="nome" value="${v('nome')}" required maxlength="120" placeholder="Ex.: João da Silva"></div>
  <div><label>Chapa / matrícula</label><input class="form-control" name="chapa" value="${v('chapa')}" maxlength="40" placeholder="Ex.: 12345"></div>
  <div><label>Equipe</label><select class="form-control" name="equipe">${['Mecânica','Elétrica'].map(x=>`<option ${equipeValidaPlano(atual?.equipe)===x?'selected':''}>${x}</option>`).join('')}</select></div>
  <div><label>Função</label><input class="form-control" name="funcao" value="${v('funcao')}" maxlength="100" placeholder="Ex.: Mecânico de manutenção"></div>
  <div><label>Turno</label><input class="form-control" name="turno" value="${v('turno')}" maxlength="60" placeholder="Ex.: Administrativo, Turno A..."></div>
  <div><label>Telefone</label><input class="form-control" name="telefone" value="${v('telefone')}" maxlength="40" placeholder="Opcional"></div>
  <div><label>Situação</label><label class="om-assinatura-check"><input type="checkbox" name="ativo" ${(!atual||tecnicoAtivo(atual))?'checked':''}> Ativo (entra nas sugestões da ordem e na contagem da Programação)</label></div>
  <div class="om-span-2"><label>Observações</label><textarea class="form-control" name="observacoes" maxlength="1000" placeholder="Especialidade, NR, restrições...">${v('observacoes')}</textarea></div>
  </div><div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Salvar técnico</button><button class="btn btn-outline-light" type="button" onclick="fecharFormTecnico()">Cancelar</button></div></form></section></section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharFormTecnico();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaFormTecnico);
  modal.querySelector('input[name="nome"]')?.focus({preventScroll:true});
}
function salvarTecnico(event,id){
  event.preventDefault();
  const dados=Object.fromEntries(new FormData(event.target).entries());
  dados.nome=String(dados.nome||'').trim();
  if(!dados.nome){alert('Informe o nome do técnico.');return;}
  ['chapa','funcao','turno','telefone','observacoes'].forEach(k=>{dados[k]=String(dados[k]||'').trim();});
  dados.equipe=equipeValidaPlano(dados.equipe);
  dados.ativo=dados.ativo==='on';
  const lista=lerTecnicos();
  if(dados.chapa){
    const duplicado=lista.find(t=>normalizarTextoEq(t.chapa)===normalizarTextoEq(dados.chapa)&&t.id!==id);
    if(duplicado){alert(`Já existe o técnico ${duplicado.nome} com a chapa “${duplicado.chapa}”. A chapa precisa ser única.`);return;}
  }
  const agora=new Date().toISOString();
  if(id){
    const i=lista.findIndex(t=>t.id===id);
    if(i<0){alert('Técnico não encontrado.');return;}
    lista[i]={...lista[i],...dados,atualizadaEm:agora};
  }else{
    lista.unshift({id:`tec_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,...dados,criadaEm:agora,atualizadaEm:agora});
  }
  if(salvarTecnicos(lista)){fecharFormTecnico();renderizarTecnicos();alert(id?'Técnico atualizado com sucesso.':'Técnico cadastrado com sucesso.');}
}
function excluirTecnico(id){
  const t=lerTecnicos().find(x=>x.id===id);
  if(!t)return;
  const n=ordensDoTecnico(t).length;
  const aviso=n?`\n\nEle aparece em ${n} ordem(ns) — as ordens NÃO serão alteradas, só o cadastro.`:'';
  if(!confirm(`Excluir o técnico ${t.nome}${t.chapa?' (chapa '+t.chapa+')':''}?${aviso}`))return;
  if(salvarTecnicos(lerTecnicos().filter(x=>x.id!==id))){fecharFormTecnico();renderizarTecnicos();}
}
function verTecnicoRapido(id){
  const t=lerTecnicos().find(x=>x.id===id);
  if(!t)return;
  const ordens=ordensDoTecnico(t);
  const abertas=ordens.filter(o=>!['Concluída','Encerrada','Cancelada'].includes(o.status)).length;
  const corpo=`
    ${vrGrade([
      ['Nome',vrTexto(t.nome)],
      ['Chapa / matrícula',vrTexto(t.chapa)],
      ['Equipe',`<span class="pl-equipe ${escapeHtml(equipeValidaPlano(t.equipe))}">${escapeHtml(equipeValidaPlano(t.equipe))}</span>`],
      ['Função',vrTexto(t.funcao)],
      ['Turno',vrTexto(t.turno)],
      ['Telefone',vrTexto(t.telefone)],
      ['Situação',`<span class="tec-status ${tecnicoAtivo(t)?'ativo':'inativo'}">${tecnicoAtivo(t)?'Ativo':'Inativo'}</span>`],
      ['Ordens ligadas',escapeHtml(ordens.length)],
      ['Ordens abertas',escapeHtml(abertas)]
    ])}
    ${vrSecao('Observações',t.observacoes?`<p class="vr-texto">${escapeHtml(t.observacoes)}</p>`:'')}
    ${ordens.length?vrSecao('Ordens recentes',`<ul class="vr-lista">${ordens.slice().sort((a,b)=>String(b.dataAbertura||'').localeCompare(String(a.dataAbertura||''))).slice(0,5).map(o=>`<li><strong>${escapeHtml(o.numero||'—')}</strong>${o.numeroExterno?' · Nº externo: '+escapeHtml(o.numeroExterno):''} — ${escapeHtml(o.descricao||o.tipo||'')} · ${escapeHtml(o.status||'')}</li>`).join('')}</ul>`):''}`;
  abrirVisualizacaoRapida(`${escapeHtml(t.nome||'Técnico')}${t.chapa?' · chapa '+escapeHtml(t.chapa):''}`,'fa-users',corpo,vrBotaoEditar('tecnico',t.id));
}
async function exportarTecnicosCSV(){
  const lista=lerTecnicos().slice().sort((a,b)=>String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR'));
  if(!lista.length){alert('Não existem técnicos para exportar.');return;}
  const cols=['nome','chapa','equipe','funcao','turno','telefone','ativo','observacoes'];
  const csv='﻿'+[cols.join(';'),...lista.map(t=>cols.map(k=>'"'+String(k==='ativo'?(tecnicoAtivo(t)?'sim':'nao'):(t[k]??'')).replace(/"/g,'""')+'"').join(';'))].join('\r\n');
  await salvarArquivoApp(new Blob([csvEmMaiusculas(csv)],{type:'text/csv;charset=utf-8;'}),'Tecnicos_PCM.csv');
}
// Sugestões do cadastro no formulário da ordem (datalist; texto livre vale).
// Nome e chapa são campos separados: escolher pelo nome preenche a chapa,
// escolher pela chapa preenche o nome — vale para responsável e executante.
function datalistTecnicosOrdem(){
  const ativos=tecnicosAtivos().slice().sort((a,b)=>String(a.nome||'').localeCompare(String(b.nome||''),'pt-BR'));
  const nomes=`<datalist id="om-tecnicos-sugestoes">${ativos.map(t=>`<option value="${escapeHtml(t.nome)}" label="${escapeHtml(rotuloTecnico(t))}"></option>`).join('')}</datalist>`;
  const chapas=`<datalist id="om-tecnicos-chapas">${ativos.filter(t=>t.chapa).map(t=>`<option value="${escapeHtml(t.chapa)}" label="${escapeHtml(rotuloTecnico(t))}"></option>`).join('')}</datalist>`;
  return nomes+chapas;
}
// Assinatura sempre nesta sequência: chapa primeiro, depois o nome.
function assinaturaChapaNome(chapa,nome){
  const c=String(chapa||'').trim(), n=String(nome||'').trim();
  if(c&&n) return `${c} - ${n}`;
  return c||n;
}
function assinaturaOrdemTexto(o){
  const t=o?.tecnicoId?lerTecnicos().find(x=>x.id===o.tecnicoId):null;
  const texto=assinaturaChapaNome(o?.tecnicoChapa||t?.chapa,o?.tecnicoNome||t?.nome);
  return texto||String(o?.assinaturaExecutante||'').trim();
}
function atualizarAssinaturaExecutanteOrdem(forcar){
  const form=document.getElementById('form-om');
  if(!form) return;
  const nome=form.querySelector('[name="tecnicoNome"]')?.value||'';
  const chapa=form.querySelector('[name="tecnicoChapa"]')?.value||'';
  const assinatura=form.querySelector('[name="assinaturaExecutante"]');
  if(!assinatura) return;
  const texto=assinaturaChapaNome(chapa,nome);
  if(!texto) return;
  if(forcar||!assinatura.value.trim()||assinatura.dataset.assinaturaAutomatica==='1'
     ||normalizarTextoEq(assinatura.value)===normalizarTextoEq(nome)){
    assinatura.value=texto;
    assinatura.dataset.assinaturaAutomatica='1';
  }
}
function limparChapaSeDeOutroTecnico(nome,chapaEl){
  // Nome trocado à mão: chapa que era de outro técnico do cadastro sai,
  // para não gravar nome de um com chapa de outro. Chapa digitada à mão
  // (fora do cadastro) fica.
  if(!chapaEl||!chapaEl.value.trim()) return;
  const porChapa=acharTecnicoPorTexto('',chapaEl.value);
  if(porChapa&&normalizarTextoEq(porChapa.nome)!==normalizarTextoEq(nome)) chapaEl.value='';
}
function preencherTecnicoOrdem(valor){
  const t=acharTecnicoPorTexto(valor,'');
  const form=document.getElementById('form-om');
  if(!form)return;
  const idEl=form.querySelector('[name="tecnicoId"]');
  if(idEl)idEl.value=t?t.id:'';
  const nomeEl=form.querySelector('[name="tecnicoNome"]');
  const chapaEl=form.querySelector('[name="tecnicoChapa"]');
  if(t){
    if(nomeEl)nomeEl.value=t.nome;
    if(chapaEl)chapaEl.value=t.chapa||'';
    atualizarAssinaturaExecutanteOrdem(true);
  }else{
    limparChapaSeDeOutroTecnico(valor,chapaEl);
    atualizarAssinaturaExecutanteOrdem(false);
  }
}
function preencherTecnicoPorChapaOrdem(valor){
  const t=acharTecnicoPorTexto('',valor);
  const form=document.getElementById('form-om');
  if(!form)return;
  const idEl=form.querySelector('[name="tecnicoId"]');
  if(idEl)idEl.value=t?t.id:'';
  if(t){
    const nomeEl=form.querySelector('[name="tecnicoNome"]');
    const chapaEl=form.querySelector('[name="tecnicoChapa"]');
    if(nomeEl)nomeEl.value=t.nome;
    if(chapaEl)chapaEl.value=t.chapa||'';
    atualizarAssinaturaExecutanteOrdem(true);
  }else atualizarAssinaturaExecutanteOrdem(false);
}
function preencherResponsavelOrdem(valor){
  const t=acharTecnicoPorTexto(valor,'');
  const form=document.getElementById('form-om');
  if(!form)return;
  const idEl=form.querySelector('[name="responsavelTecnicoId"]');
  if(idEl)idEl.value=t?t.id:'';
  const nomeEl=form.querySelector('[name="responsavel"]');
  const chapaEl=form.querySelector('[name="responsavelChapa"]');
  if(t){
    if(nomeEl)nomeEl.value=t.nome;
    if(chapaEl)chapaEl.value=t.chapa||'';
  }else limparChapaSeDeOutroTecnico(valor,chapaEl);
}
function preencherResponsavelPorChapaOrdem(valor){
  const t=acharTecnicoPorTexto('',valor);
  const form=document.getElementById('form-om');
  if(!form)return;
  const idEl=form.querySelector('[name="responsavelTecnicoId"]');
  if(idEl)idEl.value=t?t.id:'';
  if(t){
    const nomeEl=form.querySelector('[name="responsavel"]');
    const chapaEl=form.querySelector('[name="responsavelChapa"]');
    if(nomeEl)nomeEl.value=t.nome;
    if(chapaEl)chapaEl.value=t.chapa||'';
  }
}
function responsavelChapaOrdem(o){
  if(String(o?.responsavelChapa||'').trim()) return String(o.responsavelChapa).trim();
  const t=o?.responsavelTecnicoId?lerTecnicos().find(x=>x.id===o.responsavelTecnicoId):acharTecnicoPorTexto(o?.responsavel||'','');
  return t?.chapa||'';
}
function responsavelOrdemTexto(o){
  // Identificação da folha e visualização rápida: responsável só pelo
  // nome (ou pela equipe), sem repetir a chapa — nome e chapa duplicados
  // na folha dão não conformidade. A chapa do responsável continua nos
  // campos próprios do formulário/CSV; no rodapé da folha vai só a
  // assinatura do técnico, com o nome dele impresso.
  const resp=String(o?.responsavel||'').trim();
  return resp||responsavelChapaOrdem(o);
}

// ==================== PLANOS DE MANUTENÇÃO ====================
// Plano preventivo: FT em dias (próxima data = última + FT) ou em
// horas de horímetro (próximo horímetro = última leitura + FT).
// O plano gera a ordem preventiva; ao concluir a ordem gerada, a data da
// última manutenção do plano anda para a data de conclusão.
function chavePlanos(){ return `pcm_planos_${usuarioAtual}`; }
// Plano obsoleto: continua cadastrado/buscável como histórico, mas não
// gera ordem nem entra no planejamento. Davidson marca na planilha
// escrevendo OBSOLETO na coluna Peças necessárias; o app migra esse
// marcador para o campo próprio statusPlano (Ativo/Obsoleto), sem
// perder peças reais escritas junto. Também aceita PLANO OBSOLETO e
// INATIVO/PLANO INATIVO, sozinhos ou separados das peças por linha/|.
function statusPlanoValido(v){
  const n=normalizarTextoEq(v).replace(/[^a-z0-9]+/g,' ').trim();
  if(['obsoleto','plano obsoleto','inativo','plano inativo','desativado','plano desativado'].includes(n))return 'Obsoleto';
  if(['ativo','plano ativo'].includes(n))return 'Ativo';
  return '';
}
function extrairMarcadorObsoletoPecas(texto){
  let obsoleto=false; const pecas=[];
  String(texto||'').split(/[|\r\n]+/).forEach(parte=>{
    let seg=parte.trim(); if(!seg)return;
    const n=normalizarTextoEq(seg).replace(/[^a-z0-9]+/g,' ').trim();
    if(['obsoleto','plano obsoleto','inativo','plano inativo'].includes(n)){obsoleto=true;return;}
    const m=seg.match(/^(?:plano\s+)?(?:obsoleto|inativo)\s*[-:;,/]\s*(.+)$/i)
      ||seg.match(/^(.+?)\s*[-:;,/]\s*(?:plano\s+)?(?:obsoleto|inativo)$/i);
    if(m){obsoleto=true;seg=m[1].trim();if(!seg||/^\d+(?:[.,]\d+)?$/.test(seg))return;}
    pecas.push(seg);
  });
  return {obsoleto,pecas:pecas.join('\n')};
}

// FT em horas (equipamento móvel/horímetro): unidade própria do plano.
// Dias continua sendo o padrão; Horas nunca é convertido para data.
function numeroHorimetro(v){
  if(v===null||v===undefined||v==='')return null;
  if(typeof v==='number')return Number.isFinite(v)?v:null;
  let t=String(v).trim().replace(/\s*(?:h|horas?|horimetro|horímetro)\s*$/i,'').replace(/\s/g,'');
  if(!t)return null;
  if(t.includes(',')&&t.includes('.'))t=t.replace(/\./g,'').replace(',','.');
  else t=t.replace(',','.');
  const n=Number(t); return Number.isFinite(n)?n:null;
}
function fmtHorimetro(v){
  const n=numeroHorimetro(v); if(n===null)return '—';
  return n.toLocaleString('pt-BR',{maximumFractionDigits:2});
}
function ftUnidadeValida(v){
  const n=normalizarTextoEq(v).replace(/[^a-z]+/g,' ').trim();
  if(['horas','hora','h','horimetro','horimetros'].includes(n))return 'Horas';
  if(['dias','dia','d'].includes(n))return 'Dias';
  return '';
}
function detectarFtHorasDescricao(descricao){
  const texto=normalizarTextoEq(descricao);
  const m=texto.match(/(?:^|[^0-9])(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)\s*(?:horas?|h)\b/);
  return m?numeroHorimetro(m[1]):null;
}
function normalizarPlanoFt(p){
  if(!p||typeof p!=='object')return p;
  let ft=numeroHorimetro(p.ft);
  let unidade=ftUnidadeValida(p.ftUnidade||p.unidadeFt||p.unidadeFT||p.ft_unidade);
  const detectado=detectarFtHorasDescricao(p.descricao);
  // Descrição "250 HORAS" manda quando o FT é esse valor ou veio vazio;
  // unidade explícita na planilha/cadastro sempre vence a detecção.
  if(!unidade&&detectado!==null&&(ft===null||ft===detectado)){unidade='Horas';if(ft===null)ft=detectado;}
  if(!unidade)unidade='Dias';
  const ultimaHorimetro=numeroHorimetro(p.ultimaHorimetro??p.horimetroUltima??p.ultimoHorimetro);
  const horimetroAtual=numeroHorimetro(p.horimetroAtual);
  const igual=p.ftUnidade===unidade&&(ft===null?(p.ft===null||p.ft===undefined||p.ft===''):Number(p.ft)===ft)
    &&(ultimaHorimetro===null?(p.ultimaHorimetro===null||p.ultimaHorimetro===undefined||p.ultimaHorimetro===''):Number(p.ultimaHorimetro)===ultimaHorimetro)
    &&(horimetroAtual===null?(p.horimetroAtual===null||p.horimetroAtual===undefined||p.horimetroAtual===''):Number(p.horimetroAtual)===horimetroAtual)
    &&!('unidadeFt' in p)&&!('unidadeFT' in p)&&!('ft_unidade' in p)&&!('horimetroUltima' in p)&&!('ultimoHorimetro' in p);
  if(igual)return p;
  const saida={...p,ft:ft===null?'':ft,ftUnidade:unidade,
    ultimaHorimetro:ultimaHorimetro===null?'':ultimaHorimetro,
    horimetroAtual:horimetroAtual===null?'':horimetroAtual};
  delete saida.unidadeFt; delete saida.unidadeFT; delete saida.ft_unidade;
  delete saida.horimetroUltima; delete saida.ultimoHorimetro;
  return saida;
}
function planoEhHoras(p){ return ftUnidadeValida(normalizarPlanoFt(p)?.ftUnidade)==='Horas'; }
function planoTextoFt(p){
  const n=normalizarPlanoFt(p); const ft=numeroHorimetro(n?.ft);
  if(ft===null||ft<=0)return '—';
  return planoEhHoras(n)?fmtHorimetro(ft)+' horas':fmtHorimetro(ft)+' dia'+(ft===1?'':'s');
}
function planoHorimetroInfo(plano,equipamentos){
  const p=normalizarPlanoFt(plano); const ft=numeroHorimetro(p?.ft);
  const ultima=numeroHorimetro(p?.ultimaHorimetro);
  let atual=numeroHorimetro(p?.horimetroAtual);
  if(atual===null){
    try{
      const eq=eqResolverNaLista(p?.equipamento,p?.tag,equipamentos||lerEquipamentos());
      atual=numeroHorimetro(eq?.horimetroAtual);
    }catch(e){}
  }
  const proximo=(ultima!==null&&ft!==null&&ft>0)?ultima+ft:null;
  const restantes=(proximo!==null&&atual!==null)?proximo-atual:null;
  return {ft,ultima,atual,proximo,restantes};
}
function planoCicloChave(plano){
  if(planoEhHoras(plano)){
    const info=planoHorimetroInfo(plano);
    return info.proximo!==null?'H:'+info.proximo:'';
  }
  const proxima=planoProximaData(plano);
  return proxima?dataLocalISO(proxima):'';
}
function normalizarPlanoObsoleto(p){
  if(!p||typeof p!=='object')return p;
  p=normalizarPlanoFt(p);
  const marcador=extrairMarcadorObsoletoPecas(p.pecasNecessarias);
  const statusPlano=marcador.obsoleto?'Obsoleto':(statusPlanoValido(p.statusPlano||p.situacaoPlano||p.status)||'Ativo');
  if(p.statusPlano===statusPlano&&String(p.pecasNecessarias||'')===marcador.pecas&&!('status' in p)&&!('situacaoPlano' in p))return p;
  const saida={...p,statusPlano,pecasNecessarias:marcador.pecas};
  delete saida.status; delete saida.situacaoPlano;
  return saida;
}
function planoObsoleto(p){
  return !!p&&(statusPlanoValido(p.statusPlano||p.situacaoPlano||p.status)==='Obsoleto'
    ||extrairMarcadorObsoletoPecas(p.pecasNecessarias).obsoleto);
}
function planoAtivo(p){ return !!p&&!planoObsoleto(p); }
// Busca da tela Planos: obsoleto é achado pelo nome que a pessoa digita,
// singular/plural e masculino/feminino, sem precisar de card na tela.
function planoCorrespondeBusca(p,busca,listaEq){
  const termo=normalizarTextoEq(busca);
  if(!termo)return true;
  const status=planoObsoleto(p)
    ? 'obsoleto obsoletos obsoleta obsoletas plano obsoleto planos obsoletos inativo inativos plano inativo status obsoleto'
    : 'ativo ativos status ativo';
  const texto=[p?.codigo,p?.equipamento,listaEq?nomeEquipamentoRegistro(p,listaEq):'',p?.tag,p?.descricao,p?.tarefas,p?.pecasNecessarias,p?.statusPlano,p?.ftUnidade,planoEhHoras(p)?'horas horimetro equipamento movel':'dias',status]
    .map(normalizarTextoEq).join(' ');
  return texto.includes(termo);
}
let cachePlanosObsoletos={bruto:null,lista:[]};
function ordemDePlanoObsoleto(o,planos){
  if(!o)return false;
  let lista;
  if(planos)lista=planos.filter(planoObsoleto);
  else{
    let bruto=''; try{bruto=localStorage.getItem(chavePlanos())||'';}catch(e){}
    if(cachePlanosObsoletos.bruto!==bruto)cachePlanosObsoletos={bruto,lista:lerPlanos().filter(planoObsoleto)};
    lista=cachePlanosObsoletos.lista;
  }
  if(!lista.length)return false;
  if(o.planoId)return lista.some(p=>p.id===o.planoId);
  const codigo=normalizarTextoEq(typeof planoOrdemTexto==='function'?planoOrdemTexto(o):(o.plano||o.planoCodigo));
  if(!codigo)return false;
  return lista.some(p=>normalizarTextoEq(p.codigo)===codigo&&ordemEhDoPlano(o,p));
}
function lerPlanos(){
  const lista=migrarEquipTagLista(chavePlanos(),lerListaLocalStorage(chavePlanos()));
  const normalizada=lista.map(normalizarPlanoObsoleto);
  if(normalizada.some((p,i)=>p!==lista[i])){try{salvarLocalStorage(chavePlanos(),normalizada);}catch(e){}}
  return normalizada;
}
function salvarPlanos(lista){ const ok=salvarLocalStorage(chavePlanos(), (lista||[]).map(normalizarPlanoObsoleto)); if(ok)marcarDadosAlterados('planos'); return ok; }
function equipeValidaPlano(v){
  const n=normalizarTextoEq(v);
  const tokens=n.split(/[^a-z]+/).filter(Boolean);
  const ele=tokens.some(t=>t.startsWith('eletr')||t==='ele'||t==='elet');
  const mec=tokens.some(t=>t.startsWith('mecan')||t==='mec');
  return ele&&!mec ? 'Elétrica' : 'Mecânica';
}
function planoProximaData(plano){
  if(planoEhHoras(plano))return null;
  const ft=parseInt(plano?.ft,10);
  const ultima=mapa52ParseData(String(plano?.ultimaData||''));
  if(!ultima||!Number.isFinite(ft)||ft<=0) return null;
  const d=new Date(ultima); d.setDate(d.getDate()+ft);
  return d;
}
function planoStatus(plano){
  if(planoObsoleto(plano)) return {classe:'obsoleto',rotulo:'Obsoleto',dias:null,proxima:null};
  if(planoEhHoras(plano)){
    const info=planoHorimetroInfo(plano);
    if(info.ft===null||info.ft<=0)return {classe:'semdata',rotulo:'Sem FT (horas)',dias:null,proxima:null,...info,proximoHorimetro:info.proximo};
    if(info.ultima===null)return {classe:'semdata',rotulo:'Sem horímetro da última',dias:null,proxima:null,...info,proximoHorimetro:null};
    if(info.atual===null)return {classe:'semdata',rotulo:'Falta horímetro atual',dias:null,proxima:null,...info,proximoHorimetro:info.proximo};
    const r=info.restantes;
    if(r<0)return {classe:'vencido',rotulo:`Vencido há ${fmtHorimetro(-r)} h`,dias:null,proxima:null,...info,proximoHorimetro:info.proximo};
    if(r===0)return {classe:'vence7',rotulo:'Vence agora (horímetro)',dias:null,proxima:null,...info,proximoHorimetro:info.proximo};
    if(r<=50)return {classe:'vence7',rotulo:`Faltam ${fmtHorimetro(r)} h`,dias:null,proxima:null,...info,proximoHorimetro:info.proximo};
    return {classe:'emdia',rotulo:`Em dia · faltam ${fmtHorimetro(r)} h`,dias:null,proxima:null,...info,proximoHorimetro:info.proximo};
  }
  const proxima=planoProximaData(plano);
  if(!proxima) return {classe:'semdata',rotulo:'Sem data/FT',dias:null,proxima:null};
  const hoje=new Date(); hoje.setHours(0,0,0,0);
  const dias=Math.round((proxima-hoje)/86400000);
  if(dias<0) return {classe:'vencido',rotulo:`Vencido há ${-dias} dia${dias===-1?'':'s'}`,dias,proxima};
  if(dias===0) return {classe:'vence7',rotulo:'Vence hoje',dias,proxima};
  if(dias<=7) return {classe:'vence7',rotulo:`Vence em ${dias} dia${dias===1?'':'s'}`,dias,proxima};
  return {classe:'emdia',rotulo:'Em dia',dias,proxima};
}
function dataBRPlano(d){
  if(!d) return '—';
  const dt=(d instanceof Date)?d:mapa52ParseData(String(d));
  if(!dt) return String(d);
  return String(dt.getDate()).padStart(2,'0')+'/'+String(dt.getMonth()+1).padStart(2,'0')+'/'+dt.getFullYear();
}
// Ordem é do plano pelo vínculo (planoId) ou, nas importadas/manuais
// sem vínculo, pelo código no campo Plano + equipamento compatível.
function ordemEhDoPlano(o,plano){
  if(!o||!plano) return false;
  if(o.planoId) return o.planoId===plano.id;
  if(normalizarTextoEq(planoOrdemTexto(o))!==normalizarTextoEq(plano.codigo)) return false;
  const tagOrdem=eqParteIdentidade(o.tag), tagPlano=eqParteIdentidade(plano.tag);
  if(tagOrdem&&tagPlano&&tagOrdem!==tagPlano) return false;
  const eqOrdem=eqParteIdentidade(o.equipamento), eqPlano=eqParteIdentidade(plano.equipamento);
  if(eqOrdem&&eqPlano&&eqOrdem!==tagOrdem&&eqPlano!==tagPlano) return eqOrdem===eqPlano;
  return true;
}
// Ordem do ciclo: mesma data prevista do plano (planoDataPrevista, que a
// remarcação preserva) ou, sem ela, a data prevista da ordem. Vale aberta,
// concluída ou encerrada: gerar de novo para o mesmo ciclo nunca duplica.
function ordemDoCicloDoPlano(plano,proximaISO,ordens){
  return (ordens||lerOrdens()).find(o=>ordemEhDoPlano(o,plano)
    && o.status!=='Cancelada'
    && (o.planoDataPrevista?o.planoDataPrevista===proximaISO:String(o.dataPrevista||'').slice(0,10)===proximaISO));
}
function ordemAbertaDoPlano(plano,proximaISO,ordens){
  const o=ordemDoCicloDoPlano(plano,proximaISO,ordens);
  return (o&&!['Concluída','Encerrada'].includes(o.status))?o:null;
}
function dataEncerramentoOrdem(o){
  return String(o?.dataHoraFim||o?.dataPrevista||'').slice(0,10);
}
// Última ordem do plano já concluída/encerrada: mostra na aba Planos que
// o ciclo anterior foi feito e o plano segue para o próximo FT, sem
// parecer pendência do ciclo já encerrado.
function ultimaOrdemEncerradaDoPlano(plano,ordens){
  return (ordens||lerOrdens())
    .filter(o=>ordemEhDoPlano(o,plano)&&['Concluída','Encerrada'].includes(o.status))
    .sort((a,b)=>String(dataEncerramentoOrdem(b)||b.atualizadaEm||'').localeCompare(String(dataEncerramentoOrdem(a)||a.atualizadaEm||'')))[0]||null;
}
function textoUltimaOrdemEncerradaPlano(plano,ordens){
  const o=ultimaOrdemEncerradaDoPlano(plano,ordens);
  if(!o) return '';
  const verbo=o.status==='Encerrada'?'encerrada':'concluída';
  const data=dataEncerramentoOrdem(o);
  return `Última ordem ${o.numero||''} ${verbo}${data?' em '+dataBRPlano(data):''}`;
}
// Planos é cadastro-base, igual Equipamentos/Técnicos/Sobressalentes:
// a tela mostra TODOS os planos importados/cadastrados, independente do
// período do topo — plano em dias sem última data (sem próxima
// manutenção) e plano com próxima fora do mês continuam visíveis.
// Só busca e filtros da própria tela (equipe/status/equipamento/TAG/
// área) escondem linha. O período continua valendo onde é cálculo/
// planejamento (Dashboard, Programação, gerar vencidos), não no cadastro.
function planosTelaDados(){
  const todosPlanos=lerPlanos();
  const busca=normalizarTextoEq(document.getElementById('pl-busca')?.value||'');
  const equipeFiltro=document.getElementById('pl-filtro-equipe')?.value||'';
  const statusFiltro=document.getElementById('pl-filtro-status')?.value||'';
  const equipFiltro=normalizarTextoEq(document.getElementById('pl-filtro-equipamento')?.value||'');
  const tagFiltro=normalizarTextoEq(document.getElementById('pl-filtro-tag')?.value||'');
  atualizarFiltroAreasEq('pl-filtro-area');
  const areaFiltroPl=document.getElementById('pl-filtro-area')?.value||'';
  const listaEqPl=lerEquipamentos();
  const comStatus=todosPlanos.map(p=>({p,st:planoStatus(p)}));
  const ordemClasse={vencido:0,vence7:1,emdia:2,semdata:3,obsoleto:4};
  const filtrados=comStatus
    .filter(({p,st})=>(!equipeFiltro||equipeValidaPlano(p.equipe)===equipeFiltro)
      &&(!statusFiltro||(statusFiltro==='ativo'?planoAtivo(p):st.classe===statusFiltro))
      &&(!equipFiltro||normalizarTextoEq(nomeEquipamentoRegistro(p,listaEqPl)).includes(equipFiltro))
      &&(!tagFiltro||normalizarTextoEq(p.tag).includes(tagFiltro))
      &&registroNaAreaEq(p,areaFiltroPl,listaEqPl)
      &&planoCorrespondeBusca(p,busca,listaEqPl))
    .sort((a,b)=>ordemClasse[a.st.classe]-ordemClasse[b.st.classe]
      ||((a.st.restantes??Infinity)-(b.st.restantes??Infinity))||((a.st.proxima?a.st.proxima.getTime():Infinity)-(b.st.proxima?b.st.proxima.getTime():Infinity))
      ||String(a.p.codigo||'').localeCompare(String(b.p.codigo||''),'pt-BR',{numeric:true}));
  return {todosPlanos,comStatus,filtrados};
}
function renderizarPlanos(){
  const {todosPlanos,comStatus,filtrados}=planosTelaDados();
  const setTxt=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  // Contadores do cadastro inteiro, sem corte do período do topo.
  setTxt('pl-total',todosPlanos.length);
  setTxt('pl-total-vencidos',comStatus.filter(x=>x.st.classe==='vencido').length);
  setTxt('pl-total-7dias',comStatus.filter(x=>x.st.classe==='vence7').length);
  setTxt('pl-total-emdia',comStatus.filter(x=>x.st.classe==='emdia').length);
  selRegistrarFiltrados('planos',filtrados.map(x=>x.p.id),todosPlanos.map(p=>p.id));
  const tbody=document.getElementById('pl-tabela');
  if(!tbody) return;
  if(!filtrados.length){
    tbody.innerHTML=`<tr><td colspan="11" class="om-empty">${todosPlanos.length?'Nenhum plano encontrado para a busca/filtros selecionados.':'Nenhum plano cadastrado ainda. Clique em “Novo plano” ou importe a planilha.'}</td></tr>`;
    return;
  }
  const ordensPlanos=lerOrdens();
  const listaEqPl=lerEquipamentos();
  renderizarLinhasEmLotes(tbody, filtrados, ({p,st})=>{
    const aberta=planoCicloChave(p)?ordemAbertaDoPlano(p,planoCicloChave(p),ordensPlanos):null;
    const ultimaEncerrada=textoUltimaOrdemEncerradaPlano(p,ordensPlanos);
    return `<tr class="${selExclusao.planos.has(p.id)?'sel-exclusao-marcada':''}">${selCheckboxHTML('planos',p.id)}
    <td><span class="eq-tag">${escapeHtml(p.codigo)}</span>${planoObsoleto(p)?' <span class="pl-status obsoleto">Obsoleto</span>':''}${p.descricao?`<br><small class="text-muted">${escapeHtml(p.descricao)}</small>`:''}</td>
    <td>${escapeHtml(nomeEquipamentoRegistro(p,listaEqPl)||'—')}</td>
    <td><span class="eq-tag">${escapeHtml(p.tag||'—')}</span>${(()=>{const eqP=eqMapaPorTag(listaEqPl).get(normalizarTextoEq(p.tag));return eqP?' '+etiquetaCriticidadeHTML(eqP,true):'';})()}</td>
    <td><span class="pl-equipe ${escapeHtml(equipeValidaPlano(p.equipe))}">${escapeHtml(equipeValidaPlano(p.equipe))}</span></td>
    <td>${escapeHtml(planoTextoFt(p))}</td>
    <td>${planoEhHoras(p)?(st.ultima!=null?'Horímetro '+escapeHtml(fmtHorimetro(st.ultima)):'—')+(p.ultimaData?`<br><small class="text-muted">${escapeHtml(dataBRPlano(p.ultimaData))}</small>`:''):escapeHtml(dataBRPlano(p.ultimaData))}</td>
    <td><strong>${planoEhHoras(p)?(st.proximoHorimetro!=null?'Horímetro '+escapeHtml(fmtHorimetro(st.proximoHorimetro)):'—'):escapeHtml(dataBRPlano(st.proxima))}</strong>${planoEhHoras(p)&&st.atual!=null?`<br><small class="text-muted">Atual: ${escapeHtml(fmtHorimetro(st.atual))} h</small>`:''}${aberta?`<br><small class="text-muted">Ordem ${escapeHtml(aberta.numero||'')} aberta${st.proxima&&String(aberta.dataPrevista||'').slice(0,10)!==dataLocalISO(st.proxima)?' · remarcada para '+escapeHtml(dataBRPlano(aberta.dataPrevista)):''}</small>`:''}${ultimaEncerrada?`<br><small class="text-muted">${escapeHtml(ultimaEncerrada)} · próximo ciclo</small>`:''}</td>
    <td><span class="pl-status ${st.classe}">${escapeHtml(st.rotulo)}</span></td>
    <td>${Number(p.hhPrevista||0)?escapeHtml(formatarHorasMinutos(Number(p.hhPrevista)*60)):'—'}</td>
    <td><button class="om-icon-btn" title="Visualização rápida" onclick="verPlanoRapido('${p.id}')"><i class="fas fa-eye"></i></button><button class="om-icon-btn" title="Gerar ordem preventiva" onclick="gerarOrdemDoPlano('${p.id}')"><i class="fas fa-clipboard-list"></i></button><button class="om-icon-btn" title="Editar" onclick="novoPlano('${p.id}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirPlano('${p.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`;});
}
// Formulário do plano em janela suspensa na frente da lista (editar e
// novo plano), mesmo padrão aprovado em Ordens: modal com X, clique
// fora/Esc fecham, rolagem interna e, ao fechar/salvar, a posição e o
// foco da lista são restaurados — sem abrir lá embaixo.
let formPlanoEstado=null;
function teclaFormPlano(event){ if(event.key==='Escape')fecharFormPlano(); }
function fecharFormPlano(){
  const modal=document.getElementById('pl-form-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaFormPlano);
  const area=document.getElementById('pl-form-area'); if(area)area.innerHTML='';
  if(formPlanoEstado){
    document.body.style.overflow=formPlanoEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=formPlanoEstado;
    formPlanoEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}

function preencherTagPeloEquipamento(campo){
  const form=campo?.closest('form'); if(!form) return;
  const sep=separarEquipamentoTag(campo.value,form.querySelector('[name="tag"]')?.value);
  campo.value=sep.equipamento;
  const tag=form.querySelector('[name="tag"]'); if(tag&&sep.tag)tag.value=sep.tag;
}
function preencherEquipamentoPelaTag(campo){
  const form=campo?.closest('form'); if(!form) return;
  const equip=form.querySelector('[name="equipamento"]');
  // TAG repetida sem nome não preenche um nome qualquer.
  const eq=eqResolverNaLista(equip?.value,campo.value,lerEquipamentos());
  if(eq&&equip&&!equip.value.trim())equip.value=eq.nome||'';
}
function novoPlano(id=null){
  fecharFormPlano();
  const atual=id?lerPlanos().find(p=>p.id===id):null;
  const v=(k)=>escapeHtml(atual?.[k]??'');
  const opcoesEq=lerEquipamentos().map(e=>`<option value="${escapeHtml(e.nome||e.tag)}">${escapeHtml(e.nome||e.tag)}${e.tag?' · TAG '+escapeHtml(e.tag):''}</option>`).join('');
  const opcoesTag=lerEquipamentos().map(e=>`<option value="${escapeHtml(e.tag)}">${escapeHtml(e.tag)}${e.nome?' — '+escapeHtml(e.nome):''}</option>`).join('');
  formPlanoEstado={overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null};
  const modal=document.createElement('div');
  modal.id='pl-form-modal';
  modal.className='item-detalhe-modal om-form-modal pl-form-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','pl-form-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela om-form-janela pl-form-janela"><section class="om-form" id="pl-editor"><div class="om-form-topo"><h3 id="pl-form-titulo"><i class="fas fa-calendar-check"></i> ${atual?'Editar plano':'Novo plano de manutenção'}${atual&&atual.codigo?' · '+escapeHtml(atual.codigo):''}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar formulário do plano" title="Fechar" onclick="fecharFormPlano()"><i class="fas fa-times"></i></button></div>
  <form id="form-pl" onsubmit="salvarPlano(event, ${atual?`'${atual.id}'`:'null'})"><div class="om-form-grid">
  <div><label>Código / Nome do plano *</label><input class="form-control" name="codigo" value="${v('codigo')}" required maxlength="80" placeholder="Ex.: PM-001"></div>
  <div><label>Equipamento *</label><input class="form-control" name="equipamento" value="${v('equipamento')}" required maxlength="120" list="pl-equipamentos" placeholder="Nome do equipamento" onchange="preencherTagPeloEquipamento(this)"><datalist id="pl-equipamentos">${opcoesEq}</datalist></div>
  <div><label>TAG *</label><input class="form-control" name="tag" value="${v('tag')}" required maxlength="60" list="pl-tags" placeholder="Ex.: BBA-01" onchange="preencherEquipamentoPelaTag(this)"><datalist id="pl-tags">${opcoesTag}</datalist></div>
  <div><label>Equipe</label><select class="form-control" name="equipe">${['Mecânica','Elétrica'].map(x=>`<option ${equipeValidaPlano(atual?.equipe)===x?'selected':''}>${x}</option>`).join('')}</select></div>
  <div class="om-span-2"><label>Descrição do serviço</label><input class="form-control" name="descricao" value="${v('descricao')}" maxlength="300" placeholder="Ex.: Inspeção e lubrificação geral"></div>
  <div><label>Status do plano</label><select class="form-control" name="statusPlano">${['Ativo','Obsoleto'].map(x=>`<option ${(atual&&planoObsoleto(atual)?'Obsoleto':'Ativo')===x?'selected':''}>${x}</option>`).join('')}</select></div>
  <div><label>FT — faixa de tempo *</label><input class="form-control" name="ft" type="number" min="0.01" step="any" value="${v('ft')}" required placeholder="Ex.: 90 ou 250"></div>
  <div><label>Unidade do FT</label><select class="form-control" name="ftUnidade">${['Dias','Horas'].map(x=>`<option ${planoEhHoras(atual||{})=== (x==='Horas')?'selected':''}>${x}</option>`).join('')}</select></div>
  <div><label>Horímetro da última manutenção</label><input class="form-control" name="ultimaHorimetro" type="number" min="0" step="any" value="${v('ultimaHorimetro')}" placeholder="Só FT em horas"></div>
  <div><label>Horímetro atual (plano)</label><input class="form-control" name="horimetroAtual" type="number" min="0" step="any" value="${v('horimetroAtual')}" placeholder="Ou no equipamento"></div>
  <div><label>Tempo estimado — HH prevista (horas)</label><input class="form-control" name="hhPrevista" type="number" min="0" step="0.01" value="${v('hhPrevista')}" placeholder="Ex.: 2,5"></div>
  <div><label>Data da última manutenção</label><input class="form-control" name="ultimaData" type="date" value="${v('ultimaData')}"></div>
  <div class="om-span-2"><label>Tarefas / checklist (uma por linha)</label><textarea class="form-control" name="tarefas" maxlength="3000" placeholder="Verificar nível de óleo&#10;Inspecionar correias&#10;Limpar e lubrificar">${v('tarefas')}</textarea></div>
  <div class="om-span-2"><label>Peças necessárias / sobressalentes (uma por linha: código;quantidade)${infoIconeHTML('Código de peça cadastrada vai para Materiais da ordem gerada e, ao concluir, o app pergunta e dá baixa no estoque. Texto livre também pode, mas não baixa automático.','Peças necessárias')}</label><textarea class="form-control" name="pecasNecessarias" maxlength="2000" placeholder="ROL-6205;2&#10;OLEO-68;5">${v('pecasNecessarias')}</textarea></div>
  </div><div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Salvar plano</button><button class="btn btn-outline-light" type="button" onclick="fecharFormPlano()">Cancelar</button></div></form></section></section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharFormPlano();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaFormPlano);
  modal.querySelector('input[name="codigo"]')?.focus({preventScroll:true});
}
function salvarPlano(event,id){
  event.preventDefault();
  const dados=Object.fromEntries(new FormData(event.target).entries());
  dados.codigo=String(dados.codigo||'').trim();
  const sepPl=separarEquipamentoTag(dados.equipamento,dados.tag);
  dados.equipamento=sepPl.equipamento; dados.tag=sepPl.tag;
  dados.descricao=String(dados.descricao||'').trim();
  dados.tarefas=String(dados.tarefas||'').trim();
  const marcadorPecas=extrairMarcadorObsoletoPecas(dados.pecasNecessarias);
  dados.pecasNecessarias=marcadorPecas.pecas;
  dados.statusPlano=marcadorPecas.obsoleto?'Obsoleto':(statusPlanoValido(dados.statusPlano)||'Ativo');
  dados.equipe=equipeValidaPlano(dados.equipe);
  dados.ftUnidade=ftUnidadeValida(dados.ftUnidade)||'Dias';
  dados.ft=numeroHorimetro(dados.ft);
  dados.ultimaHorimetro=numeroHorimetro(dados.ultimaHorimetro); if(dados.ultimaHorimetro===null)dados.ultimaHorimetro='';
  dados.horimetroAtual=numeroHorimetro(dados.horimetroAtual); if(dados.horimetroAtual===null)dados.horimetroAtual='';
  dados.hhPrevista=Number(String(dados.hhPrevista||'0').replace(',','.'))||0;
  dados.ultimaData=String(dados.ultimaData||'').trim();
  if(!dados.codigo||!dados.equipamento||!dados.tag){alert('Informe o código do plano, o equipamento e a TAG (campos separados).');return;}
  if(!Number.isFinite(dados.ft)||dados.ft<=0||(dados.ftUnidade==='Dias'&&!Number.isInteger(dados.ft))){alert('Informe o FT maior que zero (dias inteiros ou horas de horímetro). É ele que manda na periodicidade.');return;}
  if((dados.ultimaHorimetro!==''&&dados.ultimaHorimetro<0)||(dados.horimetroAtual!==''&&dados.horimetroAtual<0)){alert('Horímetro não pode ser negativo.');return;}
  if(dados.hhPrevista<0){alert('O tempo estimado não pode ser negativo.');return;}
  const lista=lerPlanos();
  const chave=chavePlanoEquip(dados);
  const duplicado=lista.find(p=>chavePlanoEquip(p)===chave&&p.id!==id);
  if(duplicado){alert(`Já existe o plano “${duplicado.codigo}” para a TAG “${duplicado.tag||duplicado.equipamento}”.`);return;}
  const agora=new Date().toISOString();
  if(id){
    const i=lista.findIndex(p=>p.id===id);
    if(i<0){alert('Plano não encontrado.');return;}
    lista[i]={...lista[i],...dados,atualizadaEm:agora};
  }else{
    lista.unshift({id:`pl_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,...dados,criadaEm:agora,atualizadaEm:agora});
  }
  if(salvarPlanos(lista)){fecharFormPlano();renderizarPlanos();alert(id?'Plano atualizado com sucesso.':'Plano cadastrado com sucesso.');}
}
function excluirPlano(id){
  const plano=lerPlanos().find(p=>p.id===id);
  if(!plano) return;
  if(!confirm(`Excluir o plano ${plano.codigo} — ${rotuloEquipTag(plano)}?\n\nAs ordens já geradas NÃO serão excluídas.`)) return;
  if(salvarPlanos(lerPlanos().filter(p=>p.id!==id))) renderizarPlanos();
}
// Campo Plano da ordem: identifica a origem como no sistema do PCM —
// código de corretiva configurável (Configurações; padrão genérico CORR,
// cada usuário define o código da sua empresa só no aparelho, sem ir para
// o código público); código do plano (ex.: PM-001) = preventiva.
function chaveCodigoCorretiva(){ return `pcm_codigo_corretiva_${usuarioAtual||'geral'}`; }
function codigoCorretiva(){
  try{ const v=String(localStorage.getItem(chaveCodigoCorretiva())||'').trim().toUpperCase(); if(v) return v; }catch(e){}
  return 'CORR';
}
function salvarCodigoCorretiva(valor){
  const codigo=String(valor||'').trim().toUpperCase();
  if(!/^[A-Z0-9][A-Z0-9._/-]{0,19}$/.test(codigo)){alert('Código de corretiva inválido: use letras, números, ponto, hífen, barra ou underline, até 20 caracteres.');return false;}
  try{localStorage.setItem(chaveCodigoCorretiva(),codigo);}catch(e){alert('Não foi possível salvar o código neste aparelho.');return false;}
  const campo=document.getElementById('config-codigo-corretiva'); if(campo)campo.value=codigo;
  marcarDadosAlterados('codigo-corretiva');
  alert(`Código de corretiva definido como ${codigo} neste aparelho. Ordens antigas mantêm o plano já gravado.`);
  return true;
}
function preencherCodigoCorretivaConfig(){
  const campo=document.getElementById('config-codigo-corretiva');
  if(campo)campo.value=codigoCorretiva();
}
// Recomendações de segurança da ordem: texto padrão editável em
// Configurações, aplicado a TODAS as ordens — novas e existentes sem o
// campo mostram o padrão vigente; ordem com texto próprio (editado no
// formulário ou vindo da planilha) mantém o dela. Texto igual ao padrão
// não é gravado na ordem, para acompanhar o padrão se ele mudar.
const RECOMENDACOES_SEGURANCA_PADRAO='1- REALIZAR O BLOQUEIO DO EQUIPAMENTO.\n2- TESTAR A AUSÊNCIA DE TENSÃO.\n3- FAZER A ANÁLISE DE RISCO DO SERVIÇO.\n4- UTILIZAR OS EPIS ADEQUADOS À ATIVIDADE.';
function chaveRecomendacoesSeguranca(){ return `pcm_recomendacoes_seguranca_${usuarioAtual||'geral'}`; }
function recomendacoesSegurancaPadrao(){
  try{ const v=String(localStorage.getItem(chaveRecomendacoesSeguranca())||'').trim(); if(v) return maiusculasTexto(v); }catch(e){}
  return RECOMENDACOES_SEGURANCA_PADRAO;
}
function recomendacoesSegurancaOrdem(o){
  const proprio=String(o?.recomendacoesSeguranca||'').trim();
  return proprio?maiusculasTexto(proprio):recomendacoesSegurancaPadrao();
}
function normalizarRecomendacoesSeguranca(v){
  const texto=maiusculasTexto(String(v||'').trim());
  return (!texto||texto===recomendacoesSegurancaPadrao())?'':texto;
}
function salvarRecomendacoesSeguranca(valor){
  const texto=maiusculasTexto(String(valor||'').trim());
  if(!texto){alert('Escreva as recomendações de segurança padrão, ou use Restaurar padrão.');return false;}
  try{
    if(texto===RECOMENDACOES_SEGURANCA_PADRAO)localStorage.removeItem(chaveRecomendacoesSeguranca());
    else localStorage.setItem(chaveRecomendacoesSeguranca(),texto);
  }catch(e){alert('Não foi possível salvar neste aparelho.');return false;}
  preencherRecomendacoesSegurancaConfig();
  marcarDadosAlterados('recomendacoes-seguranca');
  alert('Recomendações de segurança padrão salvas. Valem para todas as ordens sem texto próprio.');
  return true;
}
function restaurarRecomendacoesSeguranca(){
  try{localStorage.removeItem(chaveRecomendacoesSeguranca());}catch(e){}
  preencherRecomendacoesSegurancaConfig();
  marcarDadosAlterados('recomendacoes-seguranca');
  alert('Recomendações de segurança voltaram ao texto padrão.');
}
function preencherRecomendacoesSegurancaConfig(){
  const campo=document.getElementById('config-recomendacoes-seguranca');
  if(campo)campo.value=recomendacoesSegurancaPadrao();
}
// Ordem antiga sem o campo: infere só do vínculo com o plano ou do
// solicitante/descrição gerados pelo plano, sem inventar código.
function planoOrdemTexto(o){
  const direto=String(o?.plano||o?.planoCodigo||'').trim();
  if(direto) return direto;
  const sol=String(o?.solicitante||'').match(/plano\s+([A-Za-z0-9][A-Za-z0-9._/-]*)/i);
  if(sol) return sol[1];
  const desc=String(o?.descricao||'').match(/preventiva do plano\s+([A-Za-z0-9][A-Za-z0-9._/-]*)/i);
  return desc?desc[1]:'';
}
function ehPlanoCorretiva(v){ return !!String(v||'').trim()&&normalizarTextoEq(v)===normalizarTextoEq(codigoCorretiva()); }
function planoCadastradoPorCodigo(codigo){
  const alvo=normalizarTextoEq(codigo);
  if(!alvo||ehPlanoCorretiva(codigo)) return null;
  const achados=lerPlanos().filter(x=>normalizarTextoEq(x.codigo)===alvo);
  return achados.length===1?achados[0]:null;
}
// Coerência tipo x plano no formulário: o código de corretiva
// configurado é corretiva; código de plano cadastrado é preventiva.
// Trocar o tipo para Corretiva sugere o código configurado se o campo
// estiver vazio ou com código de plano; Preventiva limpa o código de
// corretiva para o PCM escolher o código do plano.
function atualizarPlanoFormOM(origem){
  const form=document.getElementById('form-om'); if(!form) return;
  const tipoSel=form.querySelector('[name="tipo"]');
  const planoInput=form.querySelector('[name="plano"]');
  if(!tipoSel||!planoInput) return;
  const plano=planoInput.value.trim();
  if(origem==='plano'){
    if(ehPlanoCorretiva(plano)) tipoSel.value='Corretiva';
    else if(planoCadastradoPorCodigo(plano)&&tipoSel.value==='Corretiva') tipoSel.value='Preventiva';
  }else if(origem==='tipo'){
    if(tipoSel.value==='Corretiva'&&(!plano||planoCadastradoPorCodigo(plano))) planoInput.value=codigoCorretiva();
    else if(tipoSel.value==='Preventiva'&&ehPlanoCorretiva(plano)) planoInput.value='';
  }
}
function montarOrdemDoPlano(plano,ordens){
  if(planoObsoleto(plano)) return {erro:'Plano obsoleto'};
  const st=planoStatus(plano);
  const ehHoras=planoEhHoras(plano);
  if(!ehHoras&&!st.proxima) return {erro:`O plano ${plano.codigo} está sem data da última manutenção ou sem FT. Preencha para gerar a ordem.`};
  if(ehHoras&&(!Number.isFinite(Number(plano.ft))||Number(plano.ft)<=0)) return {erro:`O plano ${plano.codigo} está sem FT em horas. Preencha para gerar a ordem.`};
  const proximaISO=ehHoras?dataLocalISO():dataLocalISO(st.proxima);
  const ciclo=planoCicloChave(plano);
  const existente=ciclo?ordemDoCicloDoPlano(plano,ciclo,ordens)
    :(ordens||[]).find(o=>ordemEhDoPlano(o,plano)&&!['Concluída','Encerrada','Cancelada'].includes(o.status));
  if(existente) return {duplicada:existente,proximaISO};
  const eq=eqResolverNaLista(plano.equipamento,plano.tag,lerEquipamentos());
  const ano=new Date().getFullYear();
  const numeros=ordens.map(o=>Number(String(o.numero||'').split('-').pop())).filter(Number.isFinite);
  const tarefas=String(plano.tarefas||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const descricao=`Preventiva do plano ${plano.codigo}${plano.descricao?' — '+plano.descricao:''}`;
  const agora=new Date().toISOString();
  return {ordem:{
    id:`om_${Date.now()}_${Math.random().toString(36).slice(2,8)}_${ordens.length}`,
    numero:`OM-${ano}-${String(Math.max(0,...numeros)+1).padStart(4,'0')}`,
    dataAbertura:dataLocalISO(),
    equipamento:eq?.nome||plano.equipamento, tag:plano.tag||eq?.tag||'',
    setor:eq?.area||'',
    tipo:'Preventiva',
    plano:plano.codigo,
    prioridade:(st.classe==='vencido'||(eq&&criticidadeEfetivaEq(eq)==='Alta'))?'Alta':'Média',
    solicitante:`PCM — Plano ${plano.codigo}`,
    responsavel:equipeValidaPlano(plano.equipe),responsavelChapa:'',responsavelTecnicoId:'',
    status:'Planejada',
    dataPrevista:proximaISO,
    hhPrevista:Number(plano.hhPrevista||0),
    qtdTecnicos:1,
    hhRealizada:0,
    descricao,
    falha:ehHoras?`Manutenção preventiva programada (FT de ${fmtHorimetro(plano.ft)} horas/horímetro). Última manutenção no horímetro ${fmtHorimetro(st.ultima)}; próximo vencimento no horímetro ${fmtHorimetro(st.proximoHorimetro)}.`:`Manutenção preventiva programada (FT de ${plano.ft} dias). Última manutenção: ${dataBRPlano(plano.ultimaData)}.`,
    checklist:tarefas.map(t=>novoItemChecklist(t)),
    assinaturaExecutante:'',assinaturaConfirmada:false,assinaturaConfirmadaEm:'',anexos:[],
    materiais:textoMateriaisDoPlano(plano),observacaoAtividade:'',tecnicoNome:'',tecnicoChapa:'',
    dataHoraInicio:'',dataHoraFim:'',execucao:'',
    planoId:plano.id,planoCodigo:plano.codigo,planoDataPrevista:ciclo||proximaISO,
    criadaEm:agora,atualizadaEm:agora
  },proximaISO};
}
function gerarOrdemDoPlano(id){
  const plano=lerPlanos().find(p=>p.id===id);
  if(!plano) return;
  const ordens=lerOrdens();
  const r=montarOrdemDoPlano(plano,ordens);
  if(r.erro){alert(r.erro);return;}
  if(r.duplicada){alert(`Já existe a ordem ${r.duplicada.numero} (${r.duplicada.status||'aberta'}) para o plano ${plano.codigo} neste ciclo. Não dupliquei — vou mostrar a existente.`);if(typeof verOrdemRapido==='function')verOrdemRapido(r.duplicada.id);return;}
  ordens.unshift(r.ordem);
  if(salvarOrdens(ordens)){
    renderizarPlanos();
    alert(`Ordem ${r.ordem.numero} gerada do plano ${plano.codigo}${planoEhHoras(plano)?' (horímetro)':', prevista para '+dataBRPlano(r.proximaISO)}. Ela já está em Ordens de Manutenção.`);
  }
}
function gerarOrdensPlanosVencidos(){
  // Vencido/próximo é pelo status (data/horímetro de hoje), sem corte do
  // período do topo: vencido de outro mês continua vencido e gera ordem.
  const candidatos=lerPlanos().filter(planoAtivo).map(p=>({p,st:planoStatus(p)}))
    .filter(x=>x.st.classe==='vencido'||x.st.classe==='vence7');
  if(!candidatos.length){alert('Nenhum plano vencido ou próximo do vencimento (7 dias ou 50 h de horímetro).');return;}
  if(!confirm(`Gerar ordens preventivas para ${candidatos.length} plano(s) vencido(s)/próximo(s) do vencimento (7 dias ou 50 h)?\n\nPlano que já tem ordem (aberta, concluída ou encerrada) para o mesmo ciclo/data não duplica.`)) return;
  const ordens=lerOrdens();
  let geradas=0,duplicadas=0;
  candidatos.forEach(({p})=>{
    const r=montarOrdemDoPlano(p,ordens);
    if(r.ordem){ordens.unshift(r.ordem);geradas++;}
    else if(r.duplicada){duplicadas++;}
  });
  if(geradas&&!salvarOrdens(ordens)) return;
  renderizarPlanos();
  alert(`Geração concluída: ${geradas} ordem(ns) criada(s)${duplicadas?`, ${duplicadas} já tinha(m) ordem do ciclo e não duplicou`:''}. Confira em Ordens de Manutenção.`);
}
// Ao concluir ordem gerada de plano, a última manutenção do plano anda
// para a data de conclusão (data/hora de término) e a próxima recalcula.
function atualizarPlanoAposConclusao(ordem){
  if(!ordem) return;
  if(!['Concluída','Encerrada'].includes(ordem.status)) return;
  const conclusao=String(ordem.dataHoraFim||'').slice(0,10);
  if(!mapa52ParseData(conclusao)) return;
  const lista=lerPlanos();
  const i=lista.findIndex(p=>ordemEhDoPlano(ordem,p));
  if(i<0||planoObsoleto(lista[i])) return;
  // Só anda para frente: ressalvar ordem antiga encerrada não faz a
  // última manutenção do plano voltar para trás.
  const atual=String(lista[i].ultimaData||'').slice(0,10);
  if(mapa52ParseData(atual)&&atual>=conclusao&&!planoEhHoras(lista[i])) return;
  const info=planoEhHoras(lista[i])?planoHorimetroInfo(lista[i]):null;
  lista[i]={...lista[i],ultimaData:(!mapa52ParseData(atual)||atual<conclusao)?conclusao:lista[i].ultimaData,
    ...(info&&info.atual!==null&&(info.ultima===null||info.atual>info.ultima)?{ultimaHorimetro:info.atual}:{}),
    atualizadaEm:new Date().toISOString()};
  salvarPlanos(lista);
}
function abrirImportarPlanos(){
  const area=document.getElementById('pl-form-area');
  const campo=(id,rotulo,ph)=>`<div><label>${rotulo}</label><textarea id="pl-importar-${id}" class="form-control" placeholder="${ph}"></textarea></div>`;
  area.innerHTML=`<section class="om-form pl-importar" id="pl-importar"><div class="d-flex justify-content-between align-items-center flex-wrap gap-2"><h3><i class="fas fa-file-import"></i> Importar planos</h3><button class="btn btn-sm btn-outline-light" onclick="fecharFormPlano()">Fechar</button></div>
  <p class="text-muted">Cole coluna por coluna: <strong>Manutenção/Plano, Equipamento, TAG, Descrição, FT, Unidade FT (Dias/Horas), horímetros, Equipe e Data da última manutenção</strong> (equipamento e TAG separados) — uma linha por plano, todas as colunas com o mesmo nº de linhas. Plano que já existe (mesmo código + equipamento) é atualizado; linha sem código/equipamento/FT é ignorada.</p>
  <div class="pl-importar-grid">
  ${campo('codigo','Manutenção / Plano','PM-001&#10;PM-002')}
  ${campo('equipamento','Equipamento','Prensa Hidráulica&#10;Compressor de Ar')}
  ${campo('tag','TAG','PR-01&#10;CM-02')}
  ${campo('descricao','Descrição','Inspeção geral&#10;Troca de filtro')}
  ${campo('ft','FT','90&#10;250')}
  ${campo('ftUnidade','Unidade FT','Dias&#10;Horas')}
  ${campo('ultimaHorimetro','Horímetro última','&#10;1000')}
  ${campo('horimetroAtual','Horímetro atual','&#10;1200')}
  ${campo('equipe','Equipe','Mecânica&#10;Elétrica')}
  ${campo('data','Data da última manutenção','10/10/2026&#10;20/11/2026')}
  </div>
  <div class="om-actions mt-2"><button class="btn btn-primary" onclick="importarPlanos()"><i class="fas fa-file-import"></i> Importar agora</button><button class="btn btn-outline-light" onclick="fecharFormPlano()">Cancelar</button></div></section>`;
  area.scrollIntoView({behavior:'smooth',block:'start'});
  document.getElementById('pl-importar-codigo')?.focus();
}
function linhasColunaPlano(id){
  const el=document.getElementById('pl-importar-'+id);
  if(!el||!el.value.trim()) return [];
  const linhas=el.value.replace(/\r/g,'').split('\n').map(v=>v.trim());
  while(linhas.length&&linhas[linhas.length-1]==='') linhas.pop();
  return linhas;
}
function importarPlanos(){
  const cols={codigo:linhasColunaPlano('codigo'),equipamento:linhasColunaPlano('equipamento'),tag:linhasColunaPlano('tag'),
    descricao:linhasColunaPlano('descricao'),ft:linhasColunaPlano('ft'),ftUnidade:linhasColunaPlano('ftUnidade'),ultimaHorimetro:linhasColunaPlano('ultimaHorimetro'),horimetroAtual:linhasColunaPlano('horimetroAtual'),
    equipe:linhasColunaPlano('equipe'),data:linhasColunaPlano('data')};
  const max=Math.max(...Object.values(cols).map(c=>c.length),0);
  if(!max){alert('Cole as colunas dos planos primeiro.');return;}
  const lista=lerPlanos();
  const porChave=new Map(lista.map(p=>[chavePlanoEquip(p),p]));
  let novos=0,atualizados=0,ignorados=0;
  const agora=new Date().toISOString();
  for(let i=0;i<max;i++){
    const codigo=cols.codigo[i]||''; const sepImp=separarEquipamentoTag(cols.equipamento[i]||'',cols.tag[i]||''); let equipamento=sepImp.equipamento; const tag=sepImp.tag;
    if(tag&&(!equipamento||eqParteIdentidade(equipamento)===eqParteIdentidade(tag)))
      equipamento=eqResolverNaLista('',tag,lerEquipamentos())?.nome||tag;
    let ft=numeroHorimetro(cols.ft[i]);
    const detectado=detectarFtHorasDescricao(cols.descricao[i]);
    let ftUnidade=ftUnidadeValida(cols.ftUnidade[i])||(/horas?|\bh\b/i.test(String(cols.ft[i]||''))?'Horas':'');
    if(!ftUnidade&&detectado!==null&&(ft===null||ft===detectado)){ftUnidade='Horas';if(ft===null)ft=detectado;}
    if(!ftUnidade)ftUnidade='Dias';
    if(i===0&&['manutencao','manutenção','plano','codigo','código'].includes(normalizarTextoEq(codigo))) continue; // cabeçalho
    if(!codigo||(!equipamento&&!tag)||ft===null||ft<=0||(ftUnidade==='Dias'&&!Number.isInteger(ft))){ignorados++;continue;}
    const ultima=mapa52ParseData(cols.data[i]||'');
    const dados={codigo,equipamento,tag,descricao:cols.descricao[i]||'',ft,ftUnidade,
      ultimaHorimetro:numeroHorimetro(cols.ultimaHorimetro[i])??'',horimetroAtual:numeroHorimetro(cols.horimetroAtual[i])??'',
      equipe:equipeValidaPlano(cols.equipe[i]||'Mecânica'),
      ultimaData:ultima?dataLocalISO(ultima):''};
    const existente=porChave.get(chavePlanoEquip(dados));
    if(existente){
      Object.assign(existente,dados,{atualizadaEm:agora});
      atualizados++;
    }else{
      const novo={id:`pl_${Date.now()}_${Math.random().toString(36).slice(2,8)}_${novos}`,
        ...dados,tarefas:'',pecasNecessarias:'',hhPrevista:0,criadaEm:agora,atualizadaEm:agora};
      lista.unshift(novo);
      porChave.set(chavePlanoEquip(novo),novo);
      novos++;
    }
  }
  if(salvarPlanos(lista)){
    fecharFormPlano();
    renderizarPlanos();
    alert(`Importação concluída: ${novos} plano(s) novo(s), ${atualizados} atualizado(s)${ignorados?`, ${ignorados} linha(s) ignorada(s) sem código/equipamento/TAG/FT`:''}.`);
  }
}
async function exportarPlanosCSV(){
  // Mesmo recorte da tela: todos os planos do cadastro, respeitando só
  // a busca/filtros da tela de Planos — o período do topo não corta.
  const lista=planosTelaDados().filtrados.map(x=>x.p).slice().sort((a,b)=>String(a.codigo||'').localeCompare(String(b.codigo||''),'pt-BR',{numeric:true}));
  if(!lista.length){alert('Não existem planos para exportar com a busca/filtros selecionados.');return;}
  const linhas=lista.map(p=>{
    const st=planoStatus(p);
    return [p.codigo,nomeEquipamentoRegistro(p),p.tag||'',p.descricao,p.ft,planoEhHoras(p)?'Horas':'Dias',equipeValidaPlano(p.equipe),planoObsoleto(p)?'Obsoleto':'Ativo',p.hhPrevista||0,
      p.ultimaData||'',st.proxima?dataLocalISO(st.proxima):'',st.ultima??'',st.atual??'',st.proximoHorimetro??'',st.rotulo,
      String(p.tarefas||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean).join(' | '),
      String(p.pecasNecessarias||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean).join(' | ')];
  });
  const cab=['codigo','equipamento','tag','descricao','ft','unidade_ft','equipe','status_plano','hh_prevista','ultima_manutencao','proxima_manutencao','horimetro_ultima','horimetro_atual','proximo_horimetro','status','tarefas','pecas_necessarias'];
  const csv='\uFEFF'+[cab.join(';'),...linhas.map(l=>l.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';'))].join('\r\n');
  await salvarArquivoApp(new Blob([csvEmMaiusculas(csv)],{type:'text/csv;charset=utf-8;'}),'Planos_Manutencao_PCM.csv');
}
// Envia os planos cadastrados para as colunas do Mapa 52 Semanas.
// Só preenche as colunas (com confirmação se já houver algo); o Mapa
// continua gerando do jeito aprovado, sem mudar a lógica dele.
function enviarPlanosAoMapa(){
  const todosAtivos=lerPlanos().filter(planoAtivo); const lista=todosAtivos.filter(p=>!planoEhHoras(p)).slice().sort((a,b)=>String(a.codigo||'').localeCompare(String(b.codigo||''),'pt-BR',{numeric:true}));
  if(!lista.length){alert('Não existem planos ativos para enviar ao Mapa. Plano obsoleto não entra no Mapa 52 Semanas.');return;}
  const temAlgo=MAPA52_CAMPOS.some(c=>document.getElementById('mapa52-'+c)?.value.trim());
  if(temAlgo&&!confirm(`Substituir as colunas atuais do Mapa 52 Semanas pelos ${lista.length} plano(s) cadastrados?`)) return;
  const valores={
    manutencao:lista.map(p=>p.codigo||''),
    equipamento:lista.map(p=>nomeEquipamentoRegistro(p)||''),
    descricao:lista.map(p=>[p.tag?'TAG '+p.tag:'',p.descricao||''].filter(Boolean).join(' — ')),
    ft:lista.map(p=>p.ft||''),
    equipe:lista.map(p=>equipeValidaPlano(p.equipe)),
    data:lista.map(p=>p.ultimaData?dataBRPlano(p.ultimaData):'')
  };
  MAPA52_CAMPOS.forEach(c=>{const el=document.getElementById('mapa52-'+c);if(el)el.value=valores[c].join('\n');});
  mapa52AtualizarContagens();
  mapa52Salvar();
  alternarPagina('mapa52');
  alert(`${lista.length} plano(s) em dias enviados ao Mapa 52 Semanas${todosAtivos.length>lista.length?`; ${todosAtivos.length-lista.length} plano(s) em horas (horímetro) ficaram fora, sem projetar como dias`:''}. Clique em Gerar mapa para conferir.`);
}

// ==================== SOBRESSALENTES / ESTOQUE SIMPLES ====================
// Peças críticas com estoque mínimo: abaixo do mínimo avisa em âmbar,
// zerada em vermelho, e a lista de compra sugere voltar ao dobro do mínimo.
function chaveSobressalentes(){ return `pcm_sobressalentes_${usuarioAtual}`; }
function sobEquipamentosEntradas(texto){
  const bruto=String(texto||'').trim(); if(!bruto)return [];
  const partes=(bruto.includes('|')||/[\n;]/.test(bruto))?bruto.split(/[;\n]/):bruto.split(',');
  return partes.map(x=>x.trim()).filter(Boolean).map(x=>{
    const [tag,...resto]=x.split('|');
    return {tag:(tag||'').trim(),nome:resto.join('|').trim()};
  });
}
function sobLigaEquipamento(peca,eq,listaEq){
  return sobEquipamentosEntradas(peca?.equipamentos).some(entrada=>
    eqRegistroLigaEquipamento({tag:entrada.tag,equipamento:entrada.nome},eq,listaEq));
}
function sobEntradasAmbiguas(peca,listaEq){
  return sobEquipamentosEntradas(peca?.equipamentos).filter(entrada=>
    !entrada.nome&&eqTagRepetida(entrada.tag,listaEq));
}
function lerSobressalentes(){ return lerListaLocalStorage(chaveSobressalentes()); }
// Base unica de itens: Sobressalentes e Itens do sistema sao a mesma lista.
// Item antigo (sem o campo) continua sobressalente; sobressalente:false e
// item so de catalogo (ex.: redutor que nao fica em estoque, mas compra).
function ehSobressalente(p){ return !!p&&p.sobressalente!==false; }
function lerItensSistema(){ return lerSobressalentes(); }
function itemPorCodigo(codigo){ const c=chaveCodigoItem(codigo); return c?lerSobressalentes().find(p=>chaveCodigoItem(p.codigo)===c)||null:null; }
function salvarSobressalentes(lista){ const ok=salvarLocalStorage(chaveSobressalentes(), lista); if(ok)marcarDadosAlterados('sobressalentes'); return ok; }
function chaveMovEstoque(){ return `pcm_movimentacoes_estoque_${usuarioAtual}`; }
function lerMovEstoque(){ return lerListaLocalStorage(chaveMovEstoque()); }
function salvarMovEstoque(lista){ const ok=salvarLocalStorage(chaveMovEstoque(), lista); if(ok)marcarDadosAlterados('sobressalentes'); return ok; }
function numEstoque(v){ const n=Number(String(v??'').replace(',','.')); return Number.isFinite(n)?n:0; }
function fmtQtdEstoque(v){ return numEstoque(v).toLocaleString('pt-BR',{maximumFractionDigits:2}); }
function fmtPrecoEstoque(v){ return numEstoque(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); }
function statusPeca(p){
  const est=numEstoque(p.estoque), min=numEstoque(p.minimo);
  if(est<=0) return {classe:'zerada',rotulo:'Zerada'};
  if(min>0&&est<min) return {classe:'abaixo',rotulo:'Abaixo do mínimo'};
  if(min>0&&est===min) return {classe:'nomínimo',rotulo:'No mínimo'};
  return {classe:'ok',rotulo:'OK'};
}
function qtdSugeridaCompra(p){
  const est=numEstoque(p.estoque), min=numEstoque(p.minimo);
  if(est>0&&(min<=0||est>=min)) return 0;
  // Sugestão: comprar para voltar ao dobro do estoque mínimo.
  if(min>0) return Math.max(0, min*2-est);
  return 1;
}
function pecasParaComprar(){ return lerSobressalentes().filter(p=>ehSobressalente(p)&&qtdSugeridaCompra(p)>0)
  .sort((a,b)=>numEstoque(a.estoque)-numEstoque(b.estoque)||String(a.codigo||'').localeCompare(String(b.codigo||''),'pt-BR',{numeric:true})); }
function renderizarSobressalentes(){
  const lista=lerSobressalentes().filter(ehSobressalente);
  const busca=normalizarTextoEq(document.getElementById('sb-busca')?.value||'');
  const filtro=document.getElementById('sb-filtro-status')?.value||'';
  const setTxt=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  setTxt('sb-total',lista.length);
  setTxt('sb-total-abaixo',lista.filter(p=>statusPeca(p).classe==='abaixo'||statusPeca(p).classe==='nomínimo').length);
  setTxt('sb-total-zeradas',lista.filter(p=>statusPeca(p).classe==='zerada').length);
  const valor=lista.reduce((s,p)=>s+numEstoque(p.estoque)*numEstoque(p.preco),0);
  setTxt('sb-valor-estoque',valor>0?fmtPrecoEstoque(valor):'—');
  const ordemClasse={zerada:0,abaixo:1,'nomínimo':2,ok:3};
  const filtradas=lista.map(p=>({p,st:statusPeca(p)}))
    .filter(({p,st})=>(!filtro||st.classe===filtro||(filtro==='abaixo'&&st.classe==='nomínimo'))
      &&(!busca||[p.codigo,p.descricao,p.narrativa,p.marca,p.local,p.equipamentos,p.fornecedor].some(x=>normalizarTextoEq(x).includes(busca))))
    .sort((a,b)=>ordemClasse[a.st.classe]-ordemClasse[b.st.classe]
      ||String(a.p.codigo||'').localeCompare(String(b.p.codigo||''),'pt-BR',{numeric:true}));
  const tbody=document.getElementById('sb-tabela');
  if(!tbody) return;
  if(!filtradas.length){
    tbody.innerHTML=`<tr><td colspan="8" class="om-empty">${lista.length?'Nenhuma peça encontrada para os filtros selecionados.':'Nenhuma peça cadastrada. Clique em “Nova peça” ou importe a lista do almoxarifado.'}</td></tr>`;
    return;
  }
  renderizarLinhasEmLotes(tbody, filtradas, ({p,st})=>{
    const sugerida=qtdSugeridaCompra(p);
    return `<tr class="sb-linha ${st.classe}">
    <td><span class="eq-tag">${escapeHtml(p.codigo)}</span></td>
    <td>${escapeHtml(p.descricao||'—')}${p.marca?`<br><small class="text-muted">Marca: ${escapeHtml(p.marca)}</small>`:''}${p.equipamentos?`<br><small class="text-muted">Equip.: ${escapeHtml(p.equipamentos)}</small>`:''}${p.fornecedor?`<br><small class="text-muted">${escapeHtml(p.fornecedor)}</small>`:''}</td>
    <td><strong class="sb-estoque ${st.classe}">${escapeHtml(fmtQtdEstoque(p.estoque))}</strong> ${escapeHtml(p.unidade||'un')}<br><small class="text-muted">mín. ${escapeHtml(fmtQtdEstoque(p.minimo))}</small></td>
    <td>${escapeHtml(p.local||'—')}</td>
    <td>${numEstoque(p.preco)>0?escapeHtml(fmtPrecoEstoque(p.preco)):'—'}</td>
    <td><span class="sb-status ${st.classe}">${escapeHtml(st.rotulo)}</span>${sugerida>0?`<br><small class="sb-comprar">Comprar ${escapeHtml(fmtQtdEstoque(sugerida))} ${escapeHtml(p.unidade||'un')}</small>`:''}</td>
    <td><button class="om-icon-btn" title="Ver narrativa completa" onclick="verNarrativaItem('${p.id}','sobressalentes')"><i class="fas fa-eye"></i></button><button class="om-icon-btn" title="Entrada / saída de estoque" onclick="abrirMovimentacaoPeca('${p.id}')"><i class="fas fa-exchange-alt"></i></button><button class="om-icon-btn" title="Histórico de movimentações" onclick="abrirHistoricoPeca('${p.id}')"><i class="fas fa-history"></i></button><button class="om-icon-btn" title="Editar" onclick="novaPeca('${p.id}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirPeca('${p.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`;});
}

// Itens do sistema: lista completa (mesma base). Sobressalente marcado
// aparece tambem em Sobressalentes; desmarcado fica so no catalogo.
function renderizarItensSistema(){
  const lista=lerItensSistema();
  const busca=normalizarTextoEq(document.getElementById('is-busca')?.value||'');
  const filtro=document.getElementById('is-filtro')?.value||'';
  const setTxt=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  setTxt('is-total',lista.length);
  setTxt('is-total-sob',lista.filter(ehSobressalente).length);
  setTxt('is-total-catalogo',lista.filter(p=>!ehSobressalente(p)).length);
  setTxt('is-total-narrativa',lista.filter(p=>String(p.narrativa||'').trim()).length);
  const filtradas=lista
    .filter(p=>(!filtro||(filtro==='sobressalente'?ehSobressalente(p):!ehSobressalente(p)))
      &&(!busca||[p.codigo,p.descricao,p.narrativa,p.marca,p.equipamentos,p.fornecedor,p.local].some(x=>normalizarTextoEq(x).includes(busca))))
    .sort((a,b)=>String(a.codigo||'').localeCompare(String(b.codigo||''),'pt-BR',{numeric:true}));
  const tbody=document.getElementById('is-tabela');
  if(!tbody)return;
  if(!filtradas.length){
    tbody.innerHTML=`<tr><td colspan="7" class="om-empty">${lista.length?'Nenhum item encontrado para os filtros selecionados.':'Nenhum item cadastrado. Clique em “Novo item” ou importe a planilha (aba Sobressalentes — do Excel só sobe quem está Sobressalente = sim).'}</td></tr>`;
    return;
  }
  renderizarLinhasEmLotes(tbody, filtradas, p=>{
    const sob=ehSobressalente(p); const st=sob?statusPeca(p):null;
    return `<tr>
    <td><span class="eq-tag">${escapeHtml(p.codigo)}</span></td>
    <td><strong>${escapeHtml(p.descricao||'—')}</strong>${p.narrativa?'':'<br><small class="sb-comprar">Sem narrativa — complete para comprar sem erro.</small>'}${p.fornecedor?`<br><small class="text-muted">${escapeHtml(p.fornecedor)}</small>`:''}</td>
    <td>${escapeHtml(p.marca||'—')}</td>
    <td>${escapeHtml(p.equipamentos||'—')}</td>
    <td>${sob?`<span class="sb-status ${st.classe}">Sobressalente</span><br><small class="text-muted">estoque ${escapeHtml(fmtQtdEstoque(p.estoque))} ${escapeHtml(p.unidade||'un')} · mín. ${escapeHtml(fmtQtdEstoque(p.minimo))}${p.local?' · '+escapeHtml(p.local):''}</small>`:'<span class="sb-mov ajuste">Só catálogo</span><br><small class="text-muted">para pedido de compra</small>'}</td>
    <td>${numEstoque(p.preco)>0?escapeHtml(fmtPrecoEstoque(p.preco)):'—'}</td>
    <td><button class="om-icon-btn" title="Ver narrativa completa" onclick="verNarrativaItem('${p.id}','itens')"><i class="fas fa-eye"></i></button>${sob?`<button class="om-icon-btn" title="Entrada / saída de estoque" onclick="abrirMovimentacaoPeca('${p.id}')"><i class="fas fa-exchange-alt"></i></button><button class="om-icon-btn" title="Histórico de movimentações" onclick="abrirHistoricoPeca('${p.id}')"><i class="fas fa-history"></i></button>`:''}<button class="om-icon-btn" title="Editar (marcar/desmarcar sobressalente)" onclick="novaPeca('${p.id}','itens')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirPeca('${p.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`;});
}
let itemDetalheModalEstado=null;
function fecharDetalheItem(){
  const modal=document.getElementById('item-detalhe-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaDetalheItem);
  if(itemDetalheModalEstado){
    document.body.style.overflow=itemDetalheModalEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=itemDetalheModalEstado;
    itemDetalheModalEstado=null;
    // O modal nao rola a pagina; restaurar mesmo assim garante a posicao
    // exata da lista ao fechar, mesmo com milhares de itens.
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
function teclaDetalheItem(event){
  if(event.key==='Escape')fecharDetalheItem();
}
function editarItemDoDetalhe(id,origem){
  fecharDetalheItem();
  novaPeca(id,origem==='sobressalentes'?'sobressalentes':'itens');
}
function verNarrativaItem(id,origem='itens'){
  const p=lerItensSistema().find(x=>x.id===id);
  if(!p)return;
  // Compatibilidade com chamadas antigas que passavam a area da pagina.
  const origemNormalizada=origem==='sb-detalhe-area'?'sobressalentes':origem;
  fecharDetalheItem();
  itemDetalheModalEstado={
    overflowAnterior:document.body.style.overflow||'',
    scrollX:window.scrollX||0,
    scrollY:window.scrollY||0,
    elementoAnterior:document.activeElement||null
  };
  const sob=ehSobressalente(p);
  const modal=document.createElement('div');
  modal.id='item-detalhe-modal';
  modal.className='item-detalhe-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','item-detalhe-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela" id="is-detalhe">
    <div class="item-detalhe-topo">
      <h3 id="item-detalhe-titulo"><i class="fas fa-list"></i> ${escapeHtml(p.codigo)} — ${escapeHtml(p.descricao||'')}</h3>
      <span class="item-detalhe-acoes"><button type="button" class="btn btn-sm btn-outline-light" onclick="editarItemDoDetalhe('${p.id}','${origemNormalizada}')"><i class="fas fa-edit"></i> Editar</button>
      <button type="button" class="item-detalhe-fechar" aria-label="Fechar detalhe do item" title="Fechar" onclick="fecharDetalheItem()"><i class="fas fa-times"></i></button></span>
    </div>
    <div class="item-detalhe-corpo">
      <p class="mb-2">${sob?'Sobressalente (com estoque)':'Só catálogo (não sobressalente — para pedido de compra)'}${sob?` · Estoque: <strong>${escapeHtml(fmtQtdEstoque(p.estoque))} ${escapeHtml(p.unidade||'un')}</strong> · mínimo ${escapeHtml(fmtQtdEstoque(p.minimo))}${p.local?' · Local: <strong>'+escapeHtml(p.local)+'</strong>':''}`:''}${p.marca?' · Marca/fabricante: <strong>'+escapeHtml(p.marca)+'</strong>':''}${p.equipamentos?' · Equipamento: <strong>'+escapeHtml(p.equipamentos)+'</strong>':''}${p.fornecedor?' · Fornecedor: <strong>'+escapeHtml(p.fornecedor)+'</strong>':''}${numEstoque(p.preco)>0?' · Preço estimado: <strong>'+escapeHtml(fmtPrecoEstoque(p.preco))+'</strong>':''}</p>
      <h4 class="mb-2">Narrativa completa</h4>
      <p class="item-detalhe-narrativa mb-3">${p.narrativa?escapeHtml(p.narrativa):'<span class="sb-comprar">Sem narrativa cadastrada. Edite o item e complete modelo, especificação, código do fabricante e marca.</span>'}</p>
      ${p.observacoes?`<p class="mb-3"><strong>Observações:</strong> ${escapeHtml(p.observacoes)}</p>`:''}
    </div>
  </section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharDetalheItem();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaDetalheItem);
  modal.querySelector('.item-detalhe-fechar')?.focus({preventScroll:true});
}
// ===== Visualizacao rapida em janela suspensa (ordens, planos, analises,
// equipamentos) — mesmo padrao aprovado em Itens do sistema/Sobressalentes:
// modal sobre a lista, X / clique fora / Esc fecham, rolagem interna e a
// posicao/foco da lista sao restaurados ao fechar.
let visualizacaoRapidaEstado=null;
function fecharVisualizacaoRapida(){
  const modal=document.getElementById('visualizacao-rapida-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaVisualizacaoRapida);
  if(visualizacaoRapidaEstado){
    document.body.style.overflow=visualizacaoRapidaEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=visualizacaoRapidaEstado;
    visualizacaoRapidaEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
function teclaVisualizacaoRapida(event){
  if(event.key==='Escape')fecharVisualizacaoRapida();
}
function abrirVisualizacaoRapida(titulo,icone,corpoHTML,editarHTML){
  fecharVisualizacaoRapida();
  visualizacaoRapidaEstado={
    overflowAnterior:document.body.style.overflow||'',
    scrollX:window.scrollX||0,
    scrollY:window.scrollY||0,
    elementoAnterior:document.activeElement||null
  };
  const modal=document.createElement('div');
  modal.id='visualizacao-rapida-modal';
  modal.className='item-detalhe-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','visualizacao-rapida-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela">
    <div class="item-detalhe-topo">
      <h3 id="visualizacao-rapida-titulo"><i class="fas ${icone}"></i> ${titulo}</h3>
      <span class="item-detalhe-acoes">${editarHTML||''}
      <button type="button" class="item-detalhe-fechar" aria-label="Fechar visualização rápida" title="Fechar" onclick="fecharVisualizacaoRapida()"><i class="fas fa-times"></i></button></span>
    </div>
    <div class="item-detalhe-corpo">${corpoHTML}</div>
  </section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharVisualizacaoRapida();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaVisualizacaoRapida);
  modal.querySelector('.item-detalhe-fechar')?.focus({preventScroll:true});
}
function vrBotaoEditar(tipo,id){
  return `<button type="button" class="btn btn-sm btn-outline-light" onclick="editarDaVisualizacaoRapida('${tipo}','${id}')"><i class="fas fa-edit"></i> Editar</button>`;
}
function vrAcoesOrdem(id){
  const ordem=lerOrdens().find(x=>x.id===id);
  const remarcar=ordem&&ordemVencida(ordem,dataLocalISO())
    ?`<button type="button" class="btn btn-sm btn-outline-light" title="Remarcar ordem vencida para outro dia/mês" onclick="abrirRemarcarVencidas('${id}')"><i class="fas fa-calendar-days"></i> Remarcar</button>`:'';
  return remarcar+`<button type="button" class="btn btn-sm btn-outline-light" title="Visualizar folha da ordem" onclick="visualizarOrdem('${id}')"><i class="fas fa-file-alt"></i> Visualizar folha</button><button type="button" class="btn btn-sm btn-primary" title="Baixar ordem (PDF) para a programação" onclick="baixarOrdem('${id}')"><i class="fas fa-download"></i> Baixar ordem (PDF)</button>`+vrBotaoEditar('ordem',id);
}
function editarDaVisualizacaoRapida(tipo,id){
  fecharVisualizacaoRapida();
  if(tipo==='ordem')novaOrdemManutencao(id);
  else if(tipo==='plano')novoPlano(id);
  else if(tipo==='equipamento')novoEquipamento(id);
  else if(tipo==='analise'){const a=lerAnalises().find(x=>x.id===id);if(a)novaAnalise(a.tipo,a.id);}
  else if(tipo==='tecnico')novoTecnico(id);
}
function vrGrade(campos){
  // campos: [[rotulo, valorHTML], ...] — valor ja escapado/formatado.
  return `<div class="vr-grade">${campos.map(([rotulo,valor])=>`<div class="vr-campo"><span>${escapeHtml(rotulo)}</span><strong>${valor}</strong></div>`).join('')}</div>`;
}
function vrTexto(v){ const t=String(v??'').trim(); return t?escapeHtml(t):'—'; }
function vrSecao(titulo,conteudoHTML){
  return conteudoHTML?`<h4 class="vr-secao-titulo">${escapeHtml(titulo)}</h4><div class="vr-secao">${conteudoHTML}</div>`:'';
}
function vrLista(linhas){
  const itens=(linhas||[]).map(x=>String(x??'').trim()).filter(Boolean);
  return itens.length?`<ul class="vr-lista">${itens.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>`:'';
}
function vrData(v){
  if(!v)return '—';
  const texto=String(v);
  if(texto.includes('T')){const d=new Date(texto);return Number.isNaN(d.getTime())?escapeHtml(texto):escapeHtml(d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}));}
  return escapeHtml(dataBRPlano(texto));
}
function verOrdemRapido(id){
  const o=lerOrdens().find(x=>x.id===id);
  if(!o)return;
  const eq=progEquipeOrdem(o);
  const ck=checklistProgresso(o);
  const itens=itensVinculadosOrdem(o);
  const anexos=anexosOrdem(o);
  const corpo=`
    ${vrGrade([
      ['Número interno',vrTexto(o.numero)],
      ['Número externo (sistema externo)',vrTexto(o.numeroExterno)],
      ['Equipamento',vrTexto(o.equipamento)],['TAG',vrTexto(o.tag)],
      ['Setor / área',vrTexto(o.setor)],
      ['Equipe',`<span class="pl-equipe ${classeEquipe(eq)}">${escapeHtml(eq)}</span>`],
      ['Responsável',vrTexto(responsavelOrdemTexto(o))],
      ['Tipo',vrTexto(o.tipo)],
      ['Plano',vrTexto(planoOrdemTexto(o))],
      ['Prioridade',vrTexto(o.prioridade)],
      ['Status',`<span class="om-status" data-status="${escapeHtml(o.status||'')}">${vrTexto(o.status)}</span>`],
      ['Solicitante',vrTexto(o.solicitante)],
      ['Abertura',vrData(o.dataAbertura)],
      ['Data prevista',vrData(o.dataPrevista)+(ordemVencida(o,dataLocalISO())?` <span class="om-atraso">(${diasAtrasoOrdem(o,dataLocalISO())} dia${diasAtrasoOrdem(o,dataLocalISO())===1?'':'s'} de atraso)</span>`:'')],
      ['Início',vrData(o.dataHoraInicio)],
      ['Término',vrData(o.dataHoraFim)],
      ['HH prevista (serviço)',escapeHtml(formatarHorasMinutos((Number(o.hhPrevista)||0)*60))],
      ['Técnicos',escapeHtml(qtdTecnicosOrdem(o))],
      ['HH total prevista',escapeHtml(formatarHorasMinutos(hhTotalOrdem(o)*60))],
      ['HH realizada',Number(o.hhRealizada)>0?escapeHtml(formatarHorasMinutos(Number(o.hhRealizada)*60)):'—'],
      ['Checklist',ck.total?`${ck.feitas} de ${ck.total} tarefas (${ck.pct}%)`:'Sem tarefas'],
      ['Anexos',anexos.length?`${anexos.length} anexo${anexos.length>1?'s':''}`:'Nenhum']
    ])}
    ${vrSecao('Descrição do serviço',o.descricao?`<p class="vr-texto">${escapeHtml(descricaoSemChecklist(o.descricao)||o.descricao)}</p>`:'')}
    ${vrSecao('Falha / necessidade',o.falha?`<p class="vr-texto">${escapeHtml(o.falha)}</p>`:'')}
    ${vrSecao('Recomendações de segurança',`<p class="vr-texto">${escapeHtml(recomendacoesSegurancaOrdem(o))}</p>`)}
    ${(()=>{const info=retrabalhoDaOrdem(o,lerOrdens());if(!info)return '';return vrSecao('Retrabalho',`<p class="vr-texto">${retrabalhoEtiquetaHTML(info,true)}${info.situacao!=='pendente'?` <button type="button" class="retrabalho-btn" onclick="desfazerRetrabalho('${o.id}')">Desfazer</button>`:''}<br>Mesma falha voltou ${info.dias===0?'no mesmo dia':(info.dias===1?'1 dia':info.dias+' dias')} depois da ordem ${escapeHtml(info.deNumero||'anterior')}${info.dataConclusaoAnterior?' encerrada/concluída em '+escapeHtml(dataBRPlano(info.dataConclusaoAnterior)):''}. Falha anterior: ${escapeHtml(info.falhaAnterior||'—')}.${info.situacao==='pendente'?' Confirme se foi retrabalho mesmo ou descarte (descartado não entra no percentual).':(info.situacao==='confirmado'?' Confirmado por você: entra no percentual.':' Descartado por você: não entra no percentual.')}</p>`);})()}
    ${vrSecao('Checklist',vrLista(checklistOrdem(o).map(i=>`${i.feito?'☑':'☐'} ${i.texto}${checklistMetaTexto(i)?' — '+checklistMetaTexto(i):''}`)))}
    ${vrSecao('Itens do sistema vinculados',itens.length?`<ul class="vr-lista">${itens.map(i=>`<li><strong>${escapeHtml(i.codigo)}</strong> — ${escapeHtml(i.descricao||'')} · ${escapeHtml(rotuloTipoVinculo(i.tipo))} · ${escapeHtml(fmtQtdEstoque(i.quantidade))} ${escapeHtml(i.unidade||'un')}</li>`).join('')}</ul>`:'')}
    ${vrSecao('Materiais / recursos',o.materiais?`<p class="vr-texto">${escapeHtml(o.materiais)}</p>`:'')}
    ${vrSecao('Anexos',anexos.length?vrLista(anexos.map(a=>`${a.legenda||a.nome} (${a.tipo})`)):'')}
    ${vrSecao('Apontamento / execução',[o.execucao,o.observacaoAtividade].filter(x=>String(x||'').trim()).map(x=>`<p class="vr-texto">${escapeHtml(x)}</p>`).join(''))}
    ${vrSecao('Histórico de remarcações',vrLista(textoHistoricoRemarcacoes(o)))}
    ${(o.tecnicoNome||o.tecnicoChapa||o.assinaturaExecutante)?vrSecao('Executante',`<p class="vr-texto">${escapeHtml((tecnicosApontamentoOrdem(o).length>1?['técnicos apontados: '+textoTecnicosApontamento(o)]:[o.tecnicoNome,o.tecnicoChapa?'chapa '+o.tecnicoChapa:'']).concat(o.assinaturaConfirmada?'execução confirmada':'').filter(Boolean).join(' · '))}</p>`):''}`;
  abrirVisualizacaoRapida(`${escapeHtml(o.numero||'Ordem')}${o.numeroExterno?' · Nº externo: '+escapeHtml(o.numeroExterno):''}`,'fa-clipboard-list',corpo,vrAcoesOrdem(o.id));
}
function verPlanoRapido(id){
  const p=lerPlanos().find(x=>x.id===id);
  if(!p)return;
  const st=planoStatus(p);
  const aberta=planoCicloChave(p)?ordemAbertaDoPlano(p,planoCicloChave(p)):null;
  const tarefas=String(p.tarefas||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const pecas=String(p.pecasNecessarias||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const corpo=`
    ${vrGrade([
      ['Código do plano',vrTexto(p.codigo)],
      ['Nome',vrTexto(nomeEquipamentoRegistro(p))],['Equipamento',vrTexto(p.tag)],
      ['Equipe',`<span class="pl-equipe ${escapeHtml(equipeValidaPlano(p.equipe))}">${escapeHtml(equipeValidaPlano(p.equipe))}</span>`],
      ['Status do plano',`<span class="pl-status ${planoObsoleto(p)?'obsoleto':'emdia'}">${planoObsoleto(p)?'Obsoleto':'Ativo'}</span>`],
      ['Situação',`<span class="pl-status ${st.classe}">${escapeHtml(st.rotulo)}</span>`],
      ['FT (faixa de tempo)',escapeHtml(planoTextoFt(p))],
      ['Última manutenção',planoEhHoras(p)?(st.ultima!=null?'Horímetro '+escapeHtml(fmtHorimetro(st.ultima)):'—')+(p.ultimaData?' · '+escapeHtml(dataBRPlano(p.ultimaData)):''):vrData(p.ultimaData)],
      ['Horímetro atual',planoEhHoras(p)?(st.atual!=null?escapeHtml(fmtHorimetro(st.atual))+' h':'Não informado'):'—'],
      ['Próxima manutenção',planoEhHoras(p)?(st.proximoHorimetro!=null?'Horímetro '+escapeHtml(fmtHorimetro(st.proximoHorimetro)):'—'):escapeHtml(dataBRPlano(st.proxima))],
      ['HH prevista',Number(p.hhPrevista)>0?escapeHtml(formatarHorasMinutos(Number(p.hhPrevista)*60)):'—'],
      ['Ordem do próximo ciclo',aberta?escapeHtml(aberta.numero||'Sim')+' aberta'+(st.proxima&&String(aberta.dataPrevista||'').slice(0,10)!==dataLocalISO(st.proxima)?' · remarcada para '+escapeHtml(dataBRPlano(aberta.dataPrevista)):''):'Nenhuma gerada ainda'],
      ['Última ordem encerrada',escapeHtml(textoUltimaOrdemEncerradaPlano(p)||'Nenhuma ainda')]
    ])}
    ${vrSecao('Descrição do serviço',p.descricao?`<p class="vr-texto">${escapeHtml(p.descricao)}</p>`:'')}
    ${vrSecao('Tarefas / checklist',vrLista(tarefas))}
    ${vrSecao('Peças necessárias',vrLista(pecas))}`;
  abrirVisualizacaoRapida(`${escapeHtml(p.codigo||'Plano')}${p.descricao?' — '+escapeHtml(p.descricao):''}`,'fa-calendar-check',corpo,vrBotaoEditar('plano',p.id));
}
function vrResumoAnalise(a){
  const d=a.dados||{};
  if(a.tipo==='5porques'){
    const corr=(d.corretivas||[]).map(anNormalizarCorretiva).filter(c=>c.acao.trim());
    const prev=(d.preventivas||[]).filter(x=>String(x?.acao||'').trim());
    return [
      vrSecao('Fato',d.fato?`<p class="vr-texto">${escapeHtml(d.fato)}</p>`:''),
      vrSecao('Descrição da ocorrência',d.descricao?`<p class="vr-texto">${escapeHtml(d.descricao)}</p>`:''),
      vrGrade([['Componente que falhou',vrTexto(d.componente)],['Causa (ranking)',vrTexto(d.causa)]]),
      vrSecao('Porquês',vrLista((d.porques||[]).map((q,i)=>String(q||'').trim()?`${i+1}. ${q}`:''))),
      `<div class="vr-causa-raiz${d.causaRaiz?'':' vazia'}"><span>CAUSA RAIZ</span><strong>${escapeHtml(d.causaRaiz||'NÃO IDENTIFICADA')}</strong></div>`,
      vrSecao(`Corretivas (${corr.length})`,vrLista(corr.map(c=>`${c.acao}${c.responsavel?' — '+c.responsavel:''}${c.data?' · '+dataBRPlano(c.data):''}`))),
      vrSecao(`Preventivas (${prev.length})`,vrLista(prev.map(x=>`${x.acao}${x.responsavel?' — '+x.responsavel:''}${x.prazo?' · prazo '+dataBRPlano(x.prazo):''}`)))
    ].join('');
  }
  if(a.tipo==='ishikawa'){
    return [
      vrSecao('Problema',d.problema?`<p class="vr-texto">${escapeHtml(d.problema)}</p>`:''),
      ...AN_6M.map(([chave,rotulo])=>vrSecao(rotulo,vrLista(d[chave]||[]))),
      vrSecao('Conclusão / causa mais provável',d.conclusao?`<p class="vr-texto">${escapeHtml(d.conclusao)}</p>`:'')
    ].join('');
  }
  if(a.tipo==='5w2h'){
    const acoes=(d.acoes||[]).filter(x=>String(x?.oque||'').trim());
    return vrSecao(`Ações 5W2H (${acoes.length})`,acoes.length?`<ul class="vr-lista">${acoes.map(x=>`<li><strong>${escapeHtml(x.oque)}</strong>${[x.quem?'quem: '+x.quem:'',x.quando?'quando: '+dataBRPlano(x.quando):'',x.onde?'onde: '+x.onde:'',x.quanto?'quanto: '+x.quanto:''].filter(Boolean).length?' — '+escapeHtml([x.quem?'quem: '+x.quem:'',x.quando?'quando: '+dataBRPlano(x.quando):'',x.onde?'onde: '+x.onde:'',x.quanto?'quanto: '+x.quanto:''].filter(Boolean).join(' · ')):''}${x.porque?`<br><small>Por quê: ${escapeHtml(x.porque)}</small>`:''}${x.como?`<br><small>Como: ${escapeHtml(x.como)}</small>`:''}</li>`).join('')}</ul>`:'<p class="vr-texto">Sem ações preenchidas.</p>');
  }
  if(a.tipo==='oee'){
    const r=calcularOEE(d);
    return [vrGrade([['Período',escapeHtml((d.periodoInicio?dataBRPlano(d.periodoInicio):'—')+' a '+(d.periodoFim?dataBRPlano(d.periodoFim):'—'))],
      ['Disponibilidade',escapeHtml(oeePct(r.disponibilidade))],['Performance',escapeHtml(oeePct(r.performance))],
      ['Qualidade',escapeHtml(oeePct(r.qualidade))],['OEE',escapeHtml(oeePct(r.oee))]]),
      vrSecao('Conclusão / onde está a maior perda',d.conclusao?`<p class="vr-texto">${escapeHtml(d.conclusao)}</p>`:'')].join('');
  }
  return [
    vrSecao('Problema / objetivo',d.problema?`<p class="vr-texto">${escapeHtml(d.problema)}</p>`:''),
    vrSecao('P — Planejar',d.planejar?`<p class="vr-texto">${escapeHtml(d.planejar)}</p>`:''),
    vrSecao('D — Executar',d.executar?`<p class="vr-texto">${escapeHtml(d.executar)}</p>`:''),
    vrSecao('C — Verificar',d.verificar?`<p class="vr-texto">${escapeHtml(d.verificar)}</p>`:''),
    vrSecao('A — Agir',d.agir?`<p class="vr-texto">${escapeHtml(d.agir)}</p>`:''),
    vrSecao('Resultado / conclusão',d.resultado?`<p class="vr-texto">${escapeHtml(d.resultado)}</p>`:'')
  ].join('');
}
function verAnaliseRapido(id){
  const a=lerAnalises().find(x=>x.id===id);
  if(!a)return;
  const ordem=[a.ordemNumero,a.ordemExterno?'Nº externo: '+a.ordemExterno:''].filter(Boolean).join(' · ');
  const corpo=`
    ${vrGrade([
      ['Tipo',escapeHtml(AN_TIPOS[a.tipo]||a.tipo||'—')],
      ['Status',`<span class="an-status ${anStatusClasse(a.status)}">${vrTexto(a.status||'Aberta')}</span>`],
      ['Equipamento',vrTexto(a.equipamento)],['TAG',vrTexto(a.tag)],
      ['Ordem ligada',vrTexto(ordem)],
      ['Data',vrData(a.data)],
      ['Responsável',vrTexto(a.responsavel)]
    ])}
    ${vrResumoAnalise(a)}
    ${vrSecao('Observações',a.observacoes?`<p class="vr-texto">${escapeHtml(a.observacoes)}</p>`:'')}`;
  abrirVisualizacaoRapida(escapeHtml(a.titulo||'(sem título)'),'fa-search-plus',corpo,vrBotaoEditar('analise',a.id));
}
function verEquipamentoRapido(id){
  const e=lerEquipamentos().find(x=>x.id===id);
  if(!e)return;
  const ordens=ordensDoEquipamento(e);
  const abertas=ordens.filter(o=>!['Concluída','Encerrada','Cancelada'].includes(o.status)).length;
  const corpo=`
    ${vrGrade([
      ['Tag / código',vrTexto(e.tag)],
      ['Nome / descrição',vrTexto(e.nome)],
      ['Área / setor',vrTexto(eqAreaEfetiva(e,lerEquipamentos()))],
      ['Equipamento-pai',vrTexto(e.paiTag)],
      ['Criticidade',etiquetaCriticidadeHTML(e)+(calcularCriticidadeEq(e)&&!e.criticidadeManual?` <small class="text-muted">(${calcularCriticidadeEq(e).pontos} pontos na matriz)</small>`:e.criticidadeManual?' <small class="text-muted">(manual)</small>':'')],
      ['Centro de Custo',vrTexto(e.centroCusto)],
      ['Fabricante / modelo',vrTexto(e.fabricanteModelo)],
      ['Ano',vrTexto(e.ano)],
      ['Ordens no histórico',escapeHtml(ordens.length)],
      ['Ordens abertas',escapeHtml(abertas)]
    ])}
    ${vrSecao('Observações',e.observacoes?`<p class="vr-texto">${escapeHtml(e.observacoes)}</p>`:'')}
    ${ordens.length?vrSecao('Ordens recentes',`<ul class="vr-lista">${ordens.slice().sort((a,b)=>String(b.dataAbertura||'').localeCompare(String(a.dataAbertura||''))).slice(0,5).map(o=>`<li><strong>${escapeHtml(o.numero||'—')}</strong>${o.numeroExterno?' · Nº externo: '+escapeHtml(o.numeroExterno):''} — ${escapeHtml(o.descricao||o.tipo||'')} · ${escapeHtml(o.status||'')}</li>`).join('')}</ul>`):''}`;
  abrirVisualizacaoRapida(`${escapeHtml(e.tag||'Equipamento')}${e.nome?' — '+escapeHtml(e.nome):''}`,'fa-industry',corpo,`<button type="button" class="btn btn-sm btn-outline-light" onclick="abrirFichaTecnica('${e.id}')"><i class="fas fa-id-card"></i> Ficha técnica</button>`+vrBotaoEditar('equipamento',e.id));
}
// Menu Sobressalentes (dropdown, mesmo padrao do menu Ferramentas)
function definirMenuSobressalentes(aberto){
  const grupo=document.getElementById('nav-sobressalentes');
  const toggle=document.getElementById('nav-sobressalentes-toggle');
  if(!grupo)return;
  grupo.classList.toggle('aberto',!!aberto);
  if(toggle)toggle.setAttribute('aria-expanded',aberto?'true':'false');
}
function alternarMenuSobressalentes(){
  const grupo=document.getElementById('nav-sobressalentes');
  definirMenuSobressalentes(!(grupo&&grupo.classList.contains('aberto')));
}
// Sempre fechado ao iniciar/login: nao lembra estado aberto.
function fecharMenuSobressalentes(){
  try{localStorage.removeItem('pcm_menu_sobressalentes_aberto');}catch(e){}
  definirMenuSobressalentes(false);
}
// Formulário do item em janela suspensa na frente da lista (editar e
// novo, em Sobressalentes e em Itens do sistema), mesmo padrão de
// Ordens/Planos/Equipamentos/Técnicos: modal com X, clique fora/Esc
// fecham, rolagem interna e, ao fechar/salvar, a posição e o foco da
// lista são restaurados. Movimentação e histórico têm janela própria
// (logo abaixo); a importação continua na página e fecharFormPeca
// também limpa essa área, como antes.
let formPecaEstado=null;
function teclaFormPeca(event){ if(event.key==='Escape')fecharFormPeca(); }
function fecharFormPeca(){
  const modal=document.getElementById('sb-form-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaFormPeca);
  ['sb-form-area','is-form-area'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML='';});
  if(formPecaEstado){
    document.body.style.overflow=formPecaEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=formPecaEstado;
    formPecaEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
// Telas de Sobressalentes/Itens bloqueadas ao editar (decisão de
// Davidson, 21/12/2026): item existente abre com TODOS os campos
// somente leitura, para nada ser alterado num clique distraído. Para
// liberar, clica em "Desbloquear edição" e digita exatamente o código
// atual; cancelar ou errar mantém tudo travado. Item novo nasce
// editável. Se liberar e mudar o código, os vínculos existentes
// (itens em ordens, movimentações, peças de planos, baixas) acompanham
// o novo código, sem quebrar estoque/histórico.
function aplicarTravaEdicaoPeca(travado){
  document.querySelectorAll('#form-sb input, #form-sb textarea, #form-sb select').forEach(campo=>{
    if(campo.type==='checkbox'||campo.type==='radio'||campo.tagName==='SELECT')campo.disabled=!!travado;
    else campo.readOnly=!!travado;
    campo.classList.toggle('sb-campo-travado',!!travado);
    campo.classList.toggle('sb-codigo-travado',!!travado&&campo.name==='codigo');
    if(travado){campo.setAttribute('aria-readonly','true');campo.title='Edição bloqueada — use Desbloquear edição para alterar';}
    else{campo.removeAttribute('aria-readonly');campo.removeAttribute('title');}
  });
}
function desbloquearEdicaoPeca(){
  const estado=formPecaEstado;
  if(!estado||!estado.codigoOriginal||estado.edicaoLiberada)return;
  const digitado=prompt(`A edição do item “${estado.codigoOriginal}” está bloqueada para nada ser alterado sem querer.\n\nPara liberar todos os campos, digite exatamente o código atual:`);
  if(digitado===null)return; // cancelou: continua tudo travado
  if(String(digitado).trim().toUpperCase()!==String(estado.codigoOriginal).trim().toUpperCase()){
    alert('Código digitado diferente do atual. A edição continua bloqueada.');
    return;
  }
  estado.edicaoLiberada=true;
  estado.codigoLiberado=true;
  aplicarTravaEdicaoPeca(false);
  const campo=document.querySelector('#form-sb input[name="codigo"]');
  if(campo){campo.focus({preventScroll:true});campo.select();}
  const botao=document.getElementById('sb-desbloquear-edicao');
  if(botao){botao.disabled=true;botao.innerHTML='<i class="fas fa-lock-open"></i> Edição liberada';}
  const nota=document.getElementById('sb-edicao-nota');
  if(nota)nota.textContent='Edição liberada. Ao salvar com outro código, ordens, movimentações e planos ligados passam a usar o novo código.';
}
// Nome antigo mantido: a autorização é a mesma, agora libera tudo.
function desbloquearCodigoPeca(){desbloquearEdicaoPeca();}
function trocarCodigoEmTextoPecas(texto,codigoAntigo,codigoNovo){
  return String(texto||'').split(/\r?\n/).map(linha=>{
    const m=linha.match(/^(\s*)([A-Za-z0-9][A-Za-z0-9._\/-]*)(.*)$/);
    if(!m||normalizarTextoEq(m[2])!==normalizarTextoEq(codigoAntigo))return linha;
    return m[1]+codigoNovo+m[3];
  }).join('\n');
}
function atualizarVinculosCodigoPeca(pecaId,codigoAntigo,codigoNovo){
  if(normalizarTextoEq(codigoAntigo)===normalizarTextoEq(codigoNovo))return;
  const mesmo=(codigo,itemId)=>itemId===pecaId||normalizarTextoEq(codigo)===normalizarTextoEq(codigoAntigo);
  const movs=lerMovEstoque(); let mudouMov=false;
  movs.forEach(m=>{if(mesmo(m.codigo,m.pecaId)){m.codigo=codigoNovo;mudouMov=true;}});
  if(mudouMov)salvarMovEstoque(movs);
  const ordens=lerOrdens(); let mudouOrdem=false;
  ordens.forEach(o=>{
    if(Array.isArray(o.itensVinculados))o.itensVinculados.forEach(i=>{if(mesmo(i.codigo,i.itemId)){i.codigo=codigoNovo;mudouOrdem=true;}});
    if(Array.isArray(o.pecasBaixadas))o.pecasBaixadas.forEach(b=>{if(mesmo(b.codigo,b.pecaId)){b.codigo=codigoNovo;mudouOrdem=true;}});
    if(o.estoqueBaixaRecusadaQtd&&typeof o.estoqueBaixaRecusadaQtd==='object'){
      Object.keys(o.estoqueBaixaRecusadaQtd).forEach(k=>{
        if(normalizarTextoEq(k)===normalizarTextoEq(codigoAntigo)){
          o.estoqueBaixaRecusadaQtd[codigoNovo]=o.estoqueBaixaRecusadaQtd[k];
          delete o.estoqueBaixaRecusadaQtd[k];mudouOrdem=true;
        }
      });
    }
    const materiais=trocarCodigoEmTextoPecas(o.materiais,codigoAntigo,codigoNovo);
    if(materiais!==String(o.materiais||'')){o.materiais=materiais;mudouOrdem=true;}
  });
  if(mudouOrdem)salvarOrdens(ordens);
  const planos=lerPlanos(); let mudouPlano=false;
  planos.forEach(pl=>{
    const pecas=trocarCodigoEmTextoPecas(pl.pecasNecessarias,codigoAntigo,codigoNovo);
    if(pecas!==String(pl.pecasNecessarias||'')){pl.pecasNecessarias=pecas;mudouPlano=true;}
  });
  if(mudouPlano)salvarPlanos(planos);
}
function novaPeca(id=null,origem='sobressalentes'){
  fecharFormPeca();
  const atual=id?lerSobressalentes().find(p=>p.id===id):null;
  const v=(k)=>escapeHtml(atual?.[k]??'');
  const opcoesEq=lerEquipamentos().map(e=>`<option value="${escapeHtml(e.tag+(e.nome?'|'+e.nome:''))}">${escapeHtml(e.tag)}${e.nome?' — '+escapeHtml(e.nome):''}</option>`).join('');
  formPecaEstado={overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null,origem,codigoOriginal:atual?String(atual.codigo||''):null,codigoLiberado:!atual,edicaoLiberada:!atual};
  const modal=document.createElement('div');
  modal.id='sb-form-modal';
  modal.className='item-detalhe-modal om-form-modal sb-form-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','sb-form-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela om-form-janela sb-form-janela"><section class="om-form" id="sb-editor"><div class="om-form-topo"><h3 id="sb-form-titulo"><i class="fas fa-boxes"></i> ${atual?'Editar item':(origem==='itens'?'Novo item do sistema':'Nova peça')}${atual&&atual.codigo?' · '+escapeHtml(atual.codigo):''}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar formulário do item" title="Fechar" onclick="fecharFormPeca()"><i class="fas fa-times"></i></button></div>
  <form id="form-sb" onsubmit="salvarPeca(event, ${atual?`'${atual.id}'`:'null'})"><div class="om-form-grid">
  ${atual?'<div class="om-span-full sb-edicao-bloqueada"><span><i class="fas fa-lock"></i> <strong>Edição bloqueada.</strong> <small class="text-muted" id="sb-edicao-nota">Todos os campos estão somente leitura: só libera digitando o código atual.</small></span><button type="button" id="sb-desbloquear-edicao" class="btn btn-sm btn-outline-light sb-desbloquear-edicao" onclick="desbloquearEdicaoPeca()"><i class="fas fa-lock"></i> Desbloquear edição</button></div>':''}
  <div><label>Código *${atual?' <i class="fas fa-lock" title="Edição bloqueada"></i>':''}</label><input class="form-control${atual?' sb-campo-travado sb-codigo-travado':''}" name="codigo" value="${v('codigo')}" required maxlength="60" placeholder="Ex.: ROL-6205"${atual?' readonly aria-readonly="true" title="Edição bloqueada — use Desbloquear edição para alterar"':''}></div>
  <div class="om-span-2"><label>Descrição *</label><input class="form-control" name="descricao" value="${v('descricao')}" required maxlength="200" placeholder="Ex.: Rolamento 6205 ZZ"></div>
  <div class="om-span-full"><label>Narrativa completa (para compra sem erro)</label><textarea class="form-control" name="narrativa" maxlength="3000" placeholder="Ex.: Redutor modelo XXX, fator de redução 1:20, código do fabricante XXXX, marca XXX, eixo de saída...">${v('narrativa')}</textarea><small class="text-muted">Modelo, fator de redução, código do fabricante, marca e especificação: fica guardada no item para a compra; na ordem saem só código e descrição.</small></div>
  <div><label>Marca / fabricante</label><input class="form-control" name="marca" value="${v('marca')}" maxlength="120"></div>
  <div><label>É sobressalente (fica em estoque)?</label><label class="om-assinatura-check"><input type="checkbox" name="sobressalente" ${(!atual||ehSobressalente(atual))?'checked':''}> Sim, controlar estoque/mínimo/local</label><small class="text-muted">Desmarcado = só catálogo (Itens do sistema), para pedido de compra.</small></div>
  <div><label>Unidade</label><input class="form-control" name="unidade" value="${v('unidade')||'un'}" maxlength="20" placeholder="un, kg, L, m..."></div>
  <div><label>Estoque atual</label><input class="form-control" name="estoque" type="number" min="0" step="any" value="${v('estoque')}" placeholder="0"></div>
  <div><label>Estoque mínimo</label><input class="form-control" name="minimo" type="number" min="0" step="any" value="${v('minimo')}" placeholder="Ex.: 2"></div>
  <div><label>Local onde está guardada</label><input class="form-control" name="local" value="${v('local')}" maxlength="120" placeholder="Ex.: Almoxarifado, prateleira B3"></div>
  <div><label>Equipamento(s) ligado(s) — TAG|Nome</label><input class="form-control" name="equipamentos" value="${v('equipamentos')}" maxlength="500" list="sb-equipamentos" placeholder="Ex.: LP-120-TA|ACABADOR A-1; PR-01|PRENSA 01"><datalist id="sb-equipamentos">${opcoesEq}</datalist></div>
  <div><label>Fornecedor (opcional)</label><input class="form-control" name="fornecedor" value="${v('fornecedor')}" maxlength="120"></div>
  <div><label>Preço estimado R$ (opcional)</label><input class="form-control" name="preco" type="number" min="0" step="0.01" value="${v('preco')}" placeholder="0,00"></div>
  <div class="om-span-2"><label>Observações</label><textarea class="form-control" name="observacoes" maxlength="1500" placeholder="Marca, medida, prazo de compra...">${v('observacoes')}</textarea></div>
  </div><div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Salvar peça</button><button class="btn btn-outline-light" type="button" onclick="fecharFormPeca()">Cancelar</button></div></form></section></section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharFormPeca();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaFormPeca);
  if(atual)aplicarTravaEdicaoPeca(true);
  modal.querySelector(atual?'#sb-desbloquear-edicao':'input[name="codigo"]')?.focus({preventScroll:true});
}
function registrarMovEstoque(peca,tipo,quantidade,motivo,om,extra){
  const movs=lerMovEstoque();
  const mov={id:`mov_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
    pecaId:peca.id,codigo:peca.codigo,tipo,quantidade:numEstoque(quantidade),
    motivo:String(motivo||'').trim(),om:String(om||'').trim(),
    data:dataLocalISO(),criadaEm:new Date().toISOString(),...(extra||{})};
  movs.unshift(mov);
  return salvarMovEstoque(movs)?mov:null;
}
// Efeito de uma movimentacao no estoque (positivo entra, negativo sai).
function efeitoMovEstoque(m){
  const q=numEstoque(m?.quantidade);
  if(m?.tipo==='entrada')return q;
  if(m?.tipo==='saida')return -q;
  if(m?.tipo==='ajuste'||m?.tipo==='estorno')return q;
  return 0;
}
// Quanto desta peca ja saiu para esta OM (saidas ligadas a OM, liquidas de
// estornos). E a trava contra baixa duplicada: vale para baixa automatica
// na conclusao E para saida manual ligada a mesma OM.
function qtdJaBaixadaOM(numeroOM,peca){
  const om=normalizarTextoEq(numeroOM); if(!om||!peca)return 0;
  // Movimentacao estornada e a linha de estorno nao contam: vale o que
  // realmente ficou baixado para a OM.
  return lerMovEstoque()
    .filter(m=>normalizarTextoEq(m.om)===om&&!m.estornadaEm&&m.tipo!=='estorno'
      &&(m.pecaId===peca.id||normalizarTextoEq(m.codigo)===normalizarTextoEq(peca.codigo)))
    .reduce((soma,m)=>soma-efeitoMovEstoque(m),0);
}
function salvarPeca(event,id){
  event.preventDefault();
  // Edição bloqueada: salvar sem desbloquear não altera nada.
  if(id&&formPecaEstado&&!formPecaEstado.edicaoLiberada){
    alert('Edição bloqueada: nada foi alterado. Para editar, clique em Desbloquear edição e digite o código atual do item.');
    return;
  }
  const dados=Object.fromEntries(new FormData(event.target).entries());
  dados.codigo=String(dados.codigo||'').trim();
  dados.descricao=String(dados.descricao||'').trim();
  if(!dados.codigo||!dados.descricao){alert('Informe o código e a descrição da peça.');return;}
  ['unidade','local','equipamentos','fornecedor','observacoes','narrativa','marca'].forEach(k=>{dados[k]=String(dados[k]||'').trim();});
  dados.sobressalente=dados.sobressalente==='on';
  if(!dados.unidade)dados.unidade='un';
  dados.estoque=numEstoque(dados.estoque);
  dados.minimo=numEstoque(dados.minimo);
  dados.preco=numEstoque(dados.preco);
  if(dados.estoque<0||dados.minimo<0||dados.preco<0){alert('Estoque, mínimo e preço não podem ser negativos.');return;}
  const lista=lerSobressalentes();
  // Trava também no salvar: sem desbloquear digitando o código atual,
  // nada muda (guard acima); o código original é mantido mesmo se o
  // campo for mexido por fora.
  const existenteForm=id?lista.find(p=>p.id===id):null;
  const codigoAntigo=existenteForm?String(existenteForm.codigo||''):null;
  if(id&&codigoAntigo&&!formPecaEstado?.codigoLiberado)dados.codigo=codigoAntigo;
  const duplicada=lista.find(p=>chaveCodigoItem(p.codigo)===chaveCodigoItem(dados.codigo)&&p.id!==id);
  if(duplicada){alert(`Já existe uma peça com o código “${duplicada.codigo}”. O código precisa ser único.`);return;}
  const agora=new Date().toISOString();
  let pecaSalva=null, estoqueAnterior=null;
  if(id){
    const i=lista.findIndex(p=>p.id===id);
    if(i<0){alert('Peça não encontrada.');return;}
    estoqueAnterior=numEstoque(lista[i].estoque);
    lista[i]={...lista[i],...dados,atualizadaEm:agora};
    pecaSalva=lista[i];
  }else{
    pecaSalva={id:`sb_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,...dados,criadaEm:agora,atualizadaEm:agora};
    lista.unshift(pecaSalva);
  }
  if(salvarSobressalentes(lista)){
    if(id&&codigoAntigo&&normalizarTextoEq(codigoAntigo)!==normalizarTextoEq(dados.codigo))
      atualizarVinculosCodigoPeca(id,codigoAntigo,dados.codigo);
    if(id&&estoqueAnterior!==null&&estoqueAnterior!==dados.estoque){
      registrarMovEstoque(pecaSalva,'ajuste',dados.estoque-estoqueAnterior,`Ajuste no cadastro: de ${fmtQtdEstoque(estoqueAnterior)} para ${fmtQtdEstoque(dados.estoque)} ${dados.unidade}`,'');
    }else if(!id&&dados.estoque>0){
      registrarMovEstoque(pecaSalva,'entrada',dados.estoque,'Estoque inicial no cadastro','');
    }
    const origemForm=formPecaEstado?.origem||'sobressalentes';
    fecharFormPeca();renderizarSobressalentes();renderizarItensSistema();
    // As listas foram redesenhadas: devolve o foco ao botão Editar do
    // item salvo (ou ao botão de novo, se ele saiu da lista da origem).
    const botoes=[...document.querySelectorAll('button[onclick]')];
    const alvo=botoes.find(b=>String(b.getAttribute('onclick')||'').includes(`novaPeca('${pecaSalva.id}'`))
      ||botoes.find(b=>String(b.getAttribute('onclick')||'').trim()===(origemForm==='itens'?"novaPeca(null,'itens')":'novaPeca()'));
    if(alvo&&typeof alvo.focus==='function')alvo.focus({preventScroll:true});
    alert(id?'Item atualizado com sucesso.':'Item cadastrado com sucesso.');
  }
}
function excluirPeca(id){
  const peca=lerSobressalentes().find(p=>p.id===id);
  if(!peca) return;
  const nMov=lerMovEstoque().filter(m=>m.pecaId===id).length;
  if(!confirm(`Excluir a peça ${peca.codigo} — ${peca.descricao}?\n\nO histórico de movimentações (${nMov}) também será excluído. As ordens não são afetadas.`)) return;
  if(salvarSobressalentes(lerSobressalentes().filter(p=>p.id!==id))){
    salvarMovEstoque(lerMovEstoque().filter(m=>m.pecaId!==id));
    fecharDetalheItem();
    fecharMovimentacaoPeca();fecharHistoricoPeca();
    renderizarSobressalentes();renderizarItensSistema();
  }
}
// Entrada/saída e histórico em janela suspensa na frente da tela
// (mesmo padrão das Análises): antes abriam no fim da página de
// Sobressalentes — com muitos itens, rolar até lá demorava; e os
// botões de Itens do sistema escreviam nessas áreas da outra página,
// oculta, então pareciam não funcionar. Agora os dois botões abrem o
// mesmo popup a partir de Sobressalentes e de Itens do sistema: X,
// clique fora/Esc fecham (Esc fecha só a janela de cima), rolagem
// interna, fundo parado e, ao fechar, a posição e o foco da lista são
// restaurados. Movimentar a partir do histórico abre por cima dele;
// registrar atualiza o histórico embaixo, sem perder busca/filtro.
let sbMovModalEstado=null;
let sbHistModalEstado=null;
function teclaPopupEstoque(event){
  if(event.key!=='Escape')return;
  if(typeof infoPopupAtual!=='undefined'&&infoPopupAtual&&!infoPopupAtual.hidden)return;
  if(document.getElementById('sb-mov-modal'))fecharMovimentacaoPeca();
  else if(document.getElementById('sb-hist-modal'))fecharHistoricoPeca();
}
function capturarEstadoPopupEstoque(acaoFoco,pecaId){
  return {overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null,acaoFoco,pecaId};
}
function restaurarEstadoPopupEstoque(estado){
  if(!estado)return;
  // Com outra janela de estoque ainda aberta embaixo, o fundo continua
  // parado e a posição da lista não é mexida ainda.
  const outraAberta=document.getElementById('sb-mov-modal')||document.getElementById('sb-hist-modal');
  if(!outraAberta){
    document.body.style.overflow=estado.overflowAnterior||'';
    window.scrollTo(estado.scrollX,estado.scrollY);
  }
  let el=estado.elementoAnterior;
  // Registrar/estornar redesenha as listas e o botão original some:
  // devolve o foco ao botão equivalente da página aberta.
  if((!el||!document.contains(el))&&estado.acaoFoco&&estado.pecaId){
    el=[...document.querySelectorAll('.page.active button[onclick]')]
      .find(b=>String(b.getAttribute('onclick')||'').includes(`${estado.acaoFoco}('${estado.pecaId}')`));
  }
  if(el&&document.contains(el)&&typeof el.focus==='function')el.focus({preventScroll:true});
}
function fecharMovimentacaoPeca(){
  const modal=document.getElementById('sb-mov-modal');
  if(modal)modal.remove();
  if(!document.getElementById('sb-hist-modal'))document.removeEventListener('keydown',teclaPopupEstoque);
  const estado=sbMovModalEstado; sbMovModalEstado=null;
  restaurarEstadoPopupEstoque(estado);
}
function fecharHistoricoPeca(){
  const modalMov=document.getElementById('sb-mov-modal');
  if(modalMov){modalMov.remove();sbMovModalEstado=null;}
  const modal=document.getElementById('sb-hist-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaPopupEstoque);
  const estado=sbHistModalEstado; sbHistModalEstado=null;
  restaurarEstadoPopupEstoque(estado);
}
function abrirMovimentacaoPeca(id){
  const peca=lerSobressalentes().find(p=>p.id===id);
  if(!peca) return;
  fecharMovimentacaoPeca();
  const opcoesOM=lerOrdens().filter(o=>!['Concluída','Encerrada','Cancelada'].includes(o.status))
    .map(o=>`<option value="${escapeHtml(o.numero)}">${escapeHtml(o.numero)} — ${escapeHtml(o.equipamento||'')}</option>`).join('');
  sbMovModalEstado=capturarEstadoPopupEstoque('abrirMovimentacaoPeca',id);
  const modal=document.createElement('div');
  modal.id='sb-mov-modal';
  modal.className='item-detalhe-modal om-form-modal sb-mov-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','sb-mov-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela om-form-janela sb-mov-janela"><section class="om-form" id="sb-mov"><div class="om-form-topo"><h3 id="sb-mov-titulo"><i class="fas fa-exchange-alt"></i> Movimentar ${escapeHtml(peca.codigo)} — ${escapeHtml(peca.descricao||'')}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar entrada e saída de estoque" title="Fechar" onclick="fecharMovimentacaoPeca()"><i class="fas fa-times"></i></button></div>
  <p class="text-muted">Estoque atual: <strong>${escapeHtml(fmtQtdEstoque(peca.estoque))} ${escapeHtml(peca.unidade||'un')}</strong> · mínimo ${escapeHtml(fmtQtdEstoque(peca.minimo))}${peca.local?' · '+escapeHtml(peca.local):''}</p>
  <form id="form-sb-mov" onsubmit="salvarMovimentacaoPeca(event,'${peca.id}')"><div class="om-form-grid">
  <div><label>Tipo</label><select class="form-control" name="tipo"><option value="saida">Saída (usou na manutenção)</option><option value="entrada">Entrada (chegou compra)</option></select></div>
  <div><label>Quantidade *</label><input class="form-control" name="quantidade" type="number" min="0.01" step="any" required placeholder="Ex.: 1"></div>
  <div><label>Ordem de manutenção (OM)</label><input class="form-control" name="om" maxlength="40" list="sb-oms" placeholder="Ex.: OM-2026-0002"><datalist id="sb-oms">${opcoesOM}</datalist></div>
  <div class="om-span-2"><label>Motivo</label><input class="form-control" name="motivo" maxlength="200" placeholder="Ex.: troca na preventiva da prensa / compra NF 123"></div>
  </div><div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Registrar movimentação</button><button class="btn btn-outline-light" type="button" onclick="fecharMovimentacaoPeca()">Cancelar</button></div></form></section></section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharMovimentacaoPeca();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaPopupEstoque);
  modal.querySelector('input[name="quantidade"]')?.focus({preventScroll:true});
}
function salvarMovimentacaoPeca(event,id){
  event.preventDefault();
  if(event.target.dataset.enviando)return; // clique duplo nao registra 2x
  event.target.dataset.enviando='1';
  const liberar=()=>{delete event.target.dataset.enviando;};
  const dados=Object.fromEntries(new FormData(event.target).entries());
  const qtd=numEstoque(dados.quantidade);
  if(!(qtd>0)){liberar();alert('Informe uma quantidade maior que zero.');return;}
  const lista=lerSobressalentes();
  const i=lista.findIndex(p=>p.id===id);
  if(i<0){liberar();alert('Peça não encontrada.');return;}
  const peca=lista[i];
  const atual=numEstoque(peca.estoque);
  // Saida ligada a uma OM que ja baixou esta peca: avisa antes de duplicar.
  if(dados.tipo==='saida'&&String(dados.om||'').trim()){
    const jaBaixado=qtdJaBaixadaOM(dados.om,peca);
    if(jaBaixado>0&&!confirm(`Atenção: ${peca.codigo} já teve baixa de ${fmtQtdEstoque(jaBaixado)} ${peca.unidade||'un'} para a ${String(dados.om).trim()}.\n\nRegistrar outra saída de ${fmtQtdEstoque(qtd)} ${peca.unidade||'un'} mesmo assim? Se foi engano, cancele e confira o histórico da peça (dá para estornar a saída duplicada).`)){liberar();return;}
  }
  if(dados.tipo==='saida'&&qtd>atual){
    if(!confirm(`Saída de ${fmtQtdEstoque(qtd)} ${peca.unidade||'un'}, mas o estoque é ${fmtQtdEstoque(atual)}. Baixar até zerar mesmo assim?`)){liberar();return;}
  }
  const novo=dados.tipo==='entrada'?atual+qtd:Math.max(0,atual-qtd);
  lista[i]={...peca,estoque:novo,atualizadaEm:new Date().toISOString()};
  if(salvarSobressalentes(lista)){
    registrarMovEstoque(lista[i],dados.tipo,qtd,dados.motivo,dados.om);
    const tinhaHistorico=!!document.getElementById('sb-hist-modal');
    const posicao=sbMovModalEstado?{scrollX:sbMovModalEstado.scrollX,scrollY:sbMovModalEstado.scrollY}:null;
    fecharMovimentacaoPeca();renderizarSobressalentes();renderizarItensSistema();
    if(tinhaHistorico){
      // O histórico continua aberto embaixo, já com o estoque e a
      // movimentação novos (busca/filtro dele são mantidos).
      atualizarHistoricoPecaPopup();
      document.querySelector('#sb-hist-modal .sb-hist-movimentar')?.focus({preventScroll:true});
    }else{
      // As listas foram redesenhadas: volta à mesma posição e devolve o
      // foco ao botão de movimentar do item.
      if(posicao)window.scrollTo(posicao.scrollX,posicao.scrollY);
      const alvo=[...document.querySelectorAll('button[onclick]')]
        .find(b=>String(b.getAttribute('onclick')||'').includes(`abrirMovimentacaoPeca('${peca.id}')`));
      if(alvo&&typeof alvo.focus==='function')alvo.focus({preventScroll:true});
    }
    const st=statusPeca(lista[i]);
    alert(`${dados.tipo==='entrada'?'Entrada':'Saída'} registrada: ${peca.codigo} agora tem ${fmtQtdEstoque(novo)} ${peca.unidade||'un'}${st.classe==='zerada'?' — ESTOQUE ZERADO!':st.classe==='abaixo'?' — abaixo do mínimo, entrou na lista de compra.':''}`);
  }
}
function movsDaPeca(peca){
  return lerMovEstoque().filter(m=>m.pecaId===peca.id||normalizarTextoEq(m.codigo)===normalizarTextoEq(peca.codigo));
}
function linhasHistoricoPecaHTML(peca,movs){
  const rotulo={entrada:'Entrada',saida:'Saída',ajuste:'Ajuste',estorno:'Estorno'};
  if(!movs.length)return '<tr><td colspan="6" class="om-empty">Nenhuma movimentação encontrada para a busca/filtro.</td></tr>';
  return movs.map(m=>`<tr>
      <td>${escapeHtml(dataBRPlano(m.data))}</td>
      <td><span class="sb-mov ${escapeHtml(m.tipo)}">${escapeHtml(rotulo[m.tipo]||m.tipo)}</span></td>
      <td>${m.tipo==='saida'?'−':(m.tipo==='ajuste'||m.tipo==='estorno')&&numEstoque(m.quantidade)<0?'':'+'}${escapeHtml(fmtQtdEstoque(m.quantidade))} ${escapeHtml(peca.unidade||'un')}</td>
      <td>${escapeHtml(m.om||'—')}</td>
      <td>${escapeHtml(m.motivo||'—')}${m.estornadaEm?'<br><small class="sb-estornada">estornada</small>':''}</td>
      <td>${m.tipo==='estorno'||m.estornadaEm?'—':`<button class="om-icon-btn" title="Estornar esta movimentação (devolve o estoque)" onclick="estornarMovEstoque('${m.id}')"><i class="fas fa-undo"></i></button>`}</td>
    </tr>`).join('');
}
function movsHistoricoFiltradas(peca){
  const movs=movsDaPeca(peca);
  const busca=normalizarTextoEq(sbHistModalEstado?.busca||'');
  const tipo=sbHistModalEstado?.tipo||'';
  const rotulo={entrada:'Entrada',saida:'Saída',ajuste:'Ajuste',estorno:'Estorno'};
  const filtradas=movs.filter(m=>(!tipo||m.tipo===tipo)
    &&(!busca||[dataBRPlano(m.data),rotulo[m.tipo]||m.tipo,m.om,m.motivo,fmtQtdEstoque(m.quantidade),m.estornadaEm?'estornada':''].some(x=>normalizarTextoEq(x).includes(busca))));
  return {movs,filtradas};
}
function htmlHistoricoPeca(peca){
  const {movs,filtradas}=movsHistoricoFiltradas(peca);
  const busca=sbHistModalEstado?.busca||'';
  const tipo=sbHistModalEstado?.tipo||'';
  const opcao=(v,r)=>`<option value="${v}"${tipo===v?' selected':''}>${r}</option>`;
  return `<section class="eq-detalhe sb-hist-detalhe" id="sb-detalhe">
    <div class="sb-hist-topo">
      <h3 id="sb-hist-titulo"><i class="fas fa-history"></i> ${escapeHtml(peca.codigo)} — ${escapeHtml(peca.descricao||'')}</h3>
      <span class="item-detalhe-acoes"><button type="button" class="btn btn-sm btn-outline-light sb-hist-movimentar" onclick="abrirMovimentacaoPeca('${peca.id}')"><i class="fas fa-exchange-alt"></i> Movimentar</button>
      <button type="button" class="item-detalhe-fechar" aria-label="Fechar histórico de movimentações" title="Fechar" onclick="fecharHistoricoPeca()"><i class="fas fa-times"></i></button></span>
    </div>
    <div class="sb-hist-corpo">
    <p class="text-muted mb-2">Estoque: <strong>${escapeHtml(fmtQtdEstoque(peca.estoque))} ${escapeHtml(peca.unidade||'un')}</strong> · mínimo ${escapeHtml(fmtQtdEstoque(peca.minimo))} · local: <strong>${escapeHtml(peca.local||'—')}</strong>${peca.equipamentos?' · equipamentos: <strong>'+escapeHtml(peca.equipamentos)+'</strong>':''}</p>
    ${peca.marca?`<p class="mb-2">Marca/fabricante: <strong>${escapeHtml(peca.marca)}</strong> · ${ehSobressalente(peca)?'Sobressalente (com estoque)':'Só catálogo (não sobressalente)'}</p>`:''}
    ${peca.narrativa?`<p class="mb-3"><strong>Narrativa:</strong> ${escapeHtml(peca.narrativa)}</p>`:''}
    ${peca.observacoes?`<p class="mb-3">${escapeHtml(peca.observacoes)}</p>`:''}
    <h4 class="mb-2" id="sb-hist-contagem">Histórico de movimentações (${filtradas.length===movs.length?movs.length:filtradas.length+' de '+movs.length})</h4>
    <div class="sb-hist-filtros">
      <input type="text" id="sb-hist-busca" class="form-control" placeholder="Buscar por motivo, OM, data..." value="${escapeHtml(busca)}" oninput="filtrarHistoricoPeca()">
      <select id="sb-hist-tipo" class="form-control" onchange="filtrarHistoricoPeca()">${opcao('','Todos os tipos')}${opcao('entrada','Entradas')}${opcao('saida','Saídas')}${opcao('ajuste','Ajustes')}${opcao('estorno','Estornos')}</select>
    </div>
    <div class="table-responsive"><table class="table table-hover align-middle"><thead><tr><th>Data</th><th>Tipo</th><th>Quantidade</th><th>OM</th><th>Motivo</th><th>Ações</th></tr></thead><tbody id="sb-hist-linhas">${linhasHistoricoPecaHTML(peca,filtradas)}</tbody></table></div>
    </div>
  </section>`;
}
function filtrarHistoricoPeca(){
  if(!sbHistModalEstado)return;
  sbHistModalEstado.busca=document.getElementById('sb-hist-busca')?.value||'';
  sbHistModalEstado.tipo=document.getElementById('sb-hist-tipo')?.value||'';
  const peca=lerSobressalentes().find(p=>p.id===sbHistModalEstado.pecaId);
  if(!peca)return;
  // Só linhas e contagem: o campo de busca não perde o foco ao digitar.
  const {movs,filtradas}=movsHistoricoFiltradas(peca);
  const tbody=document.getElementById('sb-hist-linhas');
  if(tbody)tbody.innerHTML=linhasHistoricoPecaHTML(peca,filtradas);
  const contagem=document.getElementById('sb-hist-contagem');
  if(contagem)contagem.textContent=`Histórico de movimentações (${filtradas.length===movs.length?movs.length:filtradas.length+' de '+movs.length})`;
}
function atualizarHistoricoPecaPopup(){
  const modal=document.getElementById('sb-hist-modal');
  if(!modal||!sbHistModalEstado)return;
  const peca=lerSobressalentes().find(p=>p.id===sbHistModalEstado.pecaId);
  if(!peca){fecharHistoricoPeca();return;}
  const corpoAnterior=modal.querySelector('.sb-hist-corpo');
  const rolagem=corpoAnterior?corpoAnterior.scrollTop:0;
  modal.querySelector('.sb-hist-janela').innerHTML=htmlHistoricoPeca(peca);
  const corpo=modal.querySelector('.sb-hist-corpo');
  if(corpo)corpo.scrollTop=rolagem;
}
function abrirHistoricoPeca(id){
  const peca=lerSobressalentes().find(p=>p.id===id);
  if(!peca) return;
  fecharMovimentacaoPeca();
  const jaAberto=document.getElementById('sb-hist-modal');
  if(jaAberto&&sbHistModalEstado&&sbHistModalEstado.pecaId===id){atualizarHistoricoPecaPopup();return;}
  fecharHistoricoPeca();
  sbHistModalEstado={...capturarEstadoPopupEstoque('abrirHistoricoPeca',id),pecaId:id,busca:'',tipo:''};
  const modal=document.createElement('div');
  modal.id='sb-hist-modal';
  modal.className='item-detalhe-modal om-form-modal sb-hist-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','sb-hist-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela om-form-janela sb-hist-janela">${htmlHistoricoPeca(peca)}</section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)fecharHistoricoPeca();});
  document.body.appendChild(modal);
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaPopupEstoque);
  modal.querySelector('.sb-hist-movimentar')?.focus({preventScroll:true});
}
// Estorno: desfaz uma movimentacao errada devolvendo o estoque, sem apagar
// o historico. A movimentacao original fica marcada como estornada e entra
// uma linha de estorno. E assim que se corrige uma saida duplicada.
function estornarMovEstoque(movId){
  const movs=lerMovEstoque();
  const mov=movs.find(m=>m.id===movId);
  if(!mov)return;
  if(mov.tipo==='estorno'){alert('Um estorno não pode ser estornado.');return;}
  if(mov.estornadaEm){alert('Esta movimentação já foi estornada.');return;}
  const lista=lerSobressalentes();
  const i=lista.findIndex(p=>p.id===mov.pecaId||normalizarTextoEq(p.codigo)===normalizarTextoEq(mov.codigo));
  if(i<0){alert('Peça não encontrada.');return;}
  const peca=lista[i];
  const efeito=efeitoMovEstoque(mov); // o que a mov fez no estoque
  let devolve=-efeito;                 // estorno faz o contrario
  // Saida que baixou ate zerar (estoque nao fica negativo): a parte que
  // passou do estoque nao existiu, entao o estorno devolve so o que saiu
  // de verdade. Ex.: entrada 3, duas saidas de 2, estoque 0 -> estornar
  // uma devolve 1 e o estoque volta a 1, que e o correto.
  const liquidoHistorico=movs.filter(m=>m.pecaId===peca.id||normalizarTextoEq(m.codigo)===normalizarTextoEq(peca.codigo))
    .reduce((soma,m)=>soma+efeitoMovEstoque(m),0);
  if(devolve>0&&liquidoHistorico<0)devolve=Math.max(0,devolve+liquidoHistorico);
  const atual=numEstoque(peca.estoque);
  const novo=Math.max(0,atual+devolve);
  const rot={entrada:'entrada',saida:'saída',ajuste:'ajuste'}[mov.tipo]||mov.tipo;
  if(!confirm(`Estornar esta ${rot} de ${fmtQtdEstoque(Math.abs(numEstoque(mov.quantidade)))} ${peca.unidade||'un'} de ${peca.codigo}${mov.om?' ligada à '+mov.om:''}?\n\nO estoque volta de ${fmtQtdEstoque(atual)} para ${fmtQtdEstoque(novo)} ${peca.unidade||'un'}. A movimentação original continua no histórico, marcada como estornada.`))return;
  lista[i]={...peca,estoque:novo,atualizadaEm:new Date().toISOString()};
  if(!salvarSobressalentes(lista))return;
  const agora=new Date().toISOString();
  const movs2=lerMovEstoque();
  const j=movs2.findIndex(m=>m.id===movId);
  if(j>=0)movs2[j]={...movs2[j],estornadaEm:agora};
  salvarMovEstoque(movs2);
  registrarMovEstoque(lista[i],'estorno',devolve,`Estorno da ${rot} de ${fmtQtdEstoque(Math.abs(numEstoque(mov.quantidade)))} ${peca.unidade||'un'}${mov.motivo?' — '+mov.motivo:''}`,mov.om,{estornoDe:mov.id});
  // Se a ordem tinha a peca marcada como baixada, desconta o estorno.
  if(mov.om){
    const ordens=lerOrdens();
    const k=ordens.findIndex(o=>normalizarTextoEq(o.numero)===normalizarTextoEq(mov.om));
    if(k>=0&&Array.isArray(ordens[k].pecasBaixadas)){
      ordens[k]={...ordens[k],pecasBaixadas:ordens[k].pecasBaixadas.map(b=>
        (b.pecaId===peca.id||normalizarTextoEq(b.codigo)===normalizarTextoEq(peca.codigo))
          ?{...b,quantidade:Math.max(0,numEstoque(b.quantidade)-Math.abs(efeito)),estornoEm:agora}:b),
        atualizadaEm:agora};
      salvarOrdens(ordens);
    }
  }
  renderizarSobressalentes();renderizarItensSistema();
  atualizarHistoricoPecaPopup();
  alert(`Estorno registrado: ${peca.codigo} agora tem ${fmtQtdEstoque(novo)} ${peca.unidade||'un'}.`);
}
function abrirImportarPecas(){
  const area=document.getElementById('sb-form-area');
  area.innerHTML=`<section class="om-form eq-importar" id="sb-importar"><div class="d-flex justify-content-between align-items-center flex-wrap gap-2"><h3><i class="fas fa-file-import"></i> Importar sobressalentes</h3><button class="btn btn-sm btn-outline-light" onclick="fecharFormPeca()">Fechar</button></div>
  <p class="text-muted">Cole uma linha por peça, no formato <strong>código;descrição;unidade;estoque;mínimo;local</strong> (aceita tabulação do Excel e colunas extras <strong>;equipamentos;fornecedor;preço;observações</strong>). Código que já existe é atualizado; linha sem código é ignorada.</p>
  <textarea id="sb-importar-texto" class="form-control" rows="9" placeholder="ROL-6205;Rolamento 6205 ZZ;un;4;2;Almoxarifado B3&#10;OLEO-68;Óleo hidráulico ISO 68;L;20;10;Almoxarifado"></textarea>
  <div class="om-actions mt-2"><button class="btn btn-primary" onclick="importarPecas()"><i class="fas fa-file-import"></i> Importar agora</button><button class="btn btn-outline-light" onclick="fecharFormPeca()">Cancelar</button></div></section>`;
  area.scrollIntoView({behavior:'smooth',block:'start'});
  document.getElementById('sb-importar-texto')?.focus();
}
function importarPecas(){
  const texto=document.getElementById('sb-importar-texto')?.value||'';
  const linhas=texto.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!linhas.length){alert('Cole a lista de peças primeiro.');return;}
  const lista=lerSobressalentes();
  const porCodigo=new Map(lista.map(p=>[chaveCodigoItem(p.codigo),p]));
  let novas=0,atualizadas=0,ignoradas=0;
  const agora=new Date().toISOString();
  linhas.forEach((linha,idx)=>{
    const sep=linha.includes('\t')?'\t':(linha.includes(';')?';':',');
    const cols=linha.split(sep).map(c=>c.trim().replace(/^"|"$/g,''));
    const codigo=cols[0]||'';
    if(!codigo){ignoradas++;return;}
    if(idx===0&&['codigo','código','peca','peça'].includes(normalizarTextoEq(codigo)))return; // cabeçalho
    const dados={codigo,descricao:cols[1]||codigo,unidade:cols[2]||'un',
      estoque:Math.max(0,numEstoque(cols[3])),minimo:Math.max(0,numEstoque(cols[4])),
      local:cols[5]||'',equipamentos:cols[6]||'',fornecedor:cols[7]||'',
      preco:Math.max(0,numEstoque(cols[8])),observacoes:cols.slice(9).join('; ')||''};
    const existente=porCodigo.get(chaveCodigoItem(codigo));
    if(existente){
      // Código é a chave e não é renomeado na importação: atualiza os
      // demais campos mantendo o código já cadastrado.
      Object.assign(existente,dados,{codigo:existente.codigo,atualizadaEm:agora});
      atualizadas++;
    }else{
      const nova={id:`sb_${Date.now()}_${Math.random().toString(36).slice(2,8)}_${novas}`,narrativa:'',marca:'',sobressalente:true,...dados,criadaEm:agora,atualizadaEm:agora};
      lista.unshift(nova);
      porCodigo.set(chaveCodigoItem(codigo),nova);
      novas++;
    }
  });
  if(salvarSobressalentes(lista)){
    fecharFormPeca();renderizarSobressalentes();renderizarItensSistema();
    alert(`Importação concluída: ${novas} peça(s) nova(s), ${atualizadas} atualizada(s)${ignoradas?`, ${ignoradas} linha(s) ignorada(s) sem código`:''}.`);
  }
}
async function baixarCSVEstoque(nomeArquivo,cabecalho,linhas){
  const csv='\uFEFF'+[cabecalho.join(';'),...linhas.map(l=>l.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';'))].join('\r\n');
  await salvarArquivoApp(new Blob([csvEmMaiusculas(csv)],{type:'text/csv;charset=utf-8;'}),nomeArquivo);
}
function exportarPecasCSV(){
  const lista=lerSobressalentes().slice().sort((a,b)=>String(a.codigo||'').localeCompare(String(b.codigo||''),'pt-BR',{numeric:true}));
  if(!lista.length){alert('Não existem peças para exportar.');return;}
  baixarCSVEstoque('Itens_Sistema_PCM.csv',
    ['codigo','descricao','narrativa','sobressalente','marca','unidade','estoque','minimo','local','equipamentos','fornecedor','preco_estimado','status','qtd_sugerida_compra','observacoes'],
    lista.map(p=>[p.codigo,p.descricao,p.narrativa||'',ehSobressalente(p)?'sim':'nao',p.marca||'',p.unidade||'un',numEstoque(p.estoque),numEstoque(p.minimo),p.local||'',p.equipamentos||'',p.fornecedor||'',numEstoque(p.preco)||'',ehSobressalente(p)?statusPeca(p).rotulo:'Só catálogo',ehSobressalente(p)?(qtdSugeridaCompra(p)||''):'',p.observacoes||'']));
}
function exportarListaCompraCSV(){
  const lista=pecasParaComprar();
  if(!lista.length){alert('Nenhuma peça abaixo do mínimo. Nada para comprar.');return;}
  baixarCSVEstoque('Lista_Compra_Sobressalentes.csv',
    ['codigo','descricao','narrativa','marca','unidade','estoque_atual','minimo','qtd_sugerida','local','fornecedor','preco_estimado','valor_estimado'],
    lista.map(p=>{const q=qtdSugeridaCompra(p);return [p.codigo,p.descricao,p.narrativa||'',p.marca||'',p.unidade||'un',numEstoque(p.estoque),numEstoque(p.minimo),q,p.local||'',p.fornecedor||'',numEstoque(p.preco)||'',numEstoque(p.preco)>0?(q*numEstoque(p.preco)).toFixed(2):''];}));
}
function imprimirListaCompra(){
  const lista=pecasParaComprar();
  if(!lista.length){alert('Nenhuma peça abaixo do mínimo. Nada para comprar.');return;}
  const total=lista.reduce((s,p)=>s+qtdSugeridaCompra(p)*numEstoque(p.preco),0);
  const linhas=lista.map(p=>{const q=qtdSugeridaCompra(p);const st=statusPeca(p);return `<tr><td><strong>${escapeHtml(p.codigo)}</strong></td><td>${escapeHtml(p.descricao||'')}${p.marca?`<br><small>Marca: ${escapeHtml(p.marca)}</small>`:''}${p.narrativa?`<br><small>${escapeHtml(p.narrativa)}</small>`:''}</td><td>${escapeHtml(fmtQtdEstoque(p.estoque))} ${escapeHtml(p.unidade||'un')}${st.classe==='zerada'?' <strong class="zerada">ZERADA</strong>':''}</td><td>${escapeHtml(fmtQtdEstoque(p.minimo))}</td><td><strong>${escapeHtml(fmtQtdEstoque(q))} ${escapeHtml(p.unidade||'un')}</strong></td><td>${escapeHtml(p.local||'—')}</td><td>${escapeHtml(p.fornecedor||'—')}</td><td>${numEstoque(p.preco)>0?escapeHtml(fmtPrecoEstoque(q*numEstoque(p.preco))):'—'}</td></tr>`;}).join('');
  const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Lista de compra — Sobressalentes PCM</title>
  <style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0}h1{font-size:15pt;color:#17365d;margin:0 0 2px}p{font-size:9pt;color:#334155;margin:0 0 10px}table{width:100%;border-collapse:collapse;font-size:9pt}th{background:#17365d;color:#fff;text-align:left}th,td{border:1px solid #94a3b8;padding:5px 6px}.zerada{color:#b91c1c}.total{margin-top:10px;font-weight:800;color:#17365d}</style></head><body>
  <h1>Lista de compra — Sobressalentes</h1>
  <p>PCM Pro · gerada em ${escapeHtml(new Date().toLocaleString('pt-BR'))} · peças abaixo do estoque mínimo; quantidade sugerida para voltar ao <strong>dobro do mínimo</strong>.</p>
  <table><thead><tr><th>Código</th><th>Descrição</th><th>Estoque</th><th>Mínimo</th><th>Comprar</th><th>Local</th><th>Fornecedor</th><th>Valor estimado</th></tr></thead><tbody>${linhas}</tbody></table>
  ${total>0?`<p class="total">Valor total estimado da compra: ${escapeHtml(fmtPrecoEstoque(total))}</p>`:''}
  </body></html>`;
  const w=window.open('','_blank');
  if(!w){alert('O navegador bloqueou a janela de impressão. Libere pop-ups para o PCM Pro.');return;}
  w.document.write(html);w.document.close();w.focus();w.print();
}
// Peças do plano/ordem: uma por linha, no formato "código;quantidade"
// (quantidade opcional, padrão 1). Linha que não casa com peça cadastrada
// fica só como texto em Materiais, sem baixa automática.
function parsePecasMateriais(texto){
  const pecas=lerSobressalentes();
  const porCodigo=new Map(pecas.map(p=>[normalizarTextoEq(p.codigo),p]));
  const achadas=[];
  String(texto||'').split(/\r?\n/).forEach(linha=>{
    const l=linha.trim();
    if(!l) return;
    const m=l.match(/^([A-Za-z0-9][A-Za-z0-9._\/-]*)\s*(?:;|x|\*|:)?\s*(\d+(?:[.,]\d+)?)?/i);
    if(!m) return;
    const peca=porCodigo.get(normalizarTextoEq(m[1]));
    if(!peca||!ehSobressalente(peca)) return;
    const qtd=m[2]?numEstoque(m[2]):1;
    if(!(qtd>0)) return;
    const existente=achadas.find(a=>a.peca.id===peca.id);
    if(existente) existente.quantidade+=qtd;
    else achadas.push({peca,quantidade:qtd});
  });
  return achadas;
}
function textoMateriaisDoPlano(plano){
  const linhas=String(plano?.pecasNecessarias||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!linhas.length) return '';
  const pecas=lerSobressalentes();
  const porCodigo=new Map(pecas.map(p=>[normalizarTextoEq(p.codigo),p]));
  return linhas.map(l=>{
    const m=l.match(/^([A-Za-z0-9][A-Za-z0-9._\/-]*)\s*(?:;|x|\*|:)?\s*(\d+(?:[.,]\d+)?)?/i);
    const peca=m?porCodigo.get(normalizarTextoEq(m[1])):null;
    if(!peca) return l;
    const qtd=m[2]?numEstoque(m[2]):1;
    return `${peca.codigo};${fmtQtdEstoque(qtd)} — ${peca.descricao||''} (${peca.unidade||'un'})${peca.local?' · '+peca.local:''}`;
  }).join('\n');
}
// Ao concluir a ordem, pergunta e dá baixa nas peças listadas em Materiais
// no formato código;quantidade. Idempotente por peça: a ordem guarda
// pecasBaixadas (código+quantidade+data) e o app confere também as saídas
// já ligadas à OM no histórico. Só a diferença baixa/devolve; nunca o
// total de novo. Quem recusar faz a baixa manual em Sobressalentes.
function baixarPecasAposConclusao(ordem){
  if(!ordem||!['Concluída','Encerrada'].includes(ordem.status)) return;
  const ordemSalva=lerOrdens().find(o=>o.id===ordem.id)||ordem;
  // Requisicao de estoque vinculada baixa; pedido de compra nunca baixa.
  // Codigo ja vinculado (qualquer tipo) nao entra de novo pelo texto de
  // Materiais, para a mesma peca nao baixar duas vezes.
  const vinculados=itensVinculadosOrdem(ordemSalva);
  const codigosVinculados=new Set(vinculados.map(i=>normalizarTextoEq(i.codigo)));
  const itens=[];
  vinculados.filter(i=>i.tipo==='estoque').forEach(i=>{
    const peca=itemPorCodigo(i.codigo);
    if(!peca||!ehSobressalente(peca))return;
    const existente=itens.find(a=>a.peca.id===peca.id);
    if(existente)existente.quantidade+=i.quantidade;
    else itens.push({peca,quantidade:i.quantidade});
  });
  parsePecasMateriais(ordemSalva.materiais)
    .filter(({peca})=>!codigosVinculados.has(normalizarTextoEq(peca.codigo)))
    .forEach(({peca,quantidade})=>{
      const existente=itens.find(a=>a.peca.id===peca.id);
      if(existente)existente.quantidade+=quantidade;
      else itens.push({peca,quantidade});
    });
  if(!itens.length) return;
  // Idempotencia por peca: o que ja saiu para esta OM (baixa automatica ou
  // saida manual ligada a OM, liquido de estornos) nao baixa de novo, mesmo
  // salvando/concluindo varias vezes ou reabrindo e concluindo outra vez.
  const jaBaixadas=Array.isArray(ordemSalva.pecasBaixadas)?ordemSalva.pecasBaixadas:[];
  const recusadas=ordemSalva.estoqueBaixaRecusadaQtd||{};
  const pendentes=[];
  itens.forEach(({peca,quantidade})=>{
    const marcada=jaBaixadas.filter(b=>b.pecaId===peca.id||normalizarTextoEq(b.codigo)===normalizarTextoEq(peca.codigo))
      .reduce((soma,b)=>soma+numEstoque(b.quantidade),0);
    const jaSaiu=Math.max(marcada,qtdJaBaixadaOM(ordemSalva.numero,peca));
    const diferenca=quantidade-jaSaiu;
    if(Math.abs(diferenca)<0.000001)return;
    // Recusou esta mesma quantidade antes: nao pergunta de novo a cada salvar.
    if(numEstoque(recusadas[peca.codigo])===quantidade)return;
    pendentes.push({peca,quantidade,diferenca,jaSaiu});
  });
  if(!pendentes.length) return;
  const linhas=pendentes.map(({peca,quantidade,diferenca,jaSaiu})=>diferenca>0
    ?`• ${peca.codigo} — ${peca.descricao||''}: baixar ${fmtQtdEstoque(diferenca)} ${peca.unidade||'un'}${jaSaiu>0?` (já baixado ${fmtQtdEstoque(jaSaiu)} de ${fmtQtdEstoque(quantidade)})`:''} (estoque ${fmtQtdEstoque(peca.estoque)})`
    :`• ${peca.codigo} — ${peca.descricao||''}: devolver ${fmtQtdEstoque(-diferenca)} ${peca.unidade||'un'} ao estoque (baixado ${fmtQtdEstoque(jaSaiu)}, necessário agora ${fmtQtdEstoque(quantidade)})`).join('\n');
  const ordens=lerOrdens();
  const i=ordens.findIndex(o=>o.id===ordem.id);
  if(i<0) return;
  if(!confirm(`Ajustar o estoque das peças desta ordem (${ordemSalva.numero})?\n\n${linhas}`)){
    const novasRecusas={...recusadas};
    pendentes.forEach(({peca,quantidade})=>{novasRecusas[peca.codigo]=quantidade;});
    ordens[i]={...ordens[i],estoqueBaixaRecusadaQtd:novasRecusas,atualizadaEm:new Date().toISOString()};
    salvarOrdens(ordens);
    return;
  }
  const lista=lerSobressalentes();
  const agora=new Date().toISOString();
  const novasBaixadas=jaBaixadas.slice();
  pendentes.forEach(({peca,diferenca})=>{
    const j=lista.findIndex(p=>p.id===peca.id);
    if(j<0) return;
    lista[j]={...lista[j],estoque:Math.max(0,numEstoque(lista[j].estoque)-diferenca),atualizadaEm:agora};
  });
  if(!salvarSobressalentes(lista)) return;
  pendentes.forEach(({peca,quantidade,diferenca})=>{
    const atualizada=lista.find(p=>p.id===peca.id)||peca;
    const mov=registrarMovEstoque(atualizada,diferenca>0?'saida':'entrada',Math.abs(diferenca),
      diferenca>0?`Baixa na conclusão da ordem ${ordemSalva.numero}`:`Devolução por redução da quantidade na ordem ${ordemSalva.numero}`,
      ordemSalva.numero);
    const k=novasBaixadas.findIndex(b=>b.pecaId===peca.id||normalizarTextoEq(b.codigo)===normalizarTextoEq(peca.codigo));
    const registro={pecaId:peca.id,codigo:peca.codigo,quantidade,baixadoEm:agora,movId:mov?.id||''};
    if(k>=0)novasBaixadas[k]={...novasBaixadas[k],...registro};else novasBaixadas.push(registro);
  });
  const novasRecusas={...recusadas};
  pendentes.forEach(({peca})=>{delete novasRecusas[peca.codigo];});
  ordens[i]={...ordens[i],pecasBaixadas:novasBaixadas,estoqueBaixadoEm:agora,
    estoqueBaixaRecusada:false,estoqueBaixaRecusadaQtd:novasRecusas,atualizadaEm:agora};
  salvarOrdens(ordens);
  if(typeof renderizarSobressalentes==='function')renderizarSobressalentes();
}


// ==================== ORDENS DE MANUTENÇÃO ====================
function chaveOrdens(){ return `pcm_ordens_${usuarioAtual}`; }
function lerOrdens(){ return migrarEquipTagLista(chaveOrdens(),lerListaLocalStorage(chaveOrdens())); }
function salvarOrdens(lista){ const ok=salvarLocalStorage(chaveOrdens(), lista); if(ok)marcarDadosAlterados('ordens'); return ok; }
// Quantidade de técnicos da ordem (ordens antigas sem o campo valem 1).
// HH prevista = tempo estimado do serviço; HH total = HH prevista x técnicos.
function qtdTecnicosOrdem(o){ const n=Math.floor(Number(o?.qtdTecnicos)); return Number.isFinite(n)&&n>=1?n:1; }
function hhTotalOrdem(o){ return (Number(o?.hhPrevista)||0)*qtdTecnicosOrdem(o); }

// Checklist marcável da ordem: [{id,texto,feito,feitoPor,feitoEm}].
// Ordem antiga de plano (checklist em texto ☐ na descrição) é convertida
// na leitura, sem duplicar: ao salvar, vira itens reais e sai da descrição.
function novoItemChecklist(texto){ return {id:`ck_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,texto:String(texto||'').trim(),feito:false,feitoPor:'',feitoEm:''}; }
function checklistOrdem(o){
  if(Array.isArray(o?.checklist)) return o.checklist.filter(i=>i&&String(i.texto||'').trim()).map(i=>({id:i.id||novoItemChecklist(i.texto).id,texto:String(i.texto).trim(),feito:!!i.feito,feitoPor:String(i.feitoPor||''),feitoEm:String(i.feitoEm||'')}));
  return String(o?.descricao||'').split(/\r?\n/).map(l=>l.trim()).filter(l=>/^[☐☑]/.test(l)).map(l=>{const it=novoItemChecklist(l.replace(/^[☐☑]\s*/,''));it.feito=l.startsWith('☑');return it;});
}
function checklistProgresso(o){ const itens=checklistOrdem(o); const feitas=itens.filter(i=>i.feito).length; return {feitas,total:itens.length,faltam:itens.length-feitas,pct:itens.length?Math.round(feitas/itens.length*100):0}; }
function descricaoSemChecklist(desc){ return String(desc||'').split(/\r?\n/).filter(l=>!/^[☐☑]/.test(l.trim())&&normalizarTextoEq(l)!=='checklist:').join('\n').replace(/\n{3,}/g,'\n\n').trim(); }
function checklistMetaTexto(i){ if(!i.feito)return ''; const quando=i.feitoEm?new Date(i.feitoEm):null; const data=quando&&!Number.isNaN(quando.getTime())?quando.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''; return [i.feitoPor,data].filter(Boolean).join(' · '); }
function linhaChecklistForm(i){
  return `<div class="om-check-item" data-id="${escapeHtml(i.id)}" data-feito-por="${escapeHtml(i.feitoPor||'')}" data-feito-em="${escapeHtml(i.feitoEm||'')}">
   <input type="checkbox" class="om-check-feito" ${i.feito?'checked':''} onchange="alternarTarefaChecklist(this)" title="Marcar tarefa como feita">
   <input type="text" class="form-control om-check-texto ${i.feito?'feita':''}" value="${escapeHtml(i.texto)}" maxlength="200" placeholder="Tarefa">
   <small class="om-check-meta">${escapeHtml(checklistMetaTexto(i))}</small>
   <button type="button" class="om-icon-btn" title="Remover tarefa" onclick="removerTarefaChecklist(this)"><i class="fas fa-trash"></i></button></div>`;
}
function secaoChecklistFormOM(atual){
  const itens=atual?checklistOrdem(atual):[];
  return `<div class="om-span-full om-checklist"><label>Checklist da ordem — marque cada tarefa feita</label>
   <div class="om-check-progresso"><div class="om-check-barra"><div id="om-check-barra-fill"></div></div><strong id="om-check-progresso-txt"></strong></div>
   <div id="om-check-itens">${itens.map(linhaChecklistForm).join('')||'<p class="text-muted om-check-vazio">Nenhuma tarefa. Adicione abaixo, uma por vez. Ordem gerada de plano já nasce com as tarefas do plano.</p>'}</div>
   <div class="om-check-add"><input type="text" id="om-check-nova" class="form-control" maxlength="200" placeholder="Nova tarefa — ex.: Verificar nível de óleo" onkeydown="if(event.key==='Enter'){event.preventDefault();adicionarTarefaChecklist();}">
   <button type="button" class="btn btn-outline-light" onclick="adicionarTarefaChecklist()"><i class="fas fa-plus"></i> Adicionar tarefa</button></div></div>`;
}
function coletarChecklistForm(){
  return [...document.querySelectorAll('#om-check-itens .om-check-item')].map(row=>{
    const texto=row.querySelector('.om-check-texto')?.value.trim()||'';
    const feito=!!row.querySelector('.om-check-feito')?.checked;
    return {id:row.dataset.id||novoItemChecklist(texto).id,texto,feito,feitoPor:feito?(row.dataset.feitoPor||''):'' ,feitoEm:feito?(row.dataset.feitoEm||''):''};
  }).filter(i=>i.texto);
}
function atualizarProgressoChecklistForm(){
  const itens=coletarChecklistForm(); const feitas=itens.filter(i=>i.feito).length;
  const txt=document.getElementById('om-check-progresso-txt'); const fill=document.getElementById('om-check-barra-fill');
  if(txt)txt.textContent=itens.length?`${feitas} de ${itens.length} tarefas (${Math.round(feitas/itens.length*100)}%)`:'Sem tarefas';
  if(fill)fill.style.width=(itens.length?Math.round(feitas/itens.length*100):0)+'%';
}
function adicionarTarefaChecklist(){
  const input=document.getElementById('om-check-nova'); const texto=input?.value.trim(); if(!texto){input?.focus();return;}
  const area=document.getElementById('om-check-itens'); area.querySelector('.om-check-vazio')?.remove();
  area.insertAdjacentHTML('beforeend',linhaChecklistForm(novoItemChecklist(texto)));
  input.value=''; input.focus(); atualizarProgressoChecklistForm();
}
function removerTarefaChecklist(btn){ btn.closest('.om-check-item')?.remove(); atualizarProgressoChecklistForm(); }
function alternarTarefaChecklist(checkbox){
  const row=checkbox.closest('.om-check-item'); if(!row)return;
  const textoEl=row.querySelector('.om-check-texto');
  if(checkbox.checked){
    const quem=assinaturaChapaNome(document.querySelector('#form-om [name="tecnicoChapa"]')?.value,document.querySelector('#form-om [name="tecnicoNome"]')?.value)||usuarioAtual||'';
    row.dataset.feitoPor=quem; row.dataset.feitoEm=new Date().toISOString();
  }else{ row.dataset.feitoPor=''; row.dataset.feitoEm=''; }
  textoEl?.classList.toggle('feita',checkbox.checked);
  const meta=row.querySelector('.om-check-meta');
  if(meta)meta.textContent=checklistMetaTexto({feito:checkbox.checked,feitoPor:row.dataset.feitoPor,feitoEm:row.dataset.feitoEm});
  atualizarProgressoChecklistForm();
  // Ordem já salva: marcar grava na hora (e chama o aviso de backup).
  const ordemId=document.getElementById('form-om')?.dataset.ordemId;
  if(ordemId){
    const lista=lerOrdens(); const i=lista.findIndex(o=>o.id===ordemId);
    if(i>=0){ lista[i]={...lista[i],checklist:coletarChecklistForm(),descricao:descricaoSemChecklist(lista[i].descricao),atualizadaEm:new Date().toISOString()}; if(salvarOrdens(lista))renderizarOrdens(); }
  }
}
// Anexos da ordem (foto/desenho/arquivo): [{id,tipo,nome,legenda,mime,tamanho,dataUrl,criadoEm}].
// Imagem é reduzida ao anexar (lado maior 1280px, JPEG 0,8) para caber no
// localStorage; PDF/arquivo vai como dataURL com limite de 2 MB por arquivo.
// Ordem antiga sem o campo anexos continua valendo (lista vazia).
const ANEXO_LIMITE_BYTES=2*1024*1024;
const ANEXO_LADO_MAX=1280;
let anexosFormOM=[];
function anexosOrdem(o){
  if(!Array.isArray(o?.anexos))return [];
  return o.anexos.filter(a=>a&&typeof a.dataUrl==='string'&&a.dataUrl.startsWith('data:')).map(a=>({
    id:a.id||`an_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
    tipo:['foto','desenho','arquivo'].includes(a.tipo)?a.tipo:'arquivo',
    nome:String(a.nome||'anexo'),legenda:String(a.legenda||''),
    mime:String(a.mime||''),tamanho:Number(a.tamanho)||0,
    dataUrl:a.dataUrl,criadoEm:String(a.criadoEm||'')
  }));
}
function anexoEhImagem(a){ return String(a?.mime||'').startsWith('image/')||String(a?.dataUrl||'').startsWith('data:image/'); }
function anexoEhPDF(a){ return a?.mime==='application/pdf'||String(a?.dataUrl||'').startsWith('data:application/pdf'); }
function fmtTamanhoArquivo(bytes){
  const n=Number(bytes)||0;
  if(n<1024)return `${n} B`;
  if(n<1024*1024)return `${(n/1024).toLocaleString('pt-BR',{maximumFractionDigits:0})} KB`;
  return `${(n/(1024*1024)).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2})} MB`;
}
function dimensoesReduzidas(largura,altura,ladoMax=ANEXO_LADO_MAX){
  const w=Math.max(1,Math.round(Number(largura)||1)), h=Math.max(1,Math.round(Number(altura)||1));
  const maior=Math.max(w,h);
  if(maior<=ladoMax)return {largura:w,altura:h};
  const escala=ladoMax/maior;
  return {largura:Math.max(1,Math.round(w*escala)),altura:Math.max(1,Math.round(h*escala))};
}
function validarAnexoArquivo(file,tipo){
  if(!file)return 'Nenhum arquivo escolhido.';
  const mime=String(file.type||'');
  const ehImagem=mime.startsWith('image/');
  const ehPDF=mime==='application/pdf'||/\.pdf$/i.test(file.name||'');
  if(tipo==='foto'&&!ehImagem)return `“${file.name}” não é imagem. No botão Foto, escolha uma foto da câmera ou da galeria.`;
  if(tipo==='desenho'&&!ehImagem&&!ehPDF)return `“${file.name}” não é imagem nem PDF. No botão Desenho, escolha o desenho em imagem ou PDF.`;
  if(!ehImagem&&file.size>ANEXO_LIMITE_BYTES)return `“${file.name}” tem ${fmtTamanhoArquivo(file.size)} e passa do limite de 2 MB por anexo. Reduza o arquivo ou divida o desenho antes de anexar.`;
  return '';
}
function lerArquivoDataURL(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result||''));
    reader.onerror=()=>reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsDataURL(file);
  });
}
async function reduzirImagemArquivo(file){
  let bitmap=null,url=null;
  try{
    if(window.createImageBitmap){ bitmap=await createImageBitmap(file); }
    else{
      url=URL.createObjectURL(file);
      bitmap=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Imagem inválida.'));img.src=url;});
    }
    const origemW=bitmap.width||bitmap.naturalWidth, origemH=bitmap.height||bitmap.naturalHeight;
    const {largura,altura}=dimensoesReduzidas(origemW,origemH);
    const canvas=document.createElement('canvas');canvas.width=largura;canvas.height=altura;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,largura,altura);
    ctx.drawImage(bitmap,0,0,largura,altura);
    const dataUrl=canvas.toDataURL('image/jpeg',0.8);
    return {dataUrl,mime:'image/jpeg',tamanho:Math.round((dataUrl.length-22)*3/4)};
  }finally{
    if(bitmap&&bitmap.close)bitmap.close();
    if(url)URL.revokeObjectURL(url);
  }
}
async function processarArquivoAnexo(file,tipo){
  const erro=validarAnexoArquivo(file,tipo);
  if(erro)throw new Error(erro);
  const ehImagem=String(file.type||'').startsWith('image/');
  const conteudo=ehImagem?await reduzirImagemArquivo(file):{dataUrl:await lerArquivoDataURL(file),mime:file.type||'application/octet-stream',tamanho:file.size};
  const nomeBase=String(file.name||'anexo').replace(/\.[^.]+$/,'').trim();
  return {
    id:`an_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
    tipo,nome:String(file.name||'anexo'),
    legenda:nomeBase||(tipo==='foto'?'Foto':tipo==='desenho'?'Desenho':'Arquivo'),
    mime:conteudo.mime,tamanho:conteudo.tamanho,dataUrl:conteudo.dataUrl,
    criadoEm:new Date().toISOString()
  };
}
function rotuloTipoAnexo(tipo){ return tipo==='foto'?'Foto':tipo==='desenho'?'Desenho':'Arquivo'; }
function cardAnexoForm(a){
  const mini=anexoEhImagem(a)
    ? `<img class="om-anexo-img" src="${a.dataUrl}" alt="${escapeHtml(a.legenda||a.nome)}" onclick="abrirAnexoOM('${a.id}')" title="Abrir em tela cheia">`
    : `<button type="button" class="om-anexo-icone" onclick="abrirAnexoOM('${a.id}')" title="Abrir anexo"><i class="fas ${anexoEhPDF(a)?'fa-file-pdf':'fa-file'}"></i><span>${anexoEhPDF(a)?'PDF':'Arquivo'}</span></button>`;
  return `<div class="om-anexo-card" data-anexo-id="${escapeHtml(a.id)}">${mini}
   <label class="om-anexo-legenda-label">Legenda</label>
   <input type="text" class="form-control om-anexo-legenda" value="${escapeHtml(a.legenda)}" maxlength="120" placeholder="Ex.: Foto — rolamento travado (antes)" onchange="atualizarLegendaAnexoOM('${a.id}',this.value)">
   <small class="om-anexo-meta">${rotuloTipoAnexo(a.tipo)} · ${escapeHtml(a.nome)} · ${fmtTamanhoArquivo(a.tamanho)}</small>
   <div class="om-anexo-acoes"><button type="button" class="btn btn-sm btn-outline-light" onclick="abrirAnexoOM('${a.id}')"><i class="fas fa-expand"></i> Abrir</button>
   <button type="button" class="btn btn-sm btn-outline-light" onclick="baixarAnexoOM('${a.id}')"><i class="fas fa-download"></i> Baixar anexo</button>
   <button type="button" class="btn btn-sm btn-outline-danger" onclick="excluirAnexoOM('${a.id}')"><i class="fas fa-trash"></i> Excluir anexo</button></div></div>`;
}
function secaoAnexosFormOM(){
  return `<div class="om-span-full om-anexos"><label>Anexos da ordem — fotos e desenhos${infoIconeHTML('Foto da falha, serviço feito ou desenho técnico (imagem/PDF até 2 MB). Vai na folha da OM e no backup. Toque na miniatura para tela cheia.','Anexos da ordem')}</label>
   <div class="om-anexos-botoes">
    <button type="button" class="btn btn-primary om-anexo-btn" onclick="document.getElementById('om-anexo-foto').click()"><i class="fas fa-camera"></i> Foto<small>câmera ou galeria</small></button>
    <button type="button" class="btn btn-primary om-anexo-btn" onclick="document.getElementById('om-anexo-desenho').click()"><i class="fas fa-drafting-compass"></i> Desenho<small>imagem ou PDF</small></button>
    <button type="button" class="btn btn-primary om-anexo-btn" onclick="document.getElementById('om-anexo-arquivo').click()"><i class="fas fa-paperclip"></i> Arquivo<small>outro documento</small></button>
   </div>
   <input type="file" id="om-anexo-foto" accept="image/*" capture="environment" multiple hidden onchange="adicionarAnexosOM(this,'foto')">
   <input type="file" id="om-anexo-desenho" accept="image/*,application/pdf,.pdf" multiple hidden onchange="adicionarAnexosOM(this,'desenho')">
   <input type="file" id="om-anexo-arquivo" multiple hidden onchange="adicionarAnexosOM(this,'arquivo')">
   <div id="om-anexos-lista" class="om-anexos-lista"></div></div>`;
}
function renderizarAnexosFormOM(){
  const lista=document.getElementById('om-anexos-lista'); if(!lista)return;
  lista.innerHTML=anexosFormOM.length?anexosFormOM.map(cardAnexoForm).join(''):'<p class="text-muted om-anexos-vazio">Nenhum anexo ainda. Anexe a foto da falha, o desenho do equipamento ou a foto do serviço concluído.</p>';
}
// Ordem já salva: anexo grava na hora (e chama o aviso de backup), igual ao
// checklist. Ordem nova: fica na tela e entra ao salvar a ordem.
function persistirAnexosFormOM(){
  const ordemId=document.getElementById('form-om')?.dataset.ordemId;
  if(!ordemId)return true;
  const lista=lerOrdens(); const i=lista.findIndex(o=>o.id===ordemId);
  if(i<0)return false;
  lista[i]={...lista[i],anexos:anexosFormOM,atualizadaEm:new Date().toISOString()};
  const ok=salvarOrdens(lista);
  if(ok)renderizarOrdens();
  return ok;
}
async function adicionarAnexosOM(input,tipo){
  const arquivos=[...(input.files||[])]; input.value='';
  if(!arquivos.length)return;
  const anteriores=anexosFormOM;
  const erros=[];
  for(const file of arquivos){
    try{ anexosFormOM=[...anexosFormOM,await processarArquivoAnexo(file,tipo)]; }
    catch(e){ erros.push(e.message||`Não foi possível anexar “${file.name}”.`); }
  }
  if(anexosFormOM.length!==anteriores.length&&!persistirAnexosFormOM()){
    anexosFormOM=anteriores;
    erros.push('Não coube no espaço do aparelho/navegador. Faça backup, exclua anexos antigos ou anexe arquivo menor.');
  }
  renderizarAnexosFormOM();
  if(erros.length)alert(erros.join('\n\n'));
}
function excluirAnexoOM(id){
  const anexo=anexosFormOM.find(a=>a.id===id); if(!anexo)return;
  if(!confirm(`Excluir o anexo “${anexo.legenda||anexo.nome}” desta ordem?`))return;
  const anteriores=anexosFormOM;
  anexosFormOM=anexosFormOM.filter(a=>a.id!==id);
  if(!persistirAnexosFormOM())anexosFormOM=anteriores;
  renderizarAnexosFormOM();
}
function atualizarLegendaAnexoOM(id,valor){
  const anteriores=anexosFormOM;
  anexosFormOM=anexosFormOM.map(a=>a.id===id?{...a,legenda:String(valor||'').trim()}:a);
  if(!persistirAnexosFormOM()){anexosFormOM=anteriores;renderizarAnexosFormOM();}
}
function abrirAnexoOM(id){
  const a=anexosFormOM.find(x=>x.id===id); if(!a)return;
  const w=window.open('','_blank');
  if(!w){alert('O navegador bloqueou a nova aba. Permita pop-ups para abrir o anexo.');return;}
  const titulo=escapeHtml(a.legenda||a.nome);
  const corpo=anexoEhImagem(a)
    ? `<img src="${a.dataUrl}" alt="${titulo}" style="max-width:100%;max-height:92vh;display:block;margin:0 auto">`
    : anexoEhPDF(a)
      ? `<embed src="${a.dataUrl}" type="application/pdf" style="width:100%;height:92vh;border:0">`
      : `<p style="text-align:center;font-size:18px">Para baixar ${escapeHtml(a.nome)}, volte ao app e use o botão Baixar anexo no card do anexo — ele salva na pasta dos arquivos do app.</p>`;
  w.document.open();
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title></head><body style="margin:0;background:#000;color:#f1f5f9;font-family:Arial,sans-serif"><h2 style="text-align:center;font-size:18px;padding:12px">${titulo}</h2>${corpo}</body></html>`);
  w.document.close();
}
async function baixarAnexoOM(id){
  const a=anexosFormOM.find(x=>x.id===id); if(!a)return;
  try{
    const blob=await (await fetch(a.dataUrl)).blob();
    await salvarArquivoApp(blob,a.nome||'anexo');
  }catch(e){alert('Não consegui baixar este anexo neste aparelho. Ele continua salvo na ordem — abra pelo app.');}
}
function fmtHHDecimal(v){ return (Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2}); }
function qtdTecnicosFormOM(){ return Math.max(1,Math.floor(Number(document.querySelector('#form-om [name="qtdTecnicos"]')?.value)||1)); }
function atualizarHHTotalFormOM(){ const hh=Number(document.querySelector('#form-om [name="hhPrevista"]')?.value||0); const q=qtdTecnicosFormOM(); const el=document.getElementById('om-hh-total-preview'); if(el)el.textContent=`HH total: ${fmtHHDecimal(hh)}h x ${q} técnico${q>1?'s':''} = ${fmtHHDecimal(hh*q)} HH`; const ap=document.querySelector('#form-om [name="qtdTecnicosApontamento"]'); if(ap&&document.activeElement!==ap)ap.value=q; const elAp=document.getElementById('om-hh-apontamento-preview'); if(elAp)elAp.textContent=q>1?`Apontando ${q} técnicos nesta atividade: a HH realizada é a soma das horas de cada um.`:'Trabalhou mais gente nesta atividade? Adicione cada técnico abaixo, com as horas dele.'; }
// Técnicos apontados na mesma atividade: o primeiro é o executante
// (nome/chapa/assinatura) e os demais entram em linhas próprias, cada
// um com as suas horas. HH realizada = soma das horas de todos.
function tecnicosApontamentoOrdem(o){
  const lista=Array.isArray(o?.tecnicosApontamento)?o.tecnicosApontamento.filter(t=>t&&(String(t.nome||'').trim()||String(t.chapa||'').trim())):[];
  if(lista.length) return lista.map(t=>({nome:String(t.nome||'').trim(),chapa:String(t.chapa||'').trim(),id:t.id||'',horas:Number(t.horas)||0}));
  const antigos=[];
  if(o?.tecnicoNome||o?.tecnicoChapa)antigos.push({nome:o.tecnicoNome||'',chapa:o.tecnicoChapa||'',id:o.tecnicoId||'',horas:0});
  if(o?.tecnico2Nome||o?.tecnico2Chapa)antigos.push({nome:o.tecnico2Nome||'',chapa:o.tecnico2Chapa||'',id:o.tecnico2Id||'',horas:0});
  return antigos;
}
function somaHHTecnicosApontamento(lista){ return Math.round((lista||[]).reduce((acc,t)=>acc+(Number(t?.horas)||0),0)*10000)/10000; }
function textoTecnicosApontamento(o){
  return tecnicosApontamentoOrdem(o).map(t=>`${[t.chapa,t.nome].filter(Boolean).join(' - ')}${t.horas>0?': '+fmtHHDecimal(t.horas)+'h':''}`).join(' | ');
}
function linhasTecnicosExtrasFormOM(){ return [...document.querySelectorAll('#om-tecnicos-extras .om-tecnico-extra')]; }
function coletarTecnicosApontamentoFormOM(){
  const form=document.getElementById('form-om'); if(!form) return [];
  const primeiro={nome:String(form.querySelector('[name="tecnicoNome"]')?.value||'').trim(),chapa:String(form.querySelector('[name="tecnicoChapa"]')?.value||'').trim(),id:form.querySelector('[name="tecnicoId"]')?.value||'',horas:Number(form.querySelector('[name="tecnicoHoras"]')?.value)||0};
  const extras=linhasTecnicosExtrasFormOM().map(linha=>({
    nome:String(linha.querySelector('[name="tecnicoExtraNome"]')?.value||'').trim(),
    chapa:String(linha.querySelector('[name="tecnicoExtraChapa"]')?.value||'').trim(),
    id:linha.querySelector('[name="tecnicoExtraId"]')?.value||'',
    horas:Number(linha.querySelector('[name="tecnicoExtraHoras"]')?.value)||0
  }));
  return [primeiro,...extras];
}
function sincronizarQtdComTecnicosApontadosOM(){
  const form=document.getElementById('form-om'); if(!form) return;
  const q=1+linhasTecnicosExtrasFormOM().length;
  form.querySelectorAll('[name="qtdTecnicos"],[name="qtdTecnicosApontamento"]').forEach(c=>{c.value=q;});
  atualizarHHTotalFormOM();
}
function linhaTecnicoExtraHTML(t,horasPadrao){
  const horas=t&&Number(t.horas)>0?Number(t.horas):(horasPadrao||'');
  return `<div class="om-tecnico-extra">
   <div><label>Outro técnico — nome</label><input class="form-control" name="tecnicoExtraNome" value="${escapeHtml(t?.nome||'')}" maxlength="120" list="om-tecnicos-sugestoes" placeholder="Quem trabalhou junto" onchange="preencherTecnicoExtraOM(this,'nome')"><input type="hidden" name="tecnicoExtraId" value="${escapeHtml(t?.id||'')}"></div>
   <div><label>Chapa</label><input class="form-control" name="tecnicoExtraChapa" value="${escapeHtml(t?.chapa||'')}" maxlength="40" list="om-tecnicos-chapas" placeholder="Chapa" onchange="preencherTecnicoExtraOM(this,'chapa')"></div>
   <div><label>Horas dele (h)</label><input class="form-control" name="tecnicoExtraHoras" type="number" min="0" step="any" value="${horas}" placeholder="0,00" data-horas-tecnico="1" oninput="marcarHorasTecnicoManualOM(this)"></div>
   <button type="button" class="btn btn-outline-light btn-sm om-tecnico-remover" title="Remover este técnico do apontamento" onclick="removerTecnicoApontamentoOM(this)"><i class="fas fa-trash"></i> Remover</button>
  </div>`;
}
function adicionarTecnicoApontamentoOM(t){
  const cont=document.getElementById('om-tecnicos-extras'); if(!cont) return;
  const form=document.getElementById('form-om');
  const calc=calcularTempoExecucaoOrdem(form?.querySelector('[name="dataHoraInicio"]')?.value,form?.querySelector('[name="dataHoraFim"]')?.value);
  cont.insertAdjacentHTML('beforeend',linhaTecnicoExtraHTML(t,calc&&calc.valido?calc.horas:''));
  sincronizarQtdComTecnicosApontadosOM();
  atualizarHHRealizadaFormOM(true);
}
function removerTecnicoApontamentoOM(botao){
  botao?.closest('.om-tecnico-extra')?.remove();
  sincronizarQtdComTecnicosApontadosOM();
  atualizarHHRealizadaFormOM(true);
}
function preencherTecnicoExtraOM(input,campo){
  const linha=input?.closest('.om-tecnico-extra'); if(!linha) return;
  const tec=campo==='nome'?acharTecnicoPorTexto(input.value,''):acharTecnicoPorTexto('',input.value);
  if(!tec) return;
  linha.querySelector('[name="tecnicoExtraNome"]').value=tec.nome;
  linha.querySelector('[name="tecnicoExtraChapa"]').value=tec.chapa||linha.querySelector('[name="tecnicoExtraChapa"]').value;
  linha.querySelector('[name="tecnicoExtraId"]').value=tec.id;
}
function marcarHorasTecnicoManualOM(input){
  if(input)input.dataset.horasManual='1';
  atualizarHHRealizadaFormOM(true);
}
// Alterar a quantidade de técnicos (no topo ou na seção do apontamento,
// os dois campos são o mesmo valor) recalcula a HH total prevista e a
// HH realizada: tempo gasto x quantidade de técnicos.
function alterarQtdTecnicosOM(input){
  const form=document.getElementById('form-om'); if(!form||!input) return;
  const q=Math.max(1,Math.floor(Number(input.value)||1));
  form.querySelectorAll('[name="qtdTecnicos"],[name="qtdTecnicosApontamento"]').forEach(c=>{if(c!==input)c.value=q;});
  // A quantidade acompanha as linhas de técnicos apontados: aumentar
  // cria linha para selecionar o técnico, diminuir remove as últimas.
  const cont=document.getElementById('om-tecnicos-extras');
  if(cont){
    while(1+linhasTecnicosExtrasFormOM().length<q)adicionarTecnicoApontamentoOM();
    while(1+linhasTecnicosExtrasFormOM().length>q)linhasTecnicosExtrasFormOM().at(-1).remove();
  }
  atualizarHHTotalFormOM();
  atualizarHHRealizadaFormOM(true);
}
// HH realizada automática: ao preencher início e término, o tempo gasto
// pelo técnico é calculado e preenche o campo (horas decimais, como o
// campo já aceita: 1 = 1:00 h:min, 0,75 = 45 min). O tempo aparece na
// regra dele: abaixo de 60 em minutos, de 60 em diante em horas:minutos.
// Ajuste manual no campo é respeitado até mudar início/término de novo.
function calcularTempoExecucaoOrdem(inicio,fim){
  if(!inicio||!fim) return null;
  const a=new Date(inicio), b=new Date(fim);
  if(Number.isNaN(a.getTime())||Number.isNaN(b.getTime())) return {valido:false,minutos:null,horas:null};
  const minutos=Math.round((b-a)/60000);
  if(minutos<0) return {valido:false,minutos,horas:null};
  return {valido:true,minutos,horas:Math.round((minutos/60)*10000)/10000};
}
function atualizarHHRealizadaFormOM(forcarRecalculo){
  const form=document.getElementById('form-om'); if(!form) return;
  const inicio=form.querySelector('[name="dataHoraInicio"]')?.value||'';
  const fim=form.querySelector('[name="dataHoraFim"]')?.value||'';
  const hh=form.querySelector('[name="hhRealizada"]'); if(!hh) return;
  const previews=[document.getElementById('om-hh-realizada-preview'),document.getElementById('om-tempo-gasto-preview')].filter(Boolean);
  const mostrar=(texto,aviso)=>previews.forEach(el=>{el.textContent=texto;el.classList.toggle('om-hh-aviso',!!aviso);});
  if(!inicio||!fim){
    const somaSemTempo=somaHHTecnicosApontamento([...form.querySelectorAll('[data-horas-tecnico]')].map(c=>({horas:Number(c.value)||0})));
    if(somaSemTempo>0&&!hh.dataset.hhManual){hh.value=String(somaSemTempo);mostrar(`Soma das horas dos técnicos apontados = ${fmtHHDecimal(somaSemTempo)} HH`);}
    else mostrar(inicio||fim?'Preencha início e término para calcular a HH realizada.':'');
    atualizarApontamentoDiaOM();
    return;
  }
  const calc=calcularTempoExecucaoOrdem(inicio,fim);
  if(!calc||!calc.valido){
    // Término antes do início: avisa e não grava valor errado no campo.
    mostrar('⚠ Término antes do início: confira as datas. A HH realizada não foi alterada.',true);
    atualizarApontamentoDiaOM();
    return;
  }
  const q=qtdTecnicosFormOM();
  // Horas de cada técnico: nascem iguais ao tempo gasto e podem ser
  // ajustadas uma a uma; a HH realizada é a soma de todas.
  const camposHoras=[...form.querySelectorAll('[data-horas-tecnico]')];
  if(forcarRecalculo||hh.dataset.hhParCalculado!==inicio+'|'+fim+'|'+q){
    camposHoras.forEach(c=>{if(!c.dataset.horasManual)c.value=String(calc.horas);});
  }
  const somaHoras=somaHHTecnicosApontamento(camposHoras.map(c=>({horas:Number(c.value)||0})));
  const totalRealizada=camposHoras.length&&somaHoras>0?somaHoras:Math.round(calc.horas*q*10000)/10000;
  const par=inicio+'|'+fim+'|'+q;
  const tempo=formatarHorasMinutos(calc.minutos);
  const conta=q>1?`Tempo gasto: ${tempo} · ${q} técnicos apontados · soma das horas = ${fmtHHDecimal(totalRealizada)} HH`:`Tempo gasto: ${tempo}`;
  if(!forcarRecalculo&&hh.dataset.hhParCalculado===par){
    // Início/término/técnicos não mudaram desde o último cálculo: ajuste
    // manual (ou valor já salvo) fica como está, sem sobrescrever.
    const difere=Math.abs((Number(hh.value)||0)-totalRealizada)>0.0001;
    mostrar(difere
      ?`${conta} · HH realizada mantida como está (mude início/término ou a quantidade de técnicos para recalcular)`
      :`${conta} · HH realizada preenchida automaticamente`);
    atualizarApontamentoDiaOM();
    return;
  }
  hh.value=String(totalRealizada);
  hh.dataset.hhParCalculado=par;
  delete hh.dataset.hhManual;
  mostrar(`${conta} · HH realizada preenchida automaticamente`);
  atualizarApontamentoDiaOM();
}
function marcarHHRealizadaManualOM(input){
  if(input) input.dataset.hhManual='1';
  atualizarHHRealizadaFormOM();
}
function inicializarHHRealizadaFormOM(){
  const form=document.getElementById('form-om'); if(!form) return;
  const hh=form.querySelector('[name="hhRealizada"]');
  const inicio=form.querySelector('[name="dataHoraInicio"]')?.value||'';
  const fim=form.querySelector('[name="dataHoraFim"]')?.value||'';
  // Ordem já salva com HH lançada: abrir o formulário não sobrescreve o
  // valor guardado; só recalcula quando início/término mudarem.
  if(hh&&String(hh.value).trim()!==''&&inicio&&fim) hh.dataset.hhParCalculado=inicio+'|'+fim+'|'+qtdTecnicosFormOM();
  atualizarHHRealizadaFormOM();
}

// Apontamento do técnico sem conflito + fechamento do dia (10 horas):
// o mesmo técnico (nome/chapa) não pode estar apontado em horário
// sobreposto na mesma ordem ou em outra ordem (ex.: 15:00-16:00 já
// apontado bloqueia novo apontamento nesse intervalo). O formulário
// mostra quanto já foi apontado no dia e quanto falta para fechar as
// 10 horas trabalhadas; passar de 10h avisa.
const JORNADA_TECNICO_MINUTOS=600;
function mesmoTecnicoApontamento(nome,chapa,tecnicoId,ordem){
  const candidatos=[{id:ordem?.tecnicoId,nome:ordem?.tecnicoNome,chapa:ordem?.tecnicoChapa},{id:ordem?.tecnico2Id,nome:ordem?.tecnico2Nome,chapa:ordem?.tecnico2Chapa},...tecnicosApontamentoOrdem(ordem)];
  return candidatos.some(c=>{
    if(tecnicoId&&c.id) return tecnicoId===c.id;
    const chapaN=normalizarTextoEq(chapa), chapaO=normalizarTextoEq(c.chapa);
    if(chapaN&&chapaO) return chapaN===chapaO;
    const nomeN=normalizarTextoEq(nome), nomeO=normalizarTextoEq(c.nome);
    return !!nomeN&&!!nomeO&&nomeN===nomeO;
  });
}
function apontamentosDoTecnico(nome,chapa,tecnicoId,excluirOrdemId){
  return lerOrdens()
    .filter(o=>o.id!==excluirOrdemId&&o.status!=='Cancelada'
      &&mesmoTecnicoApontamento(nome,chapa,tecnicoId,o)
      &&o.dataHoraInicio&&o.dataHoraFim)
    .map(o=>({ordem:o,inicio:new Date(o.dataHoraInicio),fim:new Date(o.dataHoraFim)}))
    .filter(a=>!Number.isNaN(a.inicio.getTime())&&!Number.isNaN(a.fim.getTime())&&a.fim>a.inicio)
    .sort((a,b)=>a.inicio-b.inicio);
}
function conflitosApontamentoTecnico(nome,chapa,tecnicoId,inicio,fim,excluirOrdemId){
  const a=new Date(inicio), b=new Date(fim);
  if(Number.isNaN(a.getTime())||Number.isNaN(b.getTime())||b<=a) return [];
  // Encostar no fim do outro (15:00-16:00 e 16:00-17:00) não é conflito.
  return apontamentosDoTecnico(nome,chapa,tecnicoId,excluirOrdemId)
    .filter(x=>a<x.fim&&b>x.inicio);
}
function minutosApontadosNoDia(inicio,fim,diaISO){
  const iniDia=new Date(diaISO+'T00:00:00');
  const fimDia=new Date(iniDia.getTime()+86400000);
  const a=Math.max(inicio.getTime(),iniDia.getTime());
  const b=Math.min(fim.getTime(),fimDia.getTime());
  return Math.max(0,Math.round((b-a)/60000));
}
function fechamentoDiaTecnico(nome,chapa,tecnicoId,inicio,fim,excluirOrdemId){
  const a=new Date(inicio), b=new Date(fim);
  if(Number.isNaN(a.getTime())||Number.isNaN(b.getTime())||b<=a) return null;
  const diaISO=dataLocalISO(a);
  let total=minutosApontadosNoDia(a,b,diaISO);
  apontamentosDoTecnico(nome,chapa,tecnicoId,excluirOrdemId)
    .forEach(x=>{ total+=minutosApontadosNoDia(x.inicio,x.fim,diaISO); });
  return {diaISO,totalMinutos:total,
    faltaMinutos:Math.max(0,JORNADA_TECNICO_MINUTOS-total),
    excedeuMinutos:Math.max(0,total-JORNADA_TECNICO_MINUTOS)};
}
function rotuloHorarioApontamento(inicio,fim){
  const dataHora=d=>d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
  const hora=d=>d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  return dataLocalISO(inicio)===dataLocalISO(fim)
    ? `${dataHora(inicio)} às ${hora(fim)}`
    : `${dataHora(inicio)} até ${dataHora(fim)}`;
}
function textoConflitoApontamento(conflitos){
  return (conflitos||[]).map(c=>`${c.ordem.numero||'ordem'}${c.ordem.equipamento?' ('+c.ordem.equipamento+')':''}: ${rotuloHorarioApontamento(c.inicio,c.fim)}`).join('; ');
}
function atualizarApontamentoDiaOM(){
  const form=document.getElementById('form-om');
  const caixa=document.getElementById('om-apontamento-dia');
  if(!form||!caixa) return;
  const nome=form.querySelector('[name="tecnicoNome"]')?.value||'';
  const chapa=form.querySelector('[name="tecnicoChapa"]')?.value||'';
  const tecnicoId=form.querySelector('[name="tecnicoId"]')?.value||'';
  const inicio=form.querySelector('[name="dataHoraInicio"]')?.value||'';
  const fim=form.querySelector('[name="dataHoraFim"]')?.value||'';
  const excluirId=form.dataset.ordemId||null;
  const quem=[chapa.trim(),nome.trim()].filter(Boolean).join(' - ');
  const base='om-span-full om-apontamento-dia';
  if(!quem){
    caixa.className=base;
    caixa.innerHTML='Apontamento do técnico: informe nome/chapa, início e término para conferir conflito de horário e o fechamento do dia (10:00 h:min).';
    return;
  }
  if(!inicio||!fim){
    caixa.className=base;
    caixa.innerHTML=`Apontamento de <strong>${escapeHtml(quem)}</strong>: informe início e término para conferir conflito de horário e o fechamento do dia (10:00 h:min).`;
    return;
  }
  const calc=calcularTempoExecucaoOrdem(inicio,fim);
  if(!calc||!calc.valido){
    caixa.className=base+' conflito';
    caixa.innerHTML='⚠ Término antes do início: confira as datas do apontamento.';
    return;
  }
  const conflitos=conflitosApontamentoTecnico(nome,chapa,tecnicoId,inicio,fim,excluirId);
  const fech=fechamentoDiaTecnico(nome,chapa,tecnicoId,inicio,fim,excluirId);
  const diaBR=fech.diaISO.split('-').reverse().join('/');
  const pct=Math.min(100,Math.round(fech.totalMinutos/JORNADA_TECNICO_MINUTOS*100));
  let fechTexto;
  if(fech.excedeuMinutos>0) fechTexto=`⚠ Passou das 10 horas: <strong>${formatarHorasMinutos(fech.totalMinutos)}</strong> apontadas no dia (${formatarHorasMinutos(fech.excedeuMinutos)} acima das 10 horas trabalhadas).`;
  else if(fech.faltaMinutos===0) fechTexto='✓ Dia fechado: <strong>10:00 h:min</strong> apontadas.';
  else fechTexto=`Apontado no dia: <strong>${formatarHorasMinutos(fech.totalMinutos)}</strong> de 10:00 h:min · faltam <strong>${formatarHorasMinutos(fech.faltaMinutos)}</strong> para fechar as 10 horas.`;
  caixa.className=base+(conflitos.length?' conflito':fech.excedeuMinutos>0?' excedeu':fech.faltaMinutos===0?' fechado':'');
  caixa.innerHTML=`<div><strong>Fechamento do dia ${diaBR} — ${escapeHtml(quem)}:</strong> ${fechTexto}</div>`
    +`<div class="om-apontamento-barra"><span style="width:${pct}%"></span></div>`
    +(conflitos.length?`<div class="om-apontamento-conflito">⚠ <strong>Conflito de apontamento:</strong> ${escapeHtml(quem)} já está apontado em ${escapeHtml(textoConflitoApontamento(conflitos))}. O mesmo técnico não pode estar em duas ordens ao mesmo tempo — ajuste o horário para salvar.</div>`:'');
}
function proximoNumeroOM(){
 const ano=new Date().getFullYear(); const lista=lerOrdens();
 const numeros=lista.map(o=>Number(String(o.numero||'').split('-').pop())).filter(Number.isFinite);
 return `OM-${ano}-${String(Math.max(0,...numeros)+1).padStart(4,'0')}`;
}

// Itens vinculados na ordem: [{id,itemId,codigo,descricao,narrativa,marca,
// unidade,quantidade,tipo:'estoque'|'compra'}]. Snapshot da narrativa na
// hora do vinculo (a folha sai completa mesmo se o item mudar depois);
// ordem antiga sem o campo continua valendo (lista vazia).
let itensFormOM=[];
function itensVinculadosOrdem(o){
  if(!Array.isArray(o?.itensVinculados))return [];
  return o.itensVinculados.filter(i=>i&&String(i.codigo||'').trim()).map(i=>{
    const atual=itemPorCodigo(i.codigo);
    return {id:i.id||`iv_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      itemId:i.itemId||atual?.id||'',codigo:String(i.codigo).trim(),
      descricao:String(i.descricao||atual?.descricao||''),
      narrativa:String(i.narrativa||atual?.narrativa||''),
      marca:String(i.marca||atual?.marca||''),
      unidade:String(i.unidade||atual?.unidade||'un'),
      quantidade:numEstoque(i.quantidade)>0?numEstoque(i.quantidade):1,
      tipo:i.tipo==='compra'?'compra':'estoque'};
  });
}
function rotuloTipoVinculo(tipo){ return tipo==='compra'?'Pedido de compra':'Requisição de estoque'; }
function secaoItensFormOM(){
  const opcoes=lerItensSistema().slice().sort((a,b)=>String(a.codigo||'').localeCompare(String(b.codigo||''),'pt-BR',{numeric:true}))
    .map(p=>`<option value="${escapeHtml(p.codigo)}">${escapeHtml(p.codigo)} — ${escapeHtml(p.descricao||'')}${ehSobressalente(p)?' (sobressalente, estoque '+escapeHtml(fmtQtdEstoque(p.estoque))+' '+escapeHtml(p.unidade||'un')+')':' (só catálogo)'}</option>`).join('');
  return `<div class="om-span-full om-itens"><label>Itens do sistema vinculados — requisição de estoque ou pedido de compra${infoIconeHTML('Requisição de estoque baixa o sobressalente ao concluir a ordem; pedido de compra não baixa. Na ordem saem só código e descrição; a narrativa abre em Ver narrativa.','Itens vinculados')}</label>
   <div class="om-itens-add">
    <input type="text" id="om-item-codigo" class="form-control om-item-codigo" list="om-itens-codigos" maxlength="60" placeholder="Código do item — ex.: RED-R2" onkeydown="if(event.key==='Enter'){event.preventDefault();adicionarItemVinculadoOM();}">
    <datalist id="om-itens-codigos">${opcoes}</datalist>
    <input type="number" id="om-item-qtd" class="form-control om-item-qtd" min="0.01" step="any" value="1" title="Quantidade">
    <select id="om-item-tipo" class="form-control om-item-tipo" title="Tipo de vínculo">
      <option value="estoque">Requisição de estoque</option>
      <option value="compra">Pedido de compra</option>
    </select>
    <button type="button" class="btn btn-outline-light" onclick="adicionarItemVinculadoOM()"><i class="fas fa-plus"></i> Vincular item</button>
   </div>
   <div id="om-itens-lista" class="om-itens-lista"></div></div>`;
}
function renderizarItensFormOM(){
  const lista=document.getElementById('om-itens-lista'); if(!lista)return;
  lista.innerHTML=itensFormOM.length?itensFormOM.map(i=>`<div class="om-item-vinculado">
    <div class="om-item-info"><span class="eq-tag">${escapeHtml(i.codigo)}</span> <strong>${escapeHtml(i.descricao||'—')}</strong>
    <span class="om-item-tipo-badge ${i.tipo}">${rotuloTipoVinculo(i.tipo)}</span>
    <small class="text-muted"> · ${escapeHtml(fmtQtdEstoque(i.quantidade))} ${escapeHtml(i.unidade||'un')}${i.marca?' · Marca: '+escapeHtml(i.marca):''}</small>
    ${i.narrativa?`<details class="om-item-narrativa-det"><summary>Ver narrativa</summary><div class="om-item-narrativa">${escapeHtml(i.narrativa)}</div></details>`:'<div class="om-item-narrativa sb-comprar">Item sem narrativa cadastrada — complete em Itens do sistema.</div>'}
    </div>
    <button type="button" class="om-icon-btn" title="Remover vínculo" onclick="removerItemVinculadoOM('${i.id}')"><i class="fas fa-trash"></i></button></div>`).join('')
    :'<p class="text-muted om-check-vazio">Nenhum item vinculado. Busque pelo código acima para requisitar do estoque ou pedir compra.</p>';
}
// Ordem já salva: vincular/remover grava na hora, igual checklist/anexos.
function persistirItensFormOM(){
  const ordemId=document.getElementById('form-om')?.dataset.ordemId;
  if(!ordemId)return true;
  const lista=lerOrdens(); const i=lista.findIndex(o=>o.id===ordemId);
  if(i<0)return false;
  lista[i]={...lista[i],itensVinculados:itensFormOM,atualizadaEm:new Date().toISOString()};
  const ok=salvarOrdens(lista);
  if(ok)renderizarOrdens();
  return ok;
}
function adicionarItemVinculadoOM(){
  const codigoEl=document.getElementById('om-item-codigo');
  const codigo=String(codigoEl?.value||'').trim();
  if(!codigo){codigoEl?.focus();return;}
  const item=itemPorCodigo(codigo);
  if(!item){alert(`Item “${codigo}” não encontrado em Itens do sistema. Cadastre o item primeiro (menu Sobressalentes → Itens do sistema) ou confira o código.`);return;}
  const quantidade=numEstoque(document.getElementById('om-item-qtd')?.value);
  if(!(quantidade>0)){alert('Informe uma quantidade maior que zero.');return;}
  const tipo=document.getElementById('om-item-tipo')?.value==='compra'?'compra':'estoque';
  if(tipo==='estoque'&&!ehSobressalente(item)){
    if(!confirm(`“${item.codigo}” não é sobressalente (só catálogo, sem estoque controlado), então a requisição não vai baixar estoque ao concluir.\n\nVincular mesmo assim como requisição? Para comprar, cancele e escolha “Pedido de compra”.`))return;
  }
  const anteriores=itensFormOM;
  const existente=itensFormOM.find(i=>normalizarTextoEq(i.codigo)===normalizarTextoEq(item.codigo)&&i.tipo===tipo);
  if(existente){
    itensFormOM=itensFormOM.map(i=>i.id===existente.id?{...i,quantidade:numEstoque(i.quantidade)+quantidade}:i);
  }else{
    itensFormOM=[...itensFormOM,{id:`iv_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      itemId:item.id,codigo:item.codigo,descricao:item.descricao||'',narrativa:item.narrativa||'',
      marca:item.marca||'',unidade:item.unidade||'un',quantidade,tipo}];
  }
  if(!persistirItensFormOM()){itensFormOM=anteriores;alert('Não foi possível gravar o vínculo (espaço do aparelho?).');}
  renderizarItensFormOM();
  if(codigoEl){codigoEl.value='';codigoEl.focus();}
}
function removerItemVinculadoOM(id){
  const anteriores=itensFormOM;
  itensFormOM=itensFormOM.filter(i=>i.id!==id);
  if(!persistirItensFormOM())itensFormOM=anteriores;
  renderizarItensFormOM();
}

// Formulário da ordem em janela suspensa na frente da lista (editar e
// nova ordem): modal com X, clique fora/Esc fecham, rolagem interna e,
// ao fechar, a posição e o foco da lista são restaurados — sem abrir lá
// embaixo e ter que rolar todas as ordens de volta.
let formOMEstado=null;
function teclaFormOM(event){ if(event.key==='Escape')fecharFormOM(); }
function fecharFormOM(){
  const modal=document.getElementById('om-form-modal');
  if(modal)modal.remove();
  document.removeEventListener('keydown',teclaFormOM);
  const area=document.getElementById('om-form-area'); if(area)area.innerHTML='';
  anexosFormOM=[];itensFormOM=[];
  if(formOMEstado){
    document.body.style.overflow=formOMEstado.overflowAnterior||'';
    const {scrollX,scrollY,elementoAnterior}=formOMEstado;
    formOMEstado=null;
    window.scrollTo(scrollX,scrollY);
    if(elementoAnterior&&document.contains(elementoAnterior)&&typeof elementoAnterior.focus==='function')elementoAnterior.focus({preventScroll:true});
  }
}
// Confirmação do executante encerra a ordem: Concluída = apontamento do
// técnico feito (aguardando o PCM); Encerrada = ordem finalizada, fora
// das abertas/backlog/vencidas/Programação. Marcar a confirmação muda o
// status para Encerrada na hora, sem voltar ao topo do formulário;
// desmarcar volta ao status anterior (ou Concluída), sem travar.
function atualizarNotaStatusOM(){
  const form=document.getElementById('form-om'); if(!form) return;
  const status=form.querySelector('[name="status"]')?.value||'';
  const nota=document.getElementById('om-status-nota'); if(!nota) return;
  nota.textContent=status==='Encerrada'
    ? 'Encerrada = ordem finalizada: sai das abertas, do backlog, das vencidas e da Programação.'
    : status==='Concluída'
      ? 'Concluída = apontamento do técnico feito, aguardando o PCM encerrar. Confirmar a execução abaixo muda para Encerrada.'
      : 'Concluída = apontamento do técnico feito. Encerrada = ordem finalizada, fora das abertas/backlog/vencidas.';
}
function alternarConfirmacaoExecutanteOM(checkbox){
  const form=document.getElementById('form-om'); if(!form||!checkbox) return;
  const statusSel=form.querySelector('[name="status"]'); if(!statusSel) return;
  if(checkbox.checked){
    if(statusSel.value!=='Encerrada'){
      form.dataset.statusAntesConfirmacao=statusSel.value;
      statusSel.value='Encerrada';
    }
  }else{
    const anterior=form.dataset.statusAntesConfirmacao;
    statusSel.value=(anterior&&anterior!=='Encerrada')?anterior:'Concluída';
    delete form.dataset.statusAntesConfirmacao;
  }
  atualizarNotaStatusOM();
}
function preencherSegundoTecnicoOrdem(nome){
  const form=document.getElementById('form-om'); if(!form) return;
  const tec=acharTecnicoPorTexto(nome,''); if(!tec) return;
  form.querySelector('[name="tecnico2Nome"]').value=tec.nome;
  form.querySelector('[name="tecnico2Chapa"]').value=tec.chapa||'';
  form.querySelector('[name="tecnico2Id"]').value=tec.id;
}
function preencherSegundoTecnicoPorChapaOrdem(chapa){
  const form=document.getElementById('form-om'); if(!form) return;
  const tec=acharTecnicoPorTexto('',chapa); if(!tec) return;
  form.querySelector('[name="tecnico2Nome"]').value=tec.nome;
  form.querySelector('[name="tecnico2Chapa"]').value=tec.chapa||chapa;
  form.querySelector('[name="tecnico2Id"]').value=tec.id;
}
function horasPrimeiroTecnicoFormOM(atual){
  if(!atual) return '';
  const lista=tecnicosApontamentoOrdem(atual);
  if(lista[0]&&lista[0].horas>0) return lista[0].horas;
  const hh=Number(atual.hhRealizada)||0;
  return hh>0?Math.round((hh/qtdTecnicosOrdem(atual))*10000)/10000:'';
}
function tecnicosExtrasFormOM(atual){
  if(!atual) return [];
  const lista=tecnicosApontamentoOrdem(atual).slice(1);
  const hh=Number(atual.hhRealizada)||0;
  return lista.map(t=>({...t,horas:t.horas>0?t.horas:(hh>0?Math.round((hh/qtdTecnicosOrdem(atual))*10000)/10000:0)}));
}
function novaOrdemManutencao(id=null){
 fecharFormOM();
 const atual=id?lerOrdens().find(o=>o.id===id):null;
 anexosFormOM=atual?anexosOrdem(atual):[];
 itensFormOM=atual?itensVinculadosOrdem(atual):[];
 const v=(k)=>escapeHtml(atual?.[k]??'');
 const respChapaAtual=atual?responsavelChapaOrdem(atual):'';
 const assinaturaAtual=atual?assinaturaOrdemTexto(atual):'';
 formOMEstado={overflowAnterior:document.body.style.overflow||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0,elementoAnterior:document.activeElement||null};
 const modal=document.createElement('div');
 modal.id='om-form-modal';
 modal.className='item-detalhe-modal om-form-modal';
 modal.setAttribute('role','dialog');
 modal.setAttribute('aria-modal','true');
 modal.setAttribute('aria-labelledby','om-form-titulo');
 modal.innerHTML=`<section class="item-detalhe-janela om-form-janela"><section class="om-form" id="om-editor"><div class="om-form-topo"><h3 id="om-form-titulo"><i class="fas fa-clipboard-list"></i> ${atual?'Editar ordem':'Nova Ordem de Manutenção'}${atual&&atual.numero?' · '+escapeHtml(atual.numero):''}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar formulário da ordem" title="Fechar" onclick="fecharFormOM()"><i class="fas fa-times"></i></button></div>
 <form id="form-om" data-ordem-id="${atual?atual.id:''}" onsubmit="salvarOrdemManutencao(event, ${atual?`'${atual.id}'`:'null'})"><div class="om-form-grid">
 <div><label>Número interno da OM (PCM Pro)</label><input class="form-control" value="${v('numero')||(!atual?proximoNumeroOM():'')}" readonly></div>
 <div><label>Número externo (outro sistema)</label><input class="form-control" name="numeroExterno" value="${v('numeroExterno')}" maxlength="60" placeholder="Ex.: 123456 — opcional, se a ordem veio de outro sistema"></div>
 <div><label>Data de abertura *</label><input class="form-control" name="dataAbertura" type="date" value="${v('dataAbertura')||dataLocalISO()}" required></div>
 <div><label>Equipamento *</label><input class="form-control" name="equipamento" value="${v('equipamento')}" required maxlength="120" list="om-equipamentos" placeholder="Ex.: Prensa Hidráulica" onchange="preencherTagPeloEquipamento(this)"><datalist id="om-equipamentos">${lerEquipamentos().map(e=>`<option value="${escapeHtml(e.nome||e.tag)}">${escapeHtml(e.nome||e.tag)}${e.tag?' · TAG '+escapeHtml(e.tag):''}</option>`).join('')}</datalist></div>
 <div><label>TAG *</label><input class="form-control" name="tag" value="${v('tag')}" required maxlength="60" list="om-tags" placeholder="Ex.: PR-01" onchange="preencherEquipamentoPelaTag(this)"><datalist id="om-tags">${lerEquipamentos().map(e=>`<option value="${escapeHtml(e.tag)}">${escapeHtml(e.tag)}${e.nome?' — '+escapeHtml(e.nome):''}</option>`).join('')}</datalist></div>
 <div><label>Setor</label><input class="form-control" name="setor" value="${v('setor')}" maxlength="100"></div>
 <div><label>Tipo de manutenção *</label><select class="form-control" name="tipo" required onchange="atualizarPlanoFormOM('tipo')">${['Corretiva','Preventiva','Preditiva','Inspeção','Melhoria','Lubrificação'].map(x=>`<option ${atual?.tipo===x?'selected':''}>${x}</option>`).join('')}</select></div>
 <div><label>Plano</label><input class="form-control" name="plano" value="${escapeHtml(atual?planoOrdemTexto(atual):codigoCorretiva())}" maxlength="60" list="om-planos-sugestoes" placeholder="${escapeHtml(codigoCorretiva())} = corretiva · código do plano = preventiva" onchange="atualizarPlanoFormOM('plano')"><small class="om-hh-total">${escapeHtml(codigoCorretiva())} identifica corretiva (configurável em Configurações); preventiva leva o código do plano (ex.: PM-001). Ordem gerada do plano já vem preenchida.</small><datalist id="om-planos-sugestoes"><option value="${escapeHtml(codigoCorretiva())}">${escapeHtml(codigoCorretiva())} — corretiva</option>${[...new Set(lerPlanos().filter(planoAtivo).map(x=>String(x.codigo||'').trim()).filter(Boolean))].map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)} — preventiva</option>`).join('')}</datalist></div>
 <div><label>Prioridade *</label><select class="form-control" name="prioridade" required>${['Baixa','Média','Alta','Crítica'].map(x=>`<option ${atual?.prioridade===x?'selected':''}>${x}</option>`).join('')}</select></div>
 <div><label>Urgência (corretiva)</label><select class="form-control" name="urgencia">${['Emergência','Urgente','Normal','Baixa'].map(x=>`<option ${urgenciaEfetiva(atual)===x?'selected':''}>${x}</option>`).join('')}</select><small class="om-hh-total">Cruza com a criticidade A/B/C do equipamento e ordena a fila de corretivas (P1 a P4).</small></div>
 <div><label>Solicitante / origem</label><input class="form-control" name="solicitante" value="${v('solicitante')}" maxlength="100"></div>
 <div><label>Responsável — nome</label><input class="form-control" name="responsavel" value="${v('responsavel')}" maxlength="100" list="om-tecnicos-sugestoes" placeholder="Equipe ou técnico do cadastro" onchange="preencherResponsavelOrdem(this.value)"><input type="hidden" name="responsavelTecnicoId" value="${v('responsavelTecnicoId')}"></div>
 <div><label>Responsável — chapa</label><input class="form-control" name="responsavelChapa" value="${escapeHtml(respChapaAtual)}" maxlength="40" list="om-tecnicos-chapas" placeholder="Chapa do responsável" onchange="preencherResponsavelPorChapaOrdem(this.value)"></div>
 <div><label>Status</label><select class="form-control" name="status" onchange="atualizarNotaStatusOM()">${['Aberta','Planejada','Programada','Em execução','Concluída','Encerrada','Cancelada'].map(x=>`<option ${((atual?.status||'Aberta')===x)?'selected':''}>${x}</option>`).join('')}</select><small class="om-hh-total" id="om-status-nota"></small></div>
 <div><label>Data prevista</label><input class="form-control" name="dataPrevista" type="date" value="${v('dataPrevista')}"></div>
 <div><label>HH prevista — tempo do serviço (h)</label><input class="form-control" name="hhPrevista" type="number" min="0" step="0.01" value="${v('hhPrevista')}" placeholder="0,00" oninput="atualizarHHTotalFormOM()"></div>
 <div><label>Quantidade de técnicos</label><input class="form-control" name="qtdTecnicos" type="number" min="1" step="1" value="${atual?qtdTecnicosOrdem(atual):1}" oninput="alterarQtdTecnicosOM(this)"><small class="om-hh-total" id="om-hh-total-preview"></small></div>
 <div><label>HH realizada</label><input class="form-control" name="hhRealizada" type="number" min="0" step="any" value="${v('hhRealizada')}" placeholder="Calcula pelo início/término" oninput="marcarHHRealizadaManualOM(this)"><small class="om-hh-total" id="om-hh-realizada-preview"></small></div>
 <div class="om-span-2"><label>Descrição do serviço *</label><textarea class="form-control" name="descricao" required maxlength="2000">${escapeHtml(atual?descricaoSemChecklist(atual.descricao):'')}</textarea></div>
 ${secaoChecklistFormOM(atual)}
 <div><label>Falha / necessidade identificada</label><textarea class="form-control" name="falha" maxlength="1500">${v('falha')}</textarea></div>
 <div class="om-span-2"><label>Materiais / recursos necessários</label><textarea class="form-control" name="materiais" maxlength="1500">${v('materiais')}</textarea><small class="text-muted">Texto livre ou código;quantidade de sobressalente (baixa ao concluir). Item com narrativa vai na seção de itens vinculados abaixo.</small></div>
 <div class="om-span-2"><label>Recomendações de segurança</label><textarea class="form-control" name="recomendacoesSeguranca" maxlength="1500">${escapeHtml(recomendacoesSegurancaOrdem(atual))}</textarea><small class="text-muted">Já vem o texto padrão de Configurações; edite só se esta ordem pedir algo a mais. Aparece na folha/PDF da ordem.</small></div>
 ${secaoItensFormOM()}
 <div class="om-span-2"><label>Apontamento do técnico — atividade / observação</label><textarea class="form-control" name="observacaoAtividade" maxlength="2000" placeholder="Transcrever o apontamento registrado à mão pelo técnico">${v('observacaoAtividade')}</textarea></div>
 <div><label>Nome do técnico</label><input class="form-control" name="tecnicoNome" value="${v('tecnicoNome')}" maxlength="120" list="om-tecnicos-sugestoes" placeholder="Escolha do cadastro ou digite" oninput="atualizarAssinaturaExecutanteOrdem(false);atualizarApontamentoDiaOM()" onchange="preencherTecnicoOrdem(this.value);atualizarApontamentoDiaOM()"><input type="hidden" name="tecnicoId" value="${v('tecnicoId')}">${datalistTecnicosOrdem()}</div>
 <div><label>Chapa / matrícula</label><input class="form-control" name="tecnicoChapa" value="${v('tecnicoChapa')}" maxlength="40" list="om-tecnicos-chapas" placeholder="Chapa do técnico" oninput="atualizarAssinaturaExecutanteOrdem(false);atualizarApontamentoDiaOM()" onchange="preencherTecnicoPorChapaOrdem(this.value);atualizarApontamentoDiaOM()"></div>
 <div><label>Horas do técnico (h)</label><input class="form-control" name="tecnicoHoras" type="number" min="0" step="any" value="${horasPrimeiroTecnicoFormOM(atual)}" placeholder="Tempo gasto" data-horas-tecnico="1" oninput="marcarHorasTecnicoManualOM(this)"></div>
 <div><label>Quantidade de técnicos no apontamento</label><input class="form-control" name="qtdTecnicosApontamento" type="number" min="1" step="1" value="${atual?qtdTecnicosOrdem(atual):1}" oninput="alterarQtdTecnicosOM(this)"><small class="om-hh-total" id="om-hh-apontamento-preview"></small></div>
 <div class="om-span-full om-tecnicos-apont">
   <label>Técnicos que trabalharam nesta atividade</label>
   <div id="om-tecnicos-extras">${tecnicosExtrasFormOM(atual).map(t=>linhaTecnicoExtraHTML(t,'')).join('')}</div>
   <button type="button" class="btn btn-outline-light btn-sm" onclick="adicionarTecnicoApontamentoOM()"><i class="fas fa-user-plus"></i> Adicionar técnico</button>
   <small class="om-hh-total">Selecione cada técnico que trabalhou junto e confira as horas dele — a HH realizada é a soma das horas de todos.</small>
 </div>
 <div><label>Data e hora de início</label><input class="form-control" name="dataHoraInicio" type="datetime-local" value="${v('dataHoraInicio')}" oninput="atualizarHHRealizadaFormOM()" onchange="atualizarHHRealizadaFormOM()"></div>
 <div><label>Data e hora de término</label><input class="form-control" name="dataHoraFim" type="datetime-local" value="${v('dataHoraFim')}" oninput="atualizarHHRealizadaFormOM()" onchange="atualizarHHRealizadaFormOM()"><small class="om-hh-total" id="om-tempo-gasto-preview"></small></div>
 <div class="om-span-full om-apontamento-dia" id="om-apontamento-dia"></div>
 <div class="om-span-2"><label>Serviço executado / observações de encerramento</label><textarea class="form-control" name="execucao" maxlength="2000">${v('execucao')}</textarea></div>
 <div><label>Assinatura do executante (chapa - nome)</label><input class="form-control" name="assinaturaExecutante" value="${escapeHtml(assinaturaAtual)}" maxlength="160" placeholder="Preenche sozinho: chapa - nome" data-assinatura-automatica="${assinaturaAtual?'1':''}" oninput="this.dataset.assinaturaAutomatica=''"></div>
 <div><label>Confirmação do executante</label><label class="om-assinatura-check"><input type="checkbox" name="assinaturaConfirmada" ${atual?.assinaturaConfirmada?'checked':''} onchange="alternarConfirmacaoExecutanteOM(this)"> Confirmo a execução desta ordem</label><small class="om-hh-total">Ao confirmar, o status muda sozinho para <strong>Encerrada</strong> (ordem finalizada, fora das abertas/backlog/vencidas). Desmarcar volta ao status anterior.</small><small class="om-hh-total">${atual?.assinaturaConfirmadaEm?'Confirmado em '+escapeHtml(new Date(atual.assinaturaConfirmadaEm).toLocaleString('pt-BR')):''}</small></div>
 ${secaoAnexosFormOM()}
 </div><div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Salvar ordem</button><button class="btn btn-outline-light" type="button" onclick="fecharFormOM()">Cancelar</button></div></form></section></section>`;
 modal.addEventListener('click',event=>{if(event.target===modal)fecharFormOM();});
 document.body.appendChild(modal);
 document.body.style.overflow='hidden';
 document.addEventListener('keydown',teclaFormOM);
 sincronizarQtdComTecnicosApontadosOM();
 {const calcIni=calcularTempoExecucaoOrdem(atual?.dataHoraInicio,atual?.dataHoraFim);
  document.querySelectorAll('#form-om [data-horas-tecnico]').forEach(c=>{if(calcIni&&calcIni.valido&&String(c.value).trim()!==''&&Math.abs((Number(c.value)||0)-calcIni.horas)>0.0001)c.dataset.horasManual='1';});}
 atualizarHHTotalFormOM(); inicializarHHRealizadaFormOM(); atualizarProgressoChecklistForm(); renderizarAnexosFormOM(); renderizarItensFormOM(); atualizarNotaStatusOM(); atualizarApontamentoDiaOM();
 modal.querySelector('.item-detalhe-fechar')?.focus({preventScroll:true});
}
function salvarOrdemManutencao(event,id){
 event.preventDefault(); const form=event.target; const fd=new FormData(form); const dados=Object.fromEntries(fd.entries());
 const hhPrevista=Number(dados.hhPrevista||0); let hhRealizada=Number(dados.hhRealizada||0);
 let qtdTecnicos=Math.floor(Number(dados.qtdTecnicosApontamento||dados.qtdTecnicos));
 delete dados.qtdTecnicosApontamento; delete dados.tecnicoHoras; delete dados.tecnicoExtraNome; delete dados.tecnicoExtraChapa; delete dados.tecnicoExtraId; delete dados.tecnicoExtraHoras;
 const tecnicosApontados=coletarTecnicosApontamentoFormOM().filter(t=>t.nome||t.chapa);
 if(tecnicosApontados.length)qtdTecnicos=tecnicosApontados.length;
 const somaApontados=somaHHTecnicosApontamento(tecnicosApontados);
 const hhManualForm=!!form.querySelector('[name="hhRealizada"]')?.dataset.hhManual;
 if(somaApontados>0&&!hhManualForm)hhRealizada=somaApontados;
 if(!(hhRealizada>0)){const calcHH=calcularTempoExecucaoOrdem(dados.dataHoraInicio,dados.dataHoraFim); if(calcHH&&calcHH.valido&&qtdTecnicos>=1) hhRealizada=Math.round(calcHH.horas*qtdTecnicos*10000)/10000;}
 if(!Number.isFinite(qtdTecnicos)||qtdTecnicos<1){alert('A quantidade de técnicos deve ser pelo menos 1.');return;}
 if(hhPrevista<0||hhRealizada<0||!Number.isFinite(hhPrevista)||!Number.isFinite(hhRealizada)){alert('As horas não podem ser negativas.');return;}
 const ordemExistente=id?lerOrdens().find(o=>o.id===id):null;
 dados.numeroExterno=String(dados.numeroExterno||'').trim();
 const sepOM=separarEquipamentoTag(dados.equipamento,dados.tag); dados.equipamento=sepOM.equipamento; dados.tag=sepOM.tag;
 if(dados.numeroExterno){
   const duplicada=lerOrdens().find(o=>o.id!==id&&o.numeroExterno&&normalizarTextoEq(o.numeroExterno)===normalizarTextoEq(dados.numeroExterno));
   if(duplicada){alert(`Já existe a ordem ${duplicada.numero} com o número externo “${dados.numeroExterno}”. Confira para não duplicar.`);return;}
 }
 const checklist=coletarChecklistForm();
 dados.descricao=descricaoSemChecklist(dados.descricao);
 dados.recomendacoesSeguranca=normalizarRecomendacoesSeguranca(dados.recomendacoesSeguranca);
 const assinaturaConfirmada=dados.assinaturaConfirmada==='on';
 dados.assinaturaExecutante=String(dados.assinaturaExecutante||'').trim();
 dados.assinaturaConfirmada=assinaturaConfirmada;
 dados.assinaturaConfirmadaEm=assinaturaConfirmada?(ordemExistente?.assinaturaConfirmada&&ordemExistente?.assinaturaConfirmadaEm?ordemExistente.assinaturaConfirmadaEm:new Date().toISOString()):'';
 // Confirmou a execução = ordem encerrada (finalizada, fora das abertas).
 if(assinaturaConfirmada)dados.status='Encerrada';
 dados.plano=String(dados.plano||'').trim()||planoOrdemTexto(ordemExistente||{});
 if(!dados.plano&&dados.tipo==='Corretiva')dados.plano=codigoCorretiva();
 if(ehPlanoCorretiva(dados.plano)){dados.plano=codigoCorretiva();dados.tipo='Corretiva';}
 const planoVinculado=planoCadastradoPorCodigo(dados.plano);
 if(planoVinculado&&planoObsoleto(planoVinculado)&&(!id||ordemExistente?.planoId!==planoVinculado.id)){alert('Plano obsoleto');return;}
 if(planoVinculado){
   dados.plano=planoVinculado.codigo;
   dados.planoId=planoVinculado.id;dados.planoCodigo=planoVinculado.codigo;
   if(dados.tipo==='Corretiva')dados.tipo='Preventiva';
 }else if(dados.plano&&ordemExistente?.planoCodigo&&normalizarTextoEq(dados.plano)!==normalizarTextoEq(ordemExistente.planoCodigo)){
   // Trocou o código na mão: não mantém vínculo com o plano antigo.
   dados.planoId='';dados.planoCodigo=dados.plano;
 }
 if(dados.dataPrevista&&dados.dataPrevista<dados.dataAbertura&&!ordemExistente?.planoId){alert('A data prevista não pode ser anterior à abertura da ordem.');return;}
 if(dados.dataHoraInicio&&dados.dataHoraFim&&new Date(dados.dataHoraFim)<new Date(dados.dataHoraInicio)){alert('A data e hora de término não podem ser anteriores ao início. Confira os apontamentos do técnico.');return;}
 if(['Concluída','Encerrada'].includes(dados.status)){
   const pendencias=[];
   if(!dados.tecnicoNome?.trim()&&!tecnicosApontados.length)pendencias.push('nome do técnico');
   if(!dados.tecnicoChapa?.trim())pendencias.push('chapa/matrícula');
   if(!dados.dataHoraInicio)pendencias.push('data e hora de início');
   if(!dados.dataHoraFim)pendencias.push('data e hora de término');
   if(hhRealizada<=0)pendencias.push('HH realizada maior que zero');
   if(pendencias.length){alert('Para concluir a OM, preencha: '+pendencias.join(', ')+'.');return;}
   const progCk=checklistProgresso({checklist});
   if(progCk.total&&progCk.faltam){
     if(!confirm(`Checklist incompleto: faltam ${progCk.faltam} de ${progCk.total} tarefa(s) sem marcar (${progCk.feitas} de ${progCk.total} feitas).\n\nConcluir assim mesmo? Fica registrado na ordem.`))return;
   }
   dados.checklistConclusao=progCk.total?`${progCk.feitas} de ${progCk.total}`:'';
   const jaConcluida=ordemExistente&&['Concluída','Encerrada'].includes(ordemExistente.status);
   if(progCk.total&&!jaConcluida){
     const nota=`[Checklist na conclusão: ${progCk.feitas} de ${progCk.total} tarefas marcadas${progCk.faltam?`, faltando ${progCk.faltam}`:''}]`;
     dados.execucao=[String(dados.execucao||'').trim(),nota].filter(Boolean).join('\n');
   }
 }
 dados.tecnicoNome=String(dados.tecnicoNome||'').trim();
 dados.tecnicoChapa=String(dados.tecnicoChapa||'').trim();
 dados.responsavel=String(dados.responsavel||'').trim();
 dados.responsavelChapa=String(dados.responsavelChapa||'').trim();
 dados.tecnicosApontamento=tecnicosApontados.map(t=>{
   const vinc=acharTecnicoPorTexto(t.nome,t.chapa);
   return vinc?{nome:vinc.nome,chapa:vinc.chapa||t.chapa,id:vinc.id,horas:t.horas}:{nome:t.nome,chapa:t.chapa,id:'',horas:t.horas};
 });
 dados.tecnico2Nome=dados.tecnicosApontamento[1]?.nome||'';
 dados.tecnico2Chapa=dados.tecnicosApontamento[1]?.chapa||'';
 dados.tecnico2Id=dados.tecnicosApontamento[1]?.id||'';
 const tecVinculado=acharTecnicoPorTexto(dados.tecnicoNome,dados.tecnicoChapa);
 dados.tecnicoId=tecVinculado?tecVinculado.id:'';
 if(tecVinculado){dados.tecnicoNome=tecVinculado.nome;dados.tecnicoChapa=tecVinculado.chapa||dados.tecnicoChapa;}
 const respVinculado=acharTecnicoPorTexto(dados.responsavel,dados.responsavelChapa);
 dados.responsavelTecnicoId=respVinculado?respVinculado.id:'';
 if(respVinculado){dados.responsavel=respVinculado.nome;dados.responsavelChapa=respVinculado.chapa||dados.responsavelChapa;}
 // Assinatura automática, sempre chapa primeiro e nome depois.
 dados.assinaturaExecutante=assinaturaChapaNome(dados.tecnicoChapa,dados.tecnicoNome)||dados.assinaturaExecutante;
 for(const [nomeAp,chapaAp,idAp] of (dados.tecnicosApontamento.length?dados.tecnicosApontamento.map(t=>[t.nome,t.chapa,t.id]):[[dados.tecnicoNome,dados.tecnicoChapa,dados.tecnicoId]])){
 if(dados.status!=='Cancelada'&&(nomeAp||chapaAp)&&dados.dataHoraInicio&&dados.dataHoraFim){
   const quem=[chapaAp,nomeAp].filter(Boolean).join(' - ');
   const conflitos=conflitosApontamentoTecnico(nomeAp,chapaAp,idAp,dados.dataHoraInicio,dados.dataHoraFim,id);
   if(conflitos.length){alert(`Conflito de apontamento: ${quem} já está apontado em ${textoConflitoApontamento(conflitos)}.\n\nO mesmo técnico não pode estar em duas ordens ao mesmo tempo. Ajuste o início/término para salvar.`);return;}
   const fech=fechamentoDiaTecnico(nomeAp,chapaAp,idAp,dados.dataHoraInicio,dados.dataHoraFim,id);
   if(fech&&fech.excedeuMinutos>0){
     const diaBR=fech.diaISO.split('-').reverse().join('/');
     if(!confirm(`Atenção: com este apontamento, ${quem} fecha o dia ${diaBR} com ${formatarHorasMinutos(fech.totalMinutos)} apontadas — ${formatarHorasMinutos(fech.excedeuMinutos)} acima das 10 horas trabalhadas.\n\nSalvar mesmo assim?`))return;
   }
 }
 }
 const lista=lerOrdens(); const agora=new Date().toISOString();
 if(id){const i=lista.findIndex(o=>o.id===id);if(i<0){alert('Ordem não encontrada.');return;}lista[i]={...lista[i],...dados,checklist,anexos:anexosFormOM,itensVinculados:itensFormOM,hhPrevista,qtdTecnicos,hhRealizada,atualizadaEm:agora};}
 else{lista.unshift({id:`om_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,numero:proximoNumeroOM(),...dados,checklist,anexos:anexosFormOM,itensVinculados:itensFormOM,hhPrevista,qtdTecnicos,hhRealizada,criadaEm:agora,atualizadaEm:agora});}
 if(salvarOrdens(lista)){const salva=id?lista.find(o=>o.id===id):lista[0];atualizarPlanoAposConclusao(salva);baixarPecasAposConclusao(salva);fecharFormOM();renderizarOrdens();alert(id?'Ordem atualizada com sucesso.':'Ordem criada com sucesso.');}
}
// ===== Menu Ferramentas (dropdown) e alerta de ordens vencidas =====
function definirMenuFerramentas(aberto){
  const grupo=document.getElementById('nav-ferramentas');
  const toggle=document.getElementById('nav-ferramentas-toggle');
  if(!grupo)return;
  grupo.classList.toggle('aberto',!!aberto);
  if(toggle)toggle.setAttribute('aria-expanded',aberto?'true':'false');
}
function alternarMenuFerramentas(){
  const grupo=document.getElementById('nav-ferramentas');
  definirMenuFerramentas(!(grupo&&grupo.classList.contains('aberto')));
}
// Sempre fechado ao iniciar/login: nao lembra estado aberto.
function fecharMenuFerramentas(){
  try{localStorage.removeItem('pcm_menu_ferramentas_aberto');}catch(e){}
  definirMenuFerramentas(false);
}
function fecharMenusLaterais(){
  fecharMenuFerramentas();
  fecharMenuSobressalentes();
}
// Ordem vencida: aberta (não concluída/encerrada/cancelada) com data prevista anterior a hoje.
function ordemVencida(o,hojeISO){
  const dp=String(o?.dataPrevista||'').slice(0,10);
  return !!dp && dp<hojeISO && !['Concluída','Encerrada','Cancelada'].includes(o.status);
}
function diasAtrasoOrdem(o,hojeISO){
  const dp=String(o?.dataPrevista||'').slice(0,10);
  if(!dp)return 0;
  const a=new Date(dp+'T00:00:00'), b=new Date(hojeISO+'T00:00:00');
  return Math.max(0,Math.round((b-a)/86400000));
}
function ordensVencidas(lista,hojeISO){
  return (lista||[]).filter(o=>ordemVencida(o,hojeISO))
    .map(o=>({...o,_diasAtraso:diasAtrasoOrdem(o,hojeISO),_equipe:progEquipeOrdem(o)}))
    .sort((a,b)=>String(a.dataPrevista).localeCompare(String(b.dataPrevista)));
}
function alertaVencidasOculto(){
  try{return localStorage.getItem('pcm_alerta_vencidas_oculto')==='1';}catch(e){return false;}
}
function ocultarAlertaVencidas(){
  try{localStorage.setItem('pcm_alerta_vencidas_oculto','1');}catch(e){}
  atualizarAlertaVencidas();
}
function mostrarAlertaVencidas(){
  try{localStorage.setItem('pcm_alerta_vencidas_oculto','0');}catch(e){}
  atualizarAlertaVencidas();
}
function atualizarAlertaVencidas(){
  const banner=document.getElementById('alerta-vencidas');
  const badge=document.getElementById('nav-ordens-vencidas');
  if(!usuarioAtual){if(banner)banner.style.display='none';if(badge)badge.style.display='none';return;}
  const vencidas=ordensVencidas(ordensNoPeriodo(lerOrdens()),dataLocalISO());
  if(badge){badge.textContent=vencidas.length;badge.style.display=vencidas.length?'':'none';}
  if(!banner)return;
  if(!vencidas.length){banner.style.display='none';banner.innerHTML='';banner.classList.remove('oculto');return;}
  if(alertaVencidasOculto()){
    banner.classList.add('oculto');
    banner.innerHTML=`<button type="button" class="btn btn-mostrar-vencidas" onclick="mostrarAlertaVencidas()"><i class="fas fa-eye"></i> Mostrar vencidas (${vencidas.length})</button>`;
    banner.style.display='';
    return;
  }
  banner.classList.remove('oculto');
  const porEquipe=equipesDasOrdens(vencidas).map(eq=>{
    const n=vencidas.filter(o=>o._equipe===eq).length;
    return n?`${eq}: ${n}`:null;
  }).filter(Boolean).join(' · ');
  const antigas=vencidas.slice(0,5).map(o=>`<li class="alerta-vencida-item" role="button" tabindex="0" title="Abrir visualização rápida da ordem" onclick="verOrdemRapido('${o.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();verOrdemRapido('${o.id}');}"><strong>${escapeHtml(o.numero||'')}</strong>${o.numeroExterno?`<span>Nº externo: ${escapeHtml(o.numeroExterno)}</span>`:''}<span>${escapeHtml(rotuloEquipTag(o))}</span><span>${escapeHtml(o._equipe)}</span><span class="atraso">${o._diasAtraso} dia${o._diasAtraso===1?'':'s'} de atraso</span><span class="alerta-vencida-acoes"><button type="button" class="om-icon-btn" title="Remarcar ordem vencida" aria-label="Remarcar ordem ${escapeHtml(o.numero||'')}" onclick="event.stopPropagation();abrirRemarcarVencidas('${o.id}')"><i class="fas fa-calendar-days"></i></button><button type="button" class="om-icon-btn" title="Visualizar folha da ordem" aria-label="Visualizar folha da ordem ${escapeHtml(o.numero||'')}" onclick="event.stopPropagation();visualizarOrdem('${o.id}')"><i class="fas fa-file-alt"></i></button><button type="button" class="om-icon-btn" title="Baixar ordem (PDF) para a programação" aria-label="Baixar ordem ${escapeHtml(o.numero||'')} em PDF" onclick="event.stopPropagation();baixarOrdem('${o.id}')"><i class="fas fa-download"></i></button></span></li>`).join('');
  banner.innerHTML=`<div class="alerta-vencidas-topo"><div><h3><i class="fas fa-exclamation-triangle"></i> ${vencidas.length} ${vencidas.length===1?'ordem vencida':'ordens vencidas'}</h3><p>${escapeHtml(porEquipe)}</p></div><div class="alerta-vencidas-acoes"><button type="button" class="btn" onclick="abrirRemarcarVencidas()"><i class="fas fa-calendar-days"></i> Remarcar vencidas</button><button type="button" class="btn" onclick="verOrdensVencidas()">Ver vencidas</button><button type="button" class="btn btn-ocultar-vencidas" onclick="ocultarAlertaVencidas()"><i class="fas fa-eye-slash"></i> Ocultar vencidas</button></div></div><ul class="alerta-vencidas-lista">${antigas}</ul>${vencidas.length>5?`<p style="margin-top:10px">E mais ${vencidas.length-5} — clique em Ver vencidas para a lista completa.</p>`:''}`;
  banner.style.display='';
}
function verOrdensVencidas(){
  const filtro=document.getElementById('om-filtro-vencimento');
  if(filtro)filtro.value='vencidas';
  const status=document.getElementById('om-filtro-status');
  if(status)status.value='';
  alternarPagina('ordens');
}

// ===== Remarcar ordens vencidas (lote e individual) =====
// Backlog vencido que nao da para fazer hoje e remarcado para outro
// dia/mes: muda a data prevista de verdade, status Aberta/Planejada vira
// Programada (continua aberto/backlog, so que programado), sai das
// vencidas se a nova data for de hoje em diante e passa a aparecer no
// mes da nova data no seletor de periodo. A data anterior fica registrada
// no historico de remarcacoes da ordem (com motivo, se informado), que
// aparece na visualizacao rapida e vai no backup completo. Ordem de plano
// mantem planoDataPrevista (data original do plano), entao a tela de
// Planos continua achando a ordem aberta e nao gera duplicada.
function historicoRemarcacoesOrdem(o){
  return Array.isArray(o?.historicoRemarcacoes)?o.historicoRemarcacoes.filter(r=>r&&r.para):[];
}
function aplicarRemarcacaoOrdem(o,novaDataISO,origem,motivo){
  const de=String(o.dataPrevista||'').slice(0,10);
  const historico=historicoRemarcacoesOrdem(o).slice();
  if(de!==novaDataISO){
    historico.push({de,para:novaDataISO,em:new Date().toISOString(),
      origem:String(origem||'Ordens de Manutenção'),motivo:String(motivo||'').trim()});
  }
  const status=['Aberta','Planejada'].includes(o.status)?'Programada':o.status;
  return {...o,dataPrevista:novaDataISO,status,historicoRemarcacoes:historico,
    atualizadaEm:new Date().toISOString()};
}
function remarcarOrdensVencidas(ids,novaDataISO,motivo,origem){
  const nova=String(novaDataISO||'').slice(0,10);
  if(!mapa52ParseData(nova)) return {ok:false,erro:'Informe a nova data prevista completa: DD/MM/AAAA.',remarcadas:[]};
  const hojeISO=dataLocalISO();
  const selecionadas=new Set((ids||[]).map(String));
  const lista=lerOrdens();
  const remarcadas=[];
  const novaLista=lista.map(o=>{
    if(!selecionadas.has(String(o.id))||!ordemVencida(o,hojeISO)) return o;
    const r=aplicarRemarcacaoOrdem(o,nova,origem||'Remarcar vencidas',motivo);
    remarcadas.push(r);
    return r;
  });
  if(!remarcadas.length) return {ok:false,erro:'Nenhuma ordem vencida selecionada para remarcar.',remarcadas:[]};
  if(!salvarOrdens(novaLista)) return {ok:false,erro:'Não foi possível salvar a remarcação neste aparelho.',remarcadas:[]};
  return {ok:true,remarcadas,novaDataISO:nova,
    continuaVencida:nova<hojeISO,mesNovo:nova.slice(0,7)};
}
function remarcarDataPadraoISO(){
  const d=new Date(); d.setDate(d.getDate()+1);
  return dataLocalISO(d);
}
function abrirRemarcarVencidas(idIndividual){
  const hojeISO=dataLocalISO();
  let vencidas=ordensVencidas(ordensNoPeriodo(lerOrdens()),hojeISO);
  if(idIndividual){
    const uma=lerOrdens().find(o=>String(o.id)===String(idIndividual));
    vencidas=uma&&ordemVencida(uma,hojeISO)
      ?[{...uma,_diasAtraso:diasAtrasoOrdem(uma,hojeISO),_equipe:progEquipeOrdem(uma)}]:[];
  }
  if(!vencidas.length){alert('Não há ordem vencida para remarcar neste período.');return;}
  const linhas=vencidas.map(o=>`<label class="remarcar-item">
      <input type="checkbox" class="remarcar-check" value="${escapeHtml(o.id)}" checked onchange="atualizarResumoRemarcar()">
      <span class="remarcar-item-txt"><strong>${escapeHtml(o.numero||'')}</strong>${o.numeroExterno?` <small>Nº externo: ${escapeHtml(o.numeroExterno)}</small>`:''}
      <small>${escapeHtml(rotuloEquipTag(o))} · ${escapeHtml(o._equipe)} · prevista ${escapeHtml(dataBRPlano(o.dataPrevista))} · ${o._diasAtraso} dia${o._diasAtraso===1?'':'s'} de atraso</small></span>
    </label>`).join('');
  const corpo=`
    <p class="remarcar-intro">Escolha a nova data prevista: as ordens marcadas saem das vencidas (se a data for de hoje em diante), continuam abertas no backlog como <strong>Programada</strong> e passam a aparecer no mês da nova data. A data anterior fica registrada no histórico da ordem.</p>
    <div class="remarcar-campos">
      <div><label for="remarcar-data">Nova data prevista *</label>
      <input type="date" id="remarcar-data" class="form-control" value="${remarcarDataPadraoISO()}" onchange="atualizarResumoRemarcar()" oninput="atualizarResumoRemarcar()"></div>
      <div><label for="remarcar-motivo">Motivo / observação (opcional)</label>
      <input type="text" id="remarcar-motivo" class="form-control" maxlength="200" placeholder="Ex.: aguardando parada programada"></div>
    </div>
    ${vencidas.length>1?`<div class="remarcar-selecao-acoes">
      <button type="button" class="btn btn-sm btn-outline-light" onclick="alternarTodasRemarcar(true)">Marcar todas (${vencidas.length})</button>
      <button type="button" class="btn btn-sm btn-outline-light" onclick="alternarTodasRemarcar(false)">Desmarcar todas</button>
    </div>`:''}
    <div class="remarcar-lista">${linhas}</div>
    <p class="remarcar-resumo" id="remarcar-resumo" role="status"></p>
    <div class="remarcar-acoes">
      <button type="button" class="btn btn-primary" id="remarcar-confirmar" onclick="confirmarRemarcarVencidas()"><i class="fas fa-calendar-days"></i> Remarcar</button>
      <button type="button" class="btn btn-outline-light" onclick="fecharVisualizacaoRapida()">Cancelar</button>
    </div>`;
  const titulo=idIndividual?`Remarcar ordem ${escapeHtml(vencidas[0].numero||'')}`:'Remarcar ordens vencidas';
  abrirVisualizacaoRapida(titulo,'fa-calendar-days',corpo,'');
  const campo=document.getElementById('remarcar-data');
  if(campo&&typeof prepararCampoData==='function')prepararCampoData(campo);
  atualizarResumoRemarcar();
  document.querySelector('.remarcar-lista')?.scrollIntoView({block:'nearest'});
}
function idsRemarcarSelecionadas(){
  return [...document.querySelectorAll('.remarcar-check:checked')].map(c=>c.value);
}
function alternarTodasRemarcar(marcar){
  document.querySelectorAll('.remarcar-check').forEach(c=>{c.checked=!!marcar;});
  atualizarResumoRemarcar();
}
function atualizarResumoRemarcar(){
  const resumo=document.getElementById('remarcar-resumo');
  const botao=document.getElementById('remarcar-confirmar');
  if(!resumo)return;
  const ids=idsRemarcarSelecionadas();
  const nova=String(document.getElementById('remarcar-data')?.value||'').slice(0,10);
  const valida=!!mapa52ParseData(nova);
  if(botao)botao.disabled=!ids.length||!valida;
  if(!ids.length){resumo.textContent='Marque pelo menos uma ordem vencida para remarcar.';return;}
  if(!valida){resumo.textContent=`${ids.length} ordem(ns) marcada(s). Digite a nova data completa: DD/MM/AAAA.`;return;}
  const continua=nova<dataLocalISO();
  resumo.innerHTML=`<strong>${ids.length} ordem(ns)</strong> serão remarcadas para <strong>${escapeHtml(dataBRPlano(nova))}</strong> (${escapeHtml(periodoRotuloMes(nova.slice(0,7)))}).${continua?' <span class="remarcar-aviso">Atenção: essa data já passou, então elas continuam vencidas.</span>':''}`;
}
function confirmarRemarcarVencidas(){
  const ids=idsRemarcarSelecionadas();
  const nova=String(document.getElementById('remarcar-data')?.value||'').slice(0,10);
  const motivo=document.getElementById('remarcar-motivo')?.value||'';
  if(!ids.length){alert('Marque pelo menos uma ordem vencida para remarcar.');return;}
  if(!mapa52ParseData(nova)){alert('Informe a nova data prevista completa: DD/MM/AAAA.');return;}
  const continua=nova<dataLocalISO();
  if(!confirm(`Remarcar ${ids.length} ordem(ns) vencida(s) para ${dataBRPlano(nova)} (${periodoRotuloMes(nova.slice(0,7))})?\n\nElas continuam abertas no backlog, como Programada${continua?', mas essa data já passou e elas continuam vencidas':''}. A data anterior fica registrada no histórico de cada ordem.`))return;
  const r=remarcarOrdensVencidas(ids,nova,motivo);
  if(!r.ok){alert(r.erro);return;}
  fecharVisualizacaoRapida();
  if(typeof renderizarOrdens==='function')renderizarOrdens();
  if(typeof renderizarPlanos==='function')renderizarPlanos();
  if(typeof renderizarProgramacao==='function')renderizarProgramacao();
  if(typeof atualizarDashboard==='function')atualizarDashboard();
  const foraDoPeriodo=!periodoContemMes(r.mesNovo);
  alert(`${r.remarcadas.length} ordem(ns) remarcada(s) para ${dataBRPlano(r.novaDataISO)}.${r.continuaVencida?' Como a data já passou, elas continuam vencidas.':' Elas saíram das vencidas e estão programadas no backlog.'}${foraDoPeriodo?`\n\nElas agora aparecem em ${periodoRotuloMes(r.mesNovo)}: selecione esse mês no seletor de período do topo para vê-las.`:''}`);
}
function textoHistoricoRemarcacoes(o){
  return historicoRemarcacoesOrdem(o).map(r=>
    `${dataBRPlano(r.de)} → ${dataBRPlano(r.para)} · remarcada em ${r.em?new Date(r.em).toLocaleDateString('pt-BR'):'—'}${r.origem?' · '+r.origem:''}${r.motivo?' · '+r.motivo:''}`);
}

function renderizarOrdens(){
 const lista=ordensNoPeriodo(lerOrdens()); atualizarFiltroEquipes('om-filtro-equipe',lista); const busca=(document.getElementById('om-busca')?.value||'').toLowerCase(); const status=document.getElementById('om-filtro-status')?.value||''; const tipo=document.getElementById('om-filtro-tipo')?.value||''; const equipe=document.getElementById('om-filtro-equipe')?.value||''; const vencimento=document.getElementById('om-filtro-vencimento')?.value||''; const hojeISO=dataLocalISO();
 const abertas=lista.filter(o=>!['Concluída','Encerrada','Cancelada'].includes(o.status));
 const quebra=(arr,fn)=>equipesDasOrdens(arr).map(eq=>{const sub=arr.filter(o=>progEquipeOrdem(o)===eq);return sub.length?`${eq} ${fn(sub)}`:null;}).filter(Boolean).join(' · ')||'—';
 document.getElementById('om-total-abertas').textContent=abertas.length;
 const elAb=document.getElementById('om-abertas-equipes'); if(elAb)elAb.textContent=quebra(abertas,sub=>sub.length);
 document.getElementById('om-total-execucao').textContent=lista.filter(o=>o.status==='Em execução').length;
 const nConcluidas=lista.filter(o=>o.status==='Concluída').length; const nEncerradas=lista.filter(o=>o.status==='Encerrada').length;
 document.getElementById('om-total-concluidas').textContent=nConcluidas;
 document.getElementById('om-total-encerradas').textContent=nEncerradas;
 document.getElementById('om-hh-abertas').textContent=fmtHHDecimal(abertas.reduce((s,o)=>s+hhTotalOrdem(o),0));
 const elHH=document.getElementById('om-hh-equipes'); if(elHH)elHH.textContent=quebra(abertas,sub=>fmtHHDecimal(sub.reduce((s,o)=>s+hhTotalOrdem(o),0))+' HH');
 const equipFiltroOM=normalizarTextoEq(document.getElementById('om-filtro-equipamento')?.value||''); const tagFiltroOM=normalizarTextoEq(document.getElementById('om-filtro-tag')?.value||'');
 atualizarFiltroAreasEq('om-filtro-area'); const areaFiltroOM=document.getElementById('om-filtro-area')?.value||''; const listaEqOM=lerEquipamentos(); const critFiltroOM=document.getElementById('om-filtro-criticidade')?.value||''; const urgFiltroOM=document.getElementById('om-filtro-urgencia')?.value||''; const ordemFilaOM=document.getElementById('om-ordenar-fila')?.value||'';
 let filtradas=lista.filter(o=>registroNaAreaEq(o,areaFiltroOM,listaEqOM)&&registroNaCriticidadeEq(o,critFiltroOM,listaEqOM)&&(!equipFiltroOM||normalizarTextoEq(o.equipamento).includes(equipFiltroOM))&&(!tagFiltroOM||normalizarTextoEq(o.tag).includes(tagFiltroOM))&&(!status||(status==='concluidas-encerradas'?['Concluída','Encerrada'].includes(o.status):o.status===status))&&(!tipo||o.tipo===tipo)&&(!equipe||progEquipeOrdem(o)===equipe)&&(!vencimento||(vencimento==='vencidas'?ordemVencida(o,hojeISO):!ordemVencida(o,hojeISO)))&&(!urgFiltroOM||urgenciaEfetiva(o)===urgFiltroOM)&&(!busca||[o.numero,o.numeroExterno,o.equipamento,o.tag,o.descricao,o.setor,o.responsavel,planoOrdemTexto(o),progEquipeOrdem(o),urgenciaEfetiva(o),o.retrabalhoConfirmacao].some(x=>String(x||'').toLowerCase().includes(busca))));
 if(vencimento==='vencidas')filtradas=filtradas.slice().sort((a,b)=>String(a.dataPrevista).localeCompare(String(b.dataPrevista)));
 // Fila priorizada: corretivas abertas na frente, por urgência x criticidade.
 if(ordemFilaOM==='fila')filtradas=ordenarFilaPrioridade(filtradas.filter(o=>o.tipo==='Corretiva'&&!['Concluída','Encerrada','Cancelada'].includes(o.status)),o=>o.tag,listaEqOM).concat(filtradas.filter(o=>!(o.tipo==='Corretiva'&&!['Concluída','Encerrada','Cancelada'].includes(o.status))));
 atualizarAlertaVencidas();
 selRegistrarFiltrados('ordens',filtradas.map(o=>o.id),lerOrdens().map(o=>o.id));
 const tbody=document.getElementById('om-tabela'); if(!filtradas.length){tbody.innerHTML=`<tr><td colspan="10" class="om-empty">Nenhuma ordem em ${escapeHtml(periodoRotulo())} para os filtros selecionados. Troque o mês no seletor do topo para ver outros meses.</td></tr>`;return;}
 const mapaRetrabalhoOM=retrabalhoMapa(lerOrdens());
 renderizarLinhasEmLotes(tbody, filtradas, o=>{const eq=progEquipeOrdem(o);const q=qtdTecnicosOrdem(o);const venc=ordemVencida(o,hojeISO);const histRem=historicoRemarcacoesOrdem(o).length;return `<tr class="${selExclusao.ordens.has(o.id)?'sel-exclusao-marcada':''}">${selCheckboxHTML('ordens',o.id)}<td><strong>${escapeHtml(o.numero)}</strong>${o.numeroExterno?`<br><small class="text-muted">Nº externo: ${escapeHtml(o.numeroExterno)}</small>`:''}<br><small class="text-muted">${escapeHtml(o.dataAbertura||'')}</small></td><td>${escapeHtml(o.equipamento||'—')}<br><small class="text-muted">${escapeHtml(o.setor||'')}</small></td><td><span class="eq-tag">${escapeHtml(o.tag||'—')}</span>${(()=>{const eqO=eqDoRegistro(o,listaEqOM);return eqO?' '+etiquetaCriticidadeHTML(eqO,true):'';})()}</td><td><span class="pl-equipe ${classeEquipe(eq)}">${escapeHtml(eq)}</span>${o.responsavel&&normalizarTextoEq(o.responsavel)!==normalizarTextoEq(eq)?`<br><small class="text-muted">${escapeHtml(o.responsavel)}</small>`:''}</td><td>${escapeHtml(o.tipo)}${planoOrdemTexto(o)?`<br><small class="text-muted">Plano: <strong>${escapeHtml(planoOrdemTexto(o))}</strong></small>`:''}<br><span class="om-prioridade ${escapeHtml(o.prioridade)}">${escapeHtml(o.prioridade)}</span>${o.tipo==='Corretiva'?`<br>${etiquetaPrioridadeHTML(o,eqDoRegistro(o,listaEqOM))}`:''}${mapaRetrabalhoOM.has(o.id)?`<br>${retrabalhoEtiquetaHTML(mapaRetrabalhoOM.get(o.id),true)}`:''}</td><td>${escapeHtml(o.dataPrevista?dataBRPlano(o.dataPrevista):'—')}${venc?`<br><span class="om-atraso">${diasAtrasoOrdem(o,hojeISO)} dia${diasAtrasoOrdem(o,hojeISO)===1?'':'s'} de atraso</span>`:''}${histRem?`<br><small class="text-muted">remarcada ${histRem}×</small>`:''}</td><td><span class="om-status" data-status="${escapeHtml(o.status)}">${escapeHtml(o.status)}</span>${anexosOrdem(o).length?`<br><span class="om-anexos-lista-cont" title="Anexos da ordem (fotos/desenhos)">📎 ${anexosOrdem(o).length} anexo${anexosOrdem(o).length>1?'s':''}</span>`:''}${(()=>{const ck=checklistProgresso(o);return ck.total?`<br><span class="om-check-progresso-lista" title="Checklist: ${ck.feitas} de ${ck.total} tarefas feitas">☑ ${ck.feitas}/${ck.total}</span><span class="om-check-mini"><span style="width:${ck.pct}%"></span></span>`:'';})()}</td><td><strong>${fmtHHDecimal(hhTotalOrdem(o))} HH</strong><br><small class="text-muted">${fmtHHDecimal(o.hhPrevista)}h x ${q} téc.</small></td><td><button class="om-icon-btn" title="Visualização rápida" onclick="verOrdemRapido('${o.id}')"><i class="fas fa-eye"></i></button>${venc?`<button class="om-icon-btn" title="Remarcar ordem vencida" onclick="abrirRemarcarVencidas('${o.id}')"><i class="fas fa-calendar-days"></i></button>`:''}<button class="om-icon-btn" title="Editar" onclick="novaOrdemManutencao('${o.id}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Visualizar folha da ordem" onclick="visualizarOrdem('${o.id}')"><i class="fas fa-file-alt"></i></button><button class="om-icon-btn" title="Baixar ordem (PDF)" onclick="baixarOrdem('${o.id}')"><i class="fas fa-download"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirOrdem('${o.id}')"><i class="fas fa-trash"></i></button></td></tr>`;});
}
function excluirOrdem(id){if(!confirm('Excluir esta ordem de manutenção?'))return;const nova=lerOrdens().filter(o=>o.id!==id);if(salvarOrdens(nova))renderizarOrdens();}
function folhaOrdemHTML(o){
 const dataBR=(v)=>{if(!v)return '—';const p=String(v).slice(0,10).split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:String(v)};
 const dataHoraBR=(v)=>{if(!v)return '—';const d=new Date(v);return Number.isNaN(d.getTime())?String(v):d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});};
 const val=(v,alt='—')=>escapeHtml(String(v??'').trim()||alt).toUpperCase();
 const numero=val(o.numero),status=val(o.status);
 const numeroExterno=val(o.numeroExterno,'');
 const tecnico=val(o.tecnicoNome,''),chapa=val(o.tecnicoChapa,'');
 const inicio=dataHoraBR(o.dataHoraInicio),fim=dataHoraBR(o.dataHoraFim);
 const hhPrev=Number(o.hhPrevista||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' H';
 const qtdTec=qtdTecnicosOrdem(o);
 const hhTotal=hhTotalOrdem(o).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' HH';
 const equipeOM=progEquipeOrdem(o);
 const itensCk=checklistOrdem(o); const progCk=checklistProgresso(o);
 const secaoChecklist=itensCk.length?`<section class="section"><h2>02B · CHECKLIST DA ORDEM — ${progCk.feitas} DE ${progCk.total} TAREFAS MARCADAS</h2><table class="table ck-table"><tbody>${itensCk.map(i=>`<tr><td>${i.feito?'[X]':'[ ]'} ${val(i.texto)}</td></tr>`).join('')}</tbody></table></section>`:'';
 const itensOM=itensVinculadosOrdem(o);
 const secaoItens=itensOM.length?`<section class="section"><h2>02C · ITENS DO SISTEMA VINCULADOS — REQUISIÇÃO DE ESTOQUE / PEDIDO DE COMPRA</h2><table class="table ck-table"><thead><tr><th style="width:14%">CÓDIGO</th><th style="width:16%">TIPO</th><th style="width:10%">QTD.</th><th style="width:60%">DESCRIÇÃO DA PEÇA</th></tr></thead><tbody>${itensOM.map(i=>`<tr><td><strong>${val(i.codigo)}</strong></td><td>${val(rotuloTipoVinculo(i.tipo))}</td><td>${escapeHtml(fmtQtdEstoque(i.quantidade))} ${val(i.unidade||'un')}</td><td><strong>${val(i.descricao)}</strong></td></tr>`).join('')}</tbody></table></section>`:'';
 const anexosOM=anexosOrdem(o);
 const quadroAnexos=anexosOM.length?`<section class="section"><h2>05 · ANEXOS DESTA ORDEM: ${anexosOM.length}</h2><div class="instruction">${anexosOM.map(a=>val(a.legenda||a.nome)).join(' · ')} — NA PÁGINA SEGUINTE →</div></section>`:'';
 const paginaAnexos=anexosOM.length?`<section class="anexos-pagina"><header class="top"><div class="brand"><div class="mark">PCM</div><div class="brandname">PCM 4.0<small>PLANEJAMENTO E CONTROLE DA MANUTENÇÃO</small></div></div><div class="doc-title"><span>ANEXOS DA ORDEM</span><strong>${numero}</strong></div></header>${anexosOM.map(a=>anexoEhImagem(a)
   ? `<figure class="anexo-fig"><img src="${a.dataUrl}" alt="${val(a.legenda||a.nome)}"><figcaption>${val(a.legenda||a.nome)} · ${rotuloTipoAnexo(a.tipo).toUpperCase()} · ${val(a.nome)}</figcaption></figure>`
   : `<div class="anexo-arquivo"><strong>${val(a.legenda||a.nome)}</strong><span>${anexoEhPDF(a)?'DESENHO/ARQUIVO EM PDF':'ARQUIVO'}: ${val(a.nome)} (${fmtTamanhoArquivo(a.tamanho)}) — ABRA NO APP PARA VER O CONTEÚDO; AS PÁGINAS DO PDF NÃO SÃO EMBUTIDAS NESTA FOLHA.</span></div>`).join('')}<footer class="footer"><span>PCM 4.0 · ANEXOS DA ORDEM</span><span>OM ${numero}</span></footer></section>`:'';
 const assinaturaExec=tecnico; // rodapé: só o nome do técnico, sem chapa
 const obs=val(o.observacaoAtividade,'');
 const temApontamento=!!(tecnico||chapa||o.dataHoraInicio||o.dataHoraFim||obs||Number(o.hhRealizada)>0);
 const linhaEquipe=(preenchida=false)=>preenchida
   ? `<tr><td>${[tecnico,chapa].filter(Boolean).join(' / ')||'—'}</td><td>${inicio}</td><td>${fim}</td><td>${obs||'—'}</td><td><span class="assinatura-celula"></span></td></tr>`
   : '<tr><td></td><td></td><td></td><td></td><td><span class="assinatura-celula"></span></td></tr>';
 const listaApontados=tecnicosApontamentoOrdem(o);
 const linhasApontados=listaApontados.slice(1).map(t=>`<tr><td>${[val(t.nome,''),val(t.chapa,'')].filter(Boolean).join(' / ')}${t.horas>0?' · '+fmtHHDecimal(t.horas)+'H':''}</td><td>${inicio}</td><td>${fim}</td><td>${obs||'—'}</td><td><span class="assinatura-celula"></span></td></tr>`).join('');
 const totalLinhas=1+Math.max(0,listaApontados.length-1);
 const linhas=linhaEquipe(temApontamento)+linhasApontados+Array.from({length:Math.max(0,5-totalLinhas)},()=>linhaEquipe(false)).join('');
 const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>ORDEM DE MANUTENÇÃO ${numero}</title>
 <style>
 @page{size:A4 portrait;margin:7mm}
 *{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#111;font-family:Arial,Helvetica,sans-serif;font-size:8pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 .sheet{width:100%;max-width:196mm;margin:0 auto;text-transform:uppercase}.top{display:flex;justify-content:space-between;align-items:center;border-bottom:2.5px solid #17365d;padding-bottom:5px;margin-bottom:5px}
 .brand{display:flex;align-items:center;gap:7px}.mark{background:#17365d;color:#fff;font-weight:800;font-size:14pt;padding:6px 9px}.brandname{font-weight:800;font-size:11pt;color:#172b4d}.brandname small{display:block;font-size:5.5pt;letter-spacing:.07em;color:#334155;margin-top:2px}
 .doc-title{text-align:right}.doc-title span{display:block;font-size:6.5pt;font-weight:700;color:#263445;letter-spacing:.06em}.doc-title strong{display:block;font-size:14pt;color:#17365d;margin-top:2px}
 .meta{display:flex;justify-content:space-between;background:#e8eef5;border-left:3px solid #d18a21;padding:4px 6px;margin-bottom:5px;font-size:6.5pt;font-weight:700;color:#111}
 .section{margin:0 0 5px;break-inside:avoid}.section h2{margin:0 0 3px;background:#17365d;color:#fff;padding:4px 6px;font-size:7pt;letter-spacing:.04em}
 .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}.field{border:1px solid #9aa5b1;padding:3px 5px;min-height:25px;overflow-wrap:anywhere}.field.full{grid-column:1/-1}.label{display:block;font-size:5.6pt;font-weight:800;color:#222;margin:0 0 2px}.value{display:block;font-size:7.3pt;font-weight:700;color:#000;white-space:pre-wrap;line-height:1.15}
 .textgrid{display:grid;grid-template-columns:1fr 1fr;gap:3px}.textblock{border:1px solid #9aa5b1;padding:4px 5px;min-height:31px;overflow-wrap:anywhere}.textblock.full{grid-column:1/-1}.textblock .value{font-size:7pt;font-weight:600;line-height:1.2}
 .instruction{font-size:6pt;font-weight:700;color:#222;border:1px solid #9aa5b1;padding:3px 5px;background:#f5f7fa}
 .seguranca{border:1.5px solid #b45309;background:#fff7ed;padding:4px 6px;font-size:6.8pt;font-weight:700;line-height:1.35;white-space:pre-wrap}
 .table{width:100%;border-collapse:collapse;font-size:6.1pt;margin-top:4px;table-layout:fixed}.table th{background:#e8eef5;color:#172b4d;font-weight:800;text-align:left}.table th,.table td{border:1px solid #7d8792;padding:4px;color:#111;overflow-wrap:anywhere}.table td{height:17mm;vertical-align:top}.table th{font-size:5.7pt;line-height:1.15}.assinatura-celula{display:block;border-bottom:1px solid #64748b;height:11mm;margin:0 2px 1px}
 .ck-table td{height:4.8mm;padding:2px 4px;line-height:1.15;vertical-align:middle}.apontamento-table{margin-top:3px}.apontamento-table th{padding:3px 4px}.apontamento-table td{height:4.8mm;padding:2px 4px;line-height:1.15;vertical-align:middle}.apontamento-table .assinatura-celula{height:3mm;margin:0 2px}.ck-box{font-size:11pt;text-align:center}
 .closing{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:4px}.closing .field{min-height:27px}.closing .field.wide{grid-column:span 2}
 .signatures{margin-top:8px;break-inside:avoid}.sig{width:62mm;text-align:center}.sig-valor{min-height:13px;font-size:6.5pt;font-weight:800;color:#111;overflow-wrap:anywhere;padding-top:2px}.sig-assinatura .sig-valor{min-height:19px;border-bottom:1px solid #334155;padding-top:0}.sig-rotulo{color:#333;font-size:5.2pt;margin:1px 0 3px}.sig-papel{font-size:5.8pt;font-weight:800;color:#111;margin-top:2px}
 .anexos-pagina{break-before:page}.anexo-fig{margin:0 0 8px;break-inside:avoid;text-align:center}.anexo-fig img{max-width:100%;max-height:118mm;border:1px solid #9aa5b1}.anexo-fig figcaption{font-size:7pt;font-weight:800;color:#172b4d;margin-top:3px}.anexo-arquivo{border:1.5px dashed #17365d;background:#e8eef5;padding:10px;margin:0 0 8px;break-inside:avoid}.anexo-arquivo strong{display:block;font-size:9pt;color:#172b4d}.anexo-arquivo span{display:block;font-size:7pt;font-weight:700;color:#334155;margin-top:4px}
 .footer{display:flex;justify-content:space-between;border-top:1px solid #aeb8c4;margin-top:6px;padding-top:3px;font-size:5.3pt;color:#333}
 </style></head><body><main class="sheet">
 <header class="top"><div class="brand"><div class="mark">PCM</div><div class="brandname">PCM 4.0<small>PLANEJAMENTO E CONTROLE DA MANUTENÇÃO</small></div></div><div class="doc-title"><span>ORDEM DE MANUTENÇÃO</span><strong>${numero}</strong></div></header>
 <div class="meta"><span>DOCUMENTO DE CONTROLE DE SERVIÇO</span><span>EMISSÃO: ${dataBR(o.dataAbertura)} · STATUS: ${status}${numeroExterno?` · Nº EXTERNO: ${numeroExterno}`:''}</span></div>
 <section class="section"><h2>01 · IDENTIFICAÇÃO DA ORDEM</h2><div class="grid">
 <div class="field"><span class="label">EQUIPAMENTO</span><span class="value">${val(o.equipamento)}</span></div><div class="field"><span class="label">TAG</span><span class="value">${val(o.tag)}</span></div><div class="field"><span class="label">SETOR / ÁREA</span><span class="value">${val(o.setor)}</span></div><div class="field"><span class="label">TIPO DE MANUTENÇÃO</span><span class="value">${val(o.tipo)}</span></div>
 <div class="field"><span class="label">DATA DE ABERTURA</span><span class="value">${dataBR(o.dataAbertura)}</span></div><div class="field"><span class="label">DATA PROGRAMADA</span><span class="value">${dataBR(o.dataPrevista)}</span></div><div class="field"><span class="label">PRIORIDADE</span><span class="value">${val(o.prioridade)}</span></div>
 <div class="field"><span class="label">PLANO</span><span class="value">${val(planoOrdemTexto(o))}</span></div><div class="field"><span class="label">SOLICITANTE</span><span class="value">${val(o.solicitante)}</span></div><div class="field"><span class="label">RESPONSÁVEL / EQUIPE</span><span class="value">${val(responsavelOrdemTexto(o),'A DEFINIR')}</span></div><div class="field"><span class="label">QUANTIDADE DE TÉCNICOS</span><span class="value">${qtdTec}</span></div><div class="field"><span class="label">HH PREVISTA PELO PCM (TEMPO DO SERVIÇO)</span><span class="value">${hhPrev}</span></div><div class="field"><span class="label">HH TOTAL (TEMPO X TÉCNICOS)</span><span class="value">${hhTotal}</span></div>
 </div></section>
 <section class="section"><h2>02 · ESCOPO DO SERVIÇO</h2><div class="textgrid">
 <div class="textblock"><span class="label">DESCRIÇÃO DO SERVIÇO</span><span class="value">${val(descricaoSemChecklist(o.descricao))}</span></div>
 <div class="textblock"><span class="label">FALHA / NECESSIDADE IDENTIFICADA</span><span class="value">${val(o.falha,'NÃO INFORMADO')}</span></div>
 <div class="textblock full"><span class="label">MATERIAIS / RECURSOS NECESSÁRIOS</span><span class="value">${val(o.materiais,'NÃO INFORMADO')}</span></div>
 </div></section>
 <section class="section"><h2>02A · RECOMENDAÇÕES DE SEGURANÇA</h2><div class="seguranca">${val(recomendacoesSegurancaOrdem(o))}</div></section>
 ${secaoItens}
 ${secaoChecklist}
 <section class="section"><h2>03 · APONTAMENTO DA EXECUÇÃO — PREENCHIMENTO MANUAL PELO TÉCNICO</h2>
 <div class="instruction">PREENCHER À CANETA: NOME / CHAPA, DATA E HORA DE INÍCIO E TÉRMINO E OBSERVAÇÕES.</div>
 <table class="table apontamento-table"><thead><tr><th style="width:22%">NOME / CHAPA</th><th style="width:15%">INÍCIO<br>DATA / HORA</th><th style="width:15%">TÉRMINO<br>DATA / HORA</th><th style="width:32%">OBSERVAÇÃO DA ATIVIDADE</th><th style="width:16%">ASSINATURA</th></tr></thead><tbody>${linhas}</tbody></table>
 </section>
 <section class="section"><h2>04 · DEVOLUÇÃO E ENCERRAMENTO — APONTAMENTO TRANSCRITO PELO PCM${o.assinaturaConfirmada?' · EXECUÇÃO CONFIRMADA NO APP':''}</h2>
 <div class="closing">
 ${listaApontados.length>1?`<div class="field wide"><span class="label">TÉCNICOS APONTADOS</span><span class="value">${val(textoTecnicosApontamento(o))}</span></div>`:`<div class="field"><span class="label">NOME DO TÉCNICO</span><span class="value">${tecnico||'—'}</span></div>
 <div class="field"><span class="label">CHAPA / MATRÍCULA</span><span class="value">${chapa||'—'}</span></div>`}
 <div class="field"><span class="label">DATA E HORA DE INÍCIO</span><span class="value">${inicio}</span></div>
 <div class="field"><span class="label">DATA E HORA DE TÉRMINO</span><span class="value">${fim}</span></div>
 <div class="field full"><span class="label">OBSERVAÇÃO DA ATIVIDADE / TRANSCRIÇÃO</span><span class="value">${obs||'—'}</span></div>
 </div></section>
 ${quadroAnexos}
 <div class="signatures"><div class="sig"><div class="sig-assinatura"><div class="sig-valor"></div></div><div class="sig-valor">${assinaturaExec}</div><div class="sig-papel">ASSINATURA DO TÉCNICO / DATA</div></div></div>
 <footer class="footer"><span>PCM 4.0 · CONTROLE DE MANUTENÇÃO</span><span>OM ${numero} · DOCUMENTO DE CONTROLE</span></footer>
 ${paginaAnexos}
 </main></body></html>`;
 return html;
}
function visualizarOrdem(id){
 // Folha em janela suspensa dentro do app: no tablet/PWA a nova aba
 // era bloqueada e clicar na folha nao acontecia nada.
 const o=lerOrdens().find(x=>x.id===id);if(!o)return;
 const folha=folhaOrdemHTML(o).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
 const baixar=`<button type="button" class="btn btn-sm btn-primary" onclick="baixarOrdem('${o.id}')"><i class="fas fa-download"></i> Baixar ordem (PDF)</button>`;
 abrirVisualizacaoRapida(`Folha da ordem ${escapeHtml(o.numero||'')}`,'fa-file-alt',`<iframe class="folha-ordem-frame" title="Folha da ordem ${escapeHtml(o.numero||'')}" srcdoc="${folha}"></iframe>`,baixar);
 const janela=document.querySelector('#visualizacao-rapida-modal .item-detalhe-janela');
 if(janela)janela.classList.add('folha-ordem-janela');
}
async function prepararImagemAnexoPDF(a){
  // Converte qualquer imagem anexada (JPEG/PNG/WebP etc.) para JPEG via
  // canvas antes de embutir: o jsPDF recusa/falha em silêncio quando o
  // formato declarado não bate com o dataURL (ex.: desenho em PNG forçado
  // como 'JPEG'), e era assim que o anexo sumia do PDF baixado.
  const img=await new Promise((resolve,reject)=>{
    const i=new Image();
    i.onload=()=>resolve(i);
    i.onerror=()=>reject(new Error('imagem inválida'));
    i.src=a.dataUrl;
  });
  const origemW=img.naturalWidth||img.width, origemH=img.naturalHeight||img.height;
  if(!origemW||!origemH)throw new Error('imagem sem dimensões');
  const {largura,altura}=dimensoesReduzidas(origemW,origemH);
  const canvas=document.createElement('canvas');canvas.width=largura;canvas.height=altura;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,largura,altura);
  ctx.drawImage(img,0,0,largura,altura);
  return {dataUrl:canvas.toDataURL('image/jpeg',0.85),largura,altura};
}
async function baixarOrdem(id){
 const o=lerOrdens().find(x=>x.id===id);if(!o)return;
 if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
 const anexos=anexosOrdem(o);
 // Prepara as imagens antes de montar o PDF; falha vira aviso visível
 // (alert + quadro vermelho na página de anexos), nunca some em silêncio.
 const imagensAnexos=new Map();const errosAnexos=[];
 for(const a of anexos){
   if(!anexoEhImagem(a))continue;
   try{imagensAnexos.set(a.id,await prepararImagemAnexoPDF(a));}
   catch(e){errosAnexos.push(a.legenda||a.nome);}
 }
 const {jsPDF}=window.jspdf;
 const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
 // Folha compacta, no mesmo desenho da folha de visualização/impressão
 // anterior: margem 7mm, seções e campos enxutos, tudo em 1 página A4.
 const W=210,H=297,M=7,CW=W-2*M;let y=M;
 const up=v=>String(v??'').trim().toUpperCase()||'—';
 const dataBR=v=>{if(!v)return '—';const p=String(v).slice(0,10).split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:String(v)};
 const dataHoraBR=v=>{if(!v)return '—';const d=new Date(v);return Number.isNaN(d.getTime())?String(v):d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});};
 const numero=up(o.numero),externo=String(o.numeroExterno||'').trim().toUpperCase();
 const qtdTec=qtdTecnicosOrdem(o);
 const hhFmt=v=>Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const novaPagina=()=>{doc.addPage();y=M;};
 const garante=alt=>{if(y+alt>H-M)novaPagina();};
 const secao=t=>{garante(8);doc.setFillColor(23,54,93);doc.rect(M,y,CW,5.4,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(7);doc.text(t,M+1.6,y+3.9);y+=6.6;doc.setTextColor(17,17,17);};
 const campo=(rot,val,x,w,h=8.2)=>{doc.setDrawColor(154,165,177);doc.setLineWidth(.2);doc.rect(x,y,w,h);doc.setFont('helvetica','bold');doc.setFontSize(5.4);doc.setTextColor(34,34,34);doc.text(doc.splitTextToSize(rot,w-3).slice(0,1),x+1.5,y+3);doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text(doc.splitTextToSize(up(val),w-3).slice(0,2),x+1.5,y+6.1);};
 const grade3=linhas=>{const w=(CW-2.4)/3;linhas.forEach((linha,i)=>{if(i%3===0){garante(9.4);if(i>0)y+=9.4;}campo(linha[0],linha[1],M+(i%3)*(w+1.2),w);});y+=9.4;};
 const bloco=(rot,val,x,w,h=10)=>{doc.setDrawColor(154,165,177);doc.setLineWidth(.2);doc.rect(x,y,w,h);doc.setFont('helvetica','bold');doc.setFontSize(5.4);doc.setTextColor(34,34,34);doc.text(rot,x+1.5,y+3);doc.setFont('helvetica','bold');doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text(doc.splitTextToSize(up(val),w-3).slice(0,3),x+1.5,y+6.6);};
 // cabeçalho igual ao da folha anterior
 doc.setFillColor(23,54,93);doc.rect(M,y,15,10,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('PCM',M+1.8,y+7);
 doc.setTextColor(23,43,77);doc.setFontSize(11);doc.text('PCM 4.0',M+17.5,y+4.6);doc.setFontSize(5.4);doc.setTextColor(51,65,85);doc.text('PLANEJAMENTO E CONTROLE DA MANUTENÇÃO',M+17.5,y+8.2);
 doc.setFontSize(6.4);doc.setTextColor(38,52,69);doc.text('ORDEM DE MANUTENÇÃO',W-M,y+3.4,{align:'right'});doc.setFontSize(14);doc.setTextColor(23,54,93);doc.text(numero,W-M,y+9.6,{align:'right'});
 y+=11.6;doc.setDrawColor(23,54,93);doc.setLineWidth(.7);doc.line(M,y,W-M,y);y+=1.6;
 doc.setFillColor(232,238,245);doc.rect(M,y,CW,5.6,'F');doc.setFillColor(209,138,33);doc.rect(M,y,.9,5.6,'F');
 doc.setTextColor(17,17,17);doc.setFontSize(6.4);doc.setFont('helvetica','bold');
 doc.text('DOCUMENTO DE CONTROLE DE SERVIÇO',M+2.2,y+3.9);
 doc.text(`EMISSÃO: ${dataBR(o.dataAbertura)} · STATUS: ${up(o.status)}${externo?` · Nº EXTERNO: ${externo}`:''}`,W-M-1.6,y+3.9,{align:'right'});y+=7.4;
 secao('01 · IDENTIFICAÇÃO DA ORDEM');
 const ident=[
  ['EQUIPAMENTO',o.equipamento],['TAG',o.tag||''],['SETOR / ÁREA',o.setor],['TIPO DE MANUTENÇÃO',o.tipo],
  ['DATA DE ABERTURA',dataBR(o.dataAbertura)],['DATA PROGRAMADA',dataBR(o.dataPrevista)],['PRIORIDADE',o.prioridade],
  ['PLANO',planoOrdemTexto(o)],['SOLICITANTE',o.solicitante],['RESPONSÁVEL / EQUIPE',responsavelOrdemTexto(o)||'A DEFINIR']];
 ident.push(['QUANTIDADE DE TÉCNICOS',qtdTec],['HH PREVISTA PELO PCM (TEMPO DO SERVIÇO)',hhFmt(o.hhPrevista)+' H'],['HH TOTAL (TEMPO X TÉCNICOS)',hhFmt(hhTotalOrdem(o))+' HH']);
 grade3(ident);
 secao('02 · ESCOPO DO SERVIÇO');
 garante(22.4);const meia=(CW-1.2)/2;
 bloco('DESCRIÇÃO DO SERVIÇO',descricaoSemChecklist(o.descricao),M,meia);
 bloco('FALHA / NECESSIDADE IDENTIFICADA',o.falha||'NÃO INFORMADO',M+meia+1.2,meia);
 y+=11.2;bloco('MATERIAIS / RECURSOS NECESSÁRIOS',o.materiais||'NÃO INFORMADO',M,CW);y+=11.2;
 secao('02A · RECOMENDAÇÕES DE SEGURANÇA');
 {const linhasSeg=doc.splitTextToSize(up(recomendacoesSegurancaOrdem(o)),CW-4);const altSeg=3.4+linhasSeg.length*3.2;garante(altSeg+1.2);
  doc.setFillColor(255,247,237);doc.setDrawColor(180,83,9);doc.setLineWidth(.35);doc.rect(M,y,CW,altSeg,'FD');
  doc.setFont('helvetica','bold');doc.setFontSize(6.8);doc.setTextColor(17,17,17);doc.text(linhasSeg,M+2,y+4.2);y+=altSeg+1.2;}
 const itensVinculados=itensVinculadosOrdem(o);
 if(itensVinculados.length){secao('02C · ITENS DO SISTEMA VINCULADOS — REQUISIÇÃO DE ESTOQUE / PEDIDO DE COMPRA');
  itensVinculados.forEach(i=>{
   const cabecalho=`${up(i.codigo)} · ${up(rotuloTipoVinculo(i.tipo))} · ${fmtQtdEstoque(i.quantidade)} ${up(i.unidade||'un')} — ${up(i.descricao)}`;
   const linhasCab=doc.splitTextToSize(cabecalho,CW-3);
   const alt=3.2+linhasCab.length*3.1;
   garante(alt+1.2);
   doc.setDrawColor(154,165,177);doc.setLineWidth(.2);doc.rect(M,y,CW,alt);
   doc.setFont('helvetica','bold');doc.setFontSize(6.8);doc.setTextColor(0,0,0);
   doc.text(linhasCab,M+1.5,y+3.8);
   y+=alt+1.2;
  });}
 const ck=checklistOrdem(o),prog=checklistProgresso(o);
 if(ck.length){secao(`02B · CHECKLIST DA ORDEM — ${prog.feitas} DE ${prog.total} TAREFAS MARCADAS`);
  ck.forEach(i=>{garante(5.6);doc.setDrawColor(154,165,177);doc.setLineWidth(.2);doc.rect(M,y,CW,4.8);doc.setFont('helvetica','bold');doc.setFontSize(6.8);doc.setTextColor(0,0,0);
   doc.text(doc.splitTextToSize(`${i.feito?'[X]':'[ ]'} ${up(i.texto)}`,CW-3).slice(0,1),M+1.5,y+3.4);y+=5.6;});}
 secao('03 · APONTAMENTO DA EXECUÇÃO — PREENCHIMENTO MANUAL PELO TÉCNICO');
 doc.setFillColor(245,247,250);doc.setDrawColor(154,165,177);doc.setLineWidth(.2);doc.rect(M,y,CW,4.8);
 doc.setFont('helvetica','bold');doc.setFontSize(5.8);doc.setTextColor(34,34,34);
 doc.text('PREENCHER À CANETA: NOME / CHAPA, DATA E HORA DE INÍCIO E TÉRMINO E OBSERVAÇÕES.',M+1.5,y+3.3);y+=5.6;
 // tabela manual justinha: cabeçalho + 5 linhas de 4,8 mm, mesma altura das linhas do checklist
 const cols=[['NOME / CHAPA',.22],['INÍCIO DATA/HORA',.15],['TÉRMINO DATA/HORA',.15],['OBSERVAÇÃO DA ATIVIDADE',.32],['ASSINATURA',.16]];
 garante(6.6+5*4.8);let cx=M;
 doc.setFillColor(232,238,245);doc.rect(M,y,CW,5.8,'F');
 cols.forEach(([t,f])=>{const w=CW*f;doc.setDrawColor(125,135,146);doc.rect(cx,y,w,5.8);doc.setFontSize(5.4);doc.setTextColor(23,43,77);doc.text(doc.splitTextToSize(t,w-2).slice(0,2),cx+1,y+2.5);cx+=w;});
 y+=5.8;
 const tecnico=up(o.tecnicoNome)==='—'?'':up(o.tecnicoNome),chapa=up(o.tecnicoChapa)==='—'?'':up(o.tecnicoChapa);
 const obsAp=up(o.observacaoAtividade)==='—'?'':up(o.observacaoAtividade);
 const temApontamento=!!(tecnico||chapa||o.dataHoraInicio||o.dataHoraFim||obsAp||Number(o.hhRealizada)>0);
 for(let r=0;r<5;r++){cx=M;const listaApontados=tecnicosApontamentoOrdem(o);
  const extraApontado=listaApontados[r];
  const vals=(temApontamento&&r===0)
   ?[[tecnico,chapa].filter(Boolean).join(' / ')||'—',dataHoraBR(o.dataHoraInicio),dataHoraBR(o.dataHoraFim),obsAp||'—','']
   :(r>=1&&extraApontado)
   ?[[up(extraApontado.nome)==='—'?'':up(extraApontado.nome),up(extraApontado.chapa)==='—'?'':up(extraApontado.chapa)].filter(Boolean).join(' / ')+(extraApontado.horas>0?' · '+fmtHHDecimal(extraApontado.horas)+'H':''),dataHoraBR(o.dataHoraInicio),dataHoraBR(o.dataHoraFim),obsAp||'—','']
   :['','','','',''];
  cols.forEach(([,f],ci)=>{const w=CW*f;doc.setDrawColor(125,135,146);doc.setLineWidth(.2);doc.rect(cx,y,w,4.8);
   if(vals[ci]){doc.setFont('helvetica','bold');doc.setFontSize(6.4);doc.setTextColor(0,0,0);doc.text(doc.splitTextToSize(vals[ci],w-2).slice(0,1),cx+1,y+3.3);}
   if(ci===4){doc.setDrawColor(100,116,139);doc.line(cx+1.5,y+3.9,cx+w-1.5,y+3.9);}
   cx+=w;});
  y+=4.8;}
 y+=1.2;
 secao('04 · DEVOLUÇÃO E ENCERRAMENTO — APONTAMENTO TRANSCRITO PELO PCM'+(o.assinaturaConfirmada?' · EXECUÇÃO CONFIRMADA NO APP':''));
 const variosApontados=tecnicosApontamentoOrdem(o).length>1;
 const fech=[
  ...(variosApontados?[['TÉCNICOS APONTADOS',textoTecnicosApontamento(o),2]]:[['NOME DO TÉCNICO',o.tecnicoNome],['CHAPA / MATRÍCULA',o.tecnicoChapa]]),
  ['DATA E HORA DE INÍCIO',dataHoraBR(o.dataHoraInicio)],['DATA E HORA DE TÉRMINO',dataHoraBR(o.dataHoraFim)]];
 const w4=(CW-3.6)/4;
 let colFech=0;
 fech.forEach(linha=>{const span=linha[2]||1;if(colFech+span>4){y+=9.4;colFech=0;}if(colFech===0)garante(9.4);campo(linha[0],linha[1],M+colFech*(w4+1.2),span*w4+(span-1)*1.2);colFech+=span;});
 y+=9.4;
 garante(9.4);campo('OBSERVAÇÃO DA ATIVIDADE / TRANSCRIÇÃO',o.observacaoAtividade,M,CW);y+=9.4;
 if(anexos.length){secao(`05 · ANEXOS DESTA ORDEM: ${anexos.length}`);
  garante(6);doc.setFillColor(245,247,250);doc.setDrawColor(154,165,177);doc.rect(M,y,CW,5);
  doc.setFont('helvetica','bold');doc.setFontSize(6);doc.setTextColor(34,34,34);
  doc.text(doc.splitTextToSize(anexos.map(a=>up(a.legenda||a.nome)).join(' · ')+' — NA PÁGINA SEGUINTE →',CW-3).slice(0,1),M+1.5,y+3.5);y+=6.4;}
 // Rodapé: só a assinatura do técnico (correr atrás das outras
 // assinaturas atrasa a devolução da OS). Linha para ele assinar na
 // folha e, abaixo, só o nome dele impresso — sem chapa repetida.
 garante(20);const sigY=y+1,sigW=62;doc.setFont('helvetica','bold');
 doc.setDrawColor(51,65,85);doc.setLineWidth(.2);doc.line(M,sigY+9,M+sigW,sigY+9);
 if(tecnico){doc.setFontSize(6.2);doc.setTextColor(17,17,17);doc.text(doc.splitTextToSize(tecnico,sigW-2).slice(0,1),M+sigW/2,sigY+12.6,{align:'center'});}
 doc.setFontSize(5.6);doc.setTextColor(17,17,17);doc.text('ASSINATURA DO TÉCNICO / DATA',M+sigW/2,sigY+16.2,{align:'center'});
 y=sigY+18.4;doc.setDrawColor(174,184,196);doc.line(M,y,W-M,y);
 doc.setFontSize(5.2);doc.setTextColor(51,51,51);doc.setFont('helvetica','normal');
 doc.text('PCM 4.0 · CONTROLE DE MANUTENÇÃO',M,y+3.4);doc.text(`OM ${numero} · DOCUMENTO DE CONTROLE`,W-M,y+3.4,{align:'right'});
 // página de anexos somente se houver anexos
 if(anexos.length){novaPagina();
  doc.setFillColor(23,54,93);doc.rect(M,y,15,10,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('PCM',M+1.8,y+7);
  doc.setTextColor(23,43,77);doc.setFontSize(11);doc.text('PCM 4.0',M+17.5,y+4.6);doc.setFontSize(5.4);doc.setTextColor(51,65,85);doc.text('PLANEJAMENTO E CONTROLE DA MANUTENÇÃO',M+17.5,y+8.2);
  doc.setFontSize(6.4);doc.setTextColor(38,52,69);doc.text('ANEXOS DA ORDEM',W-M,y+3.4,{align:'right'});doc.setFontSize(14);doc.setTextColor(23,54,93);doc.text(numero,W-M,y+9.6,{align:'right'});
  y+=11.6;doc.setDrawColor(23,54,93);doc.setLineWidth(.7);doc.line(M,y,W-M,y);y+=3;
  for(const a of anexos){
   const legenda=`${up(a.legenda||a.nome)} · ${rotuloTipoAnexo(a.tipo).toUpperCase()} · ${up(a.nome)}`;
   if(anexoEhImagem(a)){
     const prep=imagensAnexos.get(a.id);
     if(prep){
       const escala=Math.min(CW/prep.largura,118/prep.altura);
       const iw=prep.largura*escala,ih=prep.altura*escala;
       garante(ih+9);
       try{doc.addImage(prep.dataUrl,'JPEG',M+(CW-iw)/2,y,iw,ih,undefined,'FAST');
         doc.setDrawColor(154,165,177);doc.setLineWidth(.2);doc.rect(M+(CW-iw)/2,y,iw,ih);}
       catch(e){if(!errosAnexos.includes(a.legenda||a.nome))errosAnexos.push(a.legenda||a.nome);
         doc.setFillColor(254,226,226);doc.setDrawColor(185,28,28);doc.rect(M,y,CW,14);
         doc.setTextColor(185,28,28);doc.setFont('helvetica','bold');doc.setFontSize(8);
         doc.text(doc.splitTextToSize(`NÃO FOI POSSÍVEL EMBUTIR A IMAGEM “${up(a.legenda||a.nome)}” NESTE PDF. ABRA O ANEXO NO APP.`,CW-4).slice(0,2),M+2,y+6);}
       y+=ih+2;
     }else{
       garante(23);doc.setFillColor(254,226,226);doc.setDrawColor(185,28,28);doc.rect(M,y,CW,14);
       doc.setTextColor(185,28,28);doc.setFont('helvetica','bold');doc.setFontSize(8);
       doc.text(doc.splitTextToSize(`NÃO FOI POSSÍVEL EMBUTIR A IMAGEM “${up(a.legenda||a.nome)}” NESTE PDF. ABRA O ANEXO NO APP.`,CW-4).slice(0,2),M+2,y+6);
       y+=16;
     }
   }else{
     garante(20);doc.setFillColor(232,238,245);doc.setDrawColor(23,54,93);doc.rect(M,y,CW,13);
     doc.setTextColor(23,43,77);doc.setFont('helvetica','bold');doc.setFontSize(8.4);doc.text(doc.splitTextToSize(up(a.legenda||a.nome),CW-4).slice(0,1),M+2.4,y+5.2);
     doc.setFontSize(6.6);doc.setTextColor(51,65,85);
     doc.text(doc.splitTextToSize(`${anexoEhPDF(a)?'DESENHO/ARQUIVO EM PDF':'ARQUIVO'}: ${up(a.nome)} (${fmtTamanhoArquivo(a.tamanho)}) — ABRA NO APP PARA VER O CONTEÚDO; AS PÁGINAS DO PDF NÃO SÃO EMBUTIDAS NESTA FOLHA.`,CW-4).slice(0,2),M+2.4,y+9.6);
     y+=15;
   }
   garante(7);doc.setFont('helvetica','bold');doc.setFontSize(7);doc.setTextColor(23,43,77);
   doc.text(doc.splitTextToSize(legenda,CW).slice(0,1),W/2,y+3.6,{align:'center'});y+=7.4;
  }
  garante(6);doc.setDrawColor(174,184,196);doc.line(M,y,W-M,y);
  doc.setFontSize(5.2);doc.setTextColor(51,51,51);doc.setFont('helvetica','normal');
  doc.text('PCM 4.0 · ANEXOS DA ORDEM',M,y+3.4);doc.text(`OM ${numero}`,W-M,y+3.4,{align:'right'});
 }
 await salvarPdfApp(doc,`ordem-${String(o.numero||'om').toLowerCase()}.pdf`);
 if(errosAnexos.length)alert(`A ordem foi baixada, mas ${errosAnexos.length} anexo(s) de imagem não puderam ser embutidos no PDF: ${errosAnexos.join(', ')}. Eles continuam salvos na ordem — abra pelo app.`);
}
async function exportarOrdensCSV(){const lista=ordensNoPeriodo(lerOrdens());if(!lista.length){alert(`Não existem ordens em ${periodoRotulo()} para exportar.`);return;}const cols=['numero','numeroExterno','dataAbertura','equipamento','tag','setor','tipo','plano','prioridade','urgencia','solicitante','responsavel','responsavelChapa','equipe','status','dataPrevista','hhPrevista','qtdTecnicos','hhTotal','hhRealizada','checklistProgresso','checklist','tecnicoNome','tecnicoChapa','tecnicosApontamento','descricao','falha','materiais','recomendacoesSeguranca','execucao','retrabalho','retrabalhoDias','retrabalhoOrdemAnterior','retrabalhoSituacao'];const mapaRetrCSV=retrabalhoMapa(lerOrdens());const csv='\uFEFF'+[cols.join(';'),...lista.map(o=>{const ck=checklistProgresso(o);const infoRetr=mapaRetrCSV.get(o.id);const linha={...o,recomendacoesSeguranca:recomendacoesSegurancaOrdem(o),retrabalho:infoRetr?'SIM':'NÃO',retrabalhoDias:infoRetr?infoRetr.dias:'',retrabalhoOrdemAnterior:infoRetr?infoRetr.deNumero:'',retrabalhoSituacao:infoRetr?(infoRetr.situacao==='confirmado'?'Confirmado':(infoRetr.situacao==='descartado'?'Descartado':'Aguardando confirmação')):'',urgencia:urgenciaEfetiva(o),plano:planoOrdemTexto(o),responsavelChapa:responsavelChapaOrdem(o),assinaturaExecutante:assinaturaOrdemTexto(o),equipe:progEquipeOrdem(o),qtdTecnicos:qtdTecnicosOrdem(o),hhTotal:hhTotalOrdem(o),tecnicosApontamento:textoTecnicosApontamento(o),checklistProgresso:ck.total?`${ck.feitas} de ${ck.total}`:'',checklist:checklistOrdem(o).map(i=>(i.feito?'☑ ':'☐ ')+i.texto).join(' | ')};return cols.map(k=>'"'+String(linha[k]??'').replace(/"/g,'""')+'"').join(';');})].join('\r\n');await salvarArquivoApp(new Blob([csvEmMaiusculas(csv)],{type:'text/csv;charset=utf-8;'}),'Ordens_Manutencao_PCM.csv');}


// ==================== PROGRAMAÇÃO SEMANAL ====================
// Semana de segunda a domingo. As ordens abertas entram sozinhas pela
// data prevista: preventivas geradas pelos planos e corretivas abertas.
// Remarcar aqui muda a data prevista da ordem de verdade.
let progInicioSemana=null;
function progSegunda(d=new Date()){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
function progMudarSemana(delta){
  if(delta===0) progInicioSemana=progSegunda();
  else{ if(!progInicioSemana)progInicioSemana=progSegunda(); progInicioSemana=new Date(progInicioSemana); progInicioSemana.setDate(progInicioSemana.getDate()+delta*7); }
  renderizarProgramacao();
}
function chaveProgramacao(){ return `pcm_programacao_${usuarioAtual}`; }
// HH disponível = quantidade de técnicos x horas por técnico, por dia/equipe.
// Formato novo: {padrao:{equipe:{tecnicos,horas}},porData:{data:{equipe:{tecnicos,horas}}}}.
// Migração: valor antigo solto (ex.: 8) vira 1 técnico x 8h, sem perder o total.
function progNormEquipeCfg(v){
  if(v&&typeof v==='object')return {tecnicos:String(v.tecnicos??'').trim(),horas:String(v.horas??'').trim()};
  const txt=String(v??'').trim();
  return txt?{tecnicos:'1',horas:txt}:{tecnicos:'',horas:''};
}
function progNormalizarConfig(c){
  c=(c&&typeof c==='object')?c:{};
  const padrao={},porData={};
  ['Mecânica','Elétrica'].forEach(eq=>{
    padrao[eq]=progNormEquipeCfg(c.padrao?.[eq]!==undefined?c.padrao[eq]:c.hhDia?.[eq]);
  });
  const origem=c.porData&&typeof c.porData==='object'?c.porData:(c.hhPorData&&typeof c.hhPorData==='object'?c.hhPorData:{});
  Object.entries(origem).forEach(([data,equipes])=>{
    if(!equipes||typeof equipes!=='object')return;
    porData[data]={};
    ['Mecânica','Elétrica'].forEach(eq=>{ if(equipes[eq]!==undefined)porData[data][eq]=progNormEquipeCfg(equipes[eq]); });
    if(!Object.keys(porData[data]).length)delete porData[data];
  });
  return {padrao,porData,atualizadaEm:c.atualizadaEm||''};
}
function lerProgramacaoConfig(){
  try{ return progNormalizarConfig(JSON.parse(localStorage.getItem(chaveProgramacao())||'{}')); }
  catch(e){ return progNormalizarConfig({}); }
}
function salvarProgramacaoConfig(cfg,marcar=true){
  cfg=progNormalizarConfig(cfg);
  cfg.atualizadaEm=new Date().toISOString();
  const ok=salvarLocalStorage(chaveProgramacao(),cfg);
  if(ok&&marcar)marcarDadosAlterados('programacao');
  return ok;
}
function progNum(v){const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)&&n>0?n:0;}
function progEquipeDia(cfg,equipe,dataISO){
  const proprio=cfg.porData?.[dataISO]?.[equipe];
  if(proprio!==undefined){
    // Valor do dia digitado manda, mesmo zerado (ferias/afastamento).
    const tecnicos=progNum(proprio.tecnicos),horas=progNum(proprio.horas);
    return {tecnicos:proprio.tecnicos??'',horas:proprio.horas??'',total:tecnicos*horas,proprio:true,origem:'valor do dia'};
  }
  const pad=cfg.padrao?.[equipe]||{tecnicos:'',horas:''};
  if(progNum(pad.tecnicos)>0){
    const tecnicos=progNum(pad.tecnicos),horas=progNum(pad.horas);
    return {tecnicos:pad.tecnicos??'',horas:pad.horas??'',total:tecnicos*horas,proprio:false,origem:'padrão'};
  }
  // Sem padrao digitado: o CADASTRO de tecnicos ativos da equipe vira o
  // padrao (tecnicos ativos x horas padrao/dia; sem horas padrao, dia de
  // 8h), para a HH disponivel nao ficar "nao informada" com equipe
  // cadastrada. Digitar padrao ou valor do dia volta a mandar.
  const nCadastro=['Mecânica','Elétrica'].includes(equipe)&&typeof tecnicosAtivosPorEquipe==='function'
    ?tecnicosAtivosPorEquipe(equipe):0;
  if(nCadastro>0){
    const horas=progNum(pad.horas)>0?pad.horas:'8';
    return {tecnicos:String(nCadastro),horas,total:nCadastro*progNum(horas),proprio:false,origem:'cadastro'};
  }
  return {tecnicos:pad.tecnicos??'',horas:pad.horas??'',total:0,proprio:false,origem:'padrão'};
}
function progHHDisp(cfg,equipe,dataISO){return progEquipeDia(cfg,equipe,dataISO).total;}
function progSalvarPadrao(equipe,campo,valor){
  const cfg=lerProgramacaoConfig();
  cfg.padrao[equipe]=cfg.padrao[equipe]||{tecnicos:'',horas:''};
  cfg.padrao[equipe][campo]=String(valor??'').trim();
  if(salvarProgramacaoConfig(cfg))renderizarProgramacao();
}
function progSalvarDia(equipe,dataISO,campo,valor){
  const cfg=lerProgramacaoConfig();
  const atual=progEquipeDia(cfg,equipe,dataISO);
  const novo={tecnicos:String(atual.tecnicos??''),horas:String(atual.horas??'')};
  novo[campo]=String(valor??'').trim();
  const pad=cfg.padrao[equipe]||{tecnicos:'',horas:''};
  const semProprio={padrao:cfg.padrao,porData:{}};
  const efetivo=progEquipeDia(semProprio,equipe,dataISO);
  cfg.porData[dataISO]=cfg.porData[dataISO]||{};
  if((novo.tecnicos===String(pad.tecnicos??'')&&novo.horas===String(pad.horas??''))
    ||(novo.tecnicos===String(efetivo.tecnicos??'')&&novo.horas===String(efetivo.horas??'')))delete cfg.porData[dataISO][equipe];
  else cfg.porData[dataISO][equipe]=novo;
  if(!Object.keys(cfg.porData[dataISO]).length)delete cfg.porData[dataISO];
  if(salvarProgramacaoConfig(cfg))renderizarProgramacao();
}
function progVoltarPadrao(equipe,dataISO){
  const cfg=lerProgramacaoConfig();
  if(cfg.porData[dataISO]){delete cfg.porData[dataISO][equipe];if(!Object.keys(cfg.porData[dataISO]).length)delete cfg.porData[dataISO];}
  if(salvarProgramacaoConfig(cfg))renderizarProgramacao();
}
// Compatibilidade com chamadas antigas (se restarem): valor solto = 1 técnico x valor.
function progSalvarHHDia(equipe,valor){progSalvarPadrao(equipe,'horas',valor);}
function progUsarCadastroTecnicos(equipe){
  // Joga os ativos do cadastro no PADRAO da equipe; ajuste de um dia
  // (ferias/afastamento em porData) nao e tocado.
  const n=tecnicosAtivosPorEquipe(equipe);
  if(!n){alert(`Nenhum técnico ativo da ${equipe} no cadastro. Cadastre em Técnicos primeiro.`);return;}
  progSalvarPadrao(equipe,'tecnicos',String(n));
}
function progSalvarHHData(equipe,dataISO,valor){progSalvarDia(equipe,dataISO,'horas',valor);}
// Equipe nomeada fora da lista Mecânica/Elétrica: responsável/executante
// escrito como equipe (contém a palavra EQUIPE, ex.: "EQUIPE DE
// MANUTENÇÃO") É a equipe da ordem, com esse nome — não cai em
// "Sem equipe" nem duplica na célula. Nome de pessoa em texto livre,
// sem cadastro, continua sem equipe: nada é inventado.
function equipeNomeadaTexto(v,aceitaBase){
  const texto=String(v??'').trim().replace(/\s+/g,' ');
  const n=normalizarTextoEq(texto);
  if(!n||n==='sem equipe')return null;
  const ehEquipe=/\bequipe\b/.test(n);
  if(!ehEquipe&&!aceitaBase)return null;
  if(n.includes('eletr'))return 'Elétrica';
  if(n.includes('mecan'))return 'Mecânica';
  return ehEquipe?texto:null;
}
function classeEquipe(eq){
  return eq==='Mecânica'?'Mecânica':(eq==='Elétrica'?'Elétrica':(eq==='Sem equipe'?'Sem':'outra'));
}
// Equipes presentes numa lista de ordens, na ordem de exibição:
// Mecânica, Elétrica, equipes nomeadas (alfabético), Sem equipe por último.
function equipesDasOrdens(lista,opcoes){
  const presentes=new Set((lista||[]).map(o=>o?._equipe||progEquipeOrdem(o)));
  const nomeadas=[...presentes].filter(eq=>!['Mecânica','Elétrica','Sem equipe'].includes(eq))
    .sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const base=(opcoes&&opcoes.sempreBase)?['Mecânica','Elétrica']
    :['Mecânica','Elétrica'].filter(eq=>presentes.has(eq));
  return [...base,...nomeadas,...(presentes.has('Sem equipe')?['Sem equipe']:[])];
}
// Filtro de equipe ganha as equipes nomeadas que existem nas ordens,
// preservando a seleção atual; sem mudança, não mexe no select.
function atualizarFiltroEquipes(id,lista){
  const sel=document.getElementById(id);
  if(!sel)return;
  const equipes=['Mecânica','Elétrica',
    ...equipesDasOrdens(lista).filter(eq=>!['Mecânica','Elétrica'].includes(eq))];
  if(!equipes.includes('Sem equipe'))equipes.push('Sem equipe');
  const assinatura=equipes.join('|');
  if(sel.dataset.assinaturaEquipes===assinatura)return;
  const atual=sel.value;
  sel.innerHTML='<option value="">Todas as equipes</option>'
    +equipes.map(eq=>`<option value="${escapeHtml(eq)}">${escapeHtml(eq)}</option>`).join('');
  sel.value=equipes.includes(atual)?atual:'';
  sel.dataset.assinaturaEquipes=assinatura;
}
let progEquipeMemo={bruto:null,mapa:new Map()};
function progEquipeOrdem(o){
  const apontadosMemo=typeof tecnicosApontamentoOrdem==='function'?tecnicosApontamentoOrdem(o):[];
  const chaveMemo=[o?.responsavel,o?.tecnicoNome,o?.tecnico2Nome,o?.responsavelTecnicoId,o?.responsavelChapa,o?.tecnicoId,o?.tecnicoChapa,o?.tecnico2Id,o?.tecnico2Chapa,o?.plano,o?.planoId,...apontadosMemo.map(t=>t.nome+'/'+(t.chapa||''))].join('|');
  const brutoTec=(()=>{try{return localStorage.getItem(chaveTecnicos())||'';}catch(e){return '';}})();
  if(progEquipeMemo.bruto!==brutoTec)progEquipeMemo={bruto:brutoTec,mapa:new Map()};
  const memo=progEquipeMemo.mapa.get(chaveMemo);
  if(memo!==undefined)return memo;
  const resultado=progEquipeOrdemCalcular(o);
  progEquipeMemo.mapa.set(chaveMemo,resultado);
  return resultado;
}
function progEquipeOrdemCalcular(o){
  const apontados=typeof tecnicosApontamentoOrdem==='function'?tecnicosApontamentoOrdem(o):[];
  for(const [texto,aceitaBase] of [[o?.responsavel,true],[o?.tecnicoNome,false],
      [o?.tecnico2Nome,false],...apontados.map(t=>[t.nome,false])]){
    const nomeada=equipeNomeadaTexto(texto,aceitaBase);
    if(nomeada)return nomeada;
  }
  // Responsável/técnico do CADASTRO manda na equipe: ordem com técnico
  // apontado cadastrado (Mecânica/Elétrica) não fica "Sem equipe".
  // Texto livre sem cadastro continua sem equipe — nada é inventado.
  const cadastro=lerTecnicos();
  const equipeDoCadastro=t=>{
    const n=normalizarTextoEq(t?.equipe);
    return n.startsWith('eletr')?'Elétrica':(n.startsWith('mecan')?'Mecânica':null);
  };
  const acharNoCadastro=(id,nome,chapa)=>{
    if(id){const porId=cadastro.find(t=>String(t.id)===String(id));if(porId)return porId;}
    const chapaN=normalizarTextoEq(chapa),nomeN=normalizarTextoEq(nome);
    if(chapaN){const porChapa=cadastro.find(t=>normalizarTextoEq(t.chapa)===chapaN);if(porChapa)return porChapa;}
    if(nomeN)return cadastro.find(t=>normalizarTextoEq(t.nome)===nomeN
      ||normalizarTextoEq(rotuloTecnico(t))===nomeN)||null;
    return null;
  };
  const candidatos=[
    [o?.responsavelTecnicoId,o?.responsavel,o?.responsavelChapa],
    [o?.tecnicoId,o?.tecnicoNome,o?.tecnicoChapa],
    [o?.tecnico2Id,o?.tecnico2Nome,o?.tecnico2Chapa],
    ...apontados.map(t=>[t.id,t.nome,t.chapa])
  ];
  for(const [id,nome,chapa] of candidatos){
    const equipe=equipeDoCadastro(acharNoCadastro(id,nome,chapa));
    if(equipe)return equipe;
  }
  if(o?.planoId){const p=lerPlanos().find(x=>x.id===o.planoId);if(p)return equipeValidaPlano(p.equipe);}
  return 'Sem equipe';
}
function progOrdensBaseFiltradas(){
  atualizarFiltroEquipes('pg-filtro-equipe',ordensNoPeriodo(lerOrdens()));
  const equipe=document.getElementById('pg-filtro-equipe')?.value||'';
  const tipo=document.getElementById('pg-filtro-tipo')?.value||'';
  return ordensNoPeriodo(lerOrdens())
    .map(o=>({...o,_equipe:progEquipeOrdem(o)}))
    .filter(o=>(!equipe||o._equipe===equipe)&&(!tipo||o.tipo===tipo));
}
function progOrdensFiltradas(){
  return progOrdensBaseFiltradas()
    .filter(o=>!['Concluída','Encerrada','Cancelada'].includes(o.status)&&!ordemDePlanoObsoleto(o));
}
// Equipe de uma linha da Programacao do Dia pelo CADASTRO do tecnico
// (nome ou chapa, inclusive "12345 - NOME" / "NOME / 12345" e o rotulo
// da sugestao). Texto livre sem cadastro NUNCA vira Mecanica: cai em
// Sem equipe — o app nao inventa equipe (27/12/2026: so o Davidson
// cadastrado como Eletrica e o resto do dia aparecia todo na Mecanica).
function progTecnicoLinhaProgramacaoDia(linha,cadastro){
  const texto=String(linha?.tecnico||'').trim();
  if(!texto)return {equipe:'Sem equipe',nome:'SEM TÉCNICO'};
  const lista=Array.isArray(cadastro)?cadastro:lerTecnicos();
  const partes=[texto,...texto.split(/\s*[-–—·/]\s*/)].map(normalizarTextoEq).filter(Boolean);
  const achado=lista.find(t=>{
    const nomeN=normalizarTextoEq(t.nome),chapaN=normalizarTextoEq(t.chapa);
    return partes.some(p=>(nomeN&&p===nomeN)||(chapaN&&p===chapaN)
      ||p===normalizarTextoEq(rotuloTecnico(t)));
  });
  if(achado){
    const equipeN=normalizarTextoEq(achado.equipe);
    const equipe=equipeN.startsWith('eletr')?'Elétrica':equipeN.startsWith('mecan')?'Mecânica':'Sem equipe';
    return {equipe,nome:String(achado.nome||texto).trim().toUpperCase()};
  }
  // Texto livre: nome como digitado (sem a chapa solta, se vier junto).
  const nomeLivre=texto.split(/\s*[-–—·/]\s*/)
    .map(x=>x.trim()).filter(x=>x&&!/^\d+$/.test(x)).join(' ')||texto;
  return {equipe:'Sem equipe',nome:nomeLivre.toUpperCase()};
}
function progEquipeLinhaProgramacaoDia(linha,cadastro){
  return progTecnicoLinhaProgramacaoDia(linha,cadastro).equipe;
}
// "JOAO SILVA — 4 atividade(s) · 8:30 HH" por tecnico (pedido dele:
// linhas nao dizia nada; nome + atividades + HH total entende na hora).
function progTecnicosProgramacaoDiaHTML(equipeResumo){
  const tecnicos=(equipeResumo&&equipeResumo.tecnicos)||[];
  if(!tecnicos.length)return '<span>Nenhuma atividade</span>';
  return tecnicos.map(t=>`<span class="pg-progdia-tecnico"><strong>${escapeHtml(t.nome)}</strong> — ${t.atividades} atividade(s) · ${escapeHtml(progFmtHH(t.hh))} HH</span>`).join('');
}
function progTecnicosProgramacaoDiaTexto(equipeResumo){
  const tecnicos=(equipeResumo&&equipeResumo.tecnicos)||[];
  if(!tecnicos.length)return 'nenhuma atividade';
  return tecnicos.map(t=>`${escapeHtml(t.nome)} — ${t.atividades} atividade(s) · ${escapeHtml(progFmtHH(t.hh))} HH`).join('<br>');
}
// Resumo das linhas da Programacao do Dia de uma data (dia salvo no
// historico; sem salvo, o rascunho aberto daquela data). E so leitura
// para a grade semanal enxergar o dia: nao cria ordem, mas a HH das
// equipes do cadastro ABATE da HH disponivel (HH livre/ocupacao do
// cartao). Alem de preventivas/corretivas, separa as
// linhas e a HH por equipe do cadastro (Mecanica/Eletrica/Sem equipe).
function progResumoProgramacaoDia(iso){
  let linhas=null,origem='';
  const salvo=typeof pdDiaSalvo==='function'?pdDiaSalvo(iso):null;
  if(salvo&&Array.isArray(salvo.linhas)){linhas=salvo.linhas;origem='salva';}
  else if(typeof pdEstadoAtual==='function'){
    const estado=pdEstadoAtual();
    if(estado&&estado.data===iso&&Array.isArray(estado.linhas)){linhas=estado.linhas;origem='rascunho';}
  }
  if(!linhas)return null;
  const preenchidas=linhas.filter(pdLinhaPreenchida);
  if(!preenchidas.length)return null;
  const prev=preenchidas.filter(l=>pdTipoLinha(l)==='preventiva');
  const corr=preenchidas.filter(l=>pdTipoLinha(l)==='corretiva');
  const cadastro=lerTecnicos();
  const equipes={'Mecânica':{linhas:0,hh:0,tecnicos:[]},'Elétrica':{linhas:0,hh:0,tecnicos:[]},'Sem equipe':{linhas:0,hh:0,tecnicos:[]}};
  preenchidas.forEach(l=>{
    const {equipe:eq,nome}=progTecnicoLinhaProgramacaoDia(l,cadastro);
    equipes[eq].linhas++;
    const n=pdHHNumero(l.hh);
    const hh=Number.isFinite(n)?n:0;
    equipes[eq].hh+=hh;
    let tec=equipes[eq].tecnicos.find(t=>normalizarTextoEq(t.nome)===normalizarTextoEq(nome));
    if(!tec){tec={nome,atividades:0,hh:0};equipes[eq].tecnicos.push(tec);}
    tec.atividades++;
    tec.hh+=hh;
  });
  return {origem,preventivas:prev.length,corretivas:corr.length,
    hhPreventivas:pdSomarHHLinhas(prev),hhCorretivas:pdSomarHHLinhas(corr),
    hhTotal:pdSomarHHLinhas(preenchidas),equipes};
}
function progDadosSemana(){
  if(!progInicioSemana)progInicioSemana=progSegunda();
  const inicio=new Date(progInicioSemana); inicio.setHours(0,0,0,0);
  const dias=Array.from({length:7},(_,i)=>{const d=new Date(inicio);d.setDate(d.getDate()+i);return d;});
  const isos=dias.map(d=>dataLocalISO(d));
  const ordens=progOrdensFiltradas();
  const daSemana=ordens.filter(o=>isos.includes(String(o.dataPrevista||'').slice(0,10)));
  const faixa=ordens.filter(o=>{const dp=String(o.dataPrevista||'').slice(0,10);return !dp||dp<isos[0];})
    .sort((a,b)=>String(a.dataPrevista||'9999').localeCompare(String(b.dataPrevista||'9999')));
  // Feitas da semana: concluidas/encerradas pelo dia do termino (sem
  // termino, pela data prevista), para o fechamento do dia aparecer na
  // grade. Nao entram na HH programada/ocupacao (ja sairam do backlog).
  const feitasSemana=progOrdensBaseFiltradas()
    .filter(o=>['Concluída','Encerrada'].includes(o.status)
      &&isos.includes(dataEncerramentoOrdem(o)))
    .sort((a,b)=>dataEncerramentoOrdem(a).localeCompare(dataEncerramentoOrdem(b))
      ||String(a.numero||'').localeCompare(String(b.numero||'')));
  const programacaoDia={};
  isos.forEach(iso=>{const r=progResumoProgramacaoDia(iso);if(r)programacaoDia[iso]=r;});
  return {inicio,dias,isos,ordens,daSemana,faixa,feitasSemana,programacaoDia,cfg:lerProgramacaoConfig()};
}
function progHH(ordens){return ordens.reduce((s,o)=>s+hhTotalOrdem(o),0);}
function progFmtHH(horas){return formatarHorasMinutos((Number(horas)||0)*60);}
// HH com sinal (livre negativo quando estoura): -2:30, nao -150 min.
function progFmtHHComSinal(horas){
  const h=Number(horas)||0;
  return h<0?'-'+progFmtHH(Math.abs(h)):progFmtHH(h);
}
// Comprometido da equipe no dia = HH prog. das ordens + HH da
// Programacao do Dia da equipe (cadastro). Livre = disp - comprometido;
// ocupacao usa o comprometido total. Sem equipe nunca entra aqui.
function progComprometidoEquipe(disp,hhOrdens,hhProgDia){
  const comprometido=(Number(hhOrdens)||0)+(Number(hhProgDia)||0);
  const livre=(Number(disp)||0)-comprometido;
  const pct=disp>0?Math.round(comprometido/disp*100):null;
  const estourado=disp>0&&comprometido>disp;
  const apertado=disp>0&&!estourado&&pct>=85;
  return {comprometido,livre,pct,estourado,apertado};
}
function progCardOrdem(o,naFaixa){
  const dp=String(o.dataPrevista||'').slice(0,10);
  const hojeISO=dataLocalISO();
  const vencida=dp&&dp<hojeISO;
  return `<article class="pg-ordem ${classeEquipe(o._equipe)}">
    <div class="pg-ordem-topo"><strong>${escapeHtml(o.numero||'OM')}${o.numeroExterno?` <small>· Nº externo ${escapeHtml(o.numeroExterno)}</small>`:''}</strong><span class="pg-tipo">${escapeHtml(o.tipo||'')}${planoOrdemTexto(o)?' · '+escapeHtml(planoOrdemTexto(o)):''}</span></div>
    <div class="pg-ordem-eq">${escapeHtml(o.equipamento||'—')}${o.tag?`<br><small>TAG ${escapeHtml(o.tag)}</small>`:``}</div>
    <div class="pg-ordem-desc">${escapeHtml(String(o.descricao||'').split('\n')[0])}</div>
    <div class="pg-ordem-meta"><span>${escapeHtml(o._equipe)}</span><span>HH total ${escapeHtml(progFmtHH(hhTotalOrdem(o)))} (${escapeHtml(progFmtHH(o.hhPrevista))} x ${qtdTecnicosOrdem(o)} téc.)</span><span>${escapeHtml(o.prioridade||'')}</span>${dp?`<span class="${vencida?'pg-vencida-txt':''}">${vencida?'Vencida ':''}${escapeHtml(dataBRPlano(dp))}</span>`:'<span class="pg-vencida-txt">Sem data prevista</span>'}</div>
    <div class="pg-ordem-acoes">
      ${naFaixa?`<button class="om-icon-btn" title="Trazer para esta semana" onclick="progTrazerParaSemana('${o.id}')"><i class="fas fa-calendar-plus"></i></button>`:`<button class="om-icon-btn" title="Mover para o dia anterior" onclick="progMoverOrdem('${o.id}',-1)"><i class="fas fa-chevron-left"></i></button><button class="om-icon-btn" title="Mover para o dia seguinte" onclick="progMoverOrdem('${o.id}',1)"><i class="fas fa-chevron-right"></i></button>`}
      <input type="date" class="form-control pg-data" value="${escapeHtml(dp)}" title="Remarcar para esta data" onchange="progRemarcarOrdem('${o.id}',this.value)">
    </div>
  </article>`;
}
let progFaixaLimite=60;
function progMostrarMaisFaixa(){ progFaixaLimite+=120; renderizarProgramacao(); }
function renderizarProgramacao(){
  const grade=document.getElementById('pg-grade');
  if(!grade)return;
  const {inicio,dias,isos,daSemana,faixa,feitasSemana,programacaoDia,cfg}=progDadosSemana();
  const nomesDia=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const fim=dias[6];
  const rotulo=document.getElementById('pg-semana-label');
  if(rotulo)rotulo.textContent=`Semana de ${dataBRPlano(inicio)} a ${dataBRPlano(fim)} (segunda a domingo)`;
  const equipeFiltro=document.getElementById('pg-filtro-equipe')?.value||'';
  const equipesHH=['Mecânica','Elétrica'].includes(equipeFiltro)?[equipeFiltro]:['Mecânica','Elétrica'];
  // Semana: comprometido = ordens das equipes + Programacao do Dia
  // dessas equipes (Sem equipe nao abate).
  const hhProg=progHH(daSemana.filter(o=>equipesHH.includes(o._equipe)))
    +isos.reduce((soma,iso)=>soma+equipesHH.reduce((a,eq)=>a+(((programacaoDia[iso]||{}).equipes||{})[eq]?.hh||0),0),0);
  const hhDisp=isos.reduce((s,iso)=>s+equipesHH.reduce((a,eq)=>a+progHHDisp(cfg,eq,iso),0),0);
  const setTxt=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  setTxt('pg-total',daSemana.length);
  const diasComProgDia=Object.keys(programacaoDia||{}).length;
  setTxt('pg-total-detalhe',`${(feitasSemana||[]).length} feita(s) na semana`
    +(diasComProgDia?` · Programação do Dia em ${diasComProgDia} dia(s)`:''));
  setTxt('pg-hh-prog',progFmtHH(hhProg));
  setTxt('pg-hh-disp',hhDisp>0?progFmtHH(hhDisp):'não informada');
  const usaCadastro=isos.some(iso=>equipesHH.some(eq=>progEquipeDia(cfg,eq,iso).origem==='cadastro'));
  setTxt('pg-hh-disp-detalhe',hhDisp>0?(usaCadastro?'pelo cadastro de técnicos (sem padrão digitado)':'padrão/valor do dia'):'cadastre técnicos ou informe o padrão');
  setTxt('pg-ocupacao',hhDisp>0?Math.round(hhProg/hhDisp*100)+'%':'—');
  setTxt('pg-vencidas',faixa.length);
  [['Mecânica','mecanica'],['Elétrica','eletrica']].forEach(([eq,suf])=>{
    const pad=cfg.padrao[eq]||{tecnicos:'',horas:''};
    const elTec=document.getElementById('pg-padrao-tec-'+suf);
    const elHor=document.getElementById('pg-padrao-horas-'+suf);
    if(elTec&&document.activeElement!==elTec)elTec.value=pad.tecnicos??'';
    if(elHor&&document.activeElement!==elHor)elHor.value=pad.horas??'';
    const tot=progNum(pad.tecnicos)*progNum(pad.horas);
    setTxt('pg-padrao-total-'+suf,tot>0?'= '+progFmtHH(tot)+'/dia':'');
    const nAtivos=tecnicosAtivosPorEquipe(eq);
    const semPadrao=!(progNum(pad.tecnicos)>0);
    setTxt('pg-sugestao-'+suf,nAtivos
      ?`Cadastro ${eq}: ${nAtivos} técnico${nAtivos===1?'':'s'} ativo${nAtivos===1?'':'s'}${semPadrao?' — HH disponível usando o cadastro':''}.`
      :`Cadastro ${eq}: nenhum técnico ativo.`);
    const btnUsar=document.getElementById('pg-usar-cadastro-'+suf);
    if(btnUsar)btnUsar.disabled=!nAtivos||String(pad.tecnicos??'')===String(nAtivos);
  });
  const faixaEl=document.getElementById('pg-faixa');
  if(faixaEl){
    // Faixa capada: com centenas de vencidas, montar todos os cards de
    // uma vez travava a abertura; o restante entra pelo Mostrar mais.
    const faixaVisivel=faixa.slice(0,progFaixaLimite);
    faixaEl.innerHTML=faixa.length
      ?`<div class="pg-faixa-titulo"><i class="fas fa-triangle-exclamation"></i> Vencidas, sem data prevista ou de semanas anteriores (${faixa.length}) — traga para a semana ou remarque na data ao lado</div><div class="pg-faixa-lista">${faixaVisivel.map(o=>progCardOrdem(o,true)).join('')}</div>${faixa.length>faixaVisivel.length?`<button type="button" class="btn btn-outline-light" onclick="progMostrarMaisFaixa()">Mostrar mais (${faixaVisivel.length} de ${faixa.length})</button>`:''}`
      :`<div class="pg-faixa-titulo ok"><i class="fas fa-circle-check"></i> Nenhuma ordem vencida ou sem data prevista.</div>`;
  }
  const hojeISO=dataLocalISO();
  grade.innerHTML=dias.map((dia,i)=>{
    const iso=isos[i];
    const doDia=daSemana.filter(o=>String(o.dataPrevista||'').slice(0,10)===iso);
    const resumoDia=(programacaoDia||{})[iso];
    const secoes=equipesDasOrdens(doDia,{sempreBase:true}).map(equipe=>{
      const lista=doDia.filter(o=>o._equipe===equipe);
      if(equipe==='Sem equipe'&&!lista.length)return '';
      const progOrdens=progHH(lista);
      const semHH=!['Mecânica','Elétrica'].includes(equipe);
      const disp=semHH?0:progHHDisp(cfg,equipe,iso);
      const hhProgDia=semHH?0:(((resumoDia||{}).equipes||{})[equipe]?.hh||0);
      const {comprometido:prog,livre,pct,estourado,apertado}=progComprometidoEquipe(disp,progOrdens,hhProgDia);
      const classe=estourado?'estourado':(apertado?'apertado':'');
      return `<section class="pg-equipe ${classeEquipe(equipe)} ${classe}">
        <div class="pg-equipe-topo"><strong>${escapeHtml(equipe)}</strong><span>${lista.length} orde${lista.length===1?'m':'ns'}</span></div>
        <div class="pg-hh"><span>HH prog. <strong>${escapeHtml(progFmtHH(prog))}</strong></span>${semHH?'':(()=>{const ed=progEquipeDia(cfg,equipe,iso);return `<span class="pg-hh-campos"><label>Téc. <input type="number" min="0" step="1" class="form-control pg-hh-input pg-tec-input" value="${escapeHtml(ed.tecnicos)}" placeholder="0" title="Quantidade de técnicos desta equipe neste dia" onchange="progSalvarDia('${equipe}','${iso}','tecnicos',this.value)"></label><span>×</span><label><input type="number" min="0" step="0.5" class="form-control pg-hh-input" value="${escapeHtml(ed.horas)}" placeholder="0" title="Horas por técnico neste dia" onchange="progSalvarDia('${equipe}','${iso}','horas',this.value)"> h</label><span>= <strong>${disp>0?escapeHtml(progFmtHH(disp)):'—'}</strong> disp.</span><span class="pg-hh-origem ${ed.proprio?'proprio':''}">${escapeHtml(ed.origem||'padrão')}</span>${ed.proprio?`<button type="button" class="btn btn-outline-light btn-sm pg-voltar-padrao" title="Voltar ao padrão/cadastro da equipe" onclick="progVoltarPadrao('${equipe}','${iso}')">voltar ao padrão</button>`:''}</span>`;})()}</div>
        ${semHH?'':`<div class="pg-barra"><span style="width:${pct===null?0:Math.min(pct,100)}%"></span></div><div class="pg-ocupacao-txt ${classe}">${disp>0?`Ocupação ${pct}%${estourado?' — dia estourado!':apertado?' — dia apertado':''}`:(prog>0?'Informe a HH disponível para ver a ocupação':'Sem HH programada')}</div>${disp>0?`<div class="pg-hh-livre ${classe}">HH livre <strong>${escapeHtml(progFmtHHComSinal(livre))}</strong>${estourado?' — estourado':''} <small>(disp. ${escapeHtml(progFmtHH(disp))} − Programação do Dia ${escapeHtml(progFmtHH(hhProgDia))} − ordens ${escapeHtml(progFmtHH(progOrdens))})</small></div>`:''}`}
        <div class="pg-lista">${lista.length?lista.map(o=>progCardOrdem(o,false)).join(''):'<div class="pg-vazio">Sem ordens</div>'}</div>
        ${resumoDia&&['Mecânica','Elétrica'].includes(equipe)?`<div class="pg-progdia-equipe pg-progdia-na-equipe ${classeEquipe(equipe)}"><strong>Programação do Dia</strong>${progTecnicosProgramacaoDiaHTML((resumoDia.equipes||{})[equipe])}</div>`:''}
      </section>`;
    }).join('');
    const feitas=(feitasSemana||[]).filter(o=>dataEncerramentoOrdem(o)===iso);
    const blocoExtra=(feitas.length||resumoDia)?`<section class="pg-extra">
      ${feitas.length?`<div class="pg-extra-titulo"><i class="fas fa-circle-check"></i> Feitas neste dia (${feitas.length})</div>
      <div class="pg-lista">${feitas.map(o=>`<article class="pg-ordem pg-feita ${classeEquipe(o._equipe)}">
        <div class="pg-ordem-topo"><strong>${escapeHtml(o.numero||'OM')}</strong><span class="pg-tipo">${escapeHtml(o.status||'')}</span></div>
        <div class="pg-ordem-eq">${escapeHtml(o.equipamento||'—')}${o.tag?`<br><small>TAG ${escapeHtml(o.tag)}</small>`:''}</div>
        <div class="pg-ordem-meta"><span>${escapeHtml(o._equipe)}</span><span>HH realizada ${escapeHtml(progFmtHH(o.hhRealizada))}</span></div>
      </article>`).join('')}</div>`:''}
      ${resumoDia?`<div class="pg-progdia">
        <div class="pg-extra-titulo"><i class="fas fa-calendar-day"></i> Programação do Dia (${resumoDia.origem})</div>
        <div class="pg-progdia-linha">${resumoDia.preventivas} preventiva(s) · ${escapeHtml(progFmtHH(resumoDia.hhPreventivas))} HH</div>
        <div class="pg-progdia-linha">${resumoDia.corretivas} corretiva(s) · ${escapeHtml(progFmtHH(resumoDia.hhCorretivas))} HH</div>
        <div class="pg-progdia-equipe ${classeEquipe('Sem equipe')}"><strong>Sem equipe</strong>${progTecnicosProgramacaoDiaHTML((resumoDia.equipes||{})['Sem equipe'])}</div>
        <div class="pg-progdia-total">Total do dia ${escapeHtml(progFmtHH(resumoDia.hhTotal))} HH</div>
        <small>Mecânica e Elétrica já abatidas na HH livre de cada equipe acima; Sem equipe não abate.</small>
      </div>`:''}
    </section>`:'';
    return `<div class="pg-dia ${iso===hojeISO?'hoje':''}">
      <div class="pg-dia-topo"><strong>${nomesDia[i]}</strong><span>${escapeHtml(dataBRPlano(dia))}${iso===hojeISO?' · hoje':''}</span></div>
      ${secoes}
      ${blocoExtra}
    </div>`;
  }).join('');
}
function progAtualizarOrdem(id,novaDataISO){
  if(!mapa52ParseData(novaDataISO))return false;
  const lista=lerOrdens();
  const i=lista.findIndex(o=>o.id===id);
  if(i<0)return false;
  lista[i]=aplicarRemarcacaoOrdem(lista[i],novaDataISO,'Programação Semanal','');
  return salvarOrdens(lista);
}
function progRemarcarOrdem(id,novaDataISO){
  if(!novaDataISO)return;
  if(progAtualizarOrdem(id,novaDataISO))renderizarProgramacao();
}
function progMoverOrdem(id,dias){
  const o=lerOrdens().find(x=>x.id===id);
  if(!o)return;
  const base=mapa52ParseData(String(o.dataPrevista||'').slice(0,10))||progSegunda();
  base.setDate(base.getDate()+dias);
  if(progAtualizarOrdem(id,dataLocalISO(base)))renderizarProgramacao();
}
function progTrazerParaSemana(id){
  const {inicio,isos}=progDadosSemana();
  const hojeISO=dataLocalISO();
  const destino=isos.includes(hojeISO)?hojeISO:dataLocalISO(inicio);
  if(progAtualizarOrdem(id,destino))renderizarProgramacao();
}
async function exportarProgramacaoCSV(){
  const {inicio,fim,isos,dias,daSemana,faixa}=(()=>{const d=progDadosSemana();return {...d,fim:d.dias[6]};})();
  const nomesDia=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const linhas=[];
  const push=(dia,o)=>linhas.push([dataBRPlano(inicio)+' a '+dataBRPlano(fim),dia,o.dataPrevista||'',o._equipe,o.numero||'',o.equipamento||'',o.tag||'',o.tipo||'',planoOrdemTexto(o),o.prioridade||'',o.status||'',Number(o.hhPrevista)||0,qtdTecnicosOrdem(o),hhTotalOrdem(o),progFmtHH(hhTotalOrdem(o))]);
  faixa.forEach(o=>push('Vencida/sem data',o));
  isos.forEach((iso,i)=>daSemana.filter(o=>String(o.dataPrevista||'').slice(0,10)===iso)
    .sort((a,b)=>a._equipe.localeCompare(b._equipe)||String(a.numero).localeCompare(String(b.numero)))
    .forEach(o=>push(nomesDia[i],o)));
  if(!linhas.length){alert('Não há ordens nesta semana para exportar.');return;}
  const cab=['semana','dia','data_prevista','equipe','ordem','equipamento','tag','tipo','plano','prioridade','status','hh_prevista_tempo','qtd_tecnicos','hh_total','hh_total_formatada'];
  const csv='\uFEFF'+[cab.join(';'),...linhas.map(l=>l.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';'))].join('\r\n');
  await salvarArquivoApp(new Blob([csvEmMaiusculas(csv)],{type:'text/csv;charset=utf-8;'}),`Programacao_Semanal_${isos[0]}.csv`);
}
function imprimirProgramacao(){
  const {inicio,dias,isos,daSemana,faixa,feitasSemana,programacaoDia,cfg}=progDadosSemana();
  const nomesDia=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const secaoEquipe=(equipe)=>{
    const linhas=dias.map((dia,i)=>{
      const lista=daSemana.filter(o=>String(o.dataPrevista||'').slice(0,10)===isos[i]&&o._equipe===equipe);
      const progOrdens=progHH(lista),disp=['Mecânica','Elétrica'].includes(equipe)?progHHDisp(cfg,equipe,isos[i]):0;
      const rd0=(programacaoDia||{})[isos[i]];
      const hhProgDia=['Mecânica','Elétrica'].includes(equipe)?(((rd0||{}).equipes||{})[equipe]?.hh||0):0;
      const {comprometido:prog,livre,pct,estourado}=progComprometidoEquipe(disp,progOrdens,hhProgDia);
      const ordens=lista.length?lista.map(o=>`<div><strong>${escapeHtml(o.numero||'')}</strong> — ${escapeHtml(rotuloEquipTag(o))} (${escapeHtml(o.tipo||'')}, HH total ${escapeHtml(progFmtHH(hhTotalOrdem(o)))} = ${escapeHtml(progFmtHH(o.hhPrevista))} x ${qtdTecnicosOrdem(o)} téc.)<br><small>${escapeHtml(String(o.descricao||'').split('\n')[0])}</small></div>`).join(''):'—';
      const rd=(programacaoDia||{})[isos[i]];
      const progDiaEq=rd&&['Mecânica','Elétrica'].includes(equipe)?`<br><small>Programação do Dia:<br>${progTecnicosProgramacaoDiaTexto((rd.equipes||{})[equipe])}</small>`:'';
      return `<tr><td><strong>${nomesDia[i]}</strong><br>${escapeHtml(dataBRPlano(dia))}</td><td>${ordens}</td><td>${escapeHtml(progFmtHH(prog))}</td><td>${disp>0?escapeHtml(progFmtHH(disp))+'<br><small>'+escapeHtml(String(progEquipeDia(cfg,equipe,isos[i]).tecnicos))+' téc. × '+escapeHtml(String(progEquipeDia(cfg,equipe,isos[i]).horas))+'h</small>':'—'}</td><td>${disp>0?pct+'%'+(estourado?' ESTOURADO':'')+'<br><small>HH livre '+escapeHtml(progFmtHHComSinal(livre))+'</small>':'—'}${progDiaEq}</td></tr>`;
    }).join('');
    const totalOrdens=progHH(daSemana.filter(o=>o._equipe===equipe));
    const totalProgDia=['Mecânica','Elétrica'].includes(equipe)?isos.reduce((s,iso)=>s+((((programacaoDia||{})[iso]||{}).equipes||{})[equipe]?.hh||0),0):0;
    const totalDisp=['Mecânica','Elétrica'].includes(equipe)?isos.reduce((s,iso)=>s+progHHDisp(cfg,equipe,iso),0):0;
    const {comprometido:totalProg,livre:totalLivre,pct:totalPct}=progComprometidoEquipe(totalDisp,totalOrdens,totalProgDia);
    return `<h2 class="${equipe==='Elétrica'?'eletrica':equipe==='Mecânica'?'mecanica':''}">${escapeHtml(equipe)} — HH programada ${escapeHtml(progFmtHH(totalProg))}${totalDisp>0?` de ${escapeHtml(progFmtHH(totalDisp))} disponíveis (${totalPct}%) · HH livre ${escapeHtml(progFmtHHComSinal(totalLivre))}`:''}</h2>
    <table><thead><tr><th style="width:13%">Dia</th><th>Ordens</th><th style="width:12%">HH prog.</th><th style="width:12%">HH disp.</th><th style="width:13%">Ocupação</th></tr></thead><tbody>${linhas}</tbody></table>`;
  };
  const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Programação Semanal ${escapeHtml(dataBRPlano(inicio))} a ${escapeHtml(dataBRPlano(dias[6]))}</title>
  <style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0;font-size:10pt}h1{font-size:16pt;margin:0 0 2px;color:#17365d}.sub{color:#444;margin-bottom:12px}h2{font-size:12pt;margin:16px 0 6px;padding:5px 8px;color:#fff;background:#475569}h2.mecanica{background:#2563eb}h2.eletrica{background:#ea580c}table{width:100%;border-collapse:collapse}th,td{border:1px solid #94a3b8;padding:5px 7px;text-align:left;vertical-align:top}th{background:#e8eef5}small{color:#444}.faixa{border:2px solid #dc2626;padding:8px 10px;margin-top:16px}.faixa h2{background:#dc2626;margin:-8px -10px 8px}.footer{margin-top:14px;color:#555;font-size:8pt}</style></head><body>
  <h1>Programação Semanal de Manutenção</h1><div class="sub">Semana de ${escapeHtml(dataBRPlano(inicio))} a ${escapeHtml(dataBRPlano(dias[6]))} (segunda a domingo) · PCM Pro</div>
  ${equipesDasOrdens(daSemana,{sempreBase:true}).map(secaoEquipe).join('')}
  ${((feitasSemana||[]).length||Object.keys(programacaoDia||{}).length)?`<h2>Feitas na semana e Programação do Dia</h2>
    <table><thead><tr><th style="width:13%">Dia</th><th>Ordens concluídas/encerradas</th><th>Programação do Dia (Mecânica/Elétrica abatidas na HH livre; Sem equipe não abate)</th></tr></thead><tbody>${dias.map((dia,i)=>{
      const feitas=(feitasSemana||[]).filter(o=>dataEncerramentoOrdem(o)===isos[i]);
      const r=(programacaoDia||{})[isos[i]];
      return `<tr><td><strong>${nomesDia[i]}</strong><br>${escapeHtml(dataBRPlano(dia))}</td><td>${feitas.length?feitas.map(o=>`<div><strong>${escapeHtml(o.numero||'')}</strong> — ${escapeHtml(rotuloEquipTag(o))} (${escapeHtml(o.status||'')}, HH realizada ${escapeHtml(progFmtHH(o.hhRealizada))})</div>`).join(''):'—'}</td><td>${r?`${r.preventivas} preventiva(s) · ${escapeHtml(progFmtHH(r.hhPreventivas))} HH<br>${r.corretivas} corretiva(s) · ${escapeHtml(progFmtHH(r.hhCorretivas))} HH<br>Sem equipe:<br>${progTecnicosProgramacaoDiaTexto((r.equipes||{})['Sem equipe'])}<br><strong>Total ${escapeHtml(progFmtHH(r.hhTotal))} HH</strong> (${r.origem})`:'—'}</td></tr>`;
    }).join('')}</tbody></table>`:''}
  ${faixa.length?`<section class="faixa"><h2>Vencidas / sem data prevista (${faixa.length})</h2>${faixa.map(o=>`<div><strong>${escapeHtml(o.numero||'')}</strong> — ${escapeHtml(rotuloEquipTag(o))} (${escapeHtml(o._equipe)}, ${escapeHtml(o.tipo||'')}, HH total ${escapeHtml(progFmtHH(hhTotalOrdem(o)))}, prevista ${o.dataPrevista?escapeHtml(dataBRPlano(o.dataPrevista)):'sem data'})</div>`).join('')}</section>`:''}
  <div class="footer">Gerado pelo PCM Pro em ${new Date().toLocaleString('pt-BR')}</div>
  <script>window.addEventListener('load',()=>{window.focus();window.print();});</script></body></html>`;
  const w=window.open('','_blank','width=1100,height=800');
  if(!w){alert('O navegador bloqueou a janela de impressão. Permita pop-ups para este arquivo e tente novamente.');return;}
  w.document.open();w.document.write(html);w.document.close();
}

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
atualizarTopbarAcoes(document.querySelector('.page.active')?.id.replace('page-','')||'dashboard');
criarModalAlterar();
verificarSessao();

const anotacoesLista = document.getElementById('anotacoes-list');
if (anotacoesLista) anotacoesLista.addEventListener('click', (e) => {
const botao = e.target.closest('[data-editar-anotacao]');
if (!botao) return;
const id = Number(botao.dataset.editarAnotacao);
const anotacao = lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`).find(a => Number(a.id) === id);
if (anotacao) abrirModalAlterar(id, anotacao.texto || '');
});

fecharMenusLaterais();
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
item.addEventListener('click', (e) => {
e.preventDefault();
alternarPagina(item.dataset.page);
});
});

const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
if (menuToggle) {
menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
}

const btnSair = document.getElementById('btn-sair');
if (btnSair) btnSair.addEventListener('click', () => sair());

const verTodosBtn = document.getElementById('verTodosBtn');
if (verTodosBtn) verTodosBtn.addEventListener('click', () => alternarPagina('historico'));

const buscaGlobal = document.getElementById('busca-global-equipamento');
if (buscaGlobal) buscaGlobal.addEventListener('keydown', (e) => {
if (e.key === 'Enter') {
const filtro = document.getElementById('filtro-equipamento');
if (filtro) filtro.value = buscaGlobal.value;
alternarPagina('historico'); exibirHistorico();
}
});

const filtroEquip = document.getElementById('filtro-equipamento');
const filtroData = document.getElementById('filtro-data');
if (filtroEquip) filtroEquip.addEventListener('input', () => exibirHistorico());
if (filtroData) filtroData.addEventListener('change', () => exibirHistorico());

const importInput = document.getElementById('importar-historico');
if (importInput) {
importInput.addEventListener('change', (e) => {
const file = e.target.files?.[0];
if (!file) return;
const reader = new FileReader();
reader.onload = (evt) => {
try {
const dados = JSON.parse(evt.target.result);
if (!Array.isArray(dados) || dados.length === 0 || !dados.every(registroHistoricoValido)) {
throw new Error('Estrutura do arquivo não reconhecida.');
}
const atual = lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
const porId = new Map(atual.map(item => [String(item.id), item]));
dados.forEach(item => porId.set(String(item.id), item));
const combinado = Array.from(porId.values()).sort((a,b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
if (salvarLocalStorage(`historicoMetricas_${usuarioAtual}`, combinado)) {
exibirHistorico(); atualizarDashboard(); alert(`${dados.length} registro(s) importado(s) ou atualizado(s).`);
}
} catch (err) { alert('Arquivo inválido ou incompatível. O histórico atual foi preservado.'); }
finally { importInput.value = ''; }
};
reader.readAsText(file);
});
}
});

// Menu lateral no celular/tablet: fecha ao escolher uma página ou tocar fora
(function(){
  const sb=document.getElementById('sidebar');
  const tg=document.getElementById('menuToggle');
  if(!sb) return;
  let backdrop=document.querySelector('.sidebar-backdrop');
  if(!backdrop){backdrop=document.createElement('div');backdrop.className='sidebar-backdrop';document.body.appendChild(backdrop);}
  const sync=()=>backdrop.classList.toggle('show', sb.classList.contains('open') && window.innerWidth<=1024);
  const close=()=>{sb.classList.remove('open');sync();};
  if(tg) tg.addEventListener('click',()=>setTimeout(sync,0));
  backdrop.addEventListener('click',close);
  sb.querySelectorAll('.nav-item[data-page]').forEach(a=>a.addEventListener('click',close));
  window.addEventListener('resize',()=>{if(window.innerWidth>1024)close();});
})();


// ==================== PROGRAMAÇÃO DO DIA (relatório para e-mail) ====================
// Rotina diária de Davidson (22/12/2026): ele exporta o Excel do sistema
// interno da empresa e sobe aqui. Do arquivo vêm número da ordem e
// atividade — e HH/técnico também, quando ele já digita no Excel (mais
// rápido); o que faltar, ele completa nesta tela. DUAS tabelas (22/12/2026):
// PREVENTIVAS recebe esse Excel do ERP; CORRETIVAS puxa a aba Anotações
// (cada anotação é uma corretiva, atividade = texto da anotação) e ele
// completa número da ordem/HH/técnico na mão. Copiar/baixar leva as DUAS
// tabelas juntas, com subtotal de cada e total geral. Cada dia salvo fica no
// histórico por data: hoje salvo, amanhã ele abre programação nova e o
// dia anterior continua guardado para consultar/editar.
// A saída é NEUTRA de propósito: vai por e-mail para coordenadores e
// gestores, então nada de marca do app em título, tabela, arquivo,
// metadados ou rodapé — visual simples de planilha, como se tivesse sido
// montada no Excel.
let pdEstado=null;
let pdUsuarioEstado='';
let pdHistorico=null;
let pdUsuarioHistorico='';
function chaveProgramacaoDia(){ return `pcm_programacao_dia_${usuarioAtual}`; }
function chaveProgramacaoDiaHistorico(){ return `pcm_programacao_dia_historico_${usuarioAtual}`; }
function pdTipoLinha(l){
  // Linha antiga (antes das duas tabelas) não tem tipo: é preventiva,
  // que era a tabela única vinda do Excel do ERP.
  const t=typeof l==='string'?l:(l&&l.tipo);
  return /^corret/.test(String(t||'').trim().toLowerCase())?'corretiva':'preventiva';
}
function pdNovaLinha(ordem,atividade,hh,tecnico,tipo,anotacaoId){
  return {id:Date.now()+Math.random(),ordem:String(ordem||''),atividade:String(atividade||''),
    hh:String(hh??''),tecnico:String(tecnico||''),tipo:pdTipoLinha(tipo),
    anotacaoId:(anotacaoId===undefined||anotacaoId===null||anotacaoId==='')?null:anotacaoId};
}
function pdCopiarLinha(l){
  return pdNovaLinha(l.ordem,l.atividade,l.hh,l.tecnico,pdTipoLinha(l),l.anotacaoId);
}
function pdNormalizarEstado(v){
  const base=(v&&typeof v==='object'&&!Array.isArray(v))?v:{};
  const linhas=(Array.isArray(base.linhas)?base.linhas:[])
    .filter(l=>l&&typeof l==='object')
    .map(l=>({id:l.id||Date.now()+Math.random(),ordem:String(l.ordem||''),
      atividade:String(l.atividade||''),hh:String(l.hh??''),tecnico:String(l.tecnico||''),
      tipo:pdTipoLinha(l),
      anotacaoId:(l.anotacaoId===undefined||l.anotacaoId===null||l.anotacaoId==='')?null:l.anotacaoId}));
  return {data:/^\d{4}-\d{2}-\d{2}$/.test(String(base.data||''))?base.data:dataLocalISO(),
    linhas,atualizadaEm:base.atualizadaEm||''};
}
function lerProgramacaoDia(){
  try{return pdNormalizarEstado(dadosEmMaiusculas(JSON.parse(localStorage.getItem(chaveProgramacaoDia())||'null')));}
  catch(e){return pdNormalizarEstado(null);}
}
function pdNormalizarDiaHistorico(v,dataFallback){
  const dia=pdNormalizarEstado(v);
  if(dataFallback&&/^\d{4}-\d{2}-\d{2}$/.test(String(dataFallback)))dia.data=dataFallback;
  dia.salvaEm=(v&&typeof v==='object'&&v.salvaEm)?String(v.salvaEm):(dia.atualizadaEm||'');
  return dia;
}
function pdNormalizarHistorico(v){
  const base=(v&&typeof v==='object'&&!Array.isArray(v))?v:{};
  const origem=Array.isArray(v)?v:(base.dias&&typeof base.dias==='object'?base.dias:{});
  const dias={};
  const registrar=(diaBruto,dataChave)=>{
    if(!diaBruto||typeof diaBruto!=='object')return;
    const dia=pdNormalizarDiaHistorico(diaBruto,dataChave);
    if(!dia.linhas.some(pdLinhaPreenchida))return;
    dia.linhas=dia.linhas.filter(pdLinhaPreenchida);
    dias[dia.data]=dia;
  };
  if(Array.isArray(origem))origem.forEach(d=>registrar(d,d&&d.data));
  else Object.entries(origem).forEach(([data,d])=>registrar(d,data));
  return {versao:1,dias,atualizadaEm:base.atualizadaEm||''};
}
function pdSalvarHistoricoLocal(){
  const historico=pdHistoricoAtual();
  historico.atualizadaEm=new Date().toISOString();
  const ok=salvarLocalStorage(chaveProgramacaoDiaHistorico(),historico);
  if(ok&&typeof marcarDadosAlterados==='function')marcarDadosAlterados('programacao-dia',true);
  return ok;
}
function pdHistoricoAtual(){
  if(pdHistorico&&pdUsuarioHistorico===usuarioAtual)return pdHistorico;
  let bruto=null;
  try{bruto=localStorage.getItem(chaveProgramacaoDiaHistorico());}catch(e){}
  if(bruto===null){
    // Migração: quem já tinha o rascunho do dia (versão sem histórico)
    // não perde nada — ele entra no histórico na data dele.
    pdHistorico={versao:1,dias:{},atualizadaEm:''};
    pdUsuarioHistorico=usuarioAtual;
    const rascunho=lerProgramacaoDia();
    if(rascunho.linhas.some(pdLinhaPreenchida)){
      const dia=pdNormalizarDiaHistorico(rascunho,rascunho.data);
      dia.linhas=dia.linhas.filter(pdLinhaPreenchida);
      if(!dia.salvaEm)dia.salvaEm=new Date().toISOString();
      pdHistorico.dias[dia.data]=dia;
    }
    pdSalvarHistoricoLocal();
  }else{
    try{pdHistorico=pdNormalizarHistorico(dadosEmMaiusculas(JSON.parse(bruto||'null')));}
    catch(e){pdHistorico={versao:1,dias:{},atualizadaEm:''};}
    pdUsuarioHistorico=usuarioAtual;
  }
  return pdHistorico;
}
function lerProgramacaoDiaHistorico(){
  // Cópia normalizada (backup/restauração não mexem no cache da tela).
  return pdNormalizarHistorico(JSON.parse(JSON.stringify(pdHistoricoAtual())));
}
function pdDiasSalvos(){
  return Object.values(pdHistoricoAtual().dias)
    .sort((a,b)=>String(b.data).localeCompare(String(a.data)));
}
function pdDiaSalvo(data){ return pdHistoricoAtual().dias[data]||null; }
function pdLinhasComparaveis(linhas){
  return (Array.isArray(linhas)?linhas:[]).filter(pdLinhaPreenchida)
    .map(l=>{
      const hh=pdHHNumero(l.hh);
      return [pdTipoLinha(l),maiusculasTexto(String(l.ordem||'').trim()),
        maiusculasTexto(String(l.atividade||'').trim()),
        Number.isFinite(hh)?pdHHTexto(hh):String(l.hh??'').trim(),
        maiusculasTexto(String(l.tecnico||'').trim())].join('|');
    });
}
function pdEstadoIgualAoSalvo(){
  const estado=pdEstadoAtual();
  const salvo=pdDiaSalvo(estado.data);
  if(!salvo)return false;
  return JSON.stringify(pdLinhasComparaveis(estado.linhas))
    ===JSON.stringify(pdLinhasComparaveis(salvo.linhas));
}
function pdTemAlteracoesNaoSalvas(){
  return pdLinhasPreenchidas().length>0&&!pdEstadoIgualAoSalvo();
}
function pdSomarDiasISO(iso,dias){
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const base=m?new Date(+m[1],+m[2]-1,+m[3]):new Date();
  base.setDate(base.getDate()+(Number(dias)||0));
  return dataLocalISO(base);
}
function pdGravarDiaNoHistorico(){
  const estado=pdEstadoAtual();
  const linhas=estado.linhas.filter(pdLinhaPreenchida)
    .map(l=>pdCopiarLinha(l));
  if(!linhas.length)return null;
  const agora=new Date().toISOString();
  const dia={data:estado.data,linhas,atualizadaEm:agora,salvaEm:agora};
  pdHistoricoAtual().dias[estado.data]=dia;
  if(!pdSalvarHistoricoLocal())return null;
  salvarProgramacaoDia();
  return dia;
}
function pdEstadoAtual(){
  if(!pdEstado||pdUsuarioEstado!==usuarioAtual){
    pdEstado=lerProgramacaoDia();
    pdUsuarioEstado=usuarioAtual;
  }
  return pdEstado;
}
function salvarProgramacaoDia(){
  const estado=pdEstadoAtual();
  estado.atualizadaEm=new Date().toISOString();
  const ok=salvarLocalStorage(chaveProgramacaoDia(),estado);
  if(ok&&typeof marcarDadosAlterados==='function')marcarDadosAlterados('programacao-dia',true);
  return ok;
}
function pdLinhaPreenchida(l){ return !!(String(l?.ordem||'').trim()||String(l?.atividade||'').trim()||String(l?.hh??'').trim()||String(l?.tecnico||'').trim()); }
function pdLinhasPreenchidas(){ return pdEstadoAtual().linhas.filter(pdLinhaPreenchida); }
function pdLinhasDoTipo(tipo,linhas){
  return (Array.isArray(linhas)?linhas:pdEstadoAtual().linhas)
    .filter(l=>pdLinhaPreenchida(l)&&pdTipoLinha(l)===tipo);
}
function pdSomarHHLinhas(linhas){
  return (linhas||[]).reduce((t,l)=>{const n=pdHHNumero(l.hh);return t+(Number.isFinite(n)?n:0);},0);
}
function pdSubtotalHH(tipo){ return pdSomarHHLinhas(pdLinhasDoTipo(tipo)); }
function pdGarantirLinhasVazias(){
  const estado=pdEstadoAtual();
  ['preventiva','corretiva'].forEach(tipo=>{
    if(!estado.linhas.some(l=>pdTipoLinha(l)===tipo))
      estado.linhas.push(pdNovaLinha('','','','',tipo));
  });
}
function pdHHNumero(v){
  const texto=String(v??'').trim();
  if(!texto)return NaN;
  const n=typeof converterHorasTextoParaHoras==='function'
    ?converterHorasTextoParaHoras(texto)
    :parseFloat(texto.replace(',','.'));
  return Number.isFinite(n)&&n>=0?n:NaN;
}
function pdHHTexto(v){
  const n=typeof v==='number'?v:pdHHNumero(v);
  if(!Number.isFinite(n))return '';
  return String(Math.round(n*100)/100).replace('.',',');
}
function pdTotalHH(){ return pdSomarHHLinhas(pdLinhasPreenchidas()); }
function pdDataBR(iso){
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m?`${m[3]}/${m[2]}/${m[1]}`:String(iso||'');
}
function pdAtualizarResumo(){
  const linhas=pdLinhasPreenchidas();
  const total=pdTotalHH();
  const semHH=linhas.filter(l=>!Number.isFinite(pdHHNumero(l.hh))).length;
  const semTecnico=linhas.filter(l=>!String(l.tecnico||'').trim()).length;
  const el=id=>document.getElementById(id);
  if(el('pd-total-linhas'))el('pd-total-linhas').textContent=String(linhas.length);
  if(el('pd-total-hh'))el('pd-total-hh').textContent=linhas.length
    ?`${formatarHorasMinutos(total*60)} (${pdHHTexto(total)} HH)`:'0 min';
  if(el('pd-sem-hh'))el('pd-sem-hh').textContent=String(semHH);
  if(el('pd-sem-tecnico'))el('pd-sem-tecnico').textContent=String(semTecnico);
  if(el('pd-total-rodape'))el('pd-total-rodape').textContent=pdHHTexto(total);
  const prev=pdLinhasDoTipo('preventiva'),corr=pdLinhasDoTipo('corretiva');
  if(el('pd-total-preventivas'))el('pd-total-preventivas').textContent=String(prev.length);
  if(el('pd-total-corretivas'))el('pd-total-corretivas').textContent=String(corr.length);
  if(el('pd-subtotal-preventivas'))el('pd-subtotal-preventivas').textContent=pdHHTexto(pdSomarHHLinhas(prev));
  if(el('pd-subtotal-corretivas'))el('pd-subtotal-corretivas').textContent=pdHHTexto(pdSomarHHLinhas(corr));
  pdAtualizarStatusHistorico();
  if(typeof pdAtualizarPrevia==='function')pdAtualizarPrevia();
}
function pdAtualizarStatusHistorico(){
  const status=document.getElementById('pd-status-historico');
  const estado=pdEstadoAtual();
  const salvo=pdDiaSalvo(estado.data);
  const dias=pdDiasSalvos();
  const seletor=document.getElementById('pd-historico');
  if(seletor){
    const opcoes=[`<option value="">Dias salvos (${dias.length}) — abrir um dia anterior</option>`]
      .concat(dias.map(d=>{
        const totalDia=d.linhas.reduce((t,l)=>{const n=pdHHNumero(l.hh);return t+(Number.isFinite(n)?n:0);},0);
        return `<option value="${escapeHtml(d.data)}">${escapeHtml(pdDataBR(d.data))} — ${d.linhas.length} linha(s) · ${escapeHtml(pdHHTexto(totalDia))} HH</option>`;
      }));
    const html=opcoes.join('');
    if(seletor.innerHTML!==html)seletor.innerHTML=html;
    seletor.value=salvo?estado.data:'';
  }
  const excluir=document.getElementById('pd-excluir-dia');
  if(excluir)excluir.disabled=!salvo;
  if(typeof pdAtualizarSemana==='function')pdAtualizarSemana();
  if(!status)return;
  if(!pdLinhasPreenchidas().length){
    status.textContent=salvo
      ?`Dia ${pdDataBR(estado.data)} salvo no histórico; tabela aberta vazia (rascunho).`
      :'';
  }else if(pdEstadoIgualAoSalvo()){
    status.textContent=`✓ Programação de ${pdDataBR(estado.data)} salva no histórico.`;
  }else if(salvo){
    status.textContent=`Alterações de ${pdDataBR(estado.data)} não salvas no histórico (rascunho salvo no aparelho). Clique em Salvar.`;
  }else{
    status.textContent=`Programação de ${pdDataBR(estado.data)} não salva no histórico (rascunho salvo no aparelho). Clique em Salvar.`;
  }
}
function pdLinhaTabelaHTML(l,i){
  const rotulo=pdTipoLinha(l)==='corretiva'?'corretiva':'preventiva';
  return `<tr>
    <td class="pd-col-ordem"><input class="form-control pd-input" value="${escapeHtml(l.ordem)}" placeholder="Nº DA ORDEM" aria-label="Número da ordem da linha ${rotulo} ${i+1}" oninput="pdEditarLinha(${i},'ordem',this.value)"></td>
    <td class="pd-col-atividade"><input class="form-control pd-input" value="${escapeHtml(l.atividade)}" placeholder="ATIVIDADE" aria-label="Atividade da linha ${rotulo} ${i+1}" oninput="pdEditarLinha(${i},'atividade',this.value)"></td>
    <td class="pd-col-hh"><input class="form-control pd-input pd-input-hh" value="${escapeHtml(l.hh)}" placeholder="EX.: 2,5" inputmode="decimal" aria-label="HH da linha ${rotulo} ${i+1}" oninput="pdEditarLinha(${i},'hh',this.value)"></td>
    <td class="pd-col-tecnico"><input class="form-control pd-input" value="${escapeHtml(l.tecnico)}" placeholder="TÉCNICO" list="pd-tecnicos-lista" aria-label="Técnico da linha ${rotulo} ${i+1}" oninput="pdEditarLinha(${i},'tecnico',this.value)"></td>
    <td class="pd-col-acoes"><button type="button" class="btn btn-outline-danger btn-sm" title="Remover linha" aria-label="Remover linha ${rotulo} ${i+1}" onclick="pdRemoverLinha(${i})"><i class="fas fa-trash"></i></button></td>
  </tr>`;
}
function renderizarProgramacaoDia(){
  const estado=pdEstadoAtual();
  pdGarantirLinhasVazias();
  const campoData=document.getElementById('pd-data');
  // Não reescrever a data enquanto ela está sendo digitada (campo
  // visível da máscara DD/MM/AAAA focado): reescrever no meio da
  // edição brigava com a digitação no tablet.
  const campoVisivel=campoData?campoData.previousElementSibling:null;
  const editandoData=campoVisivel&&campoVisivel.classList
    &&campoVisivel.classList.contains('mascara-data')
    &&document.activeElement===campoVisivel;
  if(campoData&&!editandoData&&campoData.value!==estado.data)campoData.value=estado.data;
  const lista=document.getElementById('pd-tecnicos-lista');
  if(lista){
    const nomes=[...new Set((typeof tecnicosAtivos==='function'?tecnicosAtivos():[])
      .map(t=>maiusculasTexto(String(t.nome||'').trim())).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    lista.innerHTML=nomes.map(n=>`<option value="${escapeHtml(n)}"></option>`).join('');
  }
  [['preventiva','pd-tabela-preventivas'],['corretiva','pd-tabela-corretivas']].forEach(([tipo,id])=>{
    const corpo=document.getElementById(id);
    if(!corpo)return;
    corpo.innerHTML=estado.linhas
      .map((l,i)=>pdTipoLinha(l)===tipo?pdLinhaTabelaHTML(l,i):'').join('');
  });
  pdAtualizarResumo();
}
function pdCarregarData(data){
  const salvo=pdDiaSalvo(data);
  pdEstado=salvo
    ?{data,linhas:salvo.linhas.map(l=>pdCopiarLinha(l)),
      atualizadaEm:salvo.atualizadaEm||salvo.salvaEm||''}
    :{data,linhas:[pdNovaLinha('','','','','preventiva'),pdNovaLinha('','','','','corretiva')],atualizadaEm:''};
  pdUsuarioEstado=usuarioAtual;
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
  return !!salvo;
}
function pdProtegerAlteracoesAntesDeTrocar(){
  // Trocar de dia não pode jogar fora o que foi digitado — nem travar a
  // troca: o aviso OK/Cancelar fazia selecionar o dia 23 no histórico
  // (ou digitar 23 no campo de data) voltar para o dia 22 quando a
  // pessoa cancelava achando que era só "não salvar". Então o dia
  // aberto com alterações pendentes é gravado no histórico
  // automaticamente antes de trocar: nada se perde e o dia escolhido
  // abre sempre. Só fica no dia atual se gravar falhar de verdade.
  if(!pdTemAlteracoesNaoSalvas())return true;
  const estado=pdEstadoAtual();
  if(pdGravarDiaNoHistorico())return true;
  alert(`Não consegui salvar a programação de ${pdDataBR(estado.data)} neste aparelho, então continuei neste dia para não perder o que foi digitado. Confira o espaço do navegador e clique em Salvar programação.`);
  return false;
}
function pdDataValidaISO(data){
  const m=String(data||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return false;
  const d=new Date(+m[1],+m[2]-1,+m[3]);
  return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3];
}
function pdAbrirData(data){
  if(!pdDataValidaISO(data)){renderizarProgramacaoDia();return false;}
  if(data===pdEstadoAtual().data){renderizarProgramacaoDia();return true;}
  if(!pdProtegerAlteracoesAntesDeTrocar()){renderizarProgramacaoDia();return false;}
  pdCarregarData(data);
  return true;
}
function pdMudarData(valor){
  // Apagar a data para digitar outra não troca de dia nem redesenha a
  // tela (redesenhar devolvia a data antiga e derrubava a edição no
  // tablet): só data completa e válida abre o outro dia.
  if(!pdDataValidaISO(valor))return;
  pdAbrirData(valor);
}
function pdDataHoje(){ pdAbrirData(dataLocalISO()); }
function pdAbrirDiaHistorico(data){
  if(!data){pdAtualizarStatusHistorico();return;}
  pdAbrirData(data);
}
function pdSalvarProgramacao(){
  const estado=pdEstadoAtual();
  if(!pdLinhasPreenchidas().length){
    alert('As tabelas estão vazias: importe o Excel das preventivas, puxe as corretivas das Anotações ou adicione as linhas antes de salvar a programação.');
    return false;
  }
  const jaExistia=!!pdDiaSalvo(estado.data);
  const dia=pdGravarDiaNoHistorico();
  if(!dia){alert('Não consegui salvar neste aparelho. Confira o espaço do navegador e tente de novo.');return false;}
  renderizarProgramacaoDia();
  alert(jaExistia
    ?`Programação de ${pdDataBR(dia.data)} atualizada no histórico (${dia.linhas.length} linha(s)).`
    :`Programação de ${pdDataBR(dia.data)} salva no histórico (${dia.linhas.length} linha(s)). Amanhã, clique em Nova programação: este dia continua guardado para consultar.`);
  return true;
}
function pdNovaProgramacao(){
  const estado=pdEstadoAtual();
  const temLinhas=pdLinhasPreenchidas().length>0;
  // Dia seguinte ao aberto; se o aberto é antigo, a nova é a de hoje.
  let destino=temLinhas?pdSomarDiasISO(estado.data,1):estado.data;
  const hoje=dataLocalISO();
  if(destino<hoje)destino=hoje;
  if(destino===estado.data&&temLinhas)destino=pdSomarDiasISO(estado.data,1);
  // Alteração pendente do dia aberto é gravada no histórico antes de
  // abrir a nova (sem diálogo bloqueando a troca, igual ao seletor).
  if(!pdProtegerAlteracoesAntesDeTrocar())return false;
  const jaSalva=!!pdDiaSalvo(destino);
  pdCarregarData(destino);
  if(jaSalva)alert(`Já havia programação salva para ${pdDataBR(destino)}: abri ela para você continuar de onde parou.`);
  return true;
}
function pdExcluirDiaSalvo(){
  const estado=pdEstadoAtual();
  const salvo=pdDiaSalvo(estado.data);
  if(!salvo){
    alert(`Não há programação salva no histórico para ${pdDataBR(estado.data)}.`);
    return false;
  }
  if(!confirm(`Excluir do histórico a programação salva de ${pdDataBR(estado.data)} (${salvo.linhas.length} linha(s))?\n\nOs outros dias salvos não são mexidos. Não tem volta pelo app; só o backup completo restaura.`))return false;
  delete pdHistoricoAtual().dias[estado.data];
  pdSalvarHistoricoLocal();
  pdEstado={data:estado.data,linhas:[pdNovaLinha('','','','','preventiva'),pdNovaLinha('','','','','corretiva')],atualizadaEm:''};
  pdUsuarioEstado=usuarioAtual;
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
  alert(`Programação de ${pdDataBR(estado.data)} excluída do histórico.`);
  return true;
}
// ---- Fechamento semanal (base segunda a sexta) ----
// A semana fecha na sexta; sábado/domingo emergenciais, se houver,
// entram na mesma semana (agrupamento segunda a domingo), sem
// obrigar programar fim de semana.
// Ideia de Davidson (22/12/2026): fechar a semana com as programações
// salvas, baixar o histórico da semana e iniciar a próxima, para a
// lista de dias salvos não acumular datas sem fim. Fechar NUNCA apaga
// sem baixar o Excel da semana e confirmar; dias de outras semanas
// ficam intactos. Saídas neutras, sem marca, como o relatório do dia.
const PD_DIAS_SEMANA=['SEGUNDA','TERÇA','QUARTA','QUINTA','SEXTA','SÁBADO','DOMINGO'];
function pdSegundaDaSemana(dataISO){
  const m=String(dataISO||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const base=m?new Date(+m[1],+m[2]-1,+m[3]):new Date();
  // getDay(): 0=domingo..6=sábado. Voltar até a segunda-feira.
  const voltar=(base.getDay()+6)%7;
  return pdSomarDiasISO(dataLocalISO(base),-voltar);
}
function pdSemanaDe(dataISO){
  const segunda=pdSegundaDaSemana(dataISO);
  const datas=Array.from({length:7},(_,i)=>pdSomarDiasISO(segunda,i));
  return {segunda,domingo:datas[6],datas,proximaSegunda:pdSomarDiasISO(segunda,7)};
}
function pdTotalHHDia(dia){
  return (dia?.linhas||[]).filter(pdLinhaPreenchida)
    .reduce((t,l)=>{const n=pdHHNumero(l.hh);return t+(Number.isFinite(n)?n:0);},0);
}
function pdDadosSemana(){
  const estado=pdEstadoAtual();
  const semana=pdSemanaDe(estado.data);
  const dias=semana.datas.map((data,i)=>{
    const salvo=pdDiaSalvo(data);
    if(!salvo)return null;
    const linhas=salvo.linhas.filter(pdLinhaPreenchida).map(l=>({
      ordem:maiusculasTexto(String(l.ordem||'').trim()),
      atividade:maiusculasTexto(String(l.atividade||'').trim()),
      hh:pdHHTexto(l.hh),
      tecnico:maiusculasTexto(String(l.tecnico||'').trim()),
      tipo:pdTipoLinha(l)
    }));
    const totalHH=pdTotalHHDia(salvo);
    return {data,dataBR:pdDataBR(data),diaSemana:PD_DIAS_SEMANA[i],emergencial:i>=5,
      linhas,secoes:pdSecoesSaida(linhas),totalHH,totalTexto:pdHHTexto(totalHH)};
  }).filter(Boolean);
  const totalHH=dias.reduce((t,d)=>t+d.totalHH,0);
  const totalLinhas=dias.reduce((t,d)=>t+d.linhas.length,0);
  const totalPreventivas=dias.reduce((t,d)=>t+d.secoes[0].linhas.length,0);
  const totalCorretivas=dias.reduce((t,d)=>t+d.secoes[1].linhas.length,0);
  const hhPreventivas=dias.reduce((t,d)=>t+d.secoes[0].subtotalHH,0);
  const hhCorretivas=dias.reduce((t,d)=>t+d.secoes[1].subtotalHH,0);
  return {...semana,diaAberto:estado.data,dias,totalLinhas,totalHH,totalTexto:pdHHTexto(totalHH),
    totalPreventivas,totalCorretivas,
    hhPreventivas,hhCorretivas,
    hhPreventivasTexto:pdHHTexto(hhPreventivas),hhCorretivasTexto:pdHHTexto(hhCorretivas),
    titulo:`Programação de Manutenção - Semana de ${pdDataBR(semana.segunda)} a ${pdDataBR(semana.domingo)}`};
}
function pdAtualizarSemana(){
  // Botões da semana NUNCA desabilitados: desabilitado, o clique não
  // faz nada e não explica (Davidson testou e "nenhum botão funciona").
  // Sem dia salvo na semana, o clique avisa para salvar um dia antes
  // (pdPrepararSemanaParaSaida).
  const dados=pdDadosSemana();
  const semDias=!dados.dias.length&&!pdLinhasPreenchidas().length;
  ['pd-semana-excel','pd-semana-pdf','pd-semana-fechar'].forEach(id=>{
    const btn=document.getElementById(id);
    if(!btn)return;
    btn.disabled=false;
    btn.title=semDias?'Salve a programação de pelo menos um dia desta semana antes':'' ;
  });
}
function pdPrepararSemanaParaSaida(){
  // Alteração pendente do dia aberto entra no histórico antes de baixar/
  // fechar, para a semana baixada ser a semana de verdade.
  if(!pdProtegerAlteracoesAntesDeTrocar())return null;
  const dados=pdDadosSemana();
  if(!dados.dias.length){
    alert(`Não há dia salvo na semana de ${pdDataBR(dados.segunda)} a ${pdDataBR(dados.domingo)}. Salve a programação de pelo menos um dia antes de baixar/fechar a semana.`);
    return null;
  }
  return dados;
}
async function pdBaixarSemanaExcel(dados){
  if(typeof XLSX==='undefined'){
    alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
    return false;
  }
  try{
    // Aba única com colunas Data e Tipo: preventivas e corretivas de
    // cada dia juntas, subtotal por tabela/dia e total da semana.
    // Reimportando, a coluna Tipo devolve cada linha à tabela certa.
    const linhas=[[dados.titulo],
      [`${dados.dias.length} dia(s) · ${dados.totalPreventivas} preventiva(s) · ${dados.totalCorretivas} corretiva(s) · HH total da semana: ${dados.totalTexto} (preventivas ${dados.hhPreventivasTexto} · corretivas ${dados.hhCorretivasTexto})`],[],
      ['Data','#','Tipo','Ordem','Atividade','HH','Técnico']];
    const tiposLinha=['titulo','resumo','vazia','cabecalho'];
    dados.dias.forEach(d=>{
      d.secoes.forEach(secao=>{
        secao.linhas.forEach(l=>{
          linhas.push([`${d.diaSemana} ${d.dataBR}`,l.numero,secao.titulo.slice(0,-1),l.ordem,l.atividade,
            l.hh?Number(l.hh.replace(',','.')):'',l.tecnico]);
          tiposLinha.push('dado');
        });
        linhas.push([`Subtotal ${secao.titulo} ${d.diaSemana} ${d.dataBR}`,'','','','',
          Number(secao.subtotalTexto.replace(',','.'))||0,'']);
        tiposLinha.push('subtotal');
      });
      linhas.push([`Subtotal ${d.diaSemana} ${d.dataBR}`,'','','','',
        Number(d.totalTexto.replace(',','.'))||0,'']);
      tiposLinha.push('subtotal-dia');
    });
    linhas.push(['Total da semana','','','','',Number(dados.totalTexto.replace(',','.'))||0,'']);
    tiposLinha.push('total');
    const wb=XLSX.utils.book_new();
    wb.Props={Title:dados.titulo,Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
    const ws=XLSX.utils.aoa_to_sheet(linhas);
    ws['!cols']=[{wch:24},{wch:6},{wch:14},{wch:18},{wch:54},{wch:10},{wch:30}];
    ws['!rows']=[{hpt:24},{hpt:16},{hpt:6},{hpt:20}];
    ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:6}},{s:{r:1,c:0},e:{r:1,c:6}}];
    ws['!autofilter']={ref:`A4:G${linhas.length-1}`};
    ws['!freeze']={xSplit:0,ySplit:4,topLeftCell:'A5',activePane:'bottomLeft',state:'frozen'};
    ws['!sheetViews']=[{showGridLines:false}];
    ws['!printTitleRows']='1:4';
    ws.pageSetup={orientation:'portrait',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
    ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
    const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
    const cols=['A','B','C','D','E','F','G'];
    let zebra=0;
    tiposLinha.forEach((tipoLinha,i)=>{
      const r=i+1;
      cols.forEach(col=>{
        const celula=ws[col+r];if(!celula)return;
        if(tipoLinha==='titulo')celula.s={font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'}};
        else if(tipoLinha==='resumo')celula.s={font:{name:'Calibri',sz:11,color:{rgb:'44546A'}},alignment:{vertical:'center'}};
        else if(tipoLinha==='cabecalho')celula.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'},border:borda};
        else if(tipoLinha==='dado'){
          const fundo=zebra%2?'EEF2F7':'FFFFFF';
          celula.s={font:{name:'Calibri',sz:11,bold:col==='D',color:{rgb:'1F2937'}},
            fill:{fgColor:{rgb:fundo}},border:borda,
            alignment:{vertical:'center',wrapText:col==='E',horizontal:col==='F'?'right':(col==='B'?'center':'left')}};
        }else if(tipoLinha==='subtotal'||tipoLinha==='subtotal-dia'||tipoLinha==='total'){
          celula.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'1F2937'}},
            fill:{fgColor:{rgb:tipoLinha==='dado'?'FFFFFF':(tipoLinha==='subtotal'?'EEF2F7':'DBE5F1')}},border:borda,
            alignment:{vertical:'center',horizontal:col==='F'?'right':'left'}};
        }
      });
      if(tipoLinha==='dado')zebra++;
      if(ws['F'+r]&&tipoLinha!=='cabecalho')ws['F'+r].z='0,00';
    });
    XLSX.utils.book_append_sheet(wb,ws,'Semana');
    return await salvarPlanilhaApp(wb,`programacao-manutencao-semana-${dados.segunda}.xlsx`);
  }catch(e){
    alert('Não consegui gerar o Excel da semana neste aparelho. Nada foi apagado do histórico.');
    return false;
  }
}
async function baixarProgramacaoSemanaExcel(){
  const dados=pdPrepararSemanaParaSaida();
  if(!dados)return false;
  const ok=await pdBaixarSemanaExcel(dados);
  if(ok)renderizarProgramacaoDia();
  return ok;
}
async function baixarProgramacaoSemanaPDF(){
  const dados=pdPrepararSemanaParaSaida();
  if(!dados)return false;
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return false;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  doc.setProperties({title:dados.titulo,subject:'',author:'',keywords:'',creator:''});
  const marinho=[30,58,95];
  doc.setFillColor(...marinho);doc.rect(0,0,210,28,'F');
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(14);
  doc.text(dados.titulo,14,13);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(199,213,232);
  doc.text(`${dados.dias.length} dia(s)  ·  ${dados.totalPreventivas} preventiva(s)  ·  ${dados.totalCorretivas} corretiva(s)  ·  HH total da semana: ${dados.totalTexto}`,14,20.5);
  let y=33;
  dados.dias.forEach(d=>{
    if(y>240){doc.addPage();y=16;}
    doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(30,58,95);
    doc.text(`${d.diaSemana} - ${d.dataBR}`,14,y);
    y+=3;
    d.secoes.forEach(secao=>{
      if(y>252){doc.addPage();y=16;}
      doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(30,58,95);
      doc.text(`${secao.titulo} (${secao.linhas.length})`,14,y+3);
      const corpo=secao.linhas.length
        ?secao.linhas.map(l=>[l.numero,l.ordem,l.atividade,l.hh,l.tecnico])
        :[[{content:`Nenhuma ${secao.tipo} programada.`,colSpan:5,styles:{textColor:[100,116,139]}}]];
      doc.autoTable({startY:y+5,
        head:[['#','Ordem','Atividade','HH','Técnico']],
        body:[...corpo,
          [{content:`Subtotal ${secao.titulo}`,colSpan:3,styles:{fontStyle:'bold',fillColor:[238,242,247]}},
           {content:secao.subtotalTexto,styles:{fontStyle:'bold',halign:'right',fillColor:[238,242,247]}},
           {content:'',styles:{fillColor:[238,242,247]}}]],
        theme:'grid',
        styles:{font:'helvetica',fontSize:10,cellPadding:2.6,textColor:[31,41,55],lineColor:[201,210,222],valign:'middle'},
        headStyles:{fillColor:marinho,textColor:255,fontStyle:'bold'},
        alternateRowStyles:{fillColor:[238,242,247]},
        columnStyles:{0:{cellWidth:10,halign:'center'},1:{cellWidth:28,fontStyle:'bold'},3:{cellWidth:18,halign:'right'},4:{cellWidth:44}},
        margin:{left:14,right:14,top:16,bottom:16}});
      y=(doc.lastAutoTable?.finalY||y)+7;
    });
    if(y>278){doc.addPage();y=16;}
    doc.setFont('helvetica','bold');doc.setFontSize(10.5);doc.setTextColor(30,58,95);
    doc.text(`Subtotal do dia: ${d.totalTexto} HH`,14,y);
    y+=10;
  });
  if(y>282){doc.addPage();y=16;}
  doc.setFont('helvetica','bold');doc.setFontSize(11.5);doc.setTextColor(30,58,95);
  doc.text(`Total da semana: ${dados.totalTexto} HH (preventivas ${dados.hhPreventivasTexto} · corretivas ${dados.hhCorretivasTexto})`,14,y);
  const totalPaginas=doc.getNumberOfPages?doc.getNumberOfPages():1;
  for(let p=1;p<=totalPaginas;p++){
    doc.setPage(p);
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(120,130,145);
    doc.text(`Página ${p}`,196,290,{align:'right'});
  }
  await salvarPdfApp(doc,`programacao-manutencao-semana-${dados.segunda}.pdf`);
  renderizarProgramacaoDia();
  return true;
}
async function pdFecharSemana(){
  const dados=pdPrepararSemanaParaSaida();
  if(!dados)return false;
  // 1) Baixa o Excel da semana ANTES de qualquer remoção. Se não baixar,
  //    nada é apagado.
  const salvoSemana=await pdBaixarSemanaExcel(dados);
  if(!salvoSemana)return false;
  // 2) Confirmação explícita, com o que vai sair do histórico.
  const listaDias=dados.dias.map(d=>`${d.diaSemana} ${d.dataBR} (${d.secoes[0].linhas.length} preventiva(s) + ${d.secoes[1].linhas.length} corretiva(s))`).join('\n');
  if(!confirm(`Excel da semana salvo (${salvoSemana.via==='pasta'?`na pasta "${salvoSemana.pasta}" como `:''}${salvoSemana.nome}).\n\nFechar a semana de ${pdDataBR(dados.segunda)} a ${pdDataBR(dados.domingo)} e remover do histórico estes ${dados.dias.length} dia(s)?\n\n${listaDias}\n\nHH total da semana: ${dados.totalTexto}. Dias de outras semanas não são mexidos. Depois, abre a segunda-feira ${pdDataBR(dados.proximaSegunda)} para a nova semana. Sem o Excel baixado/backup, não tem volta pelo app.`)){
    renderizarProgramacaoDia();
    return false;
  }
  // 3) Remove só os dias desta semana e abre a segunda-feira seguinte.
  const historico=pdHistoricoAtual();
  dados.dias.forEach(d=>{delete historico.dias[d.data];});
  if(!pdSalvarHistoricoLocal()){
    alert('Não consegui gravar o fechamento neste aparelho. Confira o espaço do navegador e tente de novo — o Excel da semana já foi baixado.');
    renderizarProgramacaoDia();
    return false;
  }
  const proximaJaSalva=!!pdDiaSalvo(dados.proximaSegunda);
  pdCarregarData(dados.proximaSegunda);
  alert(proximaJaSalva
    ?`Semana de ${pdDataBR(dados.segunda)} a ${pdDataBR(dados.domingo)} fechada e removida do histórico. Já havia programação salva para ${pdDataBR(dados.proximaSegunda)}: abri ela para a nova semana.`
    :`Semana de ${pdDataBR(dados.segunda)} a ${pdDataBR(dados.domingo)} fechada e removida do histórico. Nova semana aberta em ${pdDataBR(dados.proximaSegunda)}, tabela limpa.`);
  return true;
}
function pdEditarLinha(indice,campo,valor){
  const linha=pdEstadoAtual().linhas[indice];
  if(!linha||!['ordem','atividade','hh','tecnico'].includes(campo))return;
  linha[campo]=campo==='hh'?String(valor??''):maiusculasTexto(String(valor??''));
  salvarProgramacaoDia();
  pdAtualizarResumo();
}
function pdAdicionarLinha(tipo){
  const t=pdTipoLinha(tipo);
  pdEstadoAtual().linhas.push(pdNovaLinha('','','','',t));
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
  const entradas=document.querySelectorAll(
    `#pd-tabela-${t==='corretiva'?'corretivas':'preventivas'} .pd-col-ordem input`);
  const ultima=entradas[entradas.length-1];
  if(ultima)ultima.focus();
}
function pdRemoverLinha(indice){
  const estado=pdEstadoAtual();
  if(indice<0||indice>=estado.linhas.length)return;
  estado.linhas.splice(indice,1);
  pdGarantirLinhasVazias();
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
}
function pdLimparTabela(){
  if(!pdLinhasPreenchidas().length)return;
  const salvo=pdDiaSalvo(pdEstadoAtual().data);
  if(!confirm(salvo
    ?`Limpar as tabelas abertas (preventivas e corretivas)? Só o rascunho é apagado: a programação salva de ${pdDataBR(salvo.data)} continua no histórico e pode ser reaberta na lista de dias salvos.`
    :'Limpar as tabelas da programação do dia (preventivas e corretivas)? O rascunho salvo neste aparelho será apagado.'))return;
  pdEstadoAtual().linhas=[pdNovaLinha('','','','','preventiva'),pdNovaLinha('','','','','corretiva')];
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
}

// ---- Corretivas vindas da aba Anotações ----
// Cada anotação é uma corretiva do dia: a atividade é o texto da
// anotação; número da ordem, HH e técnico ele completa na mão aqui.
// Puxar de novo NÃO duplica: a linha guarda o id da anotação, então
// re-puxar só atualiza a atividade se a anotação foi editada e
// preserva ordem/HH/técnico já preenchidos.
function pdAnotacoesDoDia(dataISO){
  const alvo=pdDataBR(dataISO);
  return lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`)
    .filter(a=>a&&String(a.texto||'').trim()&&String(a.data||'').trim()===alvo);
}
// Anotacao ja esta na tabela? Por id vinculado ou corretiva digitada
// na mao com a mesma atividade. Ja puxada nao entra na selecao.
function pdAnotacaoJaNaTabela(a,estado){
  const texto=maiusculasTexto(String(a.texto||'').trim());
  return (estado||pdEstadoAtual()).linhas.some(l=>pdTipoLinha(l)==='corretiva'
    &&((l.anotacaoId!==null&&l.anotacaoId!==undefined&&String(l.anotacaoId)===String(a.id))
      ||((l.anotacaoId===null||l.anotacaoId===undefined)
        &&maiusculasTexto(String(l.atividade||'').trim())===texto)));
}
let pdAnotacoesPendentes=[];
function pdFecharSelecaoAnotacoes(){
  const modal=document.getElementById('pd-modal-anotacoes');
  if(modal)modal.remove();
  pdAnotacoesPendentes=[];
  document.removeEventListener('keydown',pdSelecaoAnotacoesEsc);
}
function pdSelecaoAnotacoesEsc(e){ if(e.key==='Escape')pdFecharSelecaoAnotacoes(); }
// Janela de selecao: lista compacta com checkbox (todas marcadas; ele
// desmarca as extras) e botoes Puxar selecionadas/Cancelar.
function pdAbrirSelecaoAnotacoes(anotacoes,rotuloOrigem){
  pdFecharSelecaoAnotacoes();
  // Sugeridas na ordem da fila priorizada (ele desmarca/reordena na mão).
  anotacoes=ordenarFilaPrioridade(anotacoes.filter(a=>!a.concluida),a=>anotacaoTagEfetiva(a)).concat(anotacoes.filter(a=>a.concluida));
  pdAnotacoesPendentes=anotacoes;
  const modal=document.createElement('div');
  modal.id='pd-modal-anotacoes';
  modal.className='modal pd-modal-anotacoes';
  modal.style.display='flex';
  modal.innerHTML=`<div class="modal-content pd-selecao-conteudo" role="dialog" aria-modal="true" aria-label="Selecionar anotações">
    <div class="pd-selecao-topo"><h3><i class="fas fa-note-sticky"></i> Puxar das Anotações</h3>
    <button type="button" class="om-icon-btn" title="Fechar" onclick="pdFecharSelecaoAnotacoes()"><i class="fas fa-xmark"></i></button></div>
    <p class="pd-selecao-origem">${escapeHtml(rotuloOrigem)} Desmarque as que não entram na programação deste dia.</p>
    <div class="pd-selecao-lista">${anotacoes.map((a,i)=>`
      <label class="pd-selecao-item">
        <input type="checkbox" class="pd-selecao-check" data-indice="${i}" checked>
        <span class="pd-selecao-texto">${etiquetaPrioridadeHTML(a,eqDaTag(anotacaoTagEfetiva(a)))} ${escapeHtml(maiusculasTexto(String(a.texto||'').trim()))}</span>
        <small>${escapeHtml(String(a.data||''))}${a.hora?' · '+escapeHtml(String(a.hora)):''}</small>
      </label>`).join('')}</div>
    <div class="modal-actions pd-selecao-acoes">
      <button type="button" class="btn btn-secondary" onclick="pdFecharSelecaoAnotacoes()">Cancelar</button>
      <button type="button" class="btn btn-primary" onclick="pdConfirmarSelecaoAnotacoes()">Puxar selecionadas</button>
    </div>
  </div>`;
  modal.addEventListener('click',e=>{ if(e.target===modal)pdFecharSelecaoAnotacoes(); });
  document.body.appendChild(modal);
  document.addEventListener('keydown',pdSelecaoAnotacoesEsc);
}
function pdConfirmarSelecaoAnotacoes(){
  const marcadas=[...document.querySelectorAll('#pd-modal-anotacoes .pd-selecao-check:checked')]
    .map(el=>pdAnotacoesPendentes[Number(el.dataset.indice)]).filter(Boolean);
  if(!marcadas.length){alert('Nenhuma anotação marcada. Marque pelo menos uma ou clique em Cancelar.');return;}
  pdFecharSelecaoAnotacoes();
  pdAplicarAnotacoes(marcadas);
}
function pdAplicarAnotacoes(anotacoes){
  anotacoes=ordenarFilaPrioridade(anotacoes,a=>anotacaoTagEfetiva(a));
  const estado=pdEstadoAtual();
  let novas=0,atualizadas=0,jaEstavam=0;
  anotacoes.forEach(a=>{
    const texto=maiusculasTexto(String(a.texto||'').trim());
    let linha=estado.linhas.find(l=>pdTipoLinha(l)==='corretiva'
      &&l.anotacaoId!==null&&l.anotacaoId!==undefined
      &&String(l.anotacaoId)===String(a.id));
    if(!linha){
      // Corretiva digitada na mao com a mesma atividade: vincula em vez
      // de duplicar, preservando ordem/HH/tecnico ja preenchidos.
      linha=estado.linhas.find(l=>pdTipoLinha(l)==='corretiva'
        &&(l.anotacaoId===null||l.anotacaoId===undefined)
        &&maiusculasTexto(String(l.atividade||'').trim())===texto);
      if(linha)linha.anotacaoId=a.id;
    }
    if(linha){
      if(maiusculasTexto(String(linha.atividade||'').trim())!==texto){
        linha.atividade=texto;atualizadas++;
      }else jaEstavam++;
    }else{
      estado.linhas.push(pdNovaLinha('',texto,'','','corretiva',a.id));
      novas++;
    }
  });
  // Linha corretiva vazia de enfeite sai quando ja ha corretiva de verdade.
  if(pdLinhasDoTipo('corretiva').length)
    estado.linhas=estado.linhas.filter(l=>pdLinhaPreenchida(l)||pdTipoLinha(l)!=='corretiva');
  pdGarantirLinhasVazias();
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
  alert(novas||atualizadas
    ?`Corretivas puxadas das Anotações: ${novas} nova(s)${atualizadas?`, ${atualizadas} com atividade atualizada`:''}${jaEstavam?`, ${jaEstavam} já estava(m) na tabela`:''}. Complete número da ordem, HH e técnico de cada uma.`
    :`As ${jaEstavam} anotação(ões) selecionadas já estavam na tabela Corretivas — nada foi duplicado.`);
  return true;
}
function pdPuxarAnotacoes(){
  const estado=pdEstadoAtual();
  let anotacoes=pdAnotacoesDoDia(estado.data);
  let rotuloOrigem=`Anotações de ${pdDataBR(estado.data)} ainda não puxadas.`;
  if(!anotacoes.length){
    const todas=lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`)
      .filter(a=>a&&String(a.texto||'').trim());
    if(!todas.length){
      alert('Não há anotações na aba Anotações para puxar. Escreva as corretivas lá (uma anotação por corretiva) e clique em Puxar das Anotações.');
      return false;
    }
    anotacoes=todas;
    rotuloOrigem=`Não achei anotação com a data de ${pdDataBR(estado.data)}; estas são todas as anotações da aba.`;
  }
  const pendentes=anotacoes.filter(a=>!pdAnotacaoJaNaTabela(a,estado));
  if(!pendentes.length){
    alert(`As anotações deste dia já estavam na tabela Corretivas — nada foi duplicado.`);
    return false;
  }
  pdAbrirSelecaoAnotacoes(pendentes,rotuloOrigem);
  return true;
}
// ---- Leitura do Excel/colado: ordem + atividade (+ HH/técnico) ----
// Cabeçalhos comuns são reconhecidos sem acento/caixa, em qualquer posição.
// HH e técnico vêm da planilha quando as colunas existem (digitar no Excel
// e subir é mais rápido); sem essas colunas, ele completa aqui no app.
function pdNormCabecalho(v){
  return normalizarTextoEq(String(v??'').replace(/[ºª°]/g,'o'))
    .replace(/[^a-z0-9]+/g,' ').trim();
}
function pdEhCabecalhoOrdem(v){
  const c=pdNormCabecalho(v);
  return ['ordem','os','om','numero','numero ordem','numero da ordem','numero os','numero da os',
    'ordem servico','ordem de servico','ordem manutencao','ordem de manutencao','cod ordem',
    'codigo ordem','n ordem','no ordem','num ordem','n da ordem','no da ordem',
    'numero de ordem','ordem numero','os numero','numero de os'].includes(c)
    ||/\bordem\b/.test(c)&&/\b(numero|num|cod|codigo|n|no)\b/.test(c);
}
function pdEhCabecalhoAtividade(v){
  const c=pdNormCabecalho(v);
  return ['atividade','descricao','servico','tarefa','trabalho','escopo','descricao atividade',
    'descricao da atividade','descricao servico','descricao do servico','atividade programada',
    'servico programado'].includes(c)
    ||/\b(atividade|descricao|servico)\b/.test(c)&&!/\b(ordem|hh|horas?|tecnico|responsavel|executante)\b/.test(c);
}
function pdEhCabecalhoHH(v){
  const c=pdNormCabecalho(v);
  return ['hh','h h','hora','horas','tempo','duracao','carga horaria',
    'hh prevista','hh previsto','hh programada','hh programado',
    'horas previstas','horas programadas','tempo previsto','tempo programado',
    'hh da atividade','horas da atividade'].includes(c)
    ||/^hh\b/.test(c)||/\b(horas?|tempo|duracao)\b/.test(c)&&/\b(previst|programad|atividade|servico)\w*/.test(c);
}
function pdEhCabecalhoTecnico(v){
  const c=pdNormCabecalho(v);
  return ['tecnico','tecnicos','responsavel','executante','executor','executores',
    'nome tecnico','nome do tecnico','tecnico responsavel','responsavel tecnico',
    'tecnico executante','nome responsavel','nome do responsavel'].includes(c)
    ||/\b(tecnico|tecnicos|executante|executor|executores)\b/.test(c)
    ||c==='responsavel'||/^responsavel\b/.test(c)&&!/\bordem\b/.test(c);
}
function pdEhCabecalhoTipo(v){
  const c=pdNormCabecalho(v);
  return ['tipo','tipo ordem','tipo da ordem','tipo manutencao','tipo de manutencao',
    'natureza','classe'].includes(c);
}
function pdCelulaTipo(v){ return pdTipoLinha(String(v??'')); }
function pdCelulaHH(v){
  if(v===null||v===undefined)return '';
  if(v instanceof Date&&!Number.isNaN(v.getTime())){
    // Célula de hora/duração do Excel (ex.: 2:30) chega como Date.
    const horas=v.getHours()+v.getMinutes()/60+v.getSeconds()/3600;
    return horas?pdHHTexto(horas):'';
  }
  if(typeof v==='number')return v?pdHHTexto(v):'';
  const texto=String(v).trim();
  if(!texto)return '';
  const n=pdHHNumero(texto.replace(/\s*h\s*$/i,''));
  return Number.isFinite(n)&&n>0?pdHHTexto(n):texto.toUpperCase();
}
function pdCelulaTexto(v){
  if(v===null||v===undefined)return '';
  if(typeof v==='number')return Number.isInteger(v)?String(v):String(v).replace('.',',');
  if(v instanceof Date&&!Number.isNaN(v.getTime()))return dataLocalISO(v);
  return maiusculasTexto(String(v).trim());
}
function pdExtrairLinhasMatriz(matriz){
  const linhas=(Array.isArray(matriz)?matriz:[])
    .map(l=>Array.isArray(l)?l:[l])
    .filter(l=>l.some(c=>String(c??'').trim()!==''));
  if(!linhas.length)return [];
  let colOrdem=-1,colAtividade=-1,colHH=-1,colTecnico=-1,colTipo=-1,inicio=0;
  for(let i=0;i<Math.min(linhas.length,15);i++){
    const co=linhas[i].findIndex(c=>pdEhCabecalhoOrdem(c));
    const ca=linhas[i].findIndex((c,j)=>j!==co&&pdEhCabecalhoAtividade(c));
    if(co>=0&&ca>=0){
      colOrdem=co;colAtividade=ca;inicio=i+1;
      colHH=linhas[i].findIndex((c,j)=>j!==co&&j!==ca&&pdEhCabecalhoHH(c));
      colTecnico=linhas[i].findIndex((c,j)=>j!==co&&j!==ca&&j!==colHH&&pdEhCabecalhoTecnico(c));
      colTipo=linhas[i].findIndex((c,j)=>j!==co&&j!==ca&&j!==colHH&&j!==colTecnico&&pdEhCabecalhoTipo(c));
      break;
    }
  }
  if(colOrdem<0){
    // Sem cabeçalho reconhecível: ordem e atividade nas duas primeiras
    // colunas com dados; a 3ª vira HH se os valores forem numéricos/de
    // tempo (senão, técnico) e a 4ª, técnico — formato colado do Excel.
    const largura=Math.max(...linhas.map(l=>l.length));
    const contagens=Array.from({length:largura},(_,j)=>
      linhas.filter(l=>String(l[j]??'').trim()!=='').length);
    const cols=contagens.map((n,j)=>[n,j]).filter(([n])=>n>0)
      .sort((a,b)=>a[1]-b[1]).map(([,j])=>j);
    if(cols.length<2)return [];
    [colOrdem,colAtividade]=cols;
    if(cols.length>=3){
      const valores=linhas.map(l=>l[cols[2]]).filter(v=>String(v??'').trim()!=='');
      const numericos=valores.filter(v=>Number.isFinite(pdHHNumero(
        typeof v==='number'?v:String(v).replace(/\s*h\s*$/i,'')))).length;
      if(valores.length&&numericos>=Math.ceil(valores.length/2)){
        colHH=cols[2];
        if(cols.length>=4)colTecnico=cols[3];
      }else colTecnico=cols[2];
    }
  }
  return linhas.slice(inicio).map(l=>({
      ordem:pdCelulaTexto(l[colOrdem]),
      atividade:pdCelulaTexto(l[colAtividade]),
      hh:colHH>=0?pdCelulaHH(l[colHH]):'',
      tecnico:colTecnico>=0?pdCelulaTexto(l[colTecnico]):'',
      tipo:colTipo>=0?pdCelulaTipo(l[colTipo]):'preventiva'
    }))
    .filter(l=>(l.ordem||l.atividade)
      &&!/^(subtotal|total)\b/.test(pdNormCabecalho(l.ordem))
      &&!/^(subtotal|total)\b/.test(pdNormCabecalho(l.atividade))
      &&!['PREVENTIVAS','CORRETIVAS','PREVENTIVA','CORRETIVA'].includes(l.ordem)
      &&!pdEhCabecalhoOrdem(l.ordem)
      &&!(pdEhCabecalhoOrdem(l.ordem)&&pdEhCabecalhoAtividade(l.atividade)));
}
// ---- Reimportar o Excel da semana baixado no fechamento ----
// Se o coordenador pedir a semana passada, o Excel baixado volta pelo
// mesmo botão de subir: ele tem coluna Data (Data | Ordem | Atividade |
// HH | Técnico, com título/resumo no topo e subtotal/total no meio), e
// cada dia é restaurado no histórico na data certa. O PDF da semana
// NÃO volta — ele é só para enviar/mostrar; quem guarda a semana para
// restaurar é o Excel. Arquivo de um dia só (sem coluna Data) continua
// entrando na tabela aberta, como sempre.
function pdEhCabecalhoData(v){
  const c=pdNormCabecalho(v);
  return ['data','dia','data programacao','data da programacao','data programada',
    'dia programacao','dia da programacao','dia programado'].includes(c)
    ||/^data\b/.test(c)&&!/\b(ordem|atividade|hh|horas?|tecnico|responsavel|executante)\b/.test(c);
}
function pdParseDataCelula(v){
  if(v instanceof Date&&!Number.isNaN(v.getTime()))return dataLocalISO(v);
  if(typeof v==='number'&&Number.isFinite(v)&&v>20000&&v<80000){
    // Data do Excel como número de série (dias desde 30/12/1899).
    const d=new Date(Date.UTC(1899,11,30)+Math.floor(v)*86400000);
    const iso=`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;
    return pdDataValidaISO(iso)?iso:'';
  }
  const texto=String(v??'').trim();
  if(!texto)return '';
  let m=texto.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m){
    const iso=`${m[1]}-${String(+m[2]).padStart(2,'0')}-${String(+m[3]).padStart(2,'0')}`;
    return pdDataValidaISO(iso)?iso:'';
  }
  // "SEGUNDA 22/12/2026", "22/12/2026", "22-12-26" etc.
  m=texto.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/);
  if(m){
    const ano=+m[3]<100?2000+ +m[3]:+m[3];
    const iso=`${ano}-${String(+m[2]).padStart(2,'0')}-${String(+m[1]).padStart(2,'0')}`;
    return pdDataValidaISO(iso)?iso:'';
  }
  m=texto.match(/\b(\d{2})(\d{2})(\d{4})\b/);
  if(m){
    const iso=`${m[3]}-${m[2]}-${m[1]}`;
    return pdDataValidaISO(iso)?iso:'';
  }
  return '';
}
function pdExtrairSemanaMatriz(matriz){
  const linhas=(Array.isArray(matriz)?matriz:[])
    .map(l=>Array.isArray(l)?l:[l])
    .filter(l=>l.some(c=>String(c??'').trim()!==''));
  if(!linhas.length)return null;
  let colData=-1,colOrdem=-1,colAtividade=-1,colHH=-1,colTecnico=-1,colTipo=-1,inicio=0;
  for(let i=0;i<Math.min(linhas.length,15);i++){
    const cd=linhas[i].findIndex(c=>pdEhCabecalhoData(c));
    if(cd<0)continue;
    const co=linhas[i].findIndex((c,j)=>j!==cd&&pdEhCabecalhoOrdem(c));
    const ca=linhas[i].findIndex((c,j)=>j!==cd&&j!==co&&pdEhCabecalhoAtividade(c));
    if(co<0||ca<0)continue;
    colData=cd;colOrdem=co;colAtividade=ca;inicio=i+1;
    colHH=linhas[i].findIndex((c,j)=>j!==cd&&j!==co&&j!==ca&&pdEhCabecalhoHH(c));
    colTecnico=linhas[i].findIndex((c,j)=>j!==cd&&j!==co&&j!==ca&&j!==colHH&&pdEhCabecalhoTecnico(c));
    colTipo=linhas[i].findIndex((c,j)=>j!==cd&&j!==co&&j!==ca&&j!==colHH&&j!==colTecnico&&pdEhCabecalhoTipo(c));
    break;
  }
  if(colData<0)return null;
  const porData=new Map();
  let ultimaData='',tipoSecao='preventiva';
  linhas.slice(inicio).forEach(l=>{
    const brutoData=l[colData];
    const ordem=pdCelulaTexto(l[colOrdem]);
    const atividade=pdCelulaTexto(l[colAtividade]);
    const rotuloData=pdNormCabecalho(brutoData);
    const rotuloOrdem=pdNormCabecalho(ordem);
    // Título/resumo já ficaram acima do cabeçalho; subtotal e total da
    // semana são só conferência — não viram linha de programação.
    if(/^subtotal\b/.test(rotuloData)||/^total\b/.test(rotuloData)
      ||/^subtotal\b/.test(rotuloOrdem)||/^total\b/.test(rotuloOrdem))return;
    // Linha de seção (PREVENTIVAS/CORRETIVAS) sem coluna Tipo: vale
    // para as linhas seguintes do mesmo dia.
    const rotuloSecao=[rotuloData,rotuloOrdem,pdNormCabecalho(atividade)]
      .find(r=>['preventivas','corretivas','preventiva','corretiva'].includes(r));
    if(rotuloSecao&&(!ordem||['PREVENTIVAS','CORRETIVAS'].includes(ordem))&&!pdParseDataCelula(brutoData)){
      tipoSecao=rotuloSecao.startsWith('corret')?'corretiva':'preventiva';
      return;
    }
    if(!ordem&&!atividade)return;
    if(pdEhCabecalhoOrdem(ordem)&&pdEhCabecalhoAtividade(atividade))return;
    let data=pdParseDataCelula(brutoData);
    if(!data){
      // Célula de data mesclada/em branco nas linhas seguintes do mesmo
      // dia: vale a última data lida. Data escrita e inválida, não.
      if(String(brutoData??'').trim()!=='')return;
      data=ultimaData;
      if(!data)return;
    }
    ultimaData=data;
    if(!porData.has(data))porData.set(data,[]);
    porData.get(data).push({ordem,atividade,
      hh:colHH>=0?pdCelulaHH(l[colHH]):'',
      tecnico:colTecnico>=0?pdCelulaTexto(l[colTecnico]):'',
      tipo:colTipo>=0?pdCelulaTipo(l[colTipo]):tipoSecao});
  });
  const dias=[...porData.entries()]
    .sort((a,b)=>a[0].localeCompare(b[0]))
    .map(([data,linhasDia])=>({data,linhas:linhasDia}));
  if(!dias.length)return null;
  return {dias,totalLinhas:dias.reduce((t,d)=>t+d.linhas.length,0)};
}
function pdAplicarImportacaoSemana(semana,origem){
  if(!semana||!Array.isArray(semana.dias)||!semana.dias.length)return false;
  // Alteração pendente do dia aberto é gravada antes, como ao trocar de
  // dia: restaurar a semana não joga fora o que foi digitado.
  if(!pdProtegerAlteracoesAntesDeTrocar())return false;
  const historico=pdHistoricoAtual();
  const novos=[],conflitos=[],iguais=[];
  semana.dias.forEach(d=>{
    const existente=historico.dias[d.data];
    if(!existente)novos.push(d);
    else if(JSON.stringify(pdLinhasComparaveis(existente.linhas))
      ===JSON.stringify(pdLinhasComparaveis(d.linhas)))iguais.push(d);
    else conflitos.push(d);
  });
  let substituir=false;
  if(conflitos.length){
    const lista=conflitos.map(d=>`${pdDataBR(d.data)} (${d.linhas.length} linha(s) no arquivo)`).join('\n');
    substituir=confirm(`Este arquivo é uma semana já baixada, com ${semana.dias.length} dia(s) e ${semana.totalLinhas} linha(s).\n\nEstes dia(s) já existem no histórico com conteúdo diferente:\n\n${lista}\n\nOK = substituir esses dia(s) pelo conteúdo do arquivo.\nCancelar = importar só os dias que faltam e manter os já salvos como estão.\n\nDias de outras datas não são mexidos.`);
  }
  const paraGravar=semana.dias.filter(d=>novos.includes(d)||(substituir&&conflitos.includes(d)));
  if(paraGravar.length){
    const copiaAnterior=JSON.parse(JSON.stringify(historico));
    const agora=new Date().toISOString();
    paraGravar.forEach(d=>{
      historico.dias[d.data]={data:d.data,
        linhas:d.linhas.map(l=>pdCopiarLinha(l)),
        atualizadaEm:agora,salvaEm:agora};
    });
    if(!pdSalvarHistoricoLocal()){
      pdHistorico=copiaAnterior;
      pdUsuarioHistorico=usuarioAtual;
      alert('Não consegui restaurar a semana neste aparelho. Confira o espaço do navegador e tente de novo — nada foi alterado no histórico.');
      renderizarProgramacaoDia();
      return false;
    }
  }
  // Abre o primeiro dia do arquivo para conferir na hora; o resto fica
  // na lista de Dias salvos, nas datas certas.
  pdCarregarData(semana.dias[0].data);
  const atualizados=substituir?conflitos.length:0;
  const mantidos=iguais.length+(substituir?0:conflitos.length);
  alert(paraGravar.length
    ?`Semana restaurada de ${origem}: ${paraGravar.length} dia(s) gravado(s) no histórico (${novos.length} novo(s)${atualizados?` e ${atualizados} atualizado(s)`:''}), ${semana.totalLinhas} linha(s) no arquivo${mantidos?`; ${mantidos} dia(s) já salvo(s) mantido(s) como estava(m)`:''}. Dias de outras datas não foram mexidos. Abri ${pdDataBR(semana.dias[0].data)}; os outros dias estão na lista Dias salvos.`
    :`Nenhum dia novo para restaurar de ${origem}: os ${semana.dias.length} dia(s) do arquivo já estavam no histórico e foram mantidos como estavam. Abri ${pdDataBR(semana.dias[0].data)} para conferir.`);
  return true;
}
function pdMatrizColada(texto){
  return String(texto||'').split(/\r?\n/).map(linha=>{
    const limpa=linha.trim();
    if(!limpa)return [];
    if(/[\t;|]/.test(limpa))return limpa.split(/\t|;|\|/).map(c=>c.trim());
    if(/\s{2,}/.test(limpa))return limpa.split(/\s{2,}/).map(c=>c.trim());
    const m=limpa.match(/^(\S+)\s*[-–—:]\s*(.+)$/);
    return m?[m[1],m[2]]:[limpa];
  }).filter(l=>l.length);
}
function pdExtrairLinhasColadas(texto){
  return pdExtrairLinhasMatriz(pdMatrizColada(texto));
}
function pdAplicarImportacao(novas,origem){
  if(!novas.length){
    alert('Não achei número da ordem e atividade para importar. Confira se a planilha tem essas duas colunas (HH e técnico são opcionais: se vierem na planilha, entram junto; senão você preenche aqui).');
    return false;
  }
  // Excel do ERP = preventivas: substitui SÓ a tabela Preventivas e
  // preserva as Corretivas já montadas. Arquivo com coluna Tipo e
  // corretivas dentro (o Excel do dia baixado) substitui as duas.
  const temCorretiva=novas.some(n=>pdTipoLinha(n)==='corretiva');
  const atuaisPrev=pdLinhasDoTipo('preventiva');
  const atuaisCorr=pdLinhasDoTipo('corretiva');
  const atuais=temCorretiva?pdLinhasPreenchidas():atuaisPrev;
  if(atuais.length&&!confirm(temCorretiva
    ?`Substituir as tabelas Preventivas e Corretivas por ${novas.length} linha(s) de ${origem}?

O HH e o técnico já preenchidos são mantidos nas ordens com o mesmo número e tipo.`
    :`Substituir a tabela Preventivas por ${novas.length} linha(s) de ${origem}?

As Corretivas já montadas ficam como estão. O HH e o técnico já preenchidos são mantidos nas ordens com o mesmo número.`))return false;
  // HH/técnico da planilha entram; célula vazia na planilha preserva o
  // que já estava preenchido no app para a ordem de mesmo número/tipo.
  const fila=new Map();
  pdLinhasPreenchidas().forEach(l=>{
    const chave=pdTipoLinha(l)+'|'+normalizarTextoEq(l.ordem);
    if(!fila.has(chave))fila.set(chave,[]);
    fila.get(chave).push(l);
  });
  const importadas=novas.map(n=>{
    const tipo=pdTipoLinha(n);
    const anteriores=fila.get(tipo+'|'+normalizarTextoEq(n.ordem))||[];
    const anterior=anteriores.shift();
    return pdNovaLinha(n.ordem,n.atividade,
      String(n.hh||'').trim()?n.hh:(anterior?anterior.hh:''),
      String(n.tecnico||'').trim()?n.tecnico:(anterior?anterior.tecnico:''),
      tipo,anterior?anterior.anotacaoId:null);
  });
  pdEstadoAtual().linhas=temCorretiva
    ?importadas
    :[...importadas,...atuaisCorr.map(pdCopiarLinha)];
  pdGarantirLinhasVazias();
  salvarProgramacaoDia();
  renderizarProgramacaoDia();
  const comHH=novas.filter(n=>String(n.hh||'').trim()).length;
  const comTecnico=novas.filter(n=>String(n.tecnico||'').trim()).length;
  const qtdPrev=importadas.filter(l=>pdTipoLinha(l)==='preventiva').length;
  const qtdCorr=importadas.length-qtdPrev;
  alert(`${novas.length} linha(s) importada(s) de ${origem} (${qtdPrev} preventiva(s)${qtdCorr?` e ${qtdCorr} corretiva(s)`:''}; ${comHH} com HH e ${comTecnico} com técnico da planilha)${temCorretiva?'':'. As Corretivas já montadas foram mantidas'}. Confira e complete o que faltar nas tabelas.`);
  return true;
}
function pdImportarArquivo(event){
  const file=event.target.files&&event.target.files[0];
  event.target.value='';
  if(!file)return;
  const nome=file.name.toLowerCase();
  if(nome.endsWith('.csv')){
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const matriz=impParseCSV(reader.result);
        // Com coluna Data é a semana baixada: restaura os dias no
        // histórico. Sem Data, é o arquivo de um dia só, como sempre.
        const semana=pdExtrairSemanaMatriz(matriz);
        if(semana)pdAplicarImportacaoSemana(semana,'CSV');
        else pdAplicarImportacao(pdExtrairLinhasMatriz(matriz),'CSV');
      }
      catch(e){alert('Não consegui ler o CSV: '+e.message);}
    };
    reader.readAsText(file,'UTF-8');
    return;
  }
  if(nome.endsWith('.xlsx')||nome.endsWith('.xls')){
    if(typeof XLSX==='undefined'){
      alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const wb=XLSX.read(new Uint8Array(reader.result),{type:'array',cellDates:true});
        let melhor=[],melhorSemana=null;
        wb.SheetNames.forEach(nomeAba=>{
          const matriz=XLSX.utils.sheet_to_json(wb.Sheets[nomeAba],{header:1,defval:'',raw:true});
          // Com coluna Data é o Excel da semana baixado no fechamento:
          // restaura cada dia no histórico, na data certa. Sem Data, é
          // o arquivo de um dia só e entra na tabela aberta, como sempre.
          const semana=pdExtrairSemanaMatriz(matriz);
          if(semana&&(!melhorSemana||semana.totalLinhas>melhorSemana.totalLinhas))melhorSemana=semana;
          const extraidas=pdExtrairLinhasMatriz(matriz);
          if(extraidas.length>melhor.length)melhor=extraidas;
        });
        if(melhorSemana)pdAplicarImportacaoSemana(melhorSemana,'Excel');
        else pdAplicarImportacao(melhor,'Excel');
      }catch(e){alert('Não consegui ler a planilha: '+e.message);}
    };
    reader.readAsArrayBuffer(file);
    return;
  }
  alert('Formato não aceito. Suba o Excel exportado do sistema (.xlsx) ou um .csv.');
}
// Colar colunas em janela suspensa grande (22/12/2026): o menu
// Arquivo fica só com Subir Excel, Modelo e Colar colunas; a caixa
// de texto abre na frente da tela, espaçosa, com X/clique fora/Esc.
let pdColarEstado=null;
function teclaPdColar(event){ if(event.key==='Escape')pdFecharColarColunas(); }
function pdAbrirColarColunas(){
  const modal=document.getElementById('pd-colar-modal');
  if(!modal)return;
  pdColarEstado={overflowAnterior:document.body.style.overflow,elementoAnterior:document.activeElement};
  modal.hidden=false;
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',teclaPdColar);
  modal.onclick=event=>{if(event.target===modal)pdFecharColarColunas();};
  document.getElementById('pd-colar')?.focus({preventScroll:true});
}
function pdFecharColarColunas(){
  const modal=document.getElementById('pd-colar-modal');
  if(modal)modal.hidden=true;
  document.removeEventListener('keydown',teclaPdColar);
  if(pdColarEstado){
    document.body.style.overflow=pdColarEstado.overflowAnterior||'';
    const anterior=pdColarEstado.elementoAnterior;
    pdColarEstado=null;
    if(anterior&&document.contains(anterior)&&typeof anterior.focus==='function')anterior.focus({preventScroll:true});
  }
}
function pdImportarColado(){
  const area=document.getElementById('pd-colar');
  const matriz=pdMatrizColada(area?area.value:'');
  const semana=pdExtrairSemanaMatriz(matriz);
  const ok=semana
    ?pdAplicarImportacaoSemana(semana,'texto colado')
    :pdAplicarImportacao(pdExtrairLinhasMatriz(matriz),'texto colado');
  if(ok){ if(area)area.value=''; pdFecharColarColunas(); }
}
// ---- Saída NEUTRA para e-mail (sem marca do app) ----
function pdSecoesSaida(linhas){
  // Só existem as duas seções reais (Preventivas/Corretivas) — nada de
  // seção "outras atividades" zerada. Linha vazia não entra nem conta:
  // a numeração é sequencial só das linhas exibidas, por seção.
  return [['preventiva','Preventivas'],['corretiva','Corretivas']].map(([tipo,titulo])=>{
    const doTipo=(linhas||[]).filter(l=>pdLinhaPreenchida(l)&&pdTipoLinha(l)===tipo)
      .map((l,i)=>({...l,numero:i+1}));
    const subtotal=pdSomarHHLinhas(doTipo);
    return {tipo,titulo,linhas:doTipo,subtotalHH:subtotal,subtotalTexto:pdHHTexto(subtotal)};
  });
}
function pdDadosSaida(){
  const estado=pdEstadoAtual();
  const linhas=pdLinhasPreenchidas().map(l=>({
    ordem:maiusculasTexto(String(l.ordem||'').trim()),
    atividade:maiusculasTexto(String(l.atividade||'').trim()),
    hh:pdHHTexto(l.hh),
    tecnico:maiusculasTexto(String(l.tecnico||'').trim()),
    tipo:pdTipoLinha(l)
  }));
  const total=pdSomarHHLinhas(linhas.map(l=>({hh:l.hh})));
  return {dataISO:estado.data,dataBR:pdDataBR(estado.data),
    titulo:`Programação de Manutenção - ${pdDataBR(estado.data)}`,
    linhas,secoes:pdSecoesSaida(linhas),totalHH:total,totalTexto:pdHHTexto(total)};
}
function pdValidarSaida(){
  const dados=pdDadosSaida();
  if(!dados.linhas.length){
    alert('As tabelas estão vazias. Importe o Excel das preventivas, puxe as corretivas das Anotações ou adicione as linhas antes de gerar o relatório.');
    return null;
  }
  const semHH=dados.linhas.filter(l=>!l.hh).length;
  const semTecnico=dados.linhas.filter(l=>!l.tecnico).length;
  if((semHH||semTecnico)&&!confirm(
    `Ainda há ${semHH} linha(s) sem HH e ${semTecnico} linha(s) sem técnico (preventivas + corretivas).\n\nGerar o relatório com as duas tabelas mesmo assim?`))return null;
  return dados;
}
function pdTabelaEmailHTML(dados,escuro){
  // escuro=true só na prévia da tela (fundo preto, pedido 22/12/2026);
  // a saída copiada/baixada usa o padrão claro neutro, sem mudança.
  // Visual profissional e neutro, como uma planilha bem montada, com as
  // DUAS tabelas juntas: Preventivas e Corretivas, subtotal de cada e
  // total geral. Tabela ÚNICA (sem tabela dentro de tabela): clientes
  // de e-mail do Android desmontam tabela aninhada e colam o texto
  // corrido. Todo o estilo vai inline em cada célula + atributos
  // antigos (border, bgcolor, width, align). Sem marca do app.
  const fonte="font-family:Calibri,Arial,Helvetica,sans-serif;";
  const borda=escuro?'#334155':'#c9d2de';
  const texto=escuro?'#e2e8f0':'#1f2937';
  const azul='#1e3a5f';
  const secaoFundo=escuro?'#1e293b':'#dbe5f1';
  const secaoTexto=escuro?'#dbeafe':'#1e3a5f';
  const subFundo=escuro?'#111827':'#eef2f7';
  const zebra=escuro?['#0b1220','#111827']:['#ffffff','#eef2f7'];
  const vazioTexto=escuro?'#94a3b8':'#64748b';
  const resumoTexto=escuro?'#c7d5e8':'#c7d5e8';
  const cel=`border:1px solid ${borda};padding:7px 10px;${fonte}font-size:13px;color:${texto};vertical-align:top;`;
  const cab=`border:1px solid ${azul};padding:8px 10px;${fonte}font-size:13px;font-weight:bold;color:#ffffff;background-color:${azul};text-align:left;`;
  const tituloCel=`${fonte}background-color:${azul};color:#ffffff;padding:12px 14px;border:1px solid ${azul};`;
  const secaoCel=`${fonte}background-color:${secaoFundo};color:${secaoTexto};padding:8px 10px;border:1px solid ${borda};font-size:13px;font-weight:bold;letter-spacing:.04em;`;
  const subCel=`${cel}background-color:${subFundo};font-weight:bold;`;
  const totalCel=`${cel}background-color:${secaoFundo};font-weight:bold;`;
  const linhaHTML=(l,i)=>{
    const fundo=zebra[i%2];
    return `<tr>`
      +`<td bgcolor="${fundo}" align="center" style="${cel}background-color:${fundo};text-align:center;white-space:nowrap;">${escapeHtml(l.numero??(i+1))}</td>`
      +`<td bgcolor="${fundo}" style="${cel}background-color:${fundo};font-weight:bold;white-space:nowrap;">${escapeHtml(l.ordem)}</td>`
      +`<td bgcolor="${fundo}" style="${cel}background-color:${fundo};">${escapeHtml(l.atividade)}</td>`
      +`<td bgcolor="${fundo}" align="right" style="${cel}background-color:${fundo};text-align:right;white-space:nowrap;">${escapeHtml(l.hh)}</td>`
      +`<td bgcolor="${fundo}" style="${cel}background-color:${fundo};">${escapeHtml(l.tecnico)}</td></tr>`;
  };
  const secaoHTML=secao=>{
    const corpo=secao.linhas.length
      ?secao.linhas.map(linhaHTML).join('')
      :`<tr><td colspan="5" bgcolor="${zebra[0]}" style="${cel}background-color:${zebra[0]};color:${vazioTexto};">Nenhuma ${secao.tipo} programada.</td></tr>`;
    return `<tr><td colspan="5" bgcolor="${secaoFundo}" style="${secaoCel}">${escapeHtml(secao.titulo.toUpperCase())} (${secao.linhas.length})</td></tr>`
      +`<tr><th bgcolor="${azul}" width="6%" align="center" style="${cab}text-align:center;">#</th><th bgcolor="${azul}" width="15%" style="${cab}">Ordem</th><th bgcolor="${azul}" style="${cab}">Atividade</th><th bgcolor="${azul}" width="10%" align="right" style="${cab}text-align:right;">HH</th><th bgcolor="${azul}" width="25%" style="${cab}">Técnico</th></tr>`
      +corpo
      +`<tr><td colspan="3" bgcolor="${subFundo}" style="${subCel}">Subtotal ${escapeHtml(secao.titulo)}</td>`
      +`<td bgcolor="${subFundo}" align="right" style="${subCel}text-align:right;">${escapeHtml(secao.subtotalTexto)}</td>`
      +`<td bgcolor="${subFundo}" style="${subCel}"></td></tr>`;
  };
  const [prev,corr]=dados.secoes;
  const resumo=`${prev.linhas.length} preventiva(s) &nbsp;·&nbsp; ${corr.linhas.length} corretiva(s) &nbsp;·&nbsp; HH total: ${escapeHtml(dados.totalTexto)}`;
  return `<table border="1" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid ${borda};width:100%;max-width:920px;${fonte}">`
    +`<colgroup><col style="width:6%"><col style="width:15%"><col><col style="width:10%"><col style="width:25%"></colgroup>`
    +`<tbody>`
    +`<tr><td colspan="5" bgcolor="${azul}" style="${tituloCel}font-size:17px;font-weight:bold;">${escapeHtml(dados.titulo)}</td></tr>`
    +`<tr><td colspan="5" bgcolor="${azul}" style="${tituloCel}border-top:none;padding-top:0;font-size:12px;color:${resumoTexto};">${resumo}</td></tr>`
    +dados.secoes.map(secaoHTML).join('')
    +`<tr><td colspan="3" bgcolor="${secaoFundo}" style="${totalCel}">Total geral</td>`
    +`<td bgcolor="${secaoFundo}" align="right" style="${totalCel}text-align:right;">${escapeHtml(dados.totalTexto)}</td>`
    +`<td bgcolor="${secaoFundo}" style="${totalCel}"></td></tr>`
    +`</tbody></table>`;
}
function pdAtualizarPrevia(){
  const previa=document.getElementById('pd-previa');
  if(!previa)return;
  const dados=pdDadosSaida();
  previa.innerHTML=dados.linhas.length
    ?pdTabelaEmailHTML(dados,true)
    :'<p class="pd-previa-vazia">Importe o Excel das preventivas e puxe as corretivas das Anotações para ver a prévia do relatório com as duas tabelas.</p>';
}
function pdTabelaEmailTexto(dados){
  const partes=[dados.titulo,''];
  dados.secoes.forEach(secao=>{
    partes.push(`${secao.titulo.toUpperCase()} (${secao.linhas.length})`);
    partes.push(['#','Ordem','Atividade','HH','Técnico'].join('\t'));
    if(secao.linhas.length)
      secao.linhas.forEach(l=>partes.push([l.numero,l.ordem,l.atividade,l.hh,l.tecnico].join('\t')));
    else partes.push(`Nenhuma ${secao.tipo} programada.`);
    partes.push([`Subtotal ${secao.titulo}`,'','',secao.subtotalTexto,''].join('\t'),'');
  });
  partes.push(['Total geral','','',dados.totalTexto,''].join('\t'));
  return partes.join('\n');
}
function pdCopiarSelecionandoPrevia(dados){
  // Caminho principal (Android/tablet): seleciona a tabela da prévia já
  // renderizada e manda o navegador copiar. Ele mesmo grava text/html
  // rico na área de transferência — é o que o cliente de e-mail entende
  // como tabela. ClipboardItem com text/html é recusado em vários
  // navegadores Android e caía no texto puro (um campo em frente ao
  // outro ao colar). Retorna true só se o navegador confirmou a cópia.
  const previa=document.getElementById('pd-previa');
  if(!previa||typeof document.execCommand!=='function')return false;
  // A prévia na tela é escura (fundo preto); para copiar, troca pela
  // tabela clara neutra de sempre e restaura a escura no fim — o que
  // cola no e-mail não muda.
  previa.innerHTML=pdTabelaEmailHTML(dados);
  const tabelaAtual=previa.querySelector('table');
  if(!tabelaAtual){ if(typeof pdAtualizarPrevia==='function')pdAtualizarPrevia(); return false; }
  const selecao=window.getSelection();
  if(!selecao)return false;
  const faixasAnteriores=[];
  for(let i=0;i<selecao.rangeCount;i++)faixasAnteriores.push(selecao.getRangeAt(i).cloneRange());
  const rolagem={x:window.scrollX||0,y:window.scrollY||0};
  try{
    const faixa=document.createRange();
    faixa.selectNode(tabelaAtual);
    selecao.removeAllRanges();
    selecao.addRange(faixa);
    return document.execCommand('copy')===true;
  }catch(e){
    return false;
  }finally{
    selecao.removeAllRanges();
    faixasAnteriores.forEach(f=>{try{selecao.addRange(f);}catch(e){}});
    if(typeof pdAtualizarPrevia==='function')pdAtualizarPrevia();
    if((window.scrollX||0)!==rolagem.x||(window.scrollY||0)!==rolagem.y)
      window.scrollTo(rolagem.x,rolagem.y);
  }
}
async function copiarProgramacaoDiaEmail(){
  const dados=pdValidarSaida();
  if(!dados)return;
  const html=pdTabelaEmailHTML(dados);
  const texto=pdTabelaEmailTexto(dados);
  // 1) Seleção da prévia + execCommand: HTML rico gerado pelo navegador.
  if(pdCopiarSelecionandoPrevia(dados)){
    alert('Tabela copiada. É só colar no corpo do e-mail — ela vai em forma de tabela.');
    return;
  }
  // 2) ClipboardItem text/html + text/plain (computador/Chrome desktop).
  try{
    if(navigator.clipboard&&typeof ClipboardItem!=='undefined'){
      const fragmento=`<!--StartFragment-->${html}<!--EndFragment-->`;
      await navigator.clipboard.write([new ClipboardItem({
        'text/html':new Blob([fragmento],{type:'text/html'}),
        'text/plain':new Blob([texto],{type:'text/plain'})
      })]);
      alert('Tabela copiada. É só colar no corpo do e-mail — ela vai em forma de tabela.');
      return;
    }
    throw new Error('sem ClipboardItem');
  }catch(e){/* cai para o texto puro abaixo */}
  // 3) Último recurso: texto puro, avisando que a formatação se perde.
  try{
    await navigator.clipboard.writeText(texto);
    alert('Neste aparelho só consegui copiar em texto puro: ao colar, a tabela pode perder a formatação. Se ficar desmontada no e-mail, use Baixar Excel ou Baixar PDF e anexe o arquivo.');
  }catch(e2){
    alert('Não consegui copiar automaticamente neste navegador. Use Baixar Excel ou Baixar PDF.');
  }
}
async function baixarProgramacaoDiaExcel(){
  const dados=pdValidarSaida();
  if(!dados)return;
  if(typeof XLSX==='undefined'){
    alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
    return;
  }
  // As DUAS tabelas juntas, com coluna Tipo (reimportando, cada linha
  // volta para a tabela certa), subtotal de cada e total geral.
  const [prev,corr]=dados.secoes;
  const linhas=[[dados.titulo],
    [`${prev.linhas.length} preventiva(s) · ${corr.linhas.length} corretiva(s) · HH total: ${dados.totalTexto}`],[],
    ['#','Tipo','Ordem','Atividade','HH','Técnico']];
  const tiposLinha=['titulo','resumo','vazia','cabecalho'];
  dados.secoes.forEach(secao=>{
    secao.linhas.forEach(l=>{
      linhas.push([l.numero,secao.titulo.slice(0,-1),l.ordem,l.atividade,
        l.hh?Number(l.hh.replace(',','.')):'',l.tecnico]);
      tiposLinha.push('dado');
    });
    linhas.push([`Subtotal ${secao.titulo}`,'','','',
      Number(secao.subtotalTexto.replace(',','.'))||0,'']);
    tiposLinha.push('subtotal');
  });
  linhas.push(['Total geral','','','',Number(dados.totalTexto.replace(',','.'))||0,'']);
  tiposLinha.push('total');
  const wb=XLSX.utils.book_new();
  wb.Props={Title:dados.titulo,Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
  const ws=XLSX.utils.aoa_to_sheet(linhas);
  ws['!cols']=[{wch:6},{wch:16},{wch:18},{wch:58},{wch:10},{wch:30}];
  ws['!rows']=[{hpt:24},{hpt:16},{hpt:6},{hpt:20}];
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:5}},{s:{r:1,c:0},e:{r:1,c:5}}];
  ws['!autofilter']={ref:`A4:F${linhas.length-1}`};
  ws['!freeze']={xSplit:0,ySplit:4,topLeftCell:'A5',activePane:'bottomLeft',state:'frozen'};
  ws['!sheetViews']=[{showGridLines:false}];
  ws['!printTitleRows']='1:4';
  ws.pageSetup={orientation:'portrait',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
  ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
  const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
  let zebra=0;
  tiposLinha.forEach((tipoLinha,i)=>{
    const r=i+1;
    ['A','B','C','D','E','F'].forEach(col=>{
      const celula=ws[col+r];if(!celula)return;
      if(tipoLinha==='titulo')celula.s={font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'}};
      else if(tipoLinha==='resumo')celula.s={font:{name:'Calibri',sz:11,color:{rgb:'44546A'}},alignment:{vertical:'center'}};
      else if(tipoLinha==='cabecalho')celula.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center',horizontal:col==='A'?'center':'left'},border:borda};
      else if(tipoLinha==='dado'){
        const fundo=zebra%2?'EEF2F7':'FFFFFF';
        celula.s={font:{name:'Calibri',sz:11,bold:col==='C',color:{rgb:'1F2937'}},
          fill:{fgColor:{rgb:fundo}},border:borda,
          alignment:{vertical:'center',wrapText:col==='D',horizontal:col==='E'?'right':(col==='A'?'center':'left')}};
      }else{
        celula.s={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'1F2937'}},
          fill:{fgColor:{rgb:tipoLinha==='subtotal'?'EEF2F7':'DBE5F1'}},border:borda,
          alignment:{vertical:'center',horizontal:col==='E'?'right':'left'}};
      }
    });
    if(tipoLinha==='dado')zebra++;
    if(ws['E'+r]&&tipoLinha!=='cabecalho')ws['E'+r].z='0,00';
  });
  XLSX.utils.book_append_sheet(wb,ws,'Programação');
  await salvarPlanilhaApp(wb,`programacao-manutencao-${dados.dataISO}.xlsx`);
}
async function baixarProgramacaoDiaModelo(){
  // Planilha modelo NEUTRA (sem marca) para preencher no Excel — inclusive
  // HH e técnico, que é mais rápido digitar lá — e subir de volta nesta
  // tela (tabela Preventivas). Mesmo visual simples da saída: cabeçalho
  // azul-marinho, colunas Nº da Ordem | Atividade | HH | Técnico | Tipo
  // e exemplos genéricos.
  if(typeof XLSX==='undefined'){
    alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
    return;
  }
  const exemplos=[
    ['100001','TROCAR ROLAMENTO DO MOTOR',2.5,'JOÃO SILVA','Preventiva'],
    ['100002','INSPECIONAR CORREIAS DO TRANSPORTADOR',1,'MARIA SOUZA','Preventiva'],
    ['100003','LUBRIFICAR REDUTOR',4,'PEDRO ALVES','Preventiva']
  ];
  const linhas=[['Nº da Ordem','Atividade','HH','Técnico','Tipo'],...exemplos];
  // Linhas em branco já formatadas para continuar preenchendo abaixo.
  for(let i=0;i<12;i++)linhas.push(['','','','','']);
  const wb=XLSX.utils.book_new();
  wb.Props={Title:'Programação de Manutenção - Modelo',Subject:'',Author:'',Creator:'',Company:'',Keywords:'',Category:''};
  const ws=XLSX.utils.aoa_to_sheet(linhas);
  ws['!cols']=[{wch:18},{wch:62},{wch:10},{wch:30},{wch:14}];
  ws['!rows']=[{hpt:22}];
  ws['!autofilter']={ref:`A1:E${linhas.length}`};
  ws['!freeze']={xSplit:0,ySplit:1,topLeftCell:'A2',activePane:'bottomLeft',state:'frozen'};
  ws['!sheetViews']=[{showGridLines:false}];
  ws['!printTitleRows']='1:1';
  ws.pageSetup={orientation:'portrait',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
  ws.sheetProperties={pageSetUpPr:{fitToPage:true}};
  const borda={top:{style:'thin',color:{rgb:'C9D2DE'}},bottom:{style:'thin',color:{rgb:'C9D2DE'}},left:{style:'thin',color:{rgb:'C9D2DE'}},right:{style:'thin',color:{rgb:'C9D2DE'}}};
  const estiloCab={font:{name:'Calibri',sz:11,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'},border:{top:{style:'thin',color:{rgb:'1E3A5F'}},bottom:{style:'thin',color:{rgb:'1E3A5F'}},left:{style:'thin',color:{rgb:'1E3A5F'}},right:{style:'thin',color:{rgb:'1E3A5F'}}}};
  ['A1','B1','C1','D1','E1'].forEach(ref=>{if(ws[ref])ws[ref].s=estiloCab;});
  for(let i=0;i<linhas.length-1;i++){
    const r=2+i,fundo=i%2?'EEF2F7':'FFFFFF';
    ['A','B','C','D','E'].forEach(col=>{
      const ref=col+r;
      if(!ws[ref])ws[ref]={t:'s',v:''};
      ws[ref].s={font:{name:'Calibri',sz:11,bold:col==='A',color:{rgb:'1F2937'}},
        fill:{fgColor:{rgb:fundo}},border:borda,
        alignment:{vertical:'center',wrapText:col==='B',horizontal:col==='C'?'right':'left'}};
    });
    if(ws['C'+r])ws['C'+r].z='0,00';
  }
  XLSX.utils.book_append_sheet(wb,ws,'Programação');
  const instrucoes=[
    ['Programação de Manutenção - Modelo'],
    [''],
    ['Como usar: preencha uma linha por ordem na aba Programação, com Nº da Ordem, Atividade, HH, Técnico e Tipo (Preventiva ou Corretiva). Este modelo é o das preventivas do ERP; as corretivas do dia vêm da aba Anotações do app, pelo botão Puxar das Anotações.'],
    ['Apague ou substitua as 3 linhas de exemplo antes de subir a planilha.'],
    ['HH em horas decimais: 2,5 = 2h30; 1 = 1h; 0,75 = 45min.'],
    ['Não mude o nome das colunas. Depois de preencher, salve o arquivo e suba de volta em Subir Excel da programação: as linhas entram na tabela Preventivas (linha com Tipo Corretiva entra na tabela Corretivas), já com ordem, atividade, HH e técnico preenchidos.'],
    ['Se alguma linha ficar sem HH ou sem técnico, dá para completar depois na tela.']
  ];
  const wsInst=XLSX.utils.aoa_to_sheet(instrucoes);
  wsInst['!cols']=[{wch:118}];
  wsInst['!rows']=[{hpt:24},{hpt:8},{hpt:30},{hpt:30},{hpt:30},{hpt:45},{hpt:30}];
  wsInst['!sheetViews']=[{showGridLines:false}];
  if(wsInst.A1)wsInst.A1.s={font:{name:'Calibri',sz:15,bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'}},alignment:{vertical:'center'}};
  instrucoes.forEach((_,i)=>{
    const celula=wsInst['A'+(i+1)];
    if(celula&&i>1)celula.s={font:{name:'Calibri',sz:11,color:{rgb:'1F2937'}},alignment:{vertical:'center',wrapText:true}};
  });
  XLSX.utils.book_append_sheet(wb,wsInst,'Instruções');
  await salvarPlanilhaApp(wb,'programacao-manutencao-modelo.xlsx');
}
async function baixarProgramacaoDiaPDF(){
  const dados=pdValidarSaida();
  if(!dados)return;
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  doc.setProperties({title:dados.titulo,subject:'',author:'',keywords:'',creator:''});
  const marinho=[30,58,95];
  const [prev,corr]=dados.secoes;
  doc.setFillColor(...marinho);doc.rect(0,0,210,28,'F');
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(15);
  doc.text(dados.titulo,14,13);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(199,213,232);
  doc.text(`${prev.linhas.length} preventiva(s)  ·  ${corr.linhas.length} corretiva(s)  ·  HH total: ${dados.totalTexto}`,14,20.5);
  let y=33;
  dados.secoes.forEach(secao=>{
    if(y>245){doc.addPage();y=16;}
    doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(30,58,95);
    doc.text(`${secao.titulo} (${secao.linhas.length})`,14,y);
    const corpo=secao.linhas.length
      ?secao.linhas.map(l=>[l.numero,l.ordem,l.atividade,l.hh,l.tecnico])
      :[[{content:`Nenhuma ${secao.tipo} programada.`,colSpan:5,styles:{textColor:[100,116,139]}}]];
    doc.autoTable({startY:y+2.5,
      head:[['#','Ordem','Atividade','HH','Técnico']],
      body:[...corpo,
        [{content:`Subtotal ${secao.titulo}`,colSpan:3,styles:{fontStyle:'bold',fillColor:[238,242,247]}},
         {content:secao.subtotalTexto,styles:{fontStyle:'bold',halign:'right',fillColor:[238,242,247]}},
         {content:'',styles:{fillColor:[238,242,247]}}]],
      theme:'grid',
      styles:{font:'helvetica',fontSize:10,cellPadding:2.6,textColor:[31,41,55],lineColor:[201,210,222],valign:'middle'},
      headStyles:{fillColor:marinho,textColor:255,fontStyle:'bold'},
      alternateRowStyles:{fillColor:[238,242,247]},
      columnStyles:{0:{cellWidth:10,halign:'center'},1:{cellWidth:28,fontStyle:'bold'},3:{cellWidth:18,halign:'right'},4:{cellWidth:44}},
      margin:{left:14,right:14,top:16,bottom:16},
      didDrawPage:(d)=>{
        doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(120,130,145);
        doc.text(`Página ${d.pageNumber}`,196,290,{align:'right'});
      }});
    y=(doc.lastAutoTable?.finalY||y)+9;
  });
  if(y>282){doc.addPage();y=16;}
  doc.setFont('helvetica','bold');doc.setFontSize(11.5);doc.setTextColor(30,58,95);
  doc.text(`Total geral: ${dados.totalTexto} HH`,14,y);
  await salvarPdfApp(doc,`programacao-manutencao-${dados.dataISO}.pdf`);
}

// ==================== BACKUP COMPLETO ====================
function chaveBackupMeta(){return `pcm_backup_meta_${usuarioAtual}`;}
function lerBackupMeta(){try{return JSON.parse(localStorage.getItem(chaveBackupMeta())||'{}')||{};}catch(e){return {};}}
function salvarBackupMeta(m){try{localStorage.setItem(chaveBackupMeta(),JSON.stringify(m));return true;}catch(e){return false;}}
let backupSujoSuprimido=false;
// "Lembrar amanhã": a dispensa vale por usuário até a DATA de amanhã
// (horário local). No mesmo dia o banner não volta — nem trocando de
// tela, nem se novos dados forem marcados depois da dispensa. A cópia
// em memória cobre a sessão mesmo se a gravação no aparelho falhar ou
// outra gravação do meta passar por cima; a cópia gravada cobre
// fechar/reabrir o app. Amanhã, o lembrete configurado e o último
// backup voltam a mandar normalmente.
const backupBannerDispensadoSessao={};
function backupAmanhaDataISO(agora){
  const d=new Date(agora||Date.now());
  d.setDate(d.getDate()+1);
  return dataLocalISO(d);
}
function backupBannerAdiado(meta,agora,usuario){
  const instante=agora||Date.now();
  const hoje=dataLocalISO(new Date(instante));
  const sessao=backupBannerDispensadoSessao[usuario||usuarioAtual];
  if(sessao&&hoje<sessao)return true;
  if(meta&&meta.adiarAteData)return hoje<String(meta.adiarAteData);
  // Formato antigo: timestamp de quando o aviso pode voltar.
  if(meta&&meta.adiarAte){
    const t=new Date(meta.adiarAte).getTime();
    return Number.isFinite(t)&&t>instante;
  }
  return false;
}
function marcarDadosAlterados(origem, silencioso){
  if(!usuarioAtual||backupSujoSuprimido)return;
  const m=lerBackupMeta();
  m.dadosAlteradosEm=new Date().toISOString();
  if(origem)m.dadosAlteradosOrigem=origem;
  salvarBackupMeta(m);
  if(!silencioso)atualizarBackupUI();
}
// Detecta cadastro feito antes desta versão existir: equipamento/ordem
// criado ou atualizado depois do último backup também conta como dado novo.
function detectarDadosNovos(m){
  const limite=m.ultimoBackup?new Date(m.ultimoBackup).getTime():0;
  let maisNovo=0;
  [...lerEquipamentos(),...lerPlanos(),...lerOrdens(),...lerTecnicos(),...lerSobressalentes(),...lerMovEstoque(),...(typeof lerFMEA==='function'?lerFMEA():[]),...(typeof lerAnalises==='function'?lerAnalises():[]),lerProgramacaoConfig(),lerProgramacaoDia(),lerProgramacaoDiaHistorico(),...Object.values(lerProgramacaoDiaHistorico().dias)].forEach(x=>{
    [x&&x.atualizadaEm,x&&x.criadaEm].forEach(v=>{
      const t=v?new Date(v).getTime():0;
      if(Number.isFinite(t)&&t>maisNovo)maisNovo=t;
    });
  });
  if(maisNovo>limite&&(!m.dadosAlteradosEm||new Date(m.dadosAlteradosEm).getTime()<maisNovo)){
    m.dadosAlteradosEm=new Date(maisNovo).toISOString();
    salvarBackupMeta(m);
  }
  return !!m.dadosAlteradosEm&&(!m.ultimoBackup||new Date(m.dadosAlteradosEm).getTime()>=limite);
}
// Nome com dia E hora (pedido de Davidson, 26/12/2026): dois backups no
// mesmo dia não se sobrepõem — ex.: backup-pcm-2026-12-26-0118.json.
function nomeArquivoBackup(agora){
  const d=agora instanceof Date?agora:new Date(agora||Date.now());
  const p=n=>String(n).padStart(2,'0');
  return `backup-pcm-${dataLocalISO(d)}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}
// Pasta do backup lembrada neste aparelho (File System Access API):
// na primeira vez o app pergunta em qual pasta salvar e guarda o acesso
// (handle) no IndexedDB; nas próximas salva direto nela, sem cair em
// Downloads. Onde a API não existe (celular/tablet, Safari, Firefox),
// o backup continua baixando do jeito normal.
function backupSuportaPasta(){return typeof window!=='undefined'&&typeof window.showDirectoryPicker==='function';}
function backupIdb(){
  return new Promise((resolve,reject)=>{
    if(typeof indexedDB==='undefined'){reject(new Error('sem IndexedDB'));return;}
    const req=indexedDB.open('pcm-pro-arquivos',1);
    req.onupgradeneeded=()=>{req.result.createObjectStore('handles');};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
async function backupPastaGuardada(){
  try{
    const db=await backupIdb();
    return await new Promise((resolve,reject)=>{
      const req=db.transaction('handles','readonly').objectStore('handles').get(`pastaBackup_${usuarioAtual}`);
      req.onsuccess=()=>resolve(req.result||null);
      req.onerror=()=>reject(req.error);
    });
  }catch(e){return null;}
}
async function backupGuardarPasta(handle){
  try{
    const db=await backupIdb();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('handles','readwrite');
      tx.objectStore('handles').put(handle,`pastaBackup_${usuarioAtual}`);
      tx.oncomplete=()=>resolve(true);
      tx.onerror=()=>reject(tx.error);
    });
    return true;
  }catch(e){return false;}
}
async function backupPastaComPermissao(handle){
  if(!handle)return null;
  try{
    const opcoes={mode:'readwrite'};
    if(typeof handle.queryPermission==='function'&&(await handle.queryPermission(opcoes))==='granted')return handle;
    // Permissão expirou (comum ao reabrir o navegador): pede uma vez.
    if(typeof handle.requestPermission==='function'&&(await handle.requestPermission(opcoes))==='granted')return handle;
  }catch(e){}
  return null;
}
async function backupLimparPasta(){
  try{
    const db=await backupIdb();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('handles','readwrite');
      tx.objectStore('handles').delete(`pastaBackup_${usuarioAtual}`);
      tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error);
    });
  }catch(e){}
  atualizarPastaBackupUI();
}
// Pastas que o Chrome recusa ou que não servem de pasta lembrada
// (print de Davidson, 27/12/2026: "contém arquivos de sistema" ao
// escolher pasta protegida, duas vezes): raiz e pastas do sistema.
// O certo é uma subpasta própria, ex.: Documentos > PCM Pro, ou a
// Área de trabalho (Davidson testou em 27/12/2026: o Chrome aceita).
function pastaNomeBloqueado(nome){
  const n=String(nome||'').trim().toLowerCase();
  return !n||['downloads','download','documents','documentos','users','usuários','usuarios','windows','system32','program files','arquivos de programas','appdata','home','root','c:','d:'].includes(n);
}
// Instrução curta ANTES do seletor do sistema, em janela do app:
// o clique em "Escolher pasta" mantém o gesto do usuário para abrir
// o seletor. Cancelar aqui = baixar do jeito normal, sem perder nada.
function backupInstrucaoPasta(){
  return new Promise(resolve=>{
    const fundo=document.createElement('div');
    fundo.className='item-detalhe-modal';fundo.style.zIndex='3300';
    fundo.innerHTML=`<div class="item-detalhe-janela" style="max-width:480px"><div class="item-detalhe-topo"><h3>Pasta dos arquivos</h3></div><div class="item-detalhe-corpo"><p>Escolha a <strong>Área de trabalho</strong> ou crie/escolha uma <strong>subpasta própria</strong>, por exemplo <strong>Documentos &gt; PCM Pro</strong> (botão Nova pasta dentro do seletor).</p><p>Não escolha <strong>Downloads</strong>, <strong>Documentos</strong> direto nem a raiz do disco: o navegador recusa pasta de sistema.</p><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px"><button type="button" class="btn btn-outline-light" data-acao="cancelar">Baixar normal</button><button type="button" class="btn btn-primary" data-acao="escolher">Escolher pasta</button></div></div></div>`;
    const fechar=v=>{fundo.remove();resolve(v);};
    fundo.addEventListener('click',e=>{
      const b=e.target.closest('[data-acao]');
      if(b)fechar(b.dataset.acao==='escolher');
      else if(e.target===fundo)fechar(false);
    });
    document.body.appendChild(fundo);
  });
}
async function backupEscolherPasta(){
  if(!backupSuportaPasta())return null;
  if(!(await backupInstrucaoPasta()))return null;
  for(let tentativa=0;tentativa<2;tentativa++){
    try{
      // startIn documents: seletor abre em Documentos, não na última
      // pasta de sistema que o Chrome lembrava.
      const handle=await window.showDirectoryPicker({id:'pcm-pro-backup',mode:'readwrite',startIn:'documents'});
      if(!handle)return null;
      if(pastaNomeBloqueado(handle.name)){
        await backupLimparPasta();
        alert(`A pasta "${handle.name}" não pode ser a pasta dos arquivos. Escolha a Área de trabalho ou crie uma subpasta própria, ex.: Documentos > PCM Pro.`);
        continue;
      }
      await backupGuardarPasta(handle);
      return handle;
    }catch(e){
      // Cancelar/recusar no seletor não trava nada: quem chamou cai
      // no download normal e o arquivo não se perde.
      return null;
    }
  }
  return null;
}
// Botão do card Backup completo: escolher/trocar a pasta sem fazer backup.
async function escolherPastaBackup(){
  if(!usuarioAtual){alert('Entre no sistema para escolher a pasta dos arquivos.');return;}
  if(!backupSuportaPasta()){
    alert('Este aparelho não permite escolher pasta; os arquivos vão para Downloads. No computador (Chrome/Edge) dá para escolher.');
    return;
  }
  const handle=await backupEscolherPasta();
  if(handle){
    atualizarPastaBackupUI();
    alert(`Pasta definida: "${handle.name}".`);
  }
}
async function atualizarPastaBackupUI(){
  const el=document.getElementById('backup-pasta');
  if(!el)return;
  // Card sem texto explicativo (pedido de Davidson, 26/12/2026): só o
  // nome curto da pasta quando ela já foi escolhida.
  const handle=(backupSuportaPasta()&&usuarioAtual)?await backupPastaGuardada():null;
  el.textContent=handle?`Pasta: "${handle.name}"`:'';
  el.style.display=handle?'':'none';
}
// Nome sem sobrepor o anterior (pedido de Davidson, 26/12/2026): todo
// arquivo que baixa do app ganha dia e hora no nome — se o nome já traz
// a data completa, entra só a hora; o backup já nasce com dia e hora.
function nomeArquivoSemSobrepor(nomeBase,agora){
  const nome=String(nomeBase||'arquivo');
  if(/-\d{4}-\d{2}-\d{2}-\d{4}(\.[^.]+)?$/.test(nome))return nome;
  const d=agora instanceof Date?agora:new Date(agora||Date.now());
  const p=n=>String(n).padStart(2,'0');
  const carimbo=/\d{4}-\d{2}-\d{2}/.test(nome)
    ?`-${p(d.getHours())}${p(d.getMinutes())}`
    :`-${dataLocalISO(d)}-${p(d.getHours())}${p(d.getMinutes())}`;
  return /\.[^.]+$/.test(nome)?nome.replace(/(\.[^.]+)$/,`${carimbo}$1`):nome+carimbo;
}
// Função ÚNICA de salvar arquivo do app (backup e todos os downloads:
// planilhas, CSVs, PDFs, Word, .py, anexos): grava na pasta
// lembrada/escolhida (a mesma do backup); sem pasta, sem permissão ou
// cancelando a escolha, baixa do jeito normal. Nunca lança erro para
// quem chamou: importar/fechar semana/zerar seguem o fluxo com o
// arquivo baixado. Nome repetido na mesma pasta ganha sufixo -2, -3...
async function salvarArquivoApp(blob,nomeBase,opcoes){
  // Backup automático (antes de excluir/mesclar/zerar): NUNCA abre a
  // janela de escolher pasta no meio da ação — sem pasta lembrada com
  // permissão, baixa normal direto. Era isso que travava o Excluir
  // selecionados no espelho (endereço novo, sem pasta lembrada):
  // confirmava e ficava esperando na janela 'Pasta dos arquivos'.
  const semEscolherPasta=!!(opcoes&&opcoes.semEscolherPasta);
  const nomeComCarimbo=nomeArquivoSemSobrepor(nomeBase);
  if(backupSuportaPasta()){
    const guardada=await backupPastaGuardada();
    let pasta=await backupPastaComPermissao(guardada);
    if(guardada&&!pasta)await backupLimparPasta(); // permissão negada/pasta inválida: não insistir nela
    if(pasta&&pastaNomeBloqueado(pasta.name)){await backupLimparPasta();pasta=null;}
    if(!pasta&&!semEscolherPasta)pasta=await backupEscolherPasta();
    if(pasta){
      try{
        let nome=nomeComCarimbo;
        for(let i=2;;i++){
          try{await pasta.getFileHandle(nome,{create:false});}
          catch(e){break;}
          nome=/\.[^.]+$/.test(nomeComCarimbo)
            ?nomeComCarimbo.replace(/(\.[^.]+)$/,`-${i}$1`)
            :`${nomeComCarimbo}-${i}`;
        }
        const arquivo=await pasta.getFileHandle(nome,{create:true});
        const gravador=await arquivo.createWritable();
        await gravador.write(blob);
        await gravador.close();
        atualizarPastaBackupUI();
        return {nome,pasta:pasta.name,via:'pasta'};
      }catch(e){await backupLimparPasta();alert('A pasta lembrada não aceitou o arquivo e foi esquecida. O arquivo vai baixar do jeito normal, para Downloads.');/* cai no download normal abaixo */}
    }
  }
  const url=URL.createObjectURL(blob);const a=document.createElement('a');
  a.href=url;a.download=nomeComCarimbo;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
  return {nome:nomeComCarimbo,pasta:null,via:'download'};
}
// Compatibilidade: o backup usa a mesma função única.
async function salvarArquivoBackup(blob,nomeBase,opcoes){return salvarArquivoApp(blob,nomeBase,opcoes);}
// Planilha (SheetJS) e PDF (jsPDF) viram Blob e salvam pela função única.
async function salvarPlanilhaApp(wb,nomeBase){
  const dados=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  return salvarArquivoApp(new Blob([dados],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),nomeBase);
}
async function salvarPdfApp(doc,nomeBase){
  return salvarArquivoApp(doc.output('blob'),nomeBase);
}
function coletarDadosBackupAtual(){
  return {app:'pcm-4.0-dashboard',versao:1,usuario:usuarioAtual,geradoEm:new Date().toISOString(),
    equipamentos:lerEquipamentos(),
    planos:lerPlanos(),
    ordens:lerOrdens(),
    tecnicos:lerTecnicos(),
    sobressalentes:lerSobressalentes(),
    movimentacoesEstoque:lerMovEstoque(),
    programacao:lerProgramacaoConfig(),
    programacaoDia:lerProgramacaoDia(),
    programacaoDiaHistorico:lerProgramacaoDiaHistorico(),
    anotacoes:lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`),
    postits:lerPostIts(),
    historico:lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`),
    analises:lerAnalises(),
    fmea:lerFMEA(),
    codigoCorretiva:codigoCorretiva(),
    recomendacoesSegurancaPadrao:recomendacoesSegurancaPadrao(),
    assistenteSugestoesAtivo:assistenteSugestoesAtivo(),
    mapa52:(()=>{try{const m=JSON.parse(localStorage.getItem('pcmProMapa52')||'null');return m?dadosEmMaiusculas(m):null;}catch(e){return null;}})()};
}
async function fazerBackupCompleto(opcoes){
  if(!usuarioAtual){alert('Entre no sistema para fazer backup.');return false;}
  const dados=coletarDadosBackupAtual();
  const blob=new Blob([JSON.stringify(dados,null,2)],{type:'application/json;charset=utf-8;'});
  const salvo=await salvarArquivoBackup(blob,nomeArquivoBackup(),{semEscolherPasta:!!(opcoes&&opcoes.silencioso)});
  dados.arquivoBackup=salvo;
  const m=lerBackupMeta();m.ultimoBackup=new Date().toISOString();m.ultimoBackupArquivo=salvo.nome;m.ultimoBackupPasta=salvo.pasta||'';m.ultimoBackupOrigem=(opcoes&&opcoes.origem)||'manual';delete m.adiarAte;delete m.adiarAteData;delete m.lembretePopupAdiadoAte;delete m.lembretePopupDispensadoData;delete backupBannerDispensadoSessao[usuarioAtual];delete m.dadosAlteradosEm;delete m.dadosAlteradosOrigem;salvarBackupMeta(m);
  atualizarBackupUI();
  if(opcoes&&opcoes.silencioso)return dados;
  const onde=salvo.via==='pasta'
    ?`Salvo na pasta "${salvo.pasta}" como ${salvo.nome}.`
    :`Baixado como ${salvo.nome} (pasta de downloads deste aparelho).`;
  alert(`Backup gerado. ${onde}\n\nCom ${dados.equipamentos.length} equipamentos, ${dados.planos.length} planos, ${dados.ordens.length} ordens (com ${dados.ordens.reduce((t,o)=>t+anexosOrdem(o).length,0)} anexos de foto/desenho), ${dados.sobressalentes.length} itens do sistema (${dados.sobressalentes.filter(ehSobressalente).length} sobressalentes, com narrativa), ${dados.ordens.reduce((t,o)=>t+itensVinculadosOrdem(o).length,0)} itens vinculados nas ordens, ${dados.tecnicos.length} técnicos (${dados.tecnicos.filter(tecnicoAtivo).length} ativos), a HH disponível da programação semanal, o histórico da programação do dia (${Object.keys(dados.programacaoDiaHistorico.dias).length} dia(s) salvo(s)), ${dados.anotacoes.length} anotações, ${(dados.postits||[]).length} post-its, ${dados.historico.length} registros de histórico, ${dados.analises.length} análises PCM, ${dados.fmea.length} modo(s) de falha do FMEA, ${dados.ordens.filter(o=>o.retrabalhoConfirmacao).length} decisão(ões) de retrabalho (confirmado/descartado)${dados.mapa52?' e as colunas do Mapa 52 Semanas':''}.`);
  return dados;
}

// ==================== ZERAR APP PARA COMEÇAR ====================
// Para iniciar a rotina real (2027) sem dados de teste: o clique baixa o
// backup completo ANTES de qualquer confirmação; depois a janela suspensa
// exige digitar ZERAR para liberar o botão final. Cancelar não apaga nada.
// Zera tudo do usuário atual (cadastros inclusive, pois os dados novos
// sobem pelo Excel), mantém login/sessão e volta o período ao mês atual.
async function abrirZerarApp(){
  if(!usuarioAtual){alert('Entre no sistema para zerar o app.');return;}
  const backup=await fazerBackupCompleto({silencioso:true,origem:'automatico-zerar'});
  if(!backup)return;
  const corpo=`
    <div class="zerar-aviso">
      <p><strong>Backup completo salvo agora</strong> (${backup.arquivoBackup&&backup.arquivoBackup.via==='pasta'?`na pasta "${backup.arquivoBackup.pasta}" como `:''}${backup.arquivoBackup?backup.arquivoBackup.nome:''}). Guarde esse arquivo: é ele que permite voltar atrás.</p>
      <p>Zerar apaga <strong>tudo</strong> deste usuário neste aparelho: ordens, planos, equipamentos, técnicos, itens/sobressalentes e movimentações de estoque, programação semanal e do dia (com o histórico de dias salvos), análises PCM, FMEA dos equipamentos, indicadores/histórico, anotações, post-its e colunas do Mapa 52 Semanas.</p>
      <p>O login continua aberto e o período volta ao mês atual. Depois é só importar os dados atualizados pelo Excel em <strong>Importar e exportar planilha</strong>.</p>
      <label for="zerar-confirmacao"><strong>Para confirmar, digite ZERAR:</strong></label>
      <input type="text" id="zerar-confirmacao" class="form-control mt-2" autocomplete="off" autocapitalize="characters" placeholder="ZERAR" aria-label="Digite ZERAR para confirmar">
      <div class="zerar-acoes">
        <button type="button" class="btn btn-outline-light" onclick="fecharVisualizacaoRapida()">Cancelar</button>
        <button type="button" id="zerar-confirmar" class="btn btn-danger" disabled onclick="confirmarZerarApp()">Zerar tudo</button>
      </div>
    </div>`;
  abrirVisualizacaoRapida('Zerar app para começar','fa-trash-alt',corpo,'');
  const entrada=document.getElementById('zerar-confirmacao');
  const botao=document.getElementById('zerar-confirmar');
  if(entrada&&botao){
    entrada.addEventListener('input',()=>{botao.disabled=entrada.value.trim()!=='ZERAR';});
    entrada.addEventListener('keydown',e=>{if(e.key==='Enter'&&!botao.disabled)confirmarZerarApp();});
    entrada.focus({preventScroll:true});
  }
}
function confirmarZerarApp(){
  const entrada=document.getElementById('zerar-confirmacao');
  if(!usuarioAtual||!entrada||entrada.value.trim()!=='ZERAR')return false;
  const chaves=[
    chaveEquipamentos(),chavePlanos(),chaveOrdens(),chaveTecnicos(),
    chaveSobressalentes(),chaveMovEstoque(),chaveProgramacao(),chaveAnalises(),chaveFMEA(),chaveProgramacaoDia(),chaveProgramacaoDiaHistorico(),
    `pcm_anotacoes_${usuarioAtual}`,chavePostIts(),`historicoMetricas_${usuarioAtual}`
  ];
  backupSujoSuprimido=true;
  chaves.forEach(chave=>localStorage.removeItem(chave));
  pdEstado=null;pdUsuarioEstado='';pdHistorico=null;pdUsuarioHistorico='';
  localStorage.removeItem('pcmProMapa52');
  localStorage.removeItem(chaveCodigoCorretiva());
  localStorage.removeItem(chaveRecomendacoesSeguranca());
  localStorage.removeItem('pcm_alerta_vencidas_oculto');
  // Período volta ao padrão: mês atual. Login/sessão não são tocados.
  salvarPeriodoSelecionado({todos:false,meses:[periodoMesAtual()]});
  // Mantém o registro do backup recém-baixado e o intervalo escolhido,
  // sem aviso de dados novos sobre a base vazia.
  const meta=lerBackupMeta();
  delete meta.dadosAlteradosEm;delete meta.dadosAlteradosOrigem;delete meta.adiarAte;delete meta.adiarAteData;delete backupBannerDispensadoSessao[usuarioAtual];
  salvarBackupMeta(meta);
  backupSujoSuprimido=false;
  fecharVisualizacaoRapida();
  // Limpa campos do Mapa e redesenha todas as telas já vazias.
  if(typeof MAPA52_CAMPOS!=='undefined')MAPA52_CAMPOS.forEach(c=>{const el=document.getElementById('mapa52-'+c);if(el)el.value='';});
  if(typeof mapa52AtualizarContagens==='function')mapa52AtualizarContagens();
  if(typeof inicializarPeriodo==='function')inicializarPeriodo();
  ['renderizarEquipamentos','renderizarPlanos','renderizarOrdens','renderizarProgramacao','renderizarProgramacaoDia','renderizarTecnicos','renderizarSobressalentes','renderizarItensSistema','renderizarAnalises','carregarAnotacoes','renderizarPostIts','exibirHistorico','atualizarDashboard','atualizarBackupUI'].forEach(fn=>{
    if(typeof window[fn]==='function')window[fn]();
  });
  alert('App zerado. Pronto para importar os dados atualizados pelo Excel em Configurações e Importação → Subir planilha preenchida.');
  return true;
}
// ==================== LIMPEZA: ITENS SÓ CATÁLOGO (NÃO) ====================
// Do Excel só sobe Sobressalente = SIM. Quem já subiu a lista completa
// (milhares de itens só catálogo) limpa por aqui, com segurança: baixa o
// backup completo antes, pede confirmação e preserva SIM e também o não
// que tem movimentação de estoque ou vínculo em ordem/plano.
function codigosReferenciadosTextoPecas(texto){
  const codigos=new Set();
  String(texto||'').split(/\r?\n/).forEach(linha=>{
    const m=linha.trim().match(/^([A-Za-z0-9][A-Za-z0-9._\/-]*)/);
    if(m)codigos.add(normalizarTextoEq(m[1]));
  });
  return codigos;
}
function analisarLimpezaCatalogo(){
  const lista=lerSobressalentes();
  const movIds=new Set(), movCodigos=new Set();
  lerMovEstoque().forEach(m=>{
    if(m.pecaId)movIds.add(m.pecaId);
    if(m.codigo)movCodigos.add(normalizarTextoEq(m.codigo));
  });
  const ordemIds=new Set(), ordemCodigos=new Set();
  lerOrdens().forEach(o=>{
    (Array.isArray(o.itensVinculados)?o.itensVinculados:[]).forEach(i=>{
      if(i.itemId)ordemIds.add(i.itemId);
      if(i.codigo)ordemCodigos.add(normalizarTextoEq(i.codigo));
    });
    (Array.isArray(o.pecasBaixadas)?o.pecasBaixadas:[]).forEach(b=>{
      if(b.pecaId)ordemIds.add(b.pecaId);
      if(b.codigo)ordemCodigos.add(normalizarTextoEq(b.codigo));
    });
    if(o.estoqueBaixaRecusadaQtd&&typeof o.estoqueBaixaRecusadaQtd==='object')
      Object.keys(o.estoqueBaixaRecusadaQtd).forEach(k=>ordemCodigos.add(normalizarTextoEq(k)));
    codigosReferenciadosTextoPecas(o.materiais).forEach(c=>ordemCodigos.add(c));
  });
  const planoCodigos=new Set();
  lerPlanos().forEach(pl=>codigosReferenciadosTextoPecas(pl.pecasNecessarias).forEach(c=>planoCodigos.add(c)));
  const catalogo=lista.filter(p=>!ehSobressalente(p));
  const preservados=[], removiveis=[];
  let comMovimentacao=0, comVinculoOrdem=0, comVinculoPlano=0;
  catalogo.forEach(item=>{
    const codigo=normalizarTextoEq(item.codigo);
    const mov=movIds.has(item.id)||movCodigos.has(codigo);
    const ordem=ordemIds.has(item.id)||ordemCodigos.has(codigo);
    const plano=planoCodigos.has(codigo);
    if(mov)comMovimentacao++;
    if(ordem)comVinculoOrdem++;
    if(plano)comVinculoPlano++;
    if(mov||ordem||plano)preservados.push(item); else removiveis.push(item);
  });
  return {total:lista.length,sim:lista.length-catalogo.length,catalogo:catalogo.length,
    preservados,removiveis,comMovimentacao,comVinculoOrdem,comVinculoPlano};
}
function atualizarBotaoLimpezaCatalogo(){
  const botao=document.getElementById('btn-remover-catalogo');
  if(!botao||!usuarioAtual)return;
  const pagina=botao.closest('.page');
  if(pagina&&!pagina.classList.contains('active'))return;
  const a=analisarLimpezaCatalogo();
  botao.innerHTML=`<i class="fas fa-broom"></i> Remover itens só catálogo (não) — ${a.removiveis.length} removível(is) de ${a.catalogo} não`;
  botao.title=`Remove só os itens Sobressalente = não sem movimentação nem vínculo em ordem/plano (${a.removiveis.length} de ${a.catalogo}); preserva os ${a.sim} SIM e ${a.preservados.length} não com movimentação/vínculo. Baixa o backup completo antes.`;
}
async function abrirRemoverItensCatalogo(){
  if(!usuarioAtual){alert('Entre no sistema para remover os itens só catálogo.');return;}
  const a=analisarLimpezaCatalogo();
  if(!a.removiveis.length){
    alert(`Nada para remover: são ${a.sim} item(ns) SIM e ${a.catalogo} só catálogo (não)${a.preservados.length?`, e os ${a.preservados.length} não estão preservados por movimentação de estoque ou vínculo em ordem/plano`:''}.`);
    atualizarBotaoLimpezaCatalogo();
    return;
  }
  const motivos=[a.comMovimentacao?`${a.comMovimentacao} com movimentação de estoque`:'',
    a.comVinculoOrdem?`${a.comVinculoOrdem} com vínculo em ordem`:'',
    a.comVinculoPlano?`${a.comVinculoPlano} com vínculo em plano`:''].filter(Boolean).join(', ');
  if(!confirm(`Remover ${a.removiveis.length} item(ns) só catálogo (Sobressalente = não) sem movimentação nem vínculo?\n\nFicam no app: os ${a.sim} SIM e ${a.preservados.length} não preservado(s)${motivos?` (${motivos})`:''}.\n\nAntes de remover, o app baixa o backup completo (JSON) dos dados atuais. Guarde esse arquivo: é ele que permite voltar atrás.\n\nOK = baixar backup e remover\nCancelar = não remover`))return;
  const backup=await fazerBackupCompleto({silencioso:true,origem:'automatico-limpeza-catalogo'});
  if(!backup)return;
  // Reanalisa depois do backup: remove só o que continua removível agora.
  const agora=analisarLimpezaCatalogo();
  const ids=new Set(agora.removiveis.map(p=>p.id));
  if(!ids.size){alert('Nada foi removido: nenhum item só catálogo removível agora.');atualizarBotaoLimpezaCatalogo();return;}
  if(!salvarSobressalentes(lerSobressalentes().filter(p=>!ids.has(p.id)))){
    alert('Não consegui gravar a remoção (espaço do navegador?). Nada foi removido; confira e tente de novo.');
    return;
  }
  ['renderizarSobressalentes','renderizarItensSistema'].forEach(f=>{if(typeof window[f]==='function')window[f]();});
  atualizarBotaoLimpezaCatalogo();
  atualizarBackupUI();
  alert(`Removidos ${ids.size} item(ns) só catálogo (não). Ficaram ${agora.sim} SIM e ${agora.preservados.length} não preservado(s) por movimentação/vínculo. O backup completo de antes da remoção foi baixado — guarde esse arquivo.`);
}

// ==================== LIMPEZA: ITENS DUPLICADOS (MESMO CÓDIGO) ====================
// Duplicado já criado (ex.: código que perdeu zero à esquerda ao mover
// no Excel) se limpa mesclando no mesmo código: fica um cadastro só,
// completando campos vazios dos outros, sem somar estoque (duplicado de
// reimportação tem o mesmo estoque) e reapontando movimentações e
// vínculos de ordem para o cadastro que fica. Backup completo antes.
function analisarDuplicadosItens(){
  const grupos=new Map();
  lerSobressalentes().forEach(item=>{
    const k=chaveCodigoItem(item.codigo); if(!k)return;
    if(!grupos.has(k))grupos.set(k,[]);
    grupos.get(k).push(item);
  });
  const duplicados=[...grupos.values()].filter(g=>g.length>1);
  return {grupos:duplicados,codigos:duplicados.length,
    extras:duplicados.reduce((t,g)=>t+g.length-1,0),
    exemplos:duplicados.slice(0,5).map(g=>g.map(x=>x.codigo).join(' = '))};
}
function mesclarDuplicadosItens(){
  const lista=lerSobressalentes(), movs=lerMovEstoque(), ordens=lerOrdens();
  const movIds=new Set(movs.map(m=>m.pecaId).filter(Boolean));
  const ordemIds=new Set();
  ordens.forEach(o=>{(Array.isArray(o.itensVinculados)?o.itensVinculados:[]).forEach(i=>{if(i.itemId)ordemIds.add(i.itemId);});
    (Array.isArray(o.pecasBaixadas)?o.pecasBaixadas:[]).forEach(b=>{if(b.pecaId)ordemIds.add(b.pecaId);});});
  const completude=x=>['descricao','narrativa','marca','local','equipamentos','fornecedor','observacoes'].filter(k=>String(x[k]||'').trim()).length;
  const pontos=x=>(movIds.has(x.id)?4:0)+(ordemIds.has(x.id)?4:0)+(ehSobressalente(x)?2:0)+(numEstoque(x.estoque)>0?1:0)+completude(x)/10;
  const grupos=new Map();
  lista.forEach(item=>{const k=chaveCodigoItem(item.codigo); if(!k)return;
    if(!grupos.has(k))grupos.set(k,[]); grupos.get(k).push(item);});
  const remover=new Set(), reapontar=new Map(); let mesclados=0;
  grupos.forEach(g=>{
    if(g.length<2)return;
    const ordenado=g.slice().sort((a,b)=>pontos(b)-pontos(a)||String(a.criadaEm||'').localeCompare(String(b.criadaEm||'')));
    const fica=ordenado[0];
    ordenado.slice(1).forEach(dup=>{
      ['descricao','narrativa','marca','unidade','local','equipamentos','fornecedor','observacoes'].forEach(k=>{
        if(!String(fica[k]||'').trim()&&String(dup[k]||'').trim())fica[k]=dup[k];});
      if(!(numEstoque(fica.preco)>0)&&numEstoque(dup.preco)>0)fica.preco=dup.preco;
      if(!(numEstoque(fica.minimo)>0)&&numEstoque(dup.minimo)>0)fica.minimo=dup.minimo;
      if(!(numEstoque(fica.estoque)>0)&&numEstoque(dup.estoque)>0)fica.estoque=dup.estoque;
      if(ehSobressalente(dup))fica.sobressalente=true;
      fica.atualizadaEm=new Date().toISOString();
      remover.add(dup.id); reapontar.set(dup.id,fica.id); mesclados++;
    });
  });
  if(!mesclados)return{mesclados:0,restantes:lista.length};
  movs.forEach(m=>{if(reapontar.has(m.pecaId))m.pecaId=reapontar.get(m.pecaId);});
  ordens.forEach(o=>{
    (Array.isArray(o.itensVinculados)?o.itensVinculados:[]).forEach(i=>{if(reapontar.has(i.itemId))i.itemId=reapontar.get(i.itemId);});
    (Array.isArray(o.pecasBaixadas)?o.pecasBaixadas:[]).forEach(b=>{if(reapontar.has(b.pecaId))b.pecaId=reapontar.get(b.pecaId);});
  });
  const restantes=lista.filter(x=>!remover.has(x.id));
  if(!salvarSobressalentes(restantes))return null;
  salvarMovEstoque(movs); salvarOrdens(ordens);
  return{mesclados,restantes:restantes.length};
}
function atualizarBotaoDuplicadosItens(){
  const botao=document.getElementById('btn-remover-duplicados-itens');
  if(!botao||!usuarioAtual)return;
  const pagina=botao.closest('.page');
  if(pagina&&!pagina.classList.contains('active'))return;
  const a=analisarDuplicadosItens();
  botao.innerHTML=`<i class="fas fa-clone"></i> Mesclar itens duplicados (mesmo código) — ${a.extras} duplicado(s) em ${a.codigos} código(s)`;
  botao.title='Junta cadastros do mesmo código num só, completando campos vazios e reapontando movimentações/vínculos de ordem, sem somar estoque. Baixa o backup completo antes.';
}
async function abrirMesclarDuplicadosItens(){
  if(!usuarioAtual){alert('Entre no sistema para mesclar os itens duplicados.');return;}
  const a=analisarDuplicadosItens();
  if(!a.extras){alert('Nenhum item duplicado: cada código aparece uma vez só.');atualizarBotaoDuplicadosItens();return;}
  if(!confirm(`Mesclar ${a.extras} item(ns) duplicado(s) em ${a.codigos} código(s)?\n\nExemplos: ${a.exemplos.join(' · ')}\n\nFica um cadastro por código, completando os campos vazios dos outros e reapontando movimentações e vínculos de ordem para ele. O estoque NÃO é somado (duplicado de reimportação tem o mesmo estoque).\n\nAntes, o app baixa o backup completo (JSON) dos dados atuais. Guarde esse arquivo: é ele que permite voltar atrás.\n\nOK = baixar backup e mesclar\nCancelar = não mexer`))return;
  const backup=await fazerBackupCompleto({silencioso:true,origem:'automatico-duplicados-itens'});
  if(!backup)return;
  const r=mesclarDuplicadosItens();
  if(!r){alert('Não consegui gravar a mescla (espaço do navegador?). Confira e tente de novo.');return;}
  ['renderizarSobressalentes','renderizarItensSistema'].forEach(f=>{if(typeof window[f]==='function')window[f]();});
  atualizarBotaoDuplicadosItens(); atualizarBotaoLimpezaCatalogo(); atualizarBackupUI();
  alert(`Pronto: ${r.mesclados} duplicado(s) mesclado(s). Agora são ${r.restantes} item(ns), um por código. O backup de antes da mescla foi baixado — guarde esse arquivo.`);
}

// ==================== LIMPEZA: EQUIPAMENTOS DUPLICADOS ====================
// Duplicado já criado por importação com colunas mudadas de posição:
// (a) mesmo TAG + Nome repetido; (b) troca TAG <-> Área/Setor ou
// TAG <-> Pai com o mesmo Nome (ARR001/ARRASTADOR-01/LP-115-TI e
// LP-115-TI/ARRASTADOR-01/ARR001). Mescla num cadastro só, completando
// campos vazios, reapontando planos, ordens, FMEA, análises, filhos
// (pai) e vínculos de itens para o cadastro que fica. Backup completo
// antes; nada é apagado sem confirmação. TAG repetida com Nome
// diferente NÃO é duplicado e nunca entra na mescla.
function eqGruposDuplicados(lista){
  const itens=(lista||[]).filter(e=>e&&(e.tag||e.nome));
  const pai=new Map(itens.map(e=>[e.id,e.id]));
  const achar=x=>{ while(pai.get(x)!==x){ pai.set(x,pai.get(pai.get(x))); x=pai.get(x); } return x; };
  const unir=(a,b)=>{ const ra=achar(a),rb=achar(b); if(ra!==rb)pai.set(rb,ra); };
  const porIdentidade=new Map();
  itens.forEach(e=>{
    const k=eqIdentidadeRegistro(e);
    if(porIdentidade.has(k))unir(porIdentidade.get(k).id,e.id); else porIdentidade.set(k,e);
  });
  // Troca: indexa por Nome + TAG para achar o cruzado sem comparar tudo.
  const porNomeTag=new Map();
  itens.forEach(e=>{
    const k=eqParteIdentidade(e.nome)+'\u0000'+eqParteIdentidade(e.tag);
    if(!porNomeTag.has(k))porNomeTag.set(k,[]);
    porNomeTag.get(k).push(e);
  });
  itens.forEach(e=>{
    [e.area,e.paiTag].forEach(cruzado=>{
      const k=eqParteIdentidade(e.nome)+'\u0000'+eqParteIdentidade(cruzado);
      (porNomeTag.get(k)||[]).forEach(outro=>{
        if(outro.id!==e.id&&eqTrocaTagAreaPai(e,outro))unir(e.id,outro.id);
      });
    });
  });
  const grupos=new Map();
  itens.forEach(e=>{ const r=achar(e.id); if(!grupos.has(r))grupos.set(r,[]); grupos.get(r).push(e); });
  return [...grupos.values()].filter(g=>g.length>1);
}
function analisarDuplicadosEquipamentos(){
  const grupos=eqGruposDuplicados(lerEquipamentos());
  return {grupos,conjuntos:grupos.length,
    extras:grupos.reduce((t,g)=>t+g.length-1,0),
    exemplos:grupos.slice(0,5).map(g=>g.map(e=>`${e.tag||'?'} / ${e.nome||'?'} / ${e.area||e.paiTag||'—'}`).join('  =  '))};
}
function mesclarDuplicadosEquipamentos(){
  const lista=lerEquipamentos(), planos=lerPlanos(), ordens=lerOrdens();
  const fmea=typeof lerFMEA==='function'?lerFMEA():[];
  const analises=typeof lerAnalises==='function'?lerAnalises():[];
  const itens=lerSobressalentes();
  const grupos=eqGruposDuplicados(lista);
  if(!grupos.length)return{mesclados:0,restantes:lista.length,reapontados:0};
  // Quem fica: o mais ligado (planos/ordens/FMEA/filhos pelo id ou por
  // TAG+Nome), com área que aparece como área de outros equipamentos
  // (área de verdade agrupa vários; a trocada é código solto) e mais
  // completo. Empate: o mais antigo.
  const refs=new Map();
  const contarRef=(nome,tag,id)=>{
    lista.forEach(e=>{
      if(id&&e.id===id)refs.set(e.id,(refs.get(e.id)||0)+3);
      else if(tag&&eqParteIdentidade(e.tag)===eqParteIdentidade(tag)&&eqParteIdentidade(e.nome)===eqParteIdentidade(nome))refs.set(e.id,(refs.get(e.id)||0)+3);
    });
  };
  [...planos,...ordens,...fmea,...analises].forEach(r=>contarRef(r.equipamento??r.nome,r.tag,r.equipamentoId));
  lista.forEach(e=>{ if(e.paiId)refs.set(e.paiId,(refs.get(e.paiId)||0)+2); });
  const freqArea=new Map();
  lista.forEach(e=>{ const a=eqParteIdentidade(e.area); if(a)freqArea.set(a,(freqArea.get(a)||0)+1); });
  const completude=e=>['area','paiTag','paiNome','centroCusto','fabricanteModelo','ano','observacoes','critSeguranca','critProducao','critQualidade','critCusto','critReserva'].filter(k=>String(e[k]||'').trim()).length;
  // Estrutura manda mais que vínculo: plano/ordem apontando para o
  // trocado é consequência da duplicação. Área de verdade agrupa
  // vários equipamentos (LP-115-TI é área de muitos); se a TAG do
  // candidato é a área de outros, ele é o trocado.
  const pontos=e=>{
    const idsGrupo=new Set(grupos.find(g=>g.some(x=>x.id===e.id))?.map(x=>x.id)||[]);
    const externa=(campo,valor)=>{
      const v=eqParteIdentidade(valor); if(!v)return 0;
      return lista.filter(x=>!idsGrupo.has(x.id)&&eqParteIdentidade(x[campo])===v).length;
    };
    return (refs.get(e.id)||0)
      +10*Math.min(3,externa('area',e.area))
      -10*Math.min(3,externa('area',e.tag))
      +(e.criticidadeManual?2:0)+completude(e)/10;
  };
  const remover=new Set(), reapontar=new Map(); let mesclados=0;
  grupos.forEach(g=>{
    const ordenado=g.slice().sort((a,b)=>pontos(b)-pontos(a)||String(a.criadaEm||'').localeCompare(String(b.criadaEm||'')));
    const fica=ordenado[0];
    ordenado.slice(1).forEach(dup=>{
      const trocado=!!eqTrocaTagAreaPai(fica,dup);
      ['centroCusto','fabricanteModelo','ano','observacoes','critSeguranca','critProducao','critQualidade','critCusto','critReserva','horimetroAtual'].forEach(k=>{
        if(!String(fica[k]??'').trim()&&String(dup[k]??'').trim())fica[k]=dup[k];});
      if(!trocado){
        ['area','paiId','paiTag','paiNome'].forEach(k=>{
          if(!String(fica[k]||'').trim()&&String(dup[k]||'').trim())fica[k]=dup[k];});
      }
      if(!fica.criticidadeManual&&dup.criticidadeManual){fica.criticidade=dup.criticidade;fica.criticidadeManual=true;}
      fica.atualizadaEm=new Date().toISOString();
      remover.add(dup.id); reapontar.set(dup.id,{fica,dup}); mesclados++;
    });
  });
  if(!mesclados)return{mesclados:0,restantes:lista.length,reapontados:0};
  let reapontados=0;
  const reapontarRegistro=r=>{
    if(!r)return;
    let alvo=null;
    if(r.equipamentoId&&reapontar.has(r.equipamentoId))alvo=reapontar.get(r.equipamentoId);
    else{
      for(const v of reapontar.values()){
        if(eqParteIdentidade(r.tag)===eqParteIdentidade(v.dup.tag)
          &&eqParteIdentidade(r.equipamento??r.nome)===eqParteIdentidade(v.dup.nome)){alvo=v;break;}
      }
    }
    if(!alvo)return;
    if('equipamentoId' in r)r.equipamentoId=alvo.fica.id;
    r.tag=alvo.fica.tag;
    if('equipamento' in r)r.equipamento=alvo.fica.nome||r.equipamento;
    if('nome' in r&&r.nome===alvo.dup.nome)r.nome=alvo.fica.nome;
    if(r.setor&&eqParteIdentidade(r.setor)===eqParteIdentidade(alvo.dup.area)&&alvo.fica.area)r.setor=alvo.fica.area;
    reapontados++;
  };
  planos.forEach(reapontarRegistro);
  ordens.forEach(reapontarRegistro);
  fmea.forEach(reapontarRegistro);
  analises.forEach(reapontarRegistro);
  const restantes=lista.filter(e=>!remover.has(e.id));
  restantes.forEach(e=>{
    if(e.paiId&&reapontar.has(e.paiId)){
      const alvo=reapontar.get(e.paiId).fica;
      if(alvo.id!==e.id){e.paiId=alvo.id;e.paiTag=alvo.tag;e.paiNome=alvo.nome||'';reapontados++;}
      else{e.paiId='';e.paiTag='';e.paiNome='';}
    }else if(e.paiTag){
      for(const v of reapontar.values()){
        if(eqParteIdentidade(e.paiTag)===eqParteIdentidade(v.dup.tag)
          &&(!e.paiNome||eqParteIdentidade(e.paiNome)===eqParteIdentidade(v.dup.nome))){
          if(v.fica.id!==e.id){e.paiId=v.fica.id;e.paiTag=v.fica.tag;e.paiNome=v.fica.nome||'';reapontados++;}
          break;
        }
      }
    }
  });
  itens.forEach(item=>{
    if(!item.equipamentos)return;
    let texto=String(item.equipamentos);
    reapontar.forEach(({fica,dup})=>{
      const antes=`${dup.tag}|${dup.nome}`, depois=`${fica.tag}|${fica.nome}`;
      if(texto.includes(antes)){texto=texto.split(antes).join(depois);reapontados++;}
    });
    item.equipamentos=texto;
  });
  if(!salvarEquipamentos(restantes))return null;
  salvarPlanos(planos); salvarOrdens(ordens);
  if(typeof salvarFMEA==='function')salvarFMEA(fmea);
  if(typeof salvarAnalises==='function')salvarAnalises(analises);
  salvarSobressalentes(itens);
  return{mesclados,restantes:restantes.length,reapontados};
}
function atualizarBotaoDuplicadosEquipamentos(){
  const botao=document.getElementById('btn-remover-duplicados-equipamentos');
  if(!botao||!usuarioAtual)return;
  const pagina=botao.closest('.page');
  if(pagina&&!pagina.classList.contains('active'))return;
  const a=analisarDuplicadosEquipamentos();
  botao.innerHTML=`<i class="fas fa-clone"></i> Mesclar equipamentos duplicados — ${a.extras} duplicado(s) em ${a.conjuntos} conjunto(s)`;
  botao.title='Junta equipamentos duplicados (mesmo TAG + Nome, ou TAG e Área/Pai trocados) num cadastro só, reapontando planos, ordens e FMEA. Baixa o backup completo antes.';
}
async function abrirMesclarDuplicadosEquipamentos(){
  if(!usuarioAtual){alert('Entre no sistema para mesclar os equipamentos duplicados.');return;}
  const a=analisarDuplicadosEquipamentos();
  if(!a.extras){alert('Nenhum equipamento duplicado: nenhum TAG + Nome repetido e nenhuma troca TAG/Área.');atualizarBotaoDuplicadosEquipamentos();return;}
  if(!confirm(`Mesclar ${a.extras} equipamento(s) duplicado(s) em ${a.conjuntos} conjunto(s)?\n\nExemplos (TAG / Nome / Área):\n${a.exemplos.join('\n')}\n\nFica um cadastro por equipamento, completando os campos vazios dos outros e reapontando planos, ordens, FMEA e equipamentos-filhos para ele. TAG repetida com Nome diferente não é mexida.\n\nAntes, o app baixa o backup completo (JSON) dos dados atuais. Guarde esse arquivo: é ele que permite voltar atrás.\n\nOK = baixar backup e mesclar\nCancelar = não mexer`))return;
  const backup=await fazerBackupCompleto({silencioso:true,origem:'automatico-duplicados-equipamentos'});
  if(!backup)return;
  const r=mesclarDuplicadosEquipamentos();
  if(!r){alert('Não consegui gravar a mescla (espaço do navegador?). Confira e tente de novo.');return;}
  ['renderizarEquipamentos','renderizarPlanos','renderizarOrdens'].forEach(f=>{if(typeof window[f]==='function')window[f]();});
  atualizarBotaoDuplicadosEquipamentos(); atualizarBackupUI();
  alert(`Pronto: ${r.mesclados} duplicado(s) mesclado(s), ${r.reapontados} vínculo(s) reapontado(s). Agora são ${r.restantes} equipamento(s). O backup de antes da mescla foi baixado — guarde esse arquivo.`);
}

// ==================== MESCLAR BACKUPS ====================
// Pedido de Davidson (27/12/2026): subir 2, 3 ou mais backups JSON de
// períodos diferentes e analisar o período grande junto, sem duplicar.
// A mescla NUNCA apaga o que já está no aparelho: registro que só existe
// aqui fica; registro repetido (mesmo id/número/TAG+Nome/código) fica com a
// versão mais recente — pela data de atualização do registro e, sem ela,
// pela data em que o backup foi gerado. Antes de gravar, o app baixa o
// backup automático dos dados atuais, igual à importação de planilha.
const MESCLA_COLECOES=[
  ['equipamentos','Equipamentos',r=>r.tag?eqIdentidadeRegistro(r):String(r.id||'')],
  ['planos','Planos',r=>chavePlanoEquip(r)||String(r.id||'')],
  ['ordens','Ordens',r=>normalizarTextoEq(r.numeroExterno)||normalizarTextoEq(r.numero)||String(r.id||'')],
  ['tecnicos','Técnicos',r=>normalizarTextoEq(r.chapa)||String(r.id||'')||normalizarTextoEq(r.nome)],
  ['sobressalentes','Itens/Sobressalentes',r=>chaveCodigoItem(r.codigo)||String(r.id||'')],
  ['movimentacoesEstoque','Movimentações de estoque',r=>String(r.id||'')],
  ['anotacoes','Anotações',r=>String(r.id||'')],
  ['postits','Post-its',r=>String(r.id||'')],
  ['historico','Indicadores salvos',r=>String(r.id||'')],
  ['analises','Análises PCM',r=>String(r.id||'')],
  ['fmea','FMEA',r=>String(r.id||'')||(eqChaveIdentidade(r.tag,r.equipamento)+'|'+normalizarTextoEq(r.modoFalha||r.modo||''))]
];
function mesclaTempoRegistro(r){
  if(!r||typeof r!=='object')return 0;
  let maior=0;
  ['atualizadaEm','atualizadoEm','modificadaEm','modificadoEm','updatedAt','criadaEm','criadoEm','createdAt','salvaEm','timestamp'].forEach(k=>{
    const t=r[k]?new Date(r[k]).getTime():0;
    if(Number.isFinite(t)&&t>maior)maior=t;
  });
  return maior;
}
function mesclaClonar(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v));}
function mesclarBackupsDados(atual,backups){
  const fontes=(backups||[])
    .filter(b=>b&&b.dados&&b.dados.app==='pcm-4.0-dashboard')
    .slice()
    .sort((a,b)=>(new Date(a.dados.geradoEm||0).getTime()||0)-(new Date(b.dados.geradoEm||0).getTime()||0));
  const dados=mesclaClonar(atual)||{};
  const relatorio={arquivos:fontes.map(f=>({nome:f.nome||'backup.json',geradoEm:f.dados.geradoEm||'',ordens:Array.isArray(f.dados.ordens)?f.dados.ordens.length:0})),
    colecoes:{},novos:0,atualizados:0,duplicados:0,conflitosMantidos:0,outrosNovos:0,outrosConflitos:0};
  MESCLA_COLECOES.forEach(([chave,rotulo,identidade])=>{
    const rel={rotulo,antes:Array.isArray(dados[chave])?dados[chave].length:0,novos:0,atualizados:0,duplicados:0,conflitosMantidos:0,depois:0};
    const lista=[];
    const porChave=new Map();
    const extras=[];
    (Array.isArray(dados[chave])?dados[chave]:[]).forEach(r=>{
      const id=r&&typeof r==='object'?identidade(r):'';
      if(id&&!porChave.has(id)){
        const item={registro:r,tempo:mesclaTempoRegistro(r),fonteTempo:0,origem:'atual'};
        porChave.set(id,item);lista.push(item);
      }else extras.push(r); // duplicado que já existia aqui: não apaga
    });
    fontes.forEach(fonte=>{
      const fonteTempo=new Date(fonte.dados.geradoEm||0).getTime()||0;
      (Array.isArray(fonte.dados[chave])?fonte.dados[chave]:[]).forEach(bruto=>{
        if(!bruto||typeof bruto!=='object')return;
        const r=dadosEmMaiusculas(mesclaClonar(bruto));
        const id=identidade(r);
        if(!id){extras.push(r);rel.novos++;return;}
        const existente=porChave.get(id);
        if(!existente){
          const item={registro:r,tempo:mesclaTempoRegistro(r),fonteTempo,origem:'backup'};
          porChave.set(id,item);lista.push(item);rel.novos++;return;
        }
        if(JSON.stringify(existente.registro)===JSON.stringify(r)){rel.duplicados++;return;}
        const tempoNovo=mesclaTempoRegistro(r);
        const maisRecente=(tempoNovo&&existente.tempo&&tempoNovo>existente.tempo)
          ||(existente.origem==='backup'&&fonteTempo>=existente.fonteTempo&&(!tempoNovo||!existente.tempo||tempoNovo>=existente.tempo))
          ||(existente.origem==='atual'&&!existente.tempo&&false);
        if(maisRecente){
          existente.registro=r;existente.tempo=tempoNovo;existente.fonteTempo=fonteTempo;existente.origem='backup';
          rel.atualizados++;
        }else rel.conflitosMantidos++;
      });
    });
    dados[chave]=[...lista.map(x=>x.registro),...extras];
    rel.depois=dados[chave].length;
    relatorio.colecoes[chave]=rel;
    relatorio.novos+=rel.novos;relatorio.atualizados+=rel.atualizados;
    relatorio.duplicados+=rel.duplicados;relatorio.conflitosMantidos+=rel.conflitosMantidos;
  });
  // Equipamentos: id repetido com identidade diferente (backup antigo)
  // ganha id estável novo; pai e FMEA são religados por TAG + Nome.
  if(Array.isArray(dados.equipamentos)){
    const idsVistos=new Set();
    dados.equipamentos.forEach(e=>{
      if(!e||typeof e!=='object')return;
      if(!e.id||idsVistos.has(e.id))e.id=eqIdNovoEstavel(e.tag,e.nome,dados.equipamentos.filter(x=>x!==e));
      idsVistos.add(e.id);
    });
    dados.equipamentos.forEach(e=>{
      if(e&&(e.paiTag||e.paiNome)){
        const pai=eqResolverNaLista(e.paiNome,e.paiTag,dados.equipamentos);
        if(pai&&pai.id!==e.id){e.paiId=pai.id;e.paiTag=pai.tag;e.paiNome=pai.nome||'';}
      }
    });
    if(Array.isArray(dados.fmea))dados.fmea.forEach(f=>{
      if(!f)return;
      const eq=eqResolverNaLista(f.equipamento,f.tag,dados.equipamentos);
      if(eq){f.equipamentoId=eq.id;f.equipamento=eq.nome||f.equipamento;f.tag=eq.tag;}
    });
  }
  // Programação semanal: junta os dias; dia repetido fica com o backup
  // mais recente, sem apagar dia que só existe aqui.
  {
    const cfg=dados.programacao&&typeof dados.programacao==='object'?progNormalizarConfig(mesclaClonar(dados.programacao)):progNormalizarConfig(null);
    fontes.forEach(fonte=>{
      if(!fonte.dados.programacao||typeof fonte.dados.programacao!=='object')return;
      const outra=progNormalizarConfig(dadosEmMaiusculas(mesclaClonar(fonte.dados.programacao)));
      ['Mecânica','Elétrica'].forEach(eq=>{
        const atualEq=cfg.padrao[eq]||{tecnicos:'',horas:''};
        const outraEq=outra.padrao[eq]||{tecnicos:'',horas:''};
        if((!atualEq.tecnicos&&!atualEq.horas)&&(outraEq.tecnicos||outraEq.horas)){cfg.padrao[eq]=outraEq;relatorio.outrosNovos++;}
      });
      Object.entries(outra.porData||{}).forEach(([data,equipes])=>{
        if(!cfg.porData[data]){cfg.porData[data]=equipes;relatorio.outrosNovos++;}
        else if(JSON.stringify(cfg.porData[data])!==JSON.stringify(equipes)){cfg.porData[data]=equipes;relatorio.outrosConflitos++;}
      });
    });
    dados.programacao=cfg;
  }
  // Programação do Dia: histórico junta por data (mais recente vence);
  // o dia aberto atual não é trocado se já tiver linhas preenchidas.
  {
    const hist=pdNormalizarHistorico(dados.programacaoDiaHistorico?dadosEmMaiusculas(mesclaClonar(dados.programacaoDiaHistorico)):null);
    const tempos={};
    Object.entries(hist.dias).forEach(([data,dia])=>{tempos[data]=mesclaTempoRegistro(dia);});
    fontes.forEach(fonte=>{
      const fonteTempo=new Date(fonte.dados.geradoEm||0).getTime()||0;
      const outro=pdNormalizarHistorico(fonte.dados.programacaoDiaHistorico?dadosEmMaiusculas(mesclaClonar(fonte.dados.programacaoDiaHistorico)):null);
      if(fonte.dados.programacaoDia&&typeof fonte.dados.programacaoDia==='object'){
        const rascunho=pdNormalizarDiaHistorico(dadosEmMaiusculas(mesclaClonar(fonte.dados.programacaoDia)),fonte.dados.programacaoDia.data);
        if(rascunho.linhas.some(pdLinhaPreenchida)&&!outro.dias[rascunho.data]){
          rascunho.linhas=rascunho.linhas.filter(pdLinhaPreenchida);
          outro.dias[rascunho.data]=rascunho;
        }
      }
      Object.entries(outro.dias).forEach(([data,dia])=>{
        const tempo=mesclaTempoRegistro(dia)||fonteTempo;
        if(!hist.dias[data]){hist.dias[data]=dia;tempos[data]=tempo;relatorio.outrosNovos++;}
        else if(JSON.stringify(hist.dias[data])!==JSON.stringify(dia)){
          if(tempo>(tempos[data]||0)){hist.dias[data]=dia;tempos[data]=tempo;relatorio.outrosConflitos++;}
          else relatorio.outrosConflitos++;
        }
      });
    });
    dados.programacaoDiaHistorico=hist;
    const diaAtual=dados.programacaoDia?pdNormalizarEstado(dadosEmMaiusculas(mesclaClonar(dados.programacaoDia))):pdNormalizarEstado(null);
    if(!diaAtual.linhas.some(pdLinhaPreenchida)){
      for(let i=fontes.length-1;i>=0;i--){
        const d=fontes[i].dados.programacaoDia;
        if(d&&typeof d==='object'){
          const candidato=pdNormalizarEstado(dadosEmMaiusculas(mesclaClonar(d)));
          if(candidato.linhas.some(pdLinhaPreenchida)){dados.programacaoDia=candidato;relatorio.outrosNovos++;break;}
        }
      }
    }
  }
  // Configurações e Mapa 52: o que já está definido aqui fica; só
  // completa o que falta, do backup mais recente que tiver.
  ['codigoCorretiva','recomendacoesSegurancaPadrao','mapa52'].forEach(chave=>{
    if(dados[chave])return;
    for(let i=fontes.length-1;i>=0;i--){
      if(fontes[i].dados[chave]){dados[chave]=dadosEmMaiusculas(mesclaClonar(fontes[i].dados[chave]));relatorio.outrosNovos++;break;}
    }
  });
  return {dados,relatorio};
}
function mesclaEstimativaArmazenamento(dados){
  // O navegador guarda ~4–5 milhões de caracteres por site. Estima o
  // total depois da mescla trocando as chaves do usuário atual.
  const substituidas=new Set([
    chaveEquipamentos(),chavePlanos(),chaveOrdens(),chaveTecnicos(),chaveSobressalentes(),
    chaveMovEstoque(),chaveAnalises(),chaveFMEA(),chaveProgramacao(),chaveProgramacaoDia(),
    chaveProgramacaoDiaHistorico(),`pcm_anotacoes_${usuarioAtual}`,chavePostIts(),`historicoMetricas_${usuarioAtual}`,'pcmProMapa52']);
  let total=0;
  for(let i=0;i<localStorage.length;i++){
    const chave=localStorage.key(i);
    if(!chave||substituidas.has(chave))continue;
    total+=chave.length+String(localStorage.getItem(chave)||'').length;
  }
  const valores={
    [chaveEquipamentos()]:dados.equipamentos,[chavePlanos()]:dados.planos,[chaveOrdens()]:dados.ordens,
    [chaveTecnicos()]:dados.tecnicos,[chaveSobressalentes()]:dados.sobressalentes,
    [chaveMovEstoque()]:dados.movimentacoesEstoque,[chaveAnalises()]:dados.analises,[chaveFMEA()]:dados.fmea,
    [chaveProgramacao()]:dados.programacao,[chaveProgramacaoDia()]:dados.programacaoDia,
    [chaveProgramacaoDiaHistorico()]:dados.programacaoDiaHistorico,
    [`pcm_anotacoes_${usuarioAtual}`]:dados.anotacoes,[chavePostIts()]:dados.postits,[`historicoMetricas_${usuarioAtual}`]:dados.historico,
    pcmProMapa52:dados.mapa52};
  Object.entries(valores).forEach(([chave,valor])=>{
    if(valor!==undefined&&valor!==null)total+=chave.length+JSON.stringify(dadosEmMaiusculas(valor)).length;
  });
  return total;
}
let mesclaBackupPendente=null;
async function mesclarBackupsSelecionados(event){
  const arquivos=[...(event.target.files||[])];event.target.value='';
  if(!arquivos.length)return;
  if(!usuarioAtual){alert('Entre no sistema para mesclar backups.');return;}
  const backups=[];const invalidos=[];
  for(const arquivo of arquivos){
    try{
      const dados=JSON.parse(await arquivo.text());
      if(!dados||dados.app!=='pcm-4.0-dashboard'||!Array.isArray(dados.ordens))invalidos.push(arquivo.name);
      else backups.push({nome:arquivo.name,dados});
    }catch(e){invalidos.push(arquivo.name);}
  }
  if(!backups.length){alert('Nenhum arquivo válido: escolha backups JSON gerados pelo PCM Pro.');return;}
  const {dados,relatorio}=mesclarBackupsDados(coletarDadosBackupAtual(),backups);
  const caracteres=mesclaEstimativaArmazenamento(dados);
  mesclaBackupPendente={dados,relatorio,caracteres};
  const mb=(caracteres/1000000).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const avisoEspaco=caracteres>4500000
    ?`<p class="imp-erro"><strong>Atenção ao espaço:</strong> depois da mescla o app ficaria com cerca de ${mb} milhões de caracteres guardados, acima do limite que o navegador costuma aceitar (4 a 5 milhões). A gravação pode falhar — nesse caso nada é alterado. Para períodos muito grandes, mescle menos arquivos por vez ou analise um período de cada vez.</p>`
    :caracteres>3500000
      ?`<p class="imp-aviso"><strong>Perto do limite de espaço:</strong> depois da mescla o app ficaria com cerca de ${mb} milhões de caracteres guardados; o navegador costuma aceitar de 4 a 5 milhões. Fotos anexadas ocupam muito espaço.</p>`
      :`<p>Espaço estimado depois da mescla: cerca de ${mb} milhões de caracteres (o navegador costuma aceitar de 4 a 5 milhões).</p>`;
  const linhas=Object.values(relatorio.colecoes).map(r=>`<tr><td>${escapeHtml(r.rotulo)}</td><td>${r.antes}</td><td>+${r.novos}</td><td>${r.atualizados}</td><td>${r.duplicados}</td><td>${r.conflitosMantidos}</td><td><strong>${r.depois}</strong></td></tr>`).join('');
  const corpo=`
    <div class="imp-previa-box">
      <p><strong>${backups.length} backup(s) lido(s)</strong>${invalidos.length?` — ignorado(s) por não ser backup do PCM Pro: ${invalidos.map(escapeHtml).join(', ')}`:''}:</p>
      <ul>${relatorio.arquivos.map(a=>`<li>${escapeHtml(a.nome)}${a.geradoEm?` — gerado em ${escapeHtml(new Date(a.geradoEm).toLocaleString('pt-BR'))}`:''} (${a.ordens} ordens)</li>`).join('')}</ul>
      <p>Mesclar <strong>nunca apaga</strong> o que já está neste aparelho. Registro repetido (mesmo número/TAG + Nome/código) fica com a <strong>versão mais recente</strong>. Confira a prévia — nada foi gravado ainda:</p>
      <div class="table-responsive"><table class="table table-sm">
        <thead><tr><th>Cadastro</th><th>Agora</th><th>Novos</th><th>Atualizados</th><th>Duplicados iguais</th><th>Conflitos mantidos</th><th>Depois</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table></div>
      <p>Programação, dias salvos e configurações: ${relatorio.outrosNovos} item(ns) completado(s)${relatorio.outrosConflitos?`, ${relatorio.outrosConflitos} conflito(s) resolvido(s) pelo mais recente`:''}.</p>
      ${avisoEspaco}
      <p>Ao confirmar, o app primeiro baixa o <strong>backup automático dos dados atuais</strong> e só depois grava a mescla. Guarde esse arquivo: é ele que permite voltar atrás.</p>
      <div class="zerar-acoes">
        <button type="button" class="btn btn-outline-light" onclick="cancelarMesclaBackups()">Cancelar</button>
        <button type="button" class="btn btn-success" onclick="confirmarMesclaBackups()">Mesclar agora</button>
      </div>
    </div>`;
  abrirVisualizacaoRapida('Mesclar backups','fa-layer-group',corpo,'');
}
function cancelarMesclaBackups(){mesclaBackupPendente=null;fecharVisualizacaoRapida();}
async function confirmarMesclaBackups(){
  if(!mesclaBackupPendente||!usuarioAtual)return false;
  const {dados,relatorio}=mesclaBackupPendente;
  const backup=await fazerBackupCompleto({silencioso:true,origem:'automatico-mescla-backups'});
  if(!backup)return false;
  // Fotografia das chaves atuais para voltar atrás se o espaço acabar
  // no meio da gravação: ou grava tudo, ou não muda nada.
  const chaves=[
    chaveEquipamentos(),chavePlanos(),chaveOrdens(),chaveTecnicos(),chaveSobressalentes(),
    chaveMovEstoque(),chaveAnalises(),chaveFMEA(),chaveProgramacao(),chaveProgramacaoDia(),
    chaveProgramacaoDiaHistorico(),`pcm_anotacoes_${usuarioAtual}`,chavePostIts(),`historicoMetricas_${usuarioAtual}`,'pcmProMapa52'];
  const fotografia={};
  chaves.forEach(c=>{fotografia[c]=localStorage.getItem(c);});
  backupSujoSuprimido=true;
  const resultados=[
    salvarEquipamentos(dados.equipamentos||[]),
    salvarPlanos(dados.planos||[]),
    salvarOrdens(dados.ordens||[]),
    salvarTecnicos(dados.tecnicos||[]),
    salvarSobressalentes(dados.sobressalentes||[]),
    salvarMovEstoque(dados.movimentacoesEstoque||[]),
    salvarAnalises(dados.analises||[]),
    salvarFMEA(dados.fmea||[]),
    salvarLocalStorage(chaveProgramacao(),dados.programacao||progNormalizarConfig(null)),
    salvarLocalStorage(chaveProgramacaoDia(),dados.programacaoDia||pdNormalizarEstado(null)),
    salvarLocalStorage(chaveProgramacaoDiaHistorico(),dados.programacaoDiaHistorico||pdNormalizarHistorico(null)),
    salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`,dados.anotacoes||[]),
    salvarLocalStorage(chavePostIts(),dados.postits||[]),
    salvarLocalStorage(`historicoMetricas_${usuarioAtual}`,dados.historico||[])
  ];
  if(dados.mapa52)resultados.push(salvarLocalStorage('pcmProMapa52',dados.mapa52));
  backupSujoSuprimido=false;
  if(resultados.some(ok=>!ok)){
    chaves.forEach(c=>{
      try{
        if(fotografia[c]===null)localStorage.removeItem(c);
        else localStorage.setItem(c,fotografia[c]);
      }catch(e){}
    });
    if(typeof cacheLeituraLocal!=='undefined')cacheLeituraLocal.clear();
    mesclaBackupPendente=null;
    fecharVisualizacaoRapida();
    alert('A mescla não coube no espaço do navegador e nada foi alterado. Mescle menos arquivos por vez ou analise um período de cada vez. O backup automático dos dados atuais foi baixado mesmo assim.');
    return false;
  }
  if(dados.codigoCorretiva&&!localStorage.getItem(chaveCodigoCorretiva())){
    const cod=String(dados.codigoCorretiva).trim().toUpperCase();
    if(/^[A-Z0-9][A-Z0-9._/-]{0,19}$/.test(cod))try{localStorage.setItem(chaveCodigoCorretiva(),cod);}catch(e){}
  }
  if(dados.recomendacoesSegurancaPadrao&&!localStorage.getItem(chaveRecomendacoesSeguranca())){
    const seg=maiusculasTexto(String(dados.recomendacoesSegurancaPadrao).trim());
    if(seg&&seg!==RECOMENDACOES_SEGURANCA_PADRAO)try{localStorage.setItem(chaveRecomendacoesSeguranca(),seg);}catch(e){}
  }
  pdEstado=null;pdUsuarioEstado='';pdHistorico=null;pdUsuarioHistorico='';
  mesclaBackupPendente=null;
  fecharVisualizacaoRapida();
  ['renderizarEquipamentos','renderizarPlanos','renderizarOrdens','renderizarProgramacao','renderizarProgramacaoDia','renderizarTecnicos','renderizarSobressalentes','renderizarItensSistema','renderizarAnalises','carregarAnotacoes','renderizarPostIts','exibirHistorico','atualizarDashboard','atualizarBackupUI'].forEach(fn=>{
    if(typeof window[fn]==='function')window[fn]();
  });
  marcarDadosAlterados('mescla-backups');
  alert(`Backups mesclados: ${relatorio.novos} registro(s) novo(s), ${relatorio.atualizados} atualizado(s) pela versão mais recente, ${relatorio.duplicados} duplicado(s) igual(is) ignorado(s) e ${relatorio.conflitosMantidos} conflito(s) mantendo a versão que já estava aqui. Agora são ${(dados.ordens||[]).length} ordens no total. Use o seletor de período no topo para analisar os meses juntos.`);
  return true;
}
function restaurarBackupCompleto(event){
  const file=event.target.files&&event.target.files[0];event.target.value='';
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    let dados;try{dados=JSON.parse(reader.result);}catch(e){alert('Arquivo inválido: não é um backup do PCM 4.0.');return;}
    if(!dados||dados.app!=='pcm-4.0-dashboard'||!Array.isArray(dados.ordens)){alert('Arquivo inválido: não é um backup do PCM 4.0.');return;}
    const juntar=confirm(`Backup de ${dados.usuario||'outro usuário'} com ${dados.ordens.length} ordens.\n\nOK = JUNTAR com os dados atuais\nCancelar = você escolhe na próxima pergunta`);
    let modo='juntar';
    if(!juntar){ if(confirm('Substituir TODOS os dados atuais pelos do backup?')) modo='substituir'; else return; }
    const mesclar=(atuais,novos)=>{const ids=new Set(atuais.map(x=>x.id));return [...atuais,...novos.filter(x=>!ids.has(x.id))];};
    let ordens=modo==='substituir'?dados.ordens:mesclar(lerOrdens(),dados.ordens);
    if(modo!=='substituir'){
      // Juntar não sobrescreve a ordem, mas completa a decisão de
      // retrabalho (confirmado/descartado) se ela só existe no backup.
      const porIdBackup=new Map((dados.ordens||[]).map(o=>[o.id,o]));
      ordens=ordens.map(o=>{
        const b=porIdBackup.get(o.id);
        return b&&!o.retrabalhoConfirmacao&&b.retrabalhoConfirmacao
          ?{...o,retrabalhoConfirmacao:b.retrabalhoConfirmacao,retrabalhoInfo:b.retrabalhoInfo}
          :o;
      });
    }
    const equipBackup=Array.isArray(dados.equipamentos)?dados.equipamentos:[];
    let equip;
    if(modo==='substituir'){ equip=equipBackup; }
    else{
      equip=lerEquipamentos();
      const identidadesEq=new Set(equip.map(e=>eqIdentidadeRegistro(e)));
      const idsEq=new Set(equip.map(e=>e.id));
      equipBackup.forEach(e=>{
        if(!e||!e.tag||identidadesEq.has(eqIdentidadeRegistro(e)))return;
        const copia={...e};
        if(!copia.id||idsEq.has(copia.id))copia.id=eqIdNovoEstavel(copia.tag,copia.nome,equip);
        equip.push(copia); identidadesEq.add(eqIdentidadeRegistro(copia)); idsEq.add(copia.id);
      });
      equip.forEach(e=>{
        if(e&&(e.paiTag||e.paiNome)){
          const pai=eqResolverNaLista(e.paiNome,e.paiTag,equip);
          if(pai&&pai.id!==e.id){e.paiId=pai.id;e.paiTag=pai.tag;e.paiNome=pai.nome||'';}
        }
      });
    }
    const anot=modo==='substituir'?(dados.anotacoes||[]):mesclar(lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`),dados.anotacoes||[]);
    const postitsRestaurados=modo==='substituir'?(dados.postits||[]):mesclar(lerPostIts(),dados.postits||[]);
    const hist=modo==='substituir'?(dados.historico||[]):mesclar(lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`),dados.historico||[]);
    const planosBackup=Array.isArray(dados.planos)?dados.planos:[];
    let planos;
    if(modo==='substituir'){ planos=planosBackup; }
    else{
      planos=lerPlanos();
      const chavesPl=new Set(planos.map(pl=>chavePlanoEquip(pl)));
      const idsPl=new Set(planos.map(pl=>pl.id));
      planosBackup.forEach(pl=>{ const k=pl?chavePlanoEquip(pl):''; if(pl&&pl.codigo&&!idsPl.has(pl.id)&&!chavesPl.has(k)){ planos.push(pl); chavesPl.add(k); idsPl.add(pl.id); } });
    }
    if(dados.programacao&&typeof dados.programacao==='object'){
      const cfgBackup=progNormalizarConfig(dados.programacao);
      if(modo==='substituir'){ salvarProgramacaoConfig(cfgBackup,false); }
      else{
        const cfgAtual=lerProgramacaoConfig();
        ['Mecânica','Elétrica'].forEach(eq=>{
          const atual=cfgAtual.padrao[eq]||{tecnicos:'',horas:''};
          if(!atual.tecnicos&&!atual.horas)cfgAtual.padrao[eq]=cfgBackup.padrao[eq];
        });
        Object.entries(cfgBackup.porData).forEach(([data,equipes])=>{ cfgAtual.porData[data]={...(equipes||{}),...(cfgAtual.porData[data]||{})}; });
        salvarProgramacaoConfig(cfgAtual,false);
      }
    }
    const sobBackup=Array.isArray(dados.sobressalentes)?dados.sobressalentes:[];
    let sob;
    if(modo==='substituir'){ sob=sobBackup; }
    else{
      sob=lerSobressalentes();
      const codigosSb=new Set(sob.map(p=>chaveCodigoItem(p.codigo)));
      const idsSb=new Set(sob.map(p=>p.id));
      sobBackup.forEach(p=>{
        if(!p||!p.codigo)return;
        const existente=sob.find(x=>x.id===p.id||chaveCodigoItem(x.codigo)===chaveCodigoItem(p.codigo));
        if(!existente){ sob.push(p); codigosSb.add(chaveCodigoItem(p.codigo)); idsSb.add(p.id); }
        else{
          // Juntar nao sobrescreve cadastro, mas completa o que falta
          // (narrativa/marca/flag) vindo do backup.
          ['narrativa','marca'].forEach(k=>{ if(!String(existente[k]||'').trim()&&String(p[k]||'').trim())existente[k]=p[k]; });
          if(existente.sobressalente===undefined&&p.sobressalente!==undefined)existente.sobressalente=p.sobressalente;
        }
      });
    }
    const tecBackup=Array.isArray(dados.tecnicos)?dados.tecnicos:[];
    let tecnicos;
    if(modo==='substituir'){ tecnicos=tecBackup; }
    else{
      tecnicos=lerTecnicos();
      const idsTec=new Set(tecnicos.map(t=>t.id));
      const chapasTec=new Set(tecnicos.filter(t=>impTexto(t.chapa)).map(t=>normalizarTextoEq(t.chapa)));
      tecBackup.forEach(t=>{
        if(!t||!t.nome)return;
        const chaveChapa=impTexto(t.chapa)?normalizarTextoEq(t.chapa):'';
        if(!idsTec.has(t.id)&&!(chaveChapa&&chapasTec.has(chaveChapa))){
          tecnicos.push(t); idsTec.add(t.id); if(chaveChapa)chapasTec.add(chaveChapa);
        }
      });
    }
    const analisesBackup=Array.isArray(dados.analises)?dados.analises:[];
    const analises=modo==='substituir'?analisesBackup:mesclar(lerAnalises(),analisesBackup);
    const fmeaBackup=Array.isArray(dados.fmea)?dados.fmea:[];
    const fmeaRestaurado=modo==='substituir'?fmeaBackup:mesclar(lerFMEA(),fmeaBackup);
    const movBackup=Array.isArray(dados.movimentacoesEstoque)?dados.movimentacoesEstoque:[];
    const movs=modo==='substituir'?movBackup:mesclar(lerMovEstoque(),movBackup);
    if(dados.codigoCorretiva&&(modo==='substituir'||!localStorage.getItem(chaveCodigoCorretiva()))){
      const codBackup=String(dados.codigoCorretiva).trim().toUpperCase();
      if(/^[A-Z0-9][A-Z0-9._/-]{0,19}$/.test(codBackup))try{localStorage.setItem(chaveCodigoCorretiva(),codBackup);}catch(e){}
    }
    if(dados.recomendacoesSegurancaPadrao&&(modo==='substituir'||!localStorage.getItem(chaveRecomendacoesSeguranca()))){
      const segBackup=maiusculasTexto(String(dados.recomendacoesSegurancaPadrao).trim());
      if(segBackup)try{
        if(segBackup===RECOMENDACOES_SEGURANCA_PADRAO)localStorage.removeItem(chaveRecomendacoesSeguranca());
        else localStorage.setItem(chaveRecomendacoesSeguranca(),segBackup);
      }catch(e){}
    }
    if(typeof dados.assistenteSugestoesAtivo==='boolean'&&(modo==='substituir'||localStorage.getItem(chaveAssistenteSugestoes())===null)){
      try{
        if(dados.assistenteSugestoesAtivo)localStorage.removeItem(chaveAssistenteSugestoes());
        else localStorage.setItem(chaveAssistenteSugestoes(),'0');
      }catch(e){}
      aplicarAssistenteSugestoesUI();
    }
    // Histórico da Programação do Dia: backup novo traz os dias salvos;
    // backup antigo (só o rascunho) entra no histórico na data dele.
    {
      const historicoBackup=pdNormalizarHistorico(
        dados.programacaoDiaHistorico&&typeof dados.programacaoDiaHistorico==='object'
          ?dadosEmMaiusculas(dados.programacaoDiaHistorico):null);
      if(dados.programacaoDia&&typeof dados.programacaoDia==='object'){
        const rascunhoBackup=pdNormalizarDiaHistorico(
          dadosEmMaiusculas(dados.programacaoDia),dados.programacaoDia.data);
        if(rascunhoBackup.linhas.some(pdLinhaPreenchida)&&!historicoBackup.dias[rascunhoBackup.data]){
          rascunhoBackup.linhas=rascunhoBackup.linhas.filter(pdLinhaPreenchida);
          if(!rascunhoBackup.salvaEm)rascunhoBackup.salvaEm=dados.geradoEm||new Date().toISOString();
          historicoBackup.dias[rascunhoBackup.data]=rascunhoBackup;
        }
      }
      if(modo==='substituir'){
        pdHistorico=historicoBackup;pdUsuarioHistorico=usuarioAtual;
      }else{
        const historicoAtual=pdHistoricoAtual();
        Object.entries(historicoBackup.dias).forEach(([data,dia])=>{
          if(!historicoAtual.dias[data])historicoAtual.dias[data]=dia;
        });
        pdHistorico=historicoAtual;pdUsuarioHistorico=usuarioAtual;
      }
      salvarLocalStorage(chaveProgramacaoDiaHistorico(),pdHistorico);
    }
    if(dados.programacaoDia&&typeof dados.programacaoDia==='object'){
      const diaBackup=pdNormalizarEstado(dadosEmMaiusculas(dados.programacaoDia));
      const diaAtual=lerProgramacaoDia();
      if(modo==='substituir'||!diaAtual.linhas.some(pdLinhaPreenchida)){
        pdEstado=diaBackup;pdUsuarioEstado=usuarioAtual;
        salvarLocalStorage(chaveProgramacaoDia(),diaBackup);
      }
    }else if(modo==='substituir'){
      const diasRestaurados=pdDiasSalvos();
      pdEstado=diasRestaurados.length
        ?{data:diasRestaurados[0].data,
          linhas:diasRestaurados[0].linhas.map(l=>pdCopiarLinha(l)),
          atualizadaEm:diasRestaurados[0].atualizadaEm||''}
        :pdNormalizarEstado(null);
      pdUsuarioEstado=usuarioAtual;
      salvarLocalStorage(chaveProgramacaoDia(),pdEstado);
    }
    backupSujoSuprimido=true;
    salvarSobressalentes(sob);
    salvarMovEstoque(movs);
    salvarEquipamentos(equip);
    salvarPlanos(planos);
    salvarOrdens(ordens);
    salvarTecnicos(tecnicos);
    salvarAnalises(analises);
    salvarFMEA(fmeaRestaurado);
    backupSujoSuprimido=false;
    salvarLocalStorage(`pcm_anotacoes_${usuarioAtual}`,anot);
    salvarLocalStorage(chavePostIts(),postitsRestaurados);
    salvarLocalStorage(`historicoMetricas_${usuarioAtual}`,hist);
    if(dados.mapa52){
      try{localStorage.setItem('pcmProMapa52',JSON.stringify(dadosEmMaiusculas(dados.mapa52)));}catch(e){}
      ['manutencao','equipamento','descricao','ft','equipe','data'].forEach(c=>{const el=document.getElementById('mapa52-'+c);if(el&&dados.mapa52[c]!=null)el.value=maiusculasTexto(dados.mapa52[c]);});
      if(dados.mapa52.ano)document.getElementById('mapa52-ano').value=dados.mapa52.ano;
      if(typeof mapa52AtualizarContagens==='function')mapa52AtualizarContagens();
    }
    if(typeof renderizarEquipamentos==='function')renderizarEquipamentos();
    if(typeof renderizarPlanos==='function')renderizarPlanos();
    if(typeof renderizarOrdens==='function')renderizarOrdens();
    if(typeof renderizarProgramacao==='function')renderizarProgramacao();
    if(typeof renderizarProgramacaoDia==='function')renderizarProgramacaoDia();
    if(typeof renderizarTecnicos==='function')renderizarTecnicos();
    if(typeof renderizarSobressalentes==='function')renderizarSobressalentes();
    if(typeof renderizarItensSistema==='function')renderizarItensSistema();
    if(typeof carregarAnotacoes==='function')carregarAnotacoes();
    if(typeof renderizarPostIts==='function')renderizarPostIts();
    if(typeof renderizarAnalises==='function')renderizarAnalises();
    if(typeof atualizarDashboard==='function')atualizarDashboard();
    alert(`Backup restaurado (${modo}): agora são ${equip.length} equipamentos, ${planos.length} planos, ${ordens.length} ordens, ${sob.length} itens do sistema (${sob.filter(ehSobressalente).length} sobressalentes), ${tecnicos.length} técnicos, ${anot.length} anotações, ${postitsRestaurados.length} post-its, ${hist.length} registros e ${analises.length} análises PCM${dados.mapa52?', com as colunas do Mapa 52 Semanas':''}.`);
  };
  reader.readAsText(file);
}
function salvarIntervaloBackup(v){const m=lerBackupMeta();m.intervaloDias=Number(v);salvarBackupMeta(m);atualizarBackupUI();}
function adiarBackup(){
  if(!usuarioAtual)return;
  const amanha=backupAmanhaDataISO();
  backupBannerDispensadoSessao[usuarioAtual]=amanha;
  const m=lerBackupMeta();
  m.adiarAteData=amanha;
  // Compatibilidade com o formato antigo: início do dia de amanhã (local).
  const inicio=new Date();inicio.setDate(inicio.getDate()+1);inicio.setHours(0,0,0,0);
  m.adiarAte=inicio.toISOString();
  salvarBackupMeta(m);
  atualizarBackupUI();
}
// ===== Popup diário de backup (pedido de Davidson, 26/12/2026) =====
// Todo dia no horário configurado (padrão 16:50, horário do aparelho),
// se o app estiver aberto e ainda não tiver sido feito backup HOJE
// (manual ou automático — importar/zerar também registram), aparece o
// popup "Hora do backup". Abrir o app depois do horário, sem backup
// hoje, também mostra uma vez. "Lembrar depois" volta em 30 minutos;
// "Hoje não" (ou fechar no X/Esc/clicando fora) dispensa só hoje.
// Não trava o uso: é uma janela suspensa dispensável, e a configuração
// (ligar/desligar e horário) fica no card Backup completo.
function backupPopupHorarioValido(v){
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v||''));
}
// Campo de texto HH:MM (sem o relógio nativo do aparelho, que no
// tablet abria por cima do botão Confirmar horário): só números, os
// dois-pontos entram sozinhos — digitar 1650 vira 16:50.
function backupPopupMascararHorario(v){
  const bruto=String(v||'');
  const digitos=bruto.replace(/\D/g,'').slice(0,4);
  // Quem digita o separador com hora de um dígito (9:05) mantém o
  // formato; a confirmação completa o zero à esquerda.
  if(bruto.indexOf(':')===1&&digitos.length>1)return digitos.slice(0,1)+':'+digitos.slice(1,3);
  if(digitos.length<=2)return digitos;
  return digitos.slice(0,2)+':'+digitos.slice(2);
}
function mascararHorarioPopupBackup(el){
  if(!el)return;
  const mascarado=backupPopupMascararHorario(el.value);
  if(el.value!==mascarado){
    el.value=mascarado;
    try{el.setSelectionRange(mascarado.length,mascarado.length);}catch(e){}
  }
}
function backupPopupNormalizarHorario(v){
  const bruto=String(v||'').trim();
  const umDigito=/^(\d):([0-5]\d)$/.exec(bruto);
  return umDigito?'0'+umDigito[1]+':'+umDigito[2]:bruto;
}
function backupPopupConfig(meta){
  const m=meta||{};
  return {
    ativo:m.lembretePopupAtivo!==false,
    horario:backupPopupHorarioValido(m.lembretePopupHorario)?m.lembretePopupHorario:'16:50'
  };
}
function backupFeitoHoje(meta,agora){
  if(!meta||!meta.ultimoBackup)return false;
  const ultimo=new Date(meta.ultimoBackup);
  if(Number.isNaN(ultimo.getTime()))return false;
  return dataLocalISO(ultimo)===dataLocalISO(new Date(agora||Date.now()));
}
function backupPopupLimiteHoje(meta,agora){
  const cfg=backupPopupConfig(meta);
  const [h,min]=cfg.horario.split(':').map(Number);
  const limite=new Date(agora||Date.now());limite.setHours(h,min,0,0);
  return limite.getTime();
}
function backupPopupDeveMostrar(meta,agora,opcoes){
  const instante=agora||Date.now();
  const cfg=backupPopupConfig(meta);
  if(!cfg.ativo)return false;
  if(backupFeitoHoje(meta,instante))return false;
  // Ao confirmar um horário que já passou (ou é agora), o popup aparece
  // na hora, independente de dispensa/adiamento anteriores.
  if(!(opcoes&&opcoes.ignorarDispensa)){
    const hoje=dataLocalISO(new Date(instante));
    if(meta&&meta.lembretePopupDispensadoData===hoje)return false;
    if(meta&&meta.lembretePopupAdiadoAte){
      const t=new Date(meta.lembretePopupAdiadoAte).getTime();
      if(Number.isFinite(t)&&t>instante)return false;
    }
  }
  return instante>=backupPopupLimiteHoje(meta,instante);
}
function backupPopupProximaVerificacao(meta,agora){
  const instante=agora||Date.now();
  const cfg=backupPopupConfig(meta);
  if(!cfg.ativo)return null;
  const limite=backupPopupLimiteHoje(meta,instante);
  const hoje=dataLocalISO(new Date(instante));
  if(backupFeitoHoje(meta,instante)||(meta&&meta.lembretePopupDispensadoData===hoje)){
    const amanha=new Date(limite);amanha.setDate(amanha.getDate()+1);
    return amanha.getTime();
  }
  if(meta&&meta.lembretePopupAdiadoAte){
    const t=new Date(meta.lembretePopupAdiadoAte).getTime();
    if(Number.isFinite(t)&&t>instante)return Math.max(limite,t);
  }
  return Math.max(limite,instante);
}
let backupPopupTimer=null;
function agendarPopupBackup(){
  if(backupPopupTimer){clearTimeout(backupPopupTimer);backupPopupTimer=null;}
  if(!usuarioAtual||document.getElementById('backup-popup-modal'))return null;
  const proxima=backupPopupProximaVerificacao(lerBackupMeta(),Date.now());
  if(!proxima)return null;
  backupPopupTimer=setTimeout(()=>{backupPopupTimer=null;verificarPopupBackup();},Math.max(0,proxima-Date.now()));
  return proxima;
}
let backupPopupElementoAnterior=null;
function fecharPopupBackup(){
  const modal=document.getElementById('backup-popup-modal');
  if(modal)modal.remove();
  if(backupPopupElementoAnterior&&document.contains(backupPopupElementoAnterior)){
    backupPopupElementoAnterior.focus({preventScroll:true});
  }
  backupPopupElementoAnterior=null;
}
function dispensarPopupBackupHoje(){
  if(!usuarioAtual){fecharPopupBackup();return;}
  const m=lerBackupMeta();
  m.lembretePopupDispensadoData=dataLocalISO();
  delete m.lembretePopupAdiadoAte;
  salvarBackupMeta(m);
  fecharPopupBackup();
  agendarPopupBackup();
}
function adiarPopupBackup(){
  if(!usuarioAtual){fecharPopupBackup();return;}
  const m=lerBackupMeta();
  m.lembretePopupAdiadoAte=new Date(Date.now()+30*60000).toISOString();
  delete m.lembretePopupDispensadoData;
  salvarBackupMeta(m);
  fecharPopupBackup();
  agendarPopupBackup();
}
async function fazerBackupDoPopup(){
  fecharPopupBackup();
  await fazerBackupCompleto();
}
function mostrarPopupBackup(){
  if(!usuarioAtual||document.getElementById('backup-popup-modal'))return false;
  const m=lerBackupMeta();
  const cfg=backupPopupConfig(m);
  const ultimo=m.ultimoBackup?new Date(m.ultimoBackup).toLocaleString('pt-BR'):'nunca';
  backupPopupElementoAnterior=document.activeElement;
  const modal=document.createElement('div');
  modal.id='backup-popup-modal';
  modal.className='item-detalhe-modal backup-popup-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','backup-popup-titulo');
  modal.innerHTML=`<section class="item-detalhe-janela backup-popup-janela">
    <div class="item-detalhe-topo"><h3 id="backup-popup-titulo">💾 Hora do backup</h3>
    <button type="button" class="item-detalhe-fechar" aria-label="Fechar e não lembrar hoje" title="Hoje não" onclick="dispensarPopupBackupHoje()"><i class="fas fa-times"></i></button></div>
    <div class="item-detalhe-corpo backup-popup-corpo">
      <p>Ainda não foi feito backup hoje. Último backup: <strong>${ultimo}</strong>.</p>
      <p class="backup-popup-nota">O backup completo (JSON) guarda tudo do app e restaura em outro computador. Lembrete das ${cfg.horario} — dá para mudar ou desligar em Configurações e Importação, no card Backup completo.</p>
      <div class="backup-popup-acoes">
        <button type="button" class="btn btn-success" onclick="fazerBackupDoPopup()">Fazer backup agora</button>
        <button type="button" class="btn btn-outline-light" onclick="adiarPopupBackup()">Lembrar depois (30 min)</button>
        <button type="button" class="btn btn-outline-secondary" onclick="dispensarPopupBackupHoje()">Hoje não</button>
      </div>
    </div></section>`;
  modal.addEventListener('click',event=>{if(event.target===modal)dispensarPopupBackupHoje();});
  modal.addEventListener('keydown',event=>{if(event.key==='Escape')dispensarPopupBackupHoje();});
  document.body.appendChild(modal);
  modal.querySelector('.btn-success')?.focus({preventScroll:true});
  return true;
}
function verificarPopupBackup(opcoes){
  if(!usuarioAtual)return false;
  if(document.getElementById('backup-popup-modal'))return false;
  if(!backupPopupDeveMostrar(lerBackupMeta(),Date.now(),opcoes)){
    agendarPopupBackup();
    return false;
  }
  return mostrarPopupBackup();
}
function salvarPopupBackupConfig(confirmarHorario){
  if(!usuarioAtual)return;
  const ativoEl=document.getElementById('backup-popup-ativo');
  const horarioEl=document.getElementById('backup-popup-horario');
  const m=lerBackupMeta();
  m.lembretePopupAtivo=ativoEl?!!ativoEl.checked:true;
  if(confirmarHorario){
    // O horário só muda ao tocar em Confirmar horário.
    const horarioDigitado=horarioEl?backupPopupNormalizarHorario(horarioEl.value):'';
    if(!horarioEl||!backupPopupHorarioValido(horarioDigitado)){
      alert('Informe um horário válido (HH:MM, de 00:00 a 23:59).');
      if(horarioEl)horarioEl.value=backupPopupConfig(m).horario;
      return;
    }
    m.lembretePopupHorario=horarioDigitado;
    horarioEl.value=horarioDigitado;
  }else if(!backupPopupHorarioValido(m.lembretePopupHorario)){
    m.lembretePopupHorario='16:50';
  }
  // Mudou a configuração: vale já hoje, sem dispensa/adiamento antigos.
  delete m.lembretePopupDispensadoData;
  delete m.lembretePopupAdiadoAte;
  salvarBackupMeta(m);
  atualizarBackupUI();
  // Horário confirmado já vencido/agora, sem backup hoje: popup
  // imediatamente, sem alerta segurando e sem depender do intervalo.
  if(verificarPopupBackup({ignorarDispensa:true}))return;
  if(confirmarHorario)alert(`Horário salvo: ${m.lembretePopupHorario}`);
  agendarPopupBackup();
}
function sincronizarPopupBackupConfigUI(m){
  const cfg=backupPopupConfig(m);
  const ativoEl=document.getElementById('backup-popup-ativo');
  const horarioEl=document.getElementById('backup-popup-horario');
  if(ativoEl&&document.activeElement!==ativoEl)ativoEl.checked=cfg.ativo;
  if(horarioEl&&document.activeElement!==horarioEl)horarioEl.value=cfg.horario;
  if(horarioEl)horarioEl.disabled=!cfg.ativo;
  const confirmarEl=document.getElementById('backup-popup-confirmar');
  if(confirmarEl)confirmarEl.disabled=!cfg.ativo;
}
function atualizarBackupUI(){
  if(typeof atualizarBotaoLimpezaCatalogo==='function')atualizarBotaoLimpezaCatalogo();
  const banner=document.getElementById('backup-banner');
  const ultimoEl=document.getElementById('backup-ultimo');
  const sel=document.getElementById('backup-intervalo');
  if(!usuarioAtual){if(banner)banner.style.display='none';return;}
  const m=lerBackupMeta();const intervalo=(m.intervaloDias===undefined?7:Number(m.intervaloDias));
  if(sel)sel.value=String(intervalo);
  sincronizarPopupBackupConfigUI(m);
  if(typeof atualizarPastaBackupUI==='function')atualizarPastaBackupUI();
  if(ultimoEl)ultimoEl.textContent=m.ultimoBackup?new Date(m.ultimoBackup).toLocaleString('pt-BR'):'nunca';
  if(!banner)return;
  const agora=Date.now();
  if(backupBannerAdiado(m,agora,usuarioAtual)){banner.style.display='none';return;}
  // Dispensa vencida: limpa uma vez para o lembrete voltar a valer
  // pelo intervalo configurado / último backup / dados novos.
  if(m.adiarAte||m.adiarAteData){
    delete m.adiarAte;delete m.adiarAteData;
    delete backupBannerDispensadoSessao[usuarioAtual];
    salvarBackupMeta(m);
  }
  const dadosNovos=detectarDadosNovos(m);
  const dias=m.ultimoBackup?Math.floor((agora-new Date(m.ultimoBackup).getTime())/86400000):null;
  let texto=null;
  if(dadosNovos){
    const nEq=lerEquipamentos().length, nPl=lerPlanos().length, nOm=lerOrdens().length, nSb=lerSobressalentes().length, nTec=lerTecnicos().length;
    const base=`Hoje são ${nEq} equipamento${nEq===1?'':'s'}, ${nPl} plano${nPl===1?'':'s'}, ${nOm} orde${nOm===1?'m':'ns'} e ${nSb} sobressalente${nSb===1?'':'s'} e ${nTec} técnico${nTec===1?'':'s'} salvos só neste navegador/aparelho.`;
    texto=m.ultimoBackup?`Há dados novos desde o último backup. ${base}`:`Você ainda não fez backup. ${base}`;
  }else if(intervalo&&(dias===null||dias>=intervalo)){
    texto=dias===null?'Você ainda não fez backup. Seus equipamentos, planos, ordens e sobressalentes estão só neste navegador.':`Faz ${dias} dia${dias===1?'':'s'} do seu último backup. Seus equipamentos, planos, ordens e sobressalentes estão só neste navegador.`;
  }
  if(!texto){banner.style.display='none';return;}
  banner.innerHTML=`<span>💾 ${texto}</span><span class="backup-acoes"><button class="btn btn-success btn-sm" onclick="fazerBackupCompleto()">Fazer backup agora</button><button class="btn btn-outline-secondary btn-sm" onclick="adiarBackup()">Lembrar amanhã</button></span>`;
  banner.style.display='flex';
}
setInterval(atualizarBackupUI,60000);
// Popup diário: timer exato para o horário configurado, conferência a
// cada 5s como rede de segurança, ao abrir o app e ao voltar para a
// aba/janela. Confirmar horário já vencido mostra na hora (acima).
setInterval(verificarPopupBackup,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)verificarPopupBackup();});
window.addEventListener('focus',verificarPopupBackup);
window.addEventListener('pageshow',verificarPopupBackup);
document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{atualizarBackupUI();verificarPopupBackup();agendarPopupBackup();},500));

// ==================== DASHBOARD EXECUTIVO (CÓDIGO PYTHON) ====================
async function copiarCodigoDashboardExecutivo(){
  const codigo=document.getElementById('codigo-dashboard-executivo');
  if(!codigo)return;
  try{
    await navigator.clipboard.writeText(codigo.textContent);
    alert('Código do Dashboard Executivo copiado.');
  }catch(e){
    const area=document.createElement('textarea');
    area.value=codigo.textContent;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    alert('Código do Dashboard Executivo copiado.');
  }
}
async function baixarCodigoDashboardExecutivo(){
  const codigo=document.getElementById('codigo-dashboard-executivo');
  if(!codigo)return;
  await salvarArquivoApp(new Blob([codigo.textContent],{type:'text/x-python;charset=utf-8'}),'dashboard_executivo_pcm.py');
}


// ==================== MAPA 52 SEMANAS ====================
const MAPA52_CAMPOS=['manutencao','equipamento','descricao','ft','equipe','data'];
let mapa52Dados=[];
function mapa52Linhas(id){
  const el=document.getElementById('mapa52-'+id);
  if(!el||!el.value.trim())return[];
  const linhas=el.value.replace(/\r/g,'').split('\n').map(v=>v.trim());
  while(linhas.length&&linhas[linhas.length-1]==='')linhas.pop();
  return linhas;
}
function mapa52AtualizarContagens(){
  const contagens=MAPA52_CAMPOS.map(c=>mapa52Linhas(c).length);
  const max=Math.max(...contagens,0);
  MAPA52_CAMPOS.forEach((c,i)=>{
    const el=document.getElementById('mapa52-count-'+c);
    if(!el)return;
    el.textContent=contagens[i]?`✓ ${contagens[i]} linhas`:'';
    el.classList.toggle('erro',max>0&&contagens[i]!==max);
  });
  return contagens;
}
function mapa52ParseData(txt){
  if(!txt)return null;
  let m=txt.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(m)return new Date(+m[3],+m[2]-1,+m[1]);
  m=txt.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if(m)return new Date(+m[1],+m[2]-1,+m[3]);
  return null;
}
function mapa52Semanas(ultima,ft,ano){
  const semanas=new Set();
  if(!ultima||!ft||ft<=0)return semanas;
  let d=new Date(ultima); d.setDate(d.getDate()+ft);
  let guard=0;
  while(d.getFullYear()<ano&&guard++<5000)d.setDate(d.getDate()+ft);
  while(d.getFullYear()===ano&&guard++<5000){
    const inicio=new Date(ano,0,1);
    const semana=Math.min(52,Math.floor((d-inicio)/604800000)+1);
    semanas.add(semana);
    d.setDate(d.getDate()+ft);
  }
  return semanas;
}
function mapa52Ler(){
  const contagens=mapa52AtualizarContagens();
  const status=document.getElementById('mapa52-status');
  const max=Math.max(...contagens,0);
  if(!max){status.textContent='Cole as colunas primeiro.';status.className='mapa52-status erro';return null;}
  if(contagens.some(c=>c!==max)){
    const nomes={manutencao:'Manutenção',equipamento:'Equipamento',descricao:'Descrição',ft:'FT',equipe:'Equipe',data:'Data da última manutenção'};
    const dif=MAPA52_CAMPOS.filter((c,i)=>contagens[i]!==max).map(c=>nomes[c]).join(', ');
    status.textContent=`Colunas desalinhadas: ${dif}. Confira o nº de linhas de cada campo.`;
    status.className='mapa52-status erro';return null;
  }
  const cols={}; MAPA52_CAMPOS.forEach(c=>cols[c]=mapa52Linhas(c));
  const ano=parseInt(document.getElementById('mapa52-ano').value,10)||2027;
  const dados=[];const semData=[];const planosHoras=[];
  for(let i=0;i<max;i++){
    const ftTexto=String(cols.ft[i]||'');
    const ft=numeroHorimetro(ftTexto);
    const detectado=detectarFtHorasDescricao(cols.descricao[i]);
    if(/horas?|hor[ií]metro|\bh\b/i.test(ftTexto)||(detectado!==null&&ft===detectado)){
      planosHoras.push(`${cols.manutencao[i]||('linha '+(i+1))} (${fmtHorimetro(ft??detectado)} h)`);continue;
    }
    const ultima=mapa52ParseData(cols.data[i]);
    if(!ft||!ultima){semData.push(cols.manutencao[i]||('linha '+(i+1)));continue;}
    const equipe=/eletr/i.test(String(cols.equipe[i]).normalize('NFD').replace(/[\u0300-\u036f]/g,''))?'Elétrica':'Mecânica';
    dados.push({plano:cols.manutencao[i],equipamento:cols.equipamento[i],descricao:cols.descricao[i],ft,equipe,ultima,semanas:mapa52Semanas(ultima,ft,ano)});
  }
  status.textContent=`✓ ${dados.length} planos em dias lidos para ${ano}.`+(semData.length?` Sem data/FT, ficaram fora do mapa: ${[...new Set(semData)].join(', ')}.`:'')+(planosHoras.length?` Planos em horas (horímetro), fora do mapa sem projetar como dias: ${[...new Set(planosHoras)].join(', ')}.`:'');
  const obsoletosMapa=lerPlanos().filter(planoObsoleto);
  const dadosAtivos=dados.filter(d=>!obsoletosMapa.some(p=>normalizarTextoEq(p.codigo)===normalizarTextoEq(d.plano)
    &&(!p.tag||normalizarTextoEq(d.descricao).includes(normalizarTextoEq(p.tag))||normalizarTextoEq(d.equipamento)===normalizarTextoEq(p.equipamento))));
  const qtdObsoletosMapa=dados.length-dadosAtivos.length;
  if(qtdObsoletosMapa)status.textContent+=` ${qtdObsoletosMapa} plano(s) obsoleto(s) ficaram fora do mapa.`;
  mapa52Dados=dadosAtivos;
  mapa52Salvar();
  return{dados:dadosAtivos,ano};
}
function gerarMapa52(){
  const r=mapa52Ler(); if(!r)return;
  const filtro=document.getElementById('mapa52-filtro').value;
  const linhas=r.dados.filter(d=>filtro==='Todas'||d.equipe===filtro);
  document.getElementById('mapa52-previa-titulo').textContent=`Prévia do mapa — ${r.ano}${filtro==='Todas'?'':' • '+filtro}`;
  let html='<table class="mapa52-table"><thead><tr><th>Plano • Equipamento • FT</th>';
  for(let i=1;i<=52;i++)html+=`<th>${String(i).padStart(2,'0')}</th>`;
  html+='</tr></thead><tbody>';
  linhas.forEach(d=>{
    html+=`<tr><td><strong>${d.plano} • ${d.equipamento}</strong><br><small>${d.descricao} • FT ${d.ft} • ${d.equipe}</small></td>`;
    for(let i=1;i<=52;i++)html+=`<td><span class="mapa52-cell${d.semanas.has(i)?(d.equipe==='Elétrica'?' on-ele':' on-mec'):''}"></span></td>`;
    html+='</tr>';
  });
  html+='</tbody></table>';
  document.getElementById('mapa52-previa').innerHTML=linhas.length?html:'<p class="mapa52-hint">Nenhum plano dessa equipe.</p>';
}
async function baixarPdfMapa52(equipe){
  const r=mapa52Ler(); if(!r)return;
  const linhas=r.dados.filter(d=>d.equipe===equipe);
  if(!linhas.length){alert(`Nenhum plano da equipe ${equipe}.`);return;}
  if(!window.jspdf?.jsPDF){alert('Biblioteca de PDF ainda carregando. Tente de novo em instantes.');return;}
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a3'});
  const W=420,H=297,cor=equipe==='Elétrica'?[249,115,22]:[30,64,175];
  const corNome=equipe==='Elétrica'?'laranja':'azul';
  const porPagina=24;
  for(let pagina=0;pagina*porPagina<linhas.length;pagina++){
    if(pagina>0)doc.addPage('a3','landscape');
    doc.setFillColor(15,23,42);doc.rect(0,0,W,22,'F');
    doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(20);
    doc.text(`MAPA DE 52 SEMANAS — ${r.ano}`,12,14);
    doc.setFont('helvetica','normal');doc.setFontSize(11);
    doc.text(`PCM Pro  •  Equipe ${equipe}  •  Cor ${corNome}: semanas previstas das manutenções da ${equipe}`,12,19.5);
    doc.setFont('helvetica','bold');doc.text('S01-S52',W-12,14,{align:'right'});
    const x0=12,labelW=118,weekW=(W-24-labelW)/52;let y=30;
    doc.setTextColor(100,116,139);doc.setFontSize(8);
    doc.text('Plano • Equipamento • Descrição • FT • Equipe',x0,y);
    for(let i=0;i<52;i++)doc.text(String(i+1).padStart(2,'0'),x0+labelW+weekW*(i+.5),y,{align:'center'});
    y+=4;
    linhas.slice(pagina*porPagina,(pagina+1)*porPagina).forEach((d,idx)=>{
      y+=8.2;
      if(idx%2===0){doc.setFillColor(241,245,249);doc.rect(x0,y-6.7,W-24,8.2,'F');}
      doc.setTextColor(15,23,42);doc.setFont('helvetica','bold');doc.setFontSize(8);
      doc.text(`${d.plano} • ${d.equipamento}`,x0,y-2.5);
      doc.setTextColor(100,116,139);doc.setFont('helvetica','normal');doc.setFontSize(7);
      doc.text(`${String(d.descricao).slice(0,52)}  •  FT ${d.ft}  •  ${d.equipe}`,x0,y+1.2);
      for(let i=1;i<=52;i++){
        if(d.semanas.has(i)){
          const x=x0+labelW+weekW*(i-1);
          doc.setFillColor(...cor);doc.roundedRect(x+.4,y-5.2,weekW-.8,5.2,1,1,'F');
          doc.setFillColor(255,255,255);doc.circle(x+weekW/2,y-2.6,.9,'F');
        }
      }
      doc.setDrawColor(226,232,240);doc.line(x0,y+1.8,W-12,y+1.8);
    });
    doc.setTextColor(100,116,139);doc.setFontSize(9);
    doc.text(`Legenda: célula ${corNome} marcada = semana prevista da manutenção da equipe ${equipe}`,12,H-10);
    doc.text(`Página ${pagina+1}`,W-12,H-10,{align:'right'});
  }
  await salvarPdfApp(doc,`mapa-52-semanas-${r.ano}-${equipe==='Elétrica'?'eletrica':'mecanica'}.pdf`);
}
function mapa52Salvar(){
  const dados={};MAPA52_CAMPOS.forEach(c=>dados[c]=document.getElementById('mapa52-'+c).value);
  dados.ano=document.getElementById('mapa52-ano').value;
  try{localStorage.setItem('pcmProMapa52',JSON.stringify(dadosEmMaiusculas(dados)));}catch(e){}
  marcarDadosAlterados('mapa52', true);
}
function limparMapa52(){
  MAPA52_CAMPOS.forEach(c=>document.getElementById('mapa52-'+c).value='');
  mapa52Dados=[];mapa52AtualizarContagens();mapa52Salvar();
  document.getElementById('mapa52-status').textContent='';
  document.getElementById('mapa52-previa').innerHTML='<p class="mapa52-hint">Cole as colunas e clique em Gerar mapa.</p>';
}
document.addEventListener('DOMContentLoaded',()=>{
  try{
    const salvoBruto=JSON.parse(localStorage.getItem('pcmProMapa52')||'null');
    const salvo=salvoBruto?dadosEmMaiusculas(salvoBruto):null;
    if(salvo){MAPA52_CAMPOS.forEach(c=>{if(salvo[c])document.getElementById('mapa52-'+c).value=salvo[c];});
      if(salvo.ano)document.getElementById('mapa52-ano').value=salvo.ano;}
  }catch(e){}
  MAPA52_CAMPOS.forEach(c=>{
    const el=document.getElementById('mapa52-'+c);
    if(el)el.addEventListener('input',()=>{mapa52AtualizarContagens();mapa52Salvar();});
  });
  mapa52AtualizarContagens();
});

// Alinhar datas da outra planilha pelo plano (e equipamento, se colado)
function alinharDatasMapa52(){
  const status=document.getElementById('mapa52-alinha-status');
  const planos=mapa52Linhas('manutencao');
  const equipamentos=mapa52Linhas('equipamento');
  const aPlano=mapa52Linhas('alinha-plano');
  const aEquip=mapa52Linhas('alinha-equipamento');
  const aData=mapa52Linhas('alinha-data');
  if(!planos.length){status.textContent='Cole primeiro a coluna Manutenção da lista principal.';status.className='mapa52-status erro';return;}
  if(!aPlano.length||aPlano.length!==aData.length){status.textContent='Plano e Data da outra planilha precisam ter o mesmo nº de linhas.';status.className='mapa52-status erro';return;}
  const usarEquip=false;
  const chave=(plano,equip)=>String(plano).trim().toUpperCase()+(usarEquip?'|'+String(equip||'').trim().toUpperCase():'');
  const recentes=new Map();
  aPlano.forEach((plano,i)=>{
    const data=mapa52ParseData(aData[i]);
    if(!data)return;
    const k=chave(plano,aEquip[i]);
    if(!recentes.has(k)||data>recentes.get(k))recentes.set(k,data);
  });
  const fmt=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
  const atuais=mapa52Linhas('data');
  const faltando=[];
  const novas=planos.map((plano,i)=>{
    const data=recentes.get(chave(plano,equipamentos[i]));
    if(!data){faltando.push(plano);return atuais[i]||'';}
    return fmt(data);
  });
  document.getElementById('mapa52-data').value=novas.join('\n');
  mapa52AtualizarContagens();mapa52Salvar();
  const achados=planos.length-faltando.length;
  status.textContent=faltando.length?`✓ Datas alinhadas para ${achados} de ${planos.length} planos. Sem data encontrada: ${[...new Set(faltando)].join(', ')}.`:`✓ Datas alinhadas para todos os ${planos.length} planos.`;
  status.className='mapa52-status '+(faltando.length?'erro':'ok');
}
document.addEventListener('DOMContentLoaded',()=>{
  ['alinha-plano','alinha-equipamento','alinha-data'].forEach(c=>{
    const el=document.getElementById('mapa52-'+c);
    if(el)el.addEventListener('input',()=>{
      const n=mapa52Linhas(c).length;
      const s=document.getElementById('mapa52-count-'+c);
      if(s)s.textContent=n?`✓ ${n} linhas`:'';
    });
  });
});

// Colar última página do Dashboard Executivo nos Indicadores
function preencherIndicadoresColados(){
  const area=document.getElementById('indicadores-colar');
  const textoBruto=area?area.value||'':'';
  const status=document.getElementById('indicadores-colar-status');
  const avisar=(msg,cor)=>{ if(status){status.textContent=msg;status.style.color=cor;} };
  if(!textoBruto.trim()){avisar('Cole a última página primeiro.','#dc2626');return false;}
  const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  // Rótulos conhecidos (última página do Dashboard Executivo e texto
  // simples rotulado). A lista também serve para separar o texto quando
  // a colagem chega numa linha só: cada rótulo conhecido abre uma linha.
  const mapa=[
    ['equipamento','Equipamento',['Equipamento'],'texto'],
    ['data','Data',['Data'],'data'],
    ['tempo_operacao','Tempo de Operação',['Tempo de Operação','Tempo de operação','Tempo operação','Horas de operação','Tempo trabalhado'],'tempo'],
    ['falhas_mtbf','Total de Paradas (MTBF)',['Total de Paradas (MTBF)','Paradas (MTBF)','Total de falhas (MTBF)','Falhas (MTBF)'],'numero'],
    ['tempo_reparo','Tempo de Reparo',['Tempo de Reparo','Tempo reparo','Horas de reparo'],'tempo'],
    ['falhas_mttr','Total de Paradas (MTTR)',['Total de Paradas (MTTR)','Paradas (MTTR)','Total de falhas (MTTR)','Falhas (MTTR)','Total de reparos (MTTR)'],'numero'],
    ['t','Tempo (t) para Confiabilidade',['Tempo (t) para Confiabilidade','Tempo para Confiabilidade','Tempo t para Confiabilidade'],'tempo'],
    ['realizado','Preventiva Realizada',['Preventiva Realizada','Preventivas realizadas','Preventiva realizada'],'numero'],
    ['programado','Preventiva Programada',['Preventiva Programada','Preventivas programadas','Preventiva programada'],'numero'],
    ['hhExecutada','HH Serviços Executados',['HH Serviços Executados','HH executada','HH executadas'],'tempo'],
    ['hhPlanejada','HH Serviços Planejados',['HH Serviços Planejados','HH planejada','HH planejadas'],'tempo'],
    ['carga_horaria_os','Carga Horária Total',['Carga Horária Total','Carga horária'],'tempo'],
    ['capacidade_horas','Capacidade Disponível',['Capacidade Disponível','Capacidade disponivel','Capacidade'],'tempo'],
    ['os_atrasadas','OS Atrasadas',['OS Atrasadas','Ordens atrasadas'],'numero'],
    ['total_os_backlog','Total de OS',['Total de OS','Total de ordens'],'numero']
  ];
  const rotulosGenericosParadas=['Total de Paradas','Número de paradas','Quantidade de paradas','Total de falhas','Número de falhas','Paradas','Falhas','Total de reparos','Número de reparos','Reparos'];
  const todosRotulos=[...mapa.flatMap(m=>m[2]),...rotulosGenericosParadas]
    .sort((a,b)=>norm(b).length-norm(a).length);
  // Preserva as quebras de linha da colagem (maiúsculas não apaga \n) e,
  // se tudo vier numa linha só, quebra antes de cada rótulo conhecido.
  let texto=String(textoBruto).replace(/\r\n?/g,'\n');
  todosRotulos.forEach(rotulo=>{
    const escapado=rotulo.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    texto=texto.replace(new RegExp('([^\\n])\\s+('+escapado+'\\s*(?::|\\||\\t))','gi'),'$1\n$2');
  });
  const linhas=texto.split('\n').map(l=>l.trim()).filter(Boolean);
  const ehRotuloConhecido=linha=>{
    const nl=norm(linha).replace(/^[-•*\d.)\s]+/,'');
    return todosRotulos.some(r=>{
      const nr=norm(r);
      return nl===nr||nl.startsWith(nr+':')||nl.startsWith(nr+'|')||nl.startsWith(nr+' ');
    });
  };
  const achar=(rotulos,excluirParenteses)=>{
    for(let i=0;i<linhas.length;i++){
      const linha=linhas[i].replace(/^[-•*]\s*/,'');
      const nl=norm(linha);
      for(const rotulo of rotulos){
        const nr=norm(rotulo);
        if(!(nl===nr||nl.startsWith(nr+':')||nl.startsWith(nr+'|')||nl.startsWith(nr+'\t')||nl.startsWith(nr+' ')))continue;
        if(excluirParenteses&&nl.slice(nr.length).trim().startsWith('('))continue;
        let resto=linha.slice(rotulo.length).replace(/^[\s:\t|=-]+/,'').trim();
        if(resto)return resto;
        // Valor na linha seguinte (PDF copiado pode quebrar assim).
        for(let j=i+1;j<Math.min(i+3,linhas.length);j++){
          if(ehRotuloConhecido(linhas[j]))break;
          if(linhas[j].trim())return linhas[j].trim();
        }
        return null;
      }
    }
    return null;
  };
  const extrairTempo=v=>{
    if(!v)return null;
    const m=String(v).match(/\d+\s*:\s*\d{1,2}|\d+(?:[.,]\d+)?\s*(?:min|h)\b|\d+(?:[.,]\d+)?/i);
    return m?m[0].replace(/\s+/g,''):null;
  };
  const extrairNumero=v=>{
    if(!v)return null;
    const m=String(v).match(/-?\d+(?:[.,]\d+)?/);
    return m?m[0].replace(',','.'):null;
  };
  const extrairTexto=v=>{
    if(!v)return null;
    const limpo=String(v).split(/\t|\||\s{2,}|O Dashboard é do período/i)[0].trim()
      .replace(/[;,.]+$/,'').trim();
    return limpo||null;
  };
  const extrairData=v=>{
    if(!v)return null;
    const m=String(v).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if(!m)return null;
    const iso=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
    return pdDataValidaISO(iso)?iso:null;
  };
  const extratores={tempo:extrairTempo,numero:extrairNumero,texto:extrairTexto,data:extrairData};
  const valores={};const faltando=[];
  mapa.forEach(([id,rotuloPrincipal,rotulos,tipo])=>{
    const bruto=achar(rotulos,false);
    const valor=bruto!=null?extratores[tipo](bruto):null;
    if(valor!==null&&valor!==undefined&&String(valor).trim()!=='')valores[id]=valor;
    else faltando.push(rotuloPrincipal);
  });
  // Texto simples com "Paradas: 4" / "Reparos: 4": vale para MTBF e MTTR
  // quando os rótulos específicos (MTBF)/(MTTR) não vieram.
  if(valores.falhas_mtbf===undefined||valores.falhas_mttr===undefined){
    const generico=extrairNumero(achar(rotulosGenericosParadas,true));
    if(generico!==null){
      if(valores.falhas_mtbf===undefined)valores.falhas_mtbf=generico;
      if(valores.falhas_mttr===undefined)valores.falhas_mttr=generico;
      for(let i=faltando.length-1;i>=0;i--)
        if(['Total de Paradas (MTBF)','Total de Paradas (MTTR)'].includes(faltando[i]))faltando.splice(i,1);
    }
  }
  const preenchidos=Object.keys(valores).length;
  const textoCampos=n=>n===1?'1 campo preenchido':`${n} campos preenchidos`;
  // TRAVA: sem os campos essenciais de MTBF/MTTR com valor maior que
  // zero, não calcula nem salva — e nem joga o texto nos campos (era
  // assim que um cálculo vazio entrava no Histórico/Dashboard).
  const essenciais=[
    ['tempo_operacao','Tempo de Operação',v=>converterHorasMinutosParaMinutos(v)],
    ['falhas_mtbf','Total de Paradas (MTBF)',v=>parseFloat(v)],
    ['tempo_reparo','Tempo de Reparo',v=>converterHorasMinutosParaMinutos(v)],
    ['falhas_mttr','Total de Paradas (MTTR)',v=>parseFloat(v)]
  ];
  const problemasEssenciais=essenciais
    .filter(([id,,converter])=>{
      const n=valores[id]===undefined?NaN:converter(valores[id]);
      return !Number.isFinite(n)||n<=0;
    })
    .map(([,rotulo])=>rotulo);
  if(problemasEssenciais.length){
    avisar(`Não calculei nem salvei: reconheci ${textoCampos(preenchidos)}, mas faltam ou estão zerados: ${problemasEssenciais.join(', ')}. Confira a colagem (um rótulo por linha, ex.: "Tempo de Operação: 720:00") e tente de novo.`,'#dc2626');
    return false;
  }
  Object.entries(valores).forEach(([id,valor])=>{
    const el=document.getElementById(id);
    if(el)el.value=valor;
  });
  avisar(`✓ ${textoCampos(preenchidos)}${faltando.length?'. Não reconheci: '+faltando.join(', '):''}. Calculando e salvando...`,
    faltando.length?'#d97706':'#16a34a');
  window.__colarIndicadores=true;
  try{calcularMetricas();}finally{window.__colarIndicadores=false;}
  avisar(`✓ ${textoCampos(preenchidos)}, calculados e salvos no histórico/Dashboard${faltando.length?'. Não reconheci: '+faltando.join(', '):''}.`,
    faltando.length?'#d97706':'#16a34a');
  return true;
}

// ==================== DOCUMENTAÇÃO (BUSCA) ====================
function filtrarDocumentacao(termo){
  // Busca por palavra-chave no texto inteiro de cada seção (título e
  // conteúdo), sem acento e sem diferenciar maiúsculas: ex. "backlog"
  // mostra só as seções que falam de backlog, com o termo destacado.
  // Limpar a busca desfaz o destaque e volta a mostrar tudo.
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const busca=norm(termo).trim();
  const pagina=document.getElementById('page-documentacao');
  if(!pagina)return;
  // Desfaz destaques anteriores antes de filtrar de novo.
  pagina.querySelectorAll('mark.doc-destaque').forEach(m=>{
    m.replaceWith(document.createTextNode(m.textContent));
  });
  pagina.normalize();
  let visiveis=0;
  const idsVisiveis=new Set();
  pagina.querySelectorAll('.doc-tela').forEach(sec=>{
    const mostrar=!busca||norm(sec.textContent).includes(busca);
    sec.style.display=mostrar?'':'none';
    if(mostrar){visiveis++;idsVisiveis.add(sec.id);}
    if(mostrar&&busca)destacarTermoDocumentacao(sec,busca,norm);
  });
  // Índice acompanha: chip só aparece se a seção dele está visível.
  pagina.querySelectorAll('.doc-chip').forEach(chip=>{
    const id=(chip.getAttribute('href')||'').slice(1);
    chip.style.display=(!busca||idsVisiveis.has(id))?'':'none';
  });
  const vazio=document.getElementById('doc-sem-resultado');
  if(vazio)vazio.style.display=visiveis?'none':'block';
}

function destacarTermoDocumentacao(raiz,busca,norm){
  const walker=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);
  const nos=[];
  while(walker.nextNode())nos.push(walker.currentNode);
  nos.forEach(no=>{
    const original=no.nodeValue;
    if(!original||!norm(original).includes(busca))return;
    // Mapa índice normalizado -> índice no texto original (acentos somem
    // na normalização, então os índices não batem direto).
    let normTexto='';const mapa=[];
    for(let i=0;i<original.length;i++){
      const n=norm(original[i]);
      for(const ch of n){normTexto+=ch;mapa.push(i);}
    }
    mapa.push(original.length);
    const trechos=[];let pos=0,ini;
    while((ini=normTexto.indexOf(busca,pos))!==-1){
      trechos.push([mapa[ini],mapa[ini+busca.length]]);
      pos=ini+busca.length;
    }
    if(!trechos.length)return;
    const frag=document.createDocumentFragment();
    let cursor=0;
    trechos.forEach(([a,b])=>{
      if(a>cursor)frag.appendChild(document.createTextNode(original.slice(cursor,a)));
      const mark=document.createElement('mark');
      mark.className='doc-destaque';
      mark.textContent=original.slice(a,b);
      frag.appendChild(mark);
      cursor=b;
    });
    if(cursor<original.length)frag.appendChild(document.createTextNode(original.slice(cursor)));
    no.replaceWith(frag);
  });
}

function filtrarCodigosPython(termo){
  // Mesma busca por palavra-chave da Documentação: título, descrição,
  // código e resultado de cada código, sem acento/caixa, com destaque.
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const busca=norm(termo).trim();
  const pagina=document.getElementById('page-codigos');
  if(!pagina)return;
  pagina.querySelectorAll('mark.doc-destaque').forEach(m=>{
    m.replaceWith(document.createTextNode(m.textContent));
  });
  pagina.normalize();
  let visiveis=0;
  pagina.querySelectorAll('.agenda-dia').forEach(card=>{
    const mostrar=!busca||norm(card.textContent).includes(busca);
    card.style.display=mostrar?'':'none';
    if(mostrar){visiveis++;if(busca)destacarTermoDocumentacao(card,busca,norm);}
  });
  const vazio=document.getElementById('codigos-sem-resultado');
  if(vazio)vazio.style.display=visiveis?'none':'block';
}

// ==================== IMPORTAÇÃO COMPLETA POR PLANILHA ====================
// Fica em Configurações e Importação (sem item novo no menu). A planilha
// modelo é gerada pelo app (.xlsx, biblioteca SheetJS via CDN guardada no
// cache offline); a importação aceita .xlsx e .csv, mostra prévia com
// novos/atualizações/erros e só grava ao confirmar, depois de oferecer o
// backup completo. Importar nunca apaga: só adiciona ou atualiza.
const IMP_ABAS = {
  // Colunas do modelo aprovado por Davidson em 18/12/2026
  // (pcm-pro-planilha-modelo-importacao.xlsx). A importação também aceita
  // colunas extras opcionais (ex.: Número da OM, Checklist) se ele adicionar.
  equipamentos: { rotulo: 'Equipamentos', colunas: [
    ['tag','TAG *',['tag','codigo','tag codigo','equipamento tag','codigo do equipamento','equipamento codigo','equipamento']],
    ['nome','Nome',['nome','nome descricao','descricao','equipamento']],
    ['area','Área/Setor',['area local','area setor','area','local','setor']],
    ['paiTag','Pai (TAG)',['pai tag','equipamento pai','tag pai','pai']],
    ['paiNome','Pai (Nome)',['pai nome','nome do pai','equipamento pai nome']],
    ['criticidade','Criticidade (A/B/C)',['criticidade a b c','criticidade']],
    ['centroCusto','Centro de Custo',['centro de custo','centro custo','cc']],
    ['critSeguranca','Crit. Segurança',['crit seguranca','criticidade seguranca'],'legado'],
    ['critProducao','Crit. Produção',['crit producao','criticidade producao'],'legado'],
    ['critQualidade','Crit. Qualidade',['crit qualidade','criticidade qualidade'],'legado'],
    ['critCusto','Crit. Custo',['crit custo','criticidade custo'],'legado'],
    ['critReserva','Crit. Reserva (sim/não)',['crit reserva sim nao','crit reserva','reserva'],'legado'],
    ['fabricanteModelo','Fabricante/Modelo',['fabricante modelo','fabricante','modelo']],
    ['ano','Ano',['ano']],
    ['horimetroAtual','Horímetro atual',['horimetro atual','horimetro']],
    ['observacoes','Observações',['observacoes','obs']]
  ], exemplos: [
    ['EXEMPLO-PR-01','Prensa Hidráulica','Produção','','','A','203001','Fabricante X / Modelo Y',2018,'','Apagar esta linha de exemplo'],
    ['EXEMPLO-PR-01-MOT','Motor da Prensa','','EXEMPLO-PR-01','Prensa Hidráulica','B','203001','',2018,'','Componente do EXEMPLO-PR-01 — apagar esta linha de exemplo'],
    ['EXEMPLO-COMP-01','Compressor de Ar','Casa de Máquinas','','','C','203002','',2020,'','Apagar esta linha de exemplo']
  ]},
  // Aba unica de itens: do Excel so sobe quem esta marcado SIM (com
  // estoque). Nao/NÃO e ignorado na importacao (contado na previa, sem
  // erro): a lista completa fica na planilha mestra, fora do app.
  // Narrativa e a descricao completa do item. Planilha antiga, sem a
  // coluna Sobressalente, continua importando como sempre foi.
  sobressalentes: { rotulo: 'Sobressalentes', colunas: [
    ['codigo','Código *',['codigo','peca']],
    ['descricao','Descrição *',['descricao','nome']],
    ['narrativa','Narrativa completa',['narrativa completa','narrativa','descricao completa','especificacao']],
    ['sobressalente','Sobressalente (sim/não)',['sobressalente sim nao','sobressalente','estoque controlado']],
    ['marca','Marca/Fabricante',['marca fabricante','marca','fabricante']],
    ['unidade','Unidade',['unidade','un']],
    ['estoque','Estoque atual',['estoque atual','estoque']],
    ['minimo','Estoque mínimo',['estoque minimo','minimo']],
    ['local','Local guardado',['local guardado','local onde esta guardada','local']],
    ['equipamentos','Equipamentos (TAG|Nome)',['equipamentos tag nome','equipamentos tags','equipamentos','equipamento']],
    ['fornecedor','Fornecedor',['fornecedor']],
    ['preco','Preço estimado (R$)',['preco estimado r','preco estimado','preco']],
    ['observacoes','Observações',['observacoes','obs']]
  ], exemplos: [
    ['EXEMPLO-ROL-001','Rolamento 6205','Rolamento rigido de esferas 6205 ZZ, 25x52x15 mm, blindagem metalica','sim','','un',4,2,'Almoxarifado A1','EXEMPLO-PR-01|Prensa Hidráulica','',85.9,'Apagar esta linha de exemplo'],
    ['EXEMPLO-RED-R2','Redutor R2','Redutor modelo XXX, fator de reducao 1:20, codigo do fabricante XXXX, marca XXX','nao','Marca XXX','un','','','','EXEMPLO-PR-01|Prensa Hidráulica','',4500,'Apagar esta linha de exemplo — nao sobe: do Excel so entra Sobressalente = sim']
  ]},
  planos: { rotulo: 'Planos', colunas: [
    ['codigo','Código do plano *',['codigo do plano','codigo','plano','manutencao']],
    ['equipamento','Equipamento *',['equipamento']],
    ['tag','TAG *',['tag']],
    ['equipe','Equipe',['equipe']],
    ['statusPlano','Status do plano',['status do plano','status plano','situacao do plano','status','situacao']],
    ['descricao','Descrição',['descricao','servico']],
    ['ft','FT *',['ft dias','ft','faixa de tempo']],
    ['ftHoras','FT (horas)',['ft horas','faixa de tempo horas']],
    ['ftUnidade','Unidade FT',['unidade ft','unidade do ft','ft unidade']],
    ['hhPrevista','HH prevista (h)',['hh prevista h','hh prevista','tempo estimado']],
    ['ultimaData','Data da última manutenção',['data da ultima manutencao','ultima manutencao','ultima data']],
    ['ultimaHorimetro','Horímetro da última manutenção',['horimetro da ultima manutencao','horimetro ultima manutencao','ultima horimetro','horimetro ultima']],
    ['horimetroAtual','Horímetro atual',['horimetro atual']],
    ['tarefas','Tarefas / Checklist',['tarefas checklist','tarefas separar por','tarefas','checklist']],
    ['pecasNecessarias','Peças necessárias',['pecas necessarias codigo x qtd separar por','pecas necessarias','pecas','materiais']]
  ], exemplos: [
    ['EXEMPLO-PREV-001','Prensa Hidráulica','EXEMPLO-PR-01','Mecânica','Ativo','Preventiva mensal da prensa',30,'','Dias',2.5,'01/12/2026','','','Inspecionar vazamentos\nLubrificar guias\nTestar segurança','EXEMPLO-ROL-001;1'],
    ['EXEMPLO-PREV-002','Compressor de Ar','EXEMPLO-COMP-01','Elétrica','Ativo','Inspeção elétrica do compressor',90,'','Dias',1.5,'15/11/2026','','','Medir corrente\nReapertar conexões','']
  ]},
  ordens: { rotulo: 'Ordens', colunas: [
    // Número externo (outro sistema) é opcional: quem não tem sistema
    // deixa vazio e a ordem vive só pelo número interno OM-AAAA-NNNN, que o
    // app sempre gera. Cabeçalhos antigos (numero/om/ordem) também caem aqui.
    ['numeroExterno','Número da ordem (externo)',['numero da ordem externo','numero externo','numero da ordem','numeroexterno','numero','om','ordem']],
    ['dataAbertura','Data de abertura',['data de abertura','abertura']],
    ['equipamento','Equipamento *',['equipamento']],
    ['tag','TAG *',['tag']],
    ['setor','Setor',['setor area','setor','area']],
    ['tipo','Tipo',['tipo','tipo de manutencao']],
    ['plano','Plano',['plano','codigo do plano','plano manutencao']],
    ['prioridade','Prioridade',['prioridade']],
    ['urgencia','Urgência',['urgencia']],
    ['solicitante','Solicitante',['solicitante','origem']],
    ['responsavel','Responsável/Equipe',['responsavel equipe','responsavel','equipe']],
    ['status','Status',['status']],
    ['dataPrevista','Data prevista',['data prevista','prevista']],
    ['hhPrevista','HH prevista (h)',['hh prevista h','hh prevista']],
    ['qtdTecnicos','Qtd. técnicos',['qtd tecnicos','quantidade de tecnicos','tecnicos']],
    ['descricao','Descrição do serviço *',['descricao do servico','descricao','servico']],
    ['falha','Falha/Necessidade',['falha necessidade','falha']],
    ['materiais','Materiais/Recursos',['materiais recursos','materiais necessarios','materiais']],
    ['recomendacoesSeguranca','Recomendações de segurança',['recomendacoes de seguranca','recomendacoes seguranca','seguranca']],
    // Colunas extras opcionais (não vão no modelo; a de número interno vai na
    // planilha exportada, para a reimportação atualizar sem duplicar):
    ['numeroInterno','Número interno (PCM Pro)',['numero interno pcm pro','numero interno','numerointerno','numero da om','om interna']],
    ['checklist','Checklist',['checklist separar por','checklist','tarefas']],
    ['hhRealizada','HH realizada',['hh realizada']],
    ['tecnicoNome','Nome do técnico',['nome do tecnico','tecnico']],
    ['tecnicoChapa','Chapa / matrícula',['chapa matricula','chapa']],
    ['responsavelChapa','Chapa do responsável',['chapa do responsavel','responsavel chapa']],
    ['dataHoraInicio','Início (data e hora)',['inicio data e hora','inicio']],
    ['dataHoraFim','Término (data e hora)',['termino data e hora','termino','fim']],
    ['execucao','Serviço executado',['servico executado','execucao']]
  ], colunasModelo: 19, exemplos: [
    ['','18/12/2026','Prensa Hidráulica','EXEMPLO-PR-01','Utilidades','Corretiva','CORR','Alta','Urgente','','Mecânica','Aberta','19/12/2026',2.5,2,'Trocar rolamento','Ruído anormal','EXEMPLO-ROL-001;1','']
  ]}
};
let impPreviaAtual = null;

function impNorm(v){ return normalizarTextoEq(v).replace(/[^a-z0-9]+/g,' ').trim(); }
function impTexto(v){ return v===null||v===undefined?'':String(v).trim(); }
function impNumero(v){
  if(v===null||v===undefined||v==='') return null;
  if(typeof v==='number') return Number.isFinite(v)?v:null;
  let s=String(v).trim().replace(/[R$\s]/g,'');
  if(!s) return null;
  if(s.includes(',')&&s.includes('.')) s=s.replace(/\./g,'').replace(',','.');
  else s=s.replace(',','.');
  const n=Number(s);
  return Number.isFinite(n)?n:null;
}
function impData(v){
  // Devolve {iso} ou {erro}. Aceita dd/mm/aaaa, aaaa-mm-dd e célula de data do Excel.
  if(v===null||v===undefined||v==='') return {iso:''};
  if(v&&typeof v.getTime==='function'&&!Number.isNaN(v.getTime())) return {iso:dataLocalISO(v)};
  if(typeof v==='number'){ // serial do Excel
    const d=new Date(Math.round((v-25569)*86400000));
    return Number.isNaN(d.getTime())?{erro:'data inválida'}:{iso:dataLocalISO(new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))};
  }
  const s=String(v).trim();
  const d=mapa52ParseData(s.slice(0,10));
  if(!d||Number.isNaN(d.getTime())) return {erro:`data inválida (“${s}”) — use dd/mm/aaaa`};
  // Rejeita 31/02 etc.: a data montada tem que bater com o que foi digitado.
  const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if(m&&(+m[1]!==d.getDate()||+m[2]!==d.getMonth()+1)) return {erro:`data inválida (“${s}”)`};
  return {iso:dataLocalISO(d)};
}
function impDataHora(v){
  if(v===null||v===undefined||v==='') return {iso:''};
  if(v&&typeof v.getTime==='function'&&!Number.isNaN(v.getTime())){
    const p=n=>String(n).padStart(2,'0');
    return {iso:`${dataLocalISO(v)}T${p(v.getHours())}:${p(v.getMinutes())}`};
  }
  const s=String(v).trim();
  const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2}))?/);
  if(m){
    const d=impData(`${m[1]}/${m[2]}/${m[3]}`);
    if(d.erro) return d;
    return {iso:`${d.iso}T${String(m[4]||'00').padStart(2,'0')}:${m[5]||'00'}`};
  }
  const iso=s.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})/);
  if(iso) return {iso:`${iso[1]}T${iso[2]}:${iso[3]}`};
  const soData=impData(s);
  return soData.erro?soData:{iso:soData.iso?soData.iso+'T00:00':''};
}
function impEquipe(v){
  const n=impNorm(v);
  if(!n) return null;
  const tokens=n.split(' ').filter(Boolean);
  const ele=tokens.some(t=>t.startsWith('eletr')||t==='ele'||t==='elet');
  const mec=tokens.some(t=>t.startsWith('mecan')||t==='mec');
  if(ele&&mec) return 'Mecânica/Elétrica';
  if(ele) return 'Elétrica';
  if(mec) return 'Mecânica';
  return undefined; // inválida
}
function impEhExemplo(valores){
  return valores.some(v=>/^\s*EXEMPLO[-_ ]/i.test(String(v??''))||String(v??'').includes('[EXEMPLO]'));
}
function impMapearCabecalho(aba,cabecalho){
  // Posição da coluna não manda. Passadas, nesta ordem:
  // 1) cabeçalho canônico exato (1º alias de cada campo: "TAG*",
  //    "Nome", "Área/Local", "Pai (TAG)", "Código"...) — vence coluna
  //    parecida esteja onde estiver ("Código"/"Descrição"/"Local"
  //    antes não roubam TAG/Nome/Área de Equipamentos);
  // 2) qualquer alias exato ("Código" vence "Código do fabricante");
  // 3) alias como começo, com o alias mais longo vencendo
  //    ("numero" não rouba "Número interno (PCM Pro)").
  const mapa={};
  const normas=(cabecalho||[]).map(c=>impNorm(c));
  const tentar=(modo)=>{
    normas.forEach((n,idx)=>{
      if(!n||Object.values(mapa).includes(idx))return;
      let melhor=null;
      IMP_ABAS[aba].colunas.forEach(([campo,,aliases])=>{
        if(mapa[campo]!==undefined)return;
        aliases.forEach((a,i)=>{
          const casa=modo==='canonico'?(i===0&&n===a)
            :modo==='exato'?(n===a):(n.startsWith(a+' '));
          if(casa&&(!melhor||a.length>melhor.tamanho))melhor={campo,tamanho:a.length};
        });
      });
      if(melhor)mapa[melhor.campo]=idx;
    });
  };
  tentar('canonico'); tentar('exato'); tentar('prefixo');
  return mapa;
}
function impLinhasParaRegistros(aba,linhas){
  // linhas: matriz (1ª linha = cabeçalho). Devolve registros brutos por campo.
  if(!linhas||!linhas.length) return {registros:[],semCabecalho:false};
  const mapa=impMapearCabecalho(aba,linhas[0]);
  if(!Object.keys(mapa).length) return {registros:[],semCabecalho:true};
  const registros=[];
  for(let i=1;i<linhas.length;i++){
    const linha=linhas[i]||[];
    if(linha.every(c=>impTexto(c)==='')) continue;
    const reg={_linha:i+1,_valores:linha};
    Object.entries(mapa).forEach(([campo,idx])=>{ reg[campo]=linha[idx]; });
    registros.push(reg);
  }
  return {registros,semCabecalho:false};
}

// ---- Validação por aba: devolve {validos:[{dados,existente}], erros:[], exemplos:n}
function impValidarEquipamentos(regs){
  // Identidade = TAG + Nome normalizados: TAG repetida com nomes
  // diferentes entra como equipamentos diferentes; mesmo TAG + Nome
  // repetido no arquivo é erro; reimportar atualiza o mesmo cadastro.
  const cadastro=lerEquipamentos();
  const existentes=new Map(cadastro.map(e=>[eqIdentidadeRegistro(e),e]));
  const tagsCadastro=new Set(cadastro.map(e=>eqParteIdentidade(e.tag)));
  const vistos=new Set(); const validos=[]; const erros=[]; const avisos=[]; let exemplos=0;
  const vistosDados=[];
  const tagsNoArquivo=new Map(), nomesNoArquivo=new Map(), codigoPorNomeArquivo=new Map();
  regs.forEach(r=>{
    if(impEhExemplo(r._valores))return;
    const tagN=eqParteIdentidade(r.tag), nomeN=eqParteIdentidade(r.nome);
    if(tagN)tagsNoArquivo.set(tagN,(tagsNoArquivo.get(tagN)||0)+1);
    if(nomeN){nomesNoArquivo.set(nomeN,(nomesNoArquivo.get(nomeN)||0)+1); if(tagN&&!codigoPorNomeArquivo.has(nomeN))codigoPorNomeArquivo.set(nomeN,tagN);}
  });
  // Migração de código: Nome único no cadastro + código novo na
  // planilha (Nome | Equipamento) = mesmo equipamento, só muda o
  // código/TAG — não cria duplicado nem perde FMEA/ficha/vínculos.
  const cadastroPorNome=new Map(), cadastroPorTag=new Map();
  cadastro.forEach(e=>{
    const n=eqParteIdentidade(e.nome), t=eqParteIdentidade(e.tag);
    if(n){if(!cadastroPorNome.has(n))cadastroPorNome.set(n,[]); cadastroPorNome.get(n).push(e);}
    if(t){if(!cadastroPorTag.has(t))cadastroPorTag.set(t,[]); cadastroPorTag.get(t).push(e);}
  });
  const migracoes=[];
  regs.forEach(r=>{
    if(impEhExemplo(r._valores)){exemplos++;return;}
    const tag=impTexto(r.tag), nome=impTexto(r.nome);
    if(!tag){erros.push(`Linha ${r._linha}: TAG vazia.`);return;}
    if(!nome&&((tagsNoArquivo.get(eqParteIdentidade(tag))||0)>1||tagsCadastro.has(eqParteIdentidade(tag)))){
      erros.push(`Linha ${r._linha}: TAG “${tag}” repetida sem Nome — informe o Nome para separar os equipamentos (identidade é TAG + Nome).`);return;
    }
    const chave=eqChaveIdentidade(tag,nome);
    if(vistos.has(chave)){erros.push(`Linha ${r._linha}: equipamento “${nome||tag}” com a TAG “${tag}” repetido no arquivo (TAG pode repetir, TAG + Nome não).`);return;}
    // Troca TAG <-> Área/Pai: linha trocada em relação ao cadastro ou
    // a uma linha anterior do próprio arquivo não cria duplicado —
    // atualiza o equipamento certo (com aviso na prévia) ou, se a
    // linha certa já veio no arquivo, é ignorada como repetida.
    const dadosBrutos={tag,nome,area:impTexto(r.area),paiTag:impTexto(r.paiTag)};
    let existenteTroca=null;
    if(!existentes.has(chave)){
      existenteTroca=eqAcharTrocaNaLista(dadosBrutos,cadastro);
      const linhaCerta=existenteTroca?null:eqAcharTrocaNaLista(dadosBrutos,vistosDados);
      if(linhaCerta){
        avisos.push(`Linha ${r._linha}: “${nome}” com TAG e Área/Pai trocados (“${tag}” / “${dadosBrutos.area||dadosBrutos.paiTag}”) repetido no arquivo — linha ignorada para não duplicar.`);
        return;
      }
      if(existenteTroca){
        avisos.push(`Linha ${r._linha}: “${nome}” veio com TAG e Área/Pai trocados (“${tag}” / “${dadosBrutos.area||dadosBrutos.paiTag}”) — vai atualizar o cadastro certo “${existenteTroca.tag} / ${existenteTroca.nome} / ${existenteTroca.area||existenteTroca.paiTag||''}”, sem duplicar. Confira as colunas TAG* e Área/Local da planilha.`);
      }
    }
    // Sem cadastro exato (código+Nome) e sem troca de colunas: se o
    // Nome existe uma única vez no cadastro, é o mesmo equipamento
    // com código novo — migra a TAG dele. Nome repetido no cadastro
    // ou código novo já de outro Nome (que não está sendo renumerado
    // nesta mesma planilha) não migra no escuro: erro claro na prévia.
    let existenteMigracao=null, mesclarIds=[];
    const exato=existentes.get(chave)||null;
    if(!exato&&!existenteTroca&&nome){
      const mesmoNome=cadastroPorNome.get(eqParteIdentidade(nome))||[];
      if(mesmoNome.length>1){
        erros.push(`Linha ${r._linha}: Nome “${nome}” existe ${mesmoNome.length} vezes no app com códigos diferentes (${mesmoNome.map(e=>e.tag).join(', ')}) — não dá para saber qual recebe o código “${tag}”. Ajuste o Nome na planilha ou no app e suba de novo; nada foi duplicado.`);
        return;
      }
      if(mesmoNome.length===1){
        const donos=(cadastroPorTag.get(eqParteIdentidade(tag))||[]).filter(e=>e.id!==mesmoNome[0].id);
        const renumerando=donos.length&&donos.every(e=>{
          const codArquivo=codigoPorNomeArquivo.get(eqParteIdentidade(e.nome));
          return codArquivo&&codArquivo!==eqParteIdentidade(e.tag);
        });
        if(donos.length&&!renumerando){
          erros.push(`Linha ${r._linha}: código “${tag}” já pertence a “${donos[0].nome||donos[0].tag}” no app — não migrei “${nome}” para esse código. Confira a coluna Equipamento da planilha.`);
          return;
        }
        existenteMigracao=mesmoNome[0];
        migracoes.push({nome,de:mesmoNome[0].tag,para:tag});
      }
    }
    if(exato&&nome&&(nomesNoArquivo.get(eqParteIdentidade(nome))||0)===1){
      // Já entrou o código novo numa subida anterior e sobrou o
      // cadastro antigo com o mesmo Nome (duplicado): mescla o antigo
      // neste, reapontando vínculos, em vez de deixar dois iguais.
      const outros=(cadastroPorNome.get(eqParteIdentidade(nome))||[]).filter(e=>e.id!==exato.id);
      if(outros.length===1){mesclarIds=[outros[0].id]; migracoes.push({nome,de:outros[0].tag,para:tag,mescla:true});}
      else if(outros.length>1)avisos.push(`Linha ${r._linha}: “${nome}” tem ${outros.length+1} cadastros no app com códigos diferentes — atualizei só o de código “${tag}” e não mesclei os outros. Confira em Equipamentos.`);
    }
    vistos.add(chave); vistosDados.push(dadosBrutos);
    let ano='';
    if(impTexto(r.ano)!==''){
      ano=impNumero(r.ano);
      if(ano===null||!Number.isInteger(ano)||ano<1900||ano>2100){erros.push(`Linha ${r._linha}: ano inválido (“${impTexto(r.ano)}”).`);return;}
    }
    const critBruta=impTexto(r.criticidade);
    if(critBruta&&!['alta','media','baixa','a','b','c','1','2','3'].some(x=>impNorm(critBruta).startsWith(x))){
      erros.push(`Linha ${r._linha}: criticidade inválida (“${critBruta}”) — use A, B, C ou Alta, Média ou Baixa.`);return;
    }
    const horimetroAtual=impTexto(r.horimetroAtual)===''?null:impNumero(r.horimetroAtual);
    if(impTexto(r.horimetroAtual)!==''&&(horimetroAtual===null||horimetroAtual<0)){erros.push(`Linha ${r._linha}: horímetro atual inválido (“${impTexto(r.horimetroAtual)}”).`);return;}
    const critResp={critSeguranca:critNivelValido(r.critSeguranca),critProducao:critNivelValido(r.critProducao),
      critQualidade:critNivelValido(r.critQualidade),critCusto:critNivelValido(r.critCusto),critReserva:critReservaValida(r.critReserva)};
    const calcCrit=calcularCriticidadeEq(critResp);
    validos.push({existente:existenteTroca||existenteMigracao||existentes.get(chave)||null,_linha:r._linha,_mesclarIds:mesclarIds,dados:{
      tag:existenteTroca?existenteTroca.tag:tag,nome,
      area:existenteTroca?(existenteTroca.area||impTexto(r.area)):impTexto(r.area),
      paiTag:existenteTroca?(existenteTroca.paiTag||''):impTexto(r.paiTag),
      paiNome:existenteTroca?(existenteTroca.paiNome||''):impTexto(r.paiNome),
      // Letra/Alta-Média-Baixa na planilha = definição manual; sem letra
      // mas com as 5 respostas, o app calcula; tudo vazio não apaga.
      criticidade:critBruta?criticidadeValidaEq(critBruta):(calcCrit?calcCrit.criticidade:''),
      criticidadeManual:critBruta?true:(calcCrit?false:''),
      ...critResp,
      centroCusto:impTexto(r.centroCusto),fabricanteModelo:impTexto(r.fabricanteModelo),ano,horimetroAtual,observacoes:impTexto(r.observacoes)}});
  });
  if(migracoes.length){
    const ex=migracoes.slice(0,3).map(m=>`“${m.nome}” ${m.de} → ${m.para}`).join('; ');
    avisos.push(`${migracoes.length} equipamento(s) vão ficar com o código novo da planilha pelo Nome, sem duplicar (mesmo cadastro, FMEA/ficha/vínculos preservados): ${ex}${migracoes.length>3?'…':''}.`);
  }
  // Árvore: pai pode estar no app ou na própria planilha, resolvido por
  // Pai (TAG) + Pai (Nome); só TAG quando ela é única. Pai ambíguo,
  // inexistente, ele mesmo ou ciclo = aviso e elo ignorado (célula vazia
  // não apaga o pai já cadastrado); o equipamento entra normalmente.
  const tagMigradaPorId=new Map(validos.filter(v=>v.existente).map(v=>[v.existente.id,v.dados.tag]));
  const conhecidos=[
    ...cadastro.map(e=>tagMigradaPorId.has(e.id)?{...e,tag:tagMigradaPorId.get(e.id)}:e),
    ...validos.filter(v=>!v.existente).map(v=>({id:'novo:'+eqChaveIdentidade(v.dados.tag,v.dados.nome),
      tag:v.dados.tag,nome:v.dados.nome,paiTag:v.dados.paiTag,paiNome:v.dados.paiNome}))
  ];
  const paiProposto=new Map(conhecidos.map(e=>[e.id||eqIdentidadeRegistro(e),
    eqPaiDe(e,conhecidos)?.id||'']));
  validos.forEach(v=>{
    if(!v.dados.paiTag&&!v.dados.paiNome)return;
    const pai=eqResolverNaLista(v.dados.paiNome,v.dados.paiTag,conhecidos);
    if(!pai){
      const ambiguo=v.dados.paiTag&&!v.dados.paiNome&&eqTagRepetida(v.dados.paiTag,conhecidos);
      avisos.push(ambiguo
        ?`Linha ${v._linha}: pai só pela TAG “${v.dados.paiTag}”, que repete para vários equipamentos — informe também Pai (Nome); elo ignorado, equipamento importado sem pai.`
        :`Linha ${v._linha}: pai “${v.dados.paiTag}${v.dados.paiNome?' — '+v.dados.paiNome:''}” não encontrado no app nem na planilha — elo ignorado, equipamento importado sem pai.`);
      v.dados.paiTag=''; v.dados.paiNome=''; return;
    }
    const chaveFilho=v.existente?.id||('novo:'+eqChaveIdentidade(v.dados.tag,v.dados.nome));
    if(pai.id===chaveFilho||eqChaveIdentidade(pai.tag,pai.nome)===eqChaveIdentidade(v.dados.tag,v.dados.nome)){
      avisos.push(`Linha ${v._linha}: equipamento não pode ser pai dele mesmo — elo ignorado.`);
      v.dados.paiTag=''; v.dados.paiNome=''; return;
    }
    const anterior=paiProposto.get(chaveFilho)||'';
    paiProposto.set(chaveFilho,pai.id);
    let atual=pai.id; const vistosCiclo=new Set();
    while(atual&&paiProposto.get(atual)){
      if(atual===chaveFilho||vistosCiclo.has(atual)){
        avisos.push(`Linha ${v._linha}: pai “${v.dados.paiTag}” criaria ciclo na árvore — elo ignorado.`);
        v.dados.paiTag=''; v.dados.paiNome=''; paiProposto.set(chaveFilho,anterior); break;
      }
      vistosCiclo.add(atual); atual=paiProposto.get(atual);
    }
    if(v.dados.paiTag||v.dados.paiNome){ v.dados.paiTag=pai.tag; v.dados.paiNome=pai.nome||''; }
  });
  return {validos,erros,exemplos,avisos};
}
function impValidarPlanos(regs,cadastroEquipamentos){
  // Formato do ERP do Davidson: "Equipamento (TAG)" traz só o código do
  // equipamento (ex.: BBA019), sem Nome em coluna separada. Esse código
  // vale como TAG do plano: se a TAG é única no cadastro (ou o Nome
  // bate), liga e guarda o Nome; senão o plano entra com o próprio
  // código como equipamento/TAG em texto, sem erro. Identidade do
  // plano = código + TAG + Nome do equipamento: mesmo código em
  // equipamentos diferentes (ex.: LIMP115 em BBA019 e UTL001) coexiste.
  const cadastroEq=cadastroEquipamentos||lerEquipamentos();
  const planosAtuais=lerPlanos();
  const existentes=new Map(planosAtuais.map(p=>[chavePlanoEquip(p),p]));
  const porCodigoTag=new Map();
  planosAtuais.forEach(p=>{
    const k=eqParteIdentidade(p.codigo)+'|'+eqParteIdentidade(p.tag);
    if(!porCodigoTag.has(k))porCodigoTag.set(k,[]);
    porCodigoTag.get(k).push(p);
  });
  const vistos=new Set(); const validos=[]; const erros=[]; let exemplos=0;
  regs.forEach(r=>{
    if(impEhExemplo(r._valores)){exemplos++;return;}
    const codigo=impTexto(r.codigo); const sep=separarEquipamentoTag(r.equipamento,r.tag);
    let equipamento=sep.equipamento, tag=sep.tag;
    if(tag&&(!equipamento||eqParteIdentidade(equipamento)===eqParteIdentidade(tag))){
      equipamento=eqResolverNaLista('',tag,cadastroEq)?.nome||tag;
    }else if(equipamento&&tag){
      const resolvido=eqResolverNaLista(equipamento,tag,cadastroEq);
      if(resolvido){equipamento=resolvido.nome||equipamento;tag=resolvido.tag||tag;}
    }
    if(!codigo||!tag){erros.push(`Linha ${r._linha}: código do plano e Equipamento (TAG) são obrigatórios.`);return;}
    if(!equipamento)equipamento=tag;
    const chave=chavePlanoEquip({codigo,equipamento,tag});
    if(vistos.has(chave)){erros.push(`Linha ${r._linha}: plano “${codigo}” do equipamento “${equipamento}” (TAG “${tag}”) repetido no arquivo.`);return;}
    vistos.add(chave);
    let ft=impNumero(r.ft); const ftHoras=impNumero(r.ftHoras);
    let ftUnidade=ftUnidadeValida(r.ftUnidade);
    if(impTexto(r.ftUnidade)&&!ftUnidade){erros.push(`Linha ${r._linha}: Unidade FT inválida (“${impTexto(r.ftUnidade)}”) — use Dias ou Horas.`);return;}
    if(ftHoras!==null){ if(ft===null)ft=ftHoras; if(!ftUnidade)ftUnidade='Horas'; }
    const detectado=detectarFtHorasDescricao(r.descricao);
    if(!ftUnidade&&detectado!==null&&(ft===null||ft===detectado)){ftUnidade='Horas';if(ft===null)ft=detectado;}
    if(!ftUnidade)ftUnidade='Dias';
    if(ft===null||ft<=0||(ftUnidade==='Dias'&&!Number.isInteger(ft))){erros.push(`Linha ${r._linha}: FT inválido (“${impTexto(r.ft||r.ftHoras)}”) — informe dias (ex.: 90) ou horas (ex.: FT (horas) = 250 / Unidade FT = Horas).`);return;}
    const ultimaHorimetro=impTexto(r.ultimaHorimetro)===''?null:impNumero(r.ultimaHorimetro);
    const horimetroAtual=impTexto(r.horimetroAtual)===''?null:impNumero(r.horimetroAtual);
    if((impTexto(r.ultimaHorimetro)!==''&&(ultimaHorimetro===null||ultimaHorimetro<0))||(impTexto(r.horimetroAtual)!==''&&(horimetroAtual===null||horimetroAtual<0))){erros.push(`Linha ${r._linha}: horímetro inválido — informe número maior ou igual a zero.`);return;}
    const equipe=impEquipe(r.equipe);
    if(equipe===undefined){erros.push(`Linha ${r._linha}: equipe inválida (“${impTexto(r.equipe)}”) — use Mecânica ou Elétrica.`);return;}
    const hh=impTexto(r.hhPrevista)===''?null:impNumero(r.hhPrevista);
    if(impTexto(r.hhPrevista)!==''&&(hh===null||hh<0)){erros.push(`Linha ${r._linha}: HH prevista inválida (“${impTexto(r.hhPrevista)}”).`);return;}
    const ultima=impData(r.ultimaData);
    if(ultima.erro){erros.push(`Linha ${r._linha}: ${ultima.erro}.`);return;}
    const statusBruto=impTexto(r.statusPlano);
    const statusImportado=statusBruto?statusPlanoValido(statusBruto):'';
    if(statusBruto&&!statusImportado){erros.push(`Linha ${r._linha}: Status do plano inválido (“${statusBruto}”) — use Ativo ou Obsoleto.`);return;}
    const marcador=extrairMarcadorObsoletoPecas(r.pecasNecessarias);
    const pecas=marcador.pecas.split(/[|\r\n]+/).map(s=>s.trim()).filter(Boolean)
      .map(s=>{const m=s.match(/^(.+?)\s*(?:x|\*|;|:)\s*(\d+(?:[.,]\d+)?)$/i);return m?`${m[1].trim()};${String(impNumero(m[2])).replace('.',',')}`:s;}).join('\n');
    let existente=existentes.get(chave)||null;
    if(!existente){
      const candidatos=porCodigoTag.get(eqParteIdentidade(codigo)+'|'+eqParteIdentidade(tag))||[];
      const semNome=candidatos.filter(p=>!impTexto(p.equipamento)||eqParteIdentidade(p.equipamento)===eqParteIdentidade(p.tag));
      if(eqParteIdentidade(equipamento)===eqParteIdentidade(tag)){
        // Só código: atualiza o plano guardado só com código; se há um
        // único plano desse código+TAG já com Nome, é ele (não duplica).
        existente=semNome[0]||(candidatos.length===1?candidatos[0]:null);
      }else if(semNome.length===1){
        // Plano antigo só com código ganha o Nome resolvido agora.
        existente=semNome[0];
      }
    }
    validos.push({existente,_linha:r._linha,dados:{
      codigo,equipamento,tag,descricao:impTexto(r.descricao),equipe:equipe||'',
      statusPlano:marcador.obsoleto?'Obsoleto':statusImportado,
      ft,ftUnidade,hhPrevista:hh,ultimaData:ultima.iso,ultimaHorimetro,horimetroAtual,
      tarefas:impTexto(r.tarefas).split(/[|\r\n]+/).map(s=>s.trim()).filter(Boolean).join('\n'),
      pecasNecessarias:pecas}});
  });
  return {validos,erros,exemplos};
}
function impValidarSobressalentes(regs){
  const existentes=new Map(); lerSobressalentes().forEach(p=>{const k=chaveCodigoItem(p.codigo); if(k&&!existentes.has(k))existentes.set(k,p);});
  const vistos=new Set(); const validos=[]; const erros=[]; let exemplos=0, ignoradosNao=0;
  regs.forEach(r=>{
    if(impEhExemplo(r._valores)){exemplos++;return;}
    // Do Excel só sobe SIM: não/NÃO é ignorado (não é erro, não entra
    // nem atualiza cadastro existente). Sem a coluna/célula vazia,
    // continua como sempre foi (entra como sobressalente).
    let sobressalente=null;
    const sobBruto=impNorm(r.sobressalente);
    if(sobBruto){
      if(['sim','s','true','1','yes'].includes(sobBruto))sobressalente=true;
      else if(['nao','n','false','0','no'].includes(sobBruto)){ignoradosNao++;return;}
      else{erros.push(`Linha ${r._linha}: Sobressalente inválido (“${impTexto(r.sobressalente)}”) — use sim ou não.`);return;}
    }
    const codigo=impTexto(r.codigo), descricao=impTexto(r.descricao);
    if(!codigo||!descricao){erros.push(`Linha ${r._linha}: código e descrição da peça são obrigatórios.`);return;}
    const chave=chaveCodigoItem(codigo);
    if(vistos.has(chave)){erros.push(`Linha ${r._linha}: código “${codigo}” repetido no arquivo.`);return;}
    vistos.add(chave);
    const nums={};
    for(const campo of ['estoque','minimo','preco']){
      if(impTexto(r[campo])===''){nums[campo]=null;continue;}
      nums[campo]=impNumero(r[campo]);
      if(nums[campo]===null||nums[campo]<0){erros.push(`Linha ${r._linha}: ${campo} inválido (“${impTexto(r[campo])}”).`);return;}
    }
    validos.push({existente:existentes.get(chave)||null,_linha:r._linha,dados:{
      codigo,descricao,narrativa:impTexto(r.narrativa),sobressalente,marca:impTexto(r.marca),
      unidade:impTexto(r.unidade),estoque:nums.estoque,minimo:nums.minimo,
      local:impTexto(r.local),equipamentos:impTexto(r.equipamentos),fornecedor:impTexto(r.fornecedor),
      preco:nums.preco,observacoes:impTexto(r.observacoes)}});
  });
  return {validos,erros,exemplos,ignoradosNao};
}
function impValidarOrdens(regs){
  const ordensAtuais=lerOrdens();
  const existentesInterno=new Map(ordensAtuais.map(o=>[normalizarTextoEq(o.numero),o]));
  const existentesExterno=new Map(ordensAtuais.filter(o=>impTexto(o.numeroExterno)).map(o=>[normalizarTextoEq(o.numeroExterno),o]));
  const vistosExterno=new Set(), vistosInterno=new Set();
  const validos=[]; const erros=[]; let exemplos=0;
  const tipos=['Corretiva','Preventiva','Preditiva','Inspeção','Melhoria','Lubrificação'];
  const prioridades=['Baixa','Média','Alta','Crítica'];
  const statusLista=['Aberta','Planejada','Programada','Em execução','Concluída','Encerrada','Cancelada'];
  const achaLista=(lista,v)=>lista.find(x=>impNorm(x)===impNorm(v));
  regs.forEach(r=>{
    if(impEhExemplo(r._valores)){exemplos++;return;}
    const sep=separarEquipamentoTag(r.equipamento,r.tag); const equipamento=sep.equipamento, tag=sep.tag, descricao=impTexto(r.descricao);
    if(!equipamento||!tag||!descricao){erros.push(`Linha ${r._linha}: equipamento, TAG e descrição do serviço são obrigatórios (equipamento e TAG em colunas separadas).`);return;}
    let numeroExterno=impTexto(r.numeroExterno);
    let numeroInterno=impTexto(r.numeroInterno);
    // Planilha antiga/exportada com "Número da OM" trazendo número do sistema externo
    // (fora do padrão OM-AAAA-NNNN): esse número é externo, não interno.
    if(numeroInterno&&!/^OM-\d{4}-\d+$/i.test(numeroInterno)){
      if(!numeroExterno) numeroExterno=numeroInterno;
      numeroInterno='';
    }
    if(numeroExterno){
      const chave=normalizarTextoEq(numeroExterno);
      if(vistosExterno.has(chave)){erros.push(`Linha ${r._linha}: número externo “${numeroExterno}” repetido no arquivo.`);return;}
      vistosExterno.add(chave);
    }
    if(numeroInterno){
      const chave=normalizarTextoEq(numeroInterno);
      if(vistosInterno.has(chave)){erros.push(`Linha ${r._linha}: número interno “${numeroInterno}” repetido no arquivo.`);return;}
      vistosInterno.add(chave);
    }
    const porInterno=numeroInterno?existentesInterno.get(normalizarTextoEq(numeroInterno)):null;
    const porExterno=numeroExterno?existentesExterno.get(normalizarTextoEq(numeroExterno)):null;
    if(porInterno&&porExterno&&porInterno.id!==porExterno.id){
      erros.push(`Linha ${r._linha}: número interno “${numeroInterno}” e número externo “${numeroExterno}” são de ordens diferentes no app.`);return;
    }
    const existente=porInterno||porExterno||null;
    let tipo=impTexto(r.tipo)?achaLista(tipos,r.tipo):'Corretiva';
    let plano=impTexto(r.plano);
    if(ehPlanoCorretiva(plano)){plano=codigoCorretiva();tipo='Corretiva';}
    else if(plano&&tipo==='Corretiva'&&planoCadastradoPorCodigo(plano))tipo='Preventiva';
    if(!plano)plano=planoOrdemTexto({solicitante:impTexto(r.solicitante),descricao})||(tipo==='Corretiva'?codigoCorretiva():'');
    if(!tipo){erros.push(`Linha ${r._linha}: tipo inválido (“${impTexto(r.tipo)}”) — use ${tipos.join(', ')}.`);return;}
    const prioridade=impTexto(r.prioridade)?(impNorm(r.prioridade)==='urgente'?'Crítica':achaLista(prioridades,r.prioridade)):'Média';
    if(!prioridade){erros.push(`Linha ${r._linha}: prioridade inválida (“${impTexto(r.prioridade)}”).`);return;}
    // Urgência vazia = '' para a mescla não apagar a já cadastrada.
    const urgencia=impTexto(r.urgencia)?urgenciaValida(r.urgencia):'';
    if(impTexto(r.urgencia)&&!urgencia){erros.push(`Linha ${r._linha}: urgência inválida (“${impTexto(r.urgencia)}”) — use Emergência, Urgente, Normal ou Baixa.`);return;}
    const status=impTexto(r.status)?achaLista(statusLista,r.status):'Aberta';
    if(!status){erros.push(`Linha ${r._linha}: status inválido (“${impTexto(r.status)}”) — use ${statusLista.join(', ')}.`);return;}
    const abertura=impData(r.dataAbertura), prevista=impData(r.dataPrevista);
    if(abertura.erro){erros.push(`Linha ${r._linha}: data de abertura — ${abertura.erro}.`);return;}
    if(prevista.erro){erros.push(`Linha ${r._linha}: data prevista — ${prevista.erro}.`);return;}
    const inicio=impDataHora(r.dataHoraInicio), fim=impDataHora(r.dataHoraFim);
    if(inicio.erro){erros.push(`Linha ${r._linha}: início — ${inicio.erro}.`);return;}
    if(fim.erro){erros.push(`Linha ${r._linha}: término — ${fim.erro}.`);return;}
    if(inicio.iso&&fim.iso&&fim.iso<inicio.iso){erros.push(`Linha ${r._linha}: término anterior ao início.`);return;}
    const hhP=impTexto(r.hhPrevista)===''?null:impNumero(r.hhPrevista);
    const hhR=impTexto(r.hhRealizada)===''?null:impNumero(r.hhRealizada);
    if((impTexto(r.hhPrevista)!==''&&(hhP===null||hhP<0))||(impTexto(r.hhRealizada)!==''&&(hhR===null||hhR<0))){erros.push(`Linha ${r._linha}: HH inválida ou negativa.`);return;}
    let qtdTec=null;
    if(impTexto(r.qtdTecnicos)!==''){
      qtdTec=impNumero(r.qtdTecnicos);
      if(qtdTec===null||!Number.isInteger(qtdTec)||qtdTec<1){erros.push(`Linha ${r._linha}: quantidade de técnicos inválida (“${impTexto(r.qtdTecnicos)}”).`);return;}
    }
    validos.push({existente,_linha:r._linha,dados:{
      numeroExterno,numeroInterno,dataAbertura:abertura.iso,equipamento,tag,setor:impTexto(r.setor),tipo,prioridade,urgencia,
      plano,solicitante:impTexto(r.solicitante),responsavel:impTexto(r.responsavel),responsavelChapa:impTexto(r.responsavelChapa),status,
      dataPrevista:prevista.iso,hhPrevista:hhP,qtdTecnicos:qtdTec,hhRealizada:hhR,descricao,
      checklistTexto:impTexto(r.checklist),falha:impTexto(r.falha),materiais:impTexto(r.materiais),recomendacoesSeguranca:normalizarRecomendacoesSeguranca(r.recomendacoesSeguranca),
      tecnicoNome:impTexto(r.tecnicoNome),tecnicoChapa:impTexto(r.tecnicoChapa),
      assinaturaExecutante:assinaturaChapaNome(impTexto(r.tecnicoChapa),impTexto(r.tecnicoNome)),
      dataHoraInicio:inicio.iso,dataHoraFim:fim.iso,execucao:impTexto(r.execucao)}});
  });
  return {validos,erros,exemplos};
}
const IMP_VALIDADORES={equipamentos:impValidarEquipamentos,planos:impValidarPlanos,
  sobressalentes:impValidarSobressalentes,ordens:impValidarOrdens};

function impMesesDosRegistros(previa){
  // De quais meses são os registros que vão entrar (ordens pela data
  // prevista/abertura; planos pela próxima manutenção = última + FT).
  const conta=(meses)=>{
    const mapa=new Map();
    meses.forEach(mes=>{const k=mes||'sem-data';mapa.set(k,(mapa.get(k)||0)+1);});
    return [...mapa.entries()].sort((a,b)=>a[0].localeCompare(b[0]))
      .map(([mes,n])=>({mes:mes==='sem-data'?'':mes,rotulo:mes==='sem-data'?'sem data':periodoRotuloMes(mes),qtd:n}));
  };
  const ordens=conta((previa.abas.ordens?.validos||[])
    .map(v=>periodoMesDeData(v.dados.dataPrevista||v.dados.dataAbertura)));
  const planos=conta((previa.abas.planos?.validos||[]).filter(v=>v.dados.statusPlano!=='Obsoleto'&&v.dados.ftUnidade!=='Horas').map(v=>{
    const ultima=mapa52ParseData(String(v.dados.ultimaData||''));
    const ft=parseInt(v.dados.ft,10);
    if(!ultima||!Number.isFinite(ft)||ft<=0) return '';
    const proxima=new Date(ultima); proxima.setDate(proxima.getDate()+ft);
    return dataLocalISO(proxima).slice(0,7);
  }));
  // Plano é cadastro-base: entra e aparece na tela de Planos em qualquer
  // período, então fora do período só contam as ordens.
  const foraDoPeriodo=ordens
    .filter(x=>x.mes&&!periodoContemMes(x.mes))
    .reduce((soma,x)=>soma+x.qtd,0);
  return {ordens,planos,foraDoPeriodo};
}
function impAnalisarPlanilha(abas){
  // abas: {equipamentos: matriz, planos: matriz, ...} -> prévia (sem gravar)
  const previa={abas:{},totalValidos:0,totalErros:0,totalExemplos:0,totalAvisos:0,totalIgnoradosNao:0};
  let cadastroEqContexto=null;
  Object.keys(IMP_ABAS).forEach(aba=>{
    const linhas=abas[aba];
    if(!linhas||!linhas.length){previa.abas[aba]=null;return;}
    const {registros,semCabecalho}=impLinhasParaRegistros(aba,linhas);
    if(semCabecalho){
      previa.abas[aba]={validos:[],erros:[`Aba ${IMP_ABAS[aba].rotulo}: não reconheci o cabeçalho. Use a planilha modelo baixada do app.`],exemplos:0,ignoradosNao:0};
    }else if(aba==='planos'){
      // Planos enxergam também os equipamentos da própria planilha,
      // para "Equipamento (TAG)" só com código ligar pelo Nome.
      if(!cadastroEqContexto){
        const porIdentidade=new Map();
        const idsMigrados=new Set((previa.abas.equipamentos?.validos||[]).filter(v=>v.existente).map(v=>v.existente.id));
        const idsMesclados=new Set((previa.abas.equipamentos?.validos||[]).flatMap(v=>v._mesclarIds||[]));
        [...lerEquipamentos().filter(e=>!idsMigrados.has(e.id)&&!idsMesclados.has(e.id)),
          ...(previa.abas.equipamentos?.validos||[]).map(v=>({tag:v.dados.tag,nome:v.dados.nome}))
        ].forEach(e=>porIdentidade.set(eqChaveIdentidade(e.tag,e.nome),e));
        cadastroEqContexto=[...porIdentidade.values()];
      }
      previa.abas[aba]=impValidarPlanos(registros,cadastroEqContexto);
    }else{
      previa.abas[aba]=IMP_VALIDADORES[aba](registros);
    }
    previa.totalValidos+=previa.abas[aba].validos.length;
    previa.totalErros+=previa.abas[aba].erros.length;
    previa.totalExemplos+=previa.abas[aba].exemplos;
    previa.totalIgnoradosNao+=previa.abas[aba].ignoradosNao||0;
    previa.totalAvisos+=(previa.abas[aba].avisos||[]).length;
  });
  // Vínculo com equipamento: TAG repetida só liga pelo Nome exato.
  // Plano/ordem com nome que não bate, ou peça só com TAG repetida,
  // entra com o texto, sem ligar num equipamento específico — aviso.
  const idsEqPrevistos=new Set((previa.abas.equipamentos?.validos||[]).flatMap(v=>[v.existente?.id,...(v._mesclarIds||[])].filter(Boolean)));
  const cadastroEq=[
    ...lerEquipamentos().filter(e=>!idsEqPrevistos.has(e.id)),
    ...(previa.abas.equipamentos?.validos||[])
      .map(v=>({id:v.existente?.id||('novo:'+eqChaveIdentidade(v.dados.tag,v.dados.nome)),tag:v.dados.tag,nome:v.dados.nome}))
  ];
  const avisarAmbiguo=(aba,validos,rotulo)=>{
    if(!previa.abas[aba])return;
    previa.abas[aba].avisos=previa.abas[aba].avisos||[];
    (validos||[]).forEach(v=>{
      const d=v.dados;
      if(eqParteIdentidade(d.equipamento)!==eqParteIdentidade(d.tag)&&eqTagRepetida(d.tag,cadastroEq)&&!eqResolverNaLista(d.equipamento,d.tag,cadastroEq))
        previa.abas[aba].avisos.push(`Linha ${v._linha||'?'}: TAG “${d.tag}” repete e o equipamento “${d.equipamento}” não foi encontrado com essa TAG — ${rotulo} entra com o texto, sem ligar a um equipamento específico. Confira o Nome.`);
    });
    previa.totalAvisos=Object.values(previa.abas).reduce((s,a)=>s+((a?.avisos||[]).length),0);
  };
  avisarAmbiguo('planos',previa.abas.planos?.validos,'o plano');
  avisarAmbiguo('ordens',previa.abas.ordens?.validos,'a ordem');
  if(previa.abas.sobressalentes){
    previa.abas.sobressalentes.avisos=previa.abas.sobressalentes.avisos||[];
    (previa.abas.sobressalentes.validos||[]).forEach(v=>{
      sobEntradasAmbiguas(v.dados,cadastroEq).forEach(entrada=>{
        previa.abas.sobressalentes.avisos.push(`Linha ${v._linha||'?'}: peça ligada só pela TAG “${entrada.tag}”, que repete — use TAG|Nome para ligar no equipamento certo; sem o nome, não liga em nenhum específico.`);
      });
    });
    previa.totalAvisos=Object.values(previa.abas).reduce((s,a)=>s+((a?.avisos||[]).length),0);
  }
  previa.meses=impMesesDosRegistros(previa);
  return previa;
}

// Mescla só campos preenchidos: célula vazia na planilha não apaga o cadastro.
function impMesclar(existente,dados){
  const saida={...existente};
  Object.entries(dados).forEach(([k,v])=>{ if(v!==''&&v!==null&&v!==undefined) saida[k]=v; });
  return saida;
}
function impAplicarPrevia(previa){
  const agora=new Date().toISOString();
  const resumo={};
  // Código migrado pelo Nome / duplicado mesclado: reapontar vínculos
  // (planos, ordens, FMEA, análises, itens, filhos) no fim da importação.
  const reapontarEq=[];
  const idNovo=p=>`${p}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
  // Equipamentos
  if(previa.abas.equipamentos?.validos.length){
    const lista=lerEquipamentos(); let novos=0,atualizados=0;
    previa.abas.equipamentos.validos.forEach(({dados,existente,_mesclarIds})=>{
      // Re-resolve ao gravar (posição na planilha não conta; prévia
      // antiga ou duplicado já existente atualiza o mesmo cadastro,
      // inclusive linha com TAG e Área/Pai trocados).
      let i=existente?lista.findIndex(e=>e.id===existente.id):-1;
      if(i<0)i=lista.findIndex(e=>eqIdentidadeRegistro(e)===eqChaveIdentidade(dados.tag,dados.nome));
      if(i<0){const t=eqAcharTrocaNaLista(dados,lista); if(t){i=lista.indexOf(t); dados={...dados,tag:t.tag,area:t.area||dados.area,paiTag:t.paiTag||'',paiNome:t.paiNome||''};}}
      if(i<0&&dados.nome){
        // Nome único no cadastro + código novo: migra o código do
        // mesmo cadastro (id/FMEA/ficha preservados), sem duplicar.
        const mesmoNome=lista.filter(e=>eqParteIdentidade(e.nome)===eqParteIdentidade(dados.nome));
        if(mesmoNome.length===1)i=lista.indexOf(mesmoNome[0]);
      }
      if(i>=0){
        const antes=lista[i];
        lista[i]={...impMesclar(lista[i],dados),atualizadaEm:agora};atualizados++;
        if(eqParteIdentidade(antes.tag)!==eqParteIdentidade(lista[i].tag))
          reapontarEq.push({id:antes.id,nome:lista[i].nome||antes.nome,de:antes.tag,para:lista[i].tag});
        // Duplicado antigo com o mesmo Nome: completa campos vazios,
        // reaponta vínculos e sai da lista (fica um cadastro só).
        (_mesclarIds||[]).forEach(dupId=>{
          const j=lista.findIndex(e=>e.id===dupId);
          if(j<0||lista[j].id===lista[i].id)return;
          const dup=lista[j];
          ['area','paiId','paiTag','paiNome','centroCusto','fabricanteModelo','ano','observacoes','critSeguranca','critProducao','critQualidade','critCusto','critReserva','horimetroAtual'].forEach(k=>{
            if(!String(lista[i][k]??'').trim()&&String(dup[k]??'').trim())lista[i][k]=dup[k];});
          if(!lista[i].criticidadeManual&&dup.criticidadeManual){lista[i].criticidade=dup.criticidade;lista[i].criticidadeManual=true;}
          reapontarEq.push({id:dup.id,ficaId:lista[i].id,nome:lista[i].nome||dup.nome,de:dup.tag,para:lista[i].tag});
          lista.splice(j,1);
          if(j<i)i--;
        });
      }
      else{lista.unshift({id:eqIdNovoEstavel(dados.tag,dados.nome,lista),nome:'',area:'',paiId:'',paiTag:'',paiNome:'',criticidade:'Média',criticidadeManual:false,critSeguranca:'',critProducao:'',critQualidade:'',critCusto:'',critReserva:'',centroCusto:'',fabricanteModelo:'',ano:'',observacoes:'',...impMesclar({},dados),criadaEm:agora,atualizadaEm:agora});novos++;}
    });
    // Pai resolvido depois de todos entrarem: guarda id + TAG + Nome.
    lista.forEach(e=>{
      if(e.paiTag||e.paiNome){
        const pai=eqResolverNaLista(e.paiNome,e.paiTag,lista);
        if(pai&&pai.id!==e.id){e.paiId=pai.id;e.paiTag=pai.tag;e.paiNome=pai.nome||'';}
        else if(!e.paiId){e.paiTag='';e.paiNome='';}
      }
    });
    if(!salvarEquipamentos(lista)) return null;
    resumo.equipamentos={novos,atualizados};
  }
  // Planos
  if(previa.abas.planos?.validos.length){
    const lista=lerPlanos(); let novos=0,atualizados=0;
    previa.abas.planos.validos.forEach(({dados,existente})=>{
      // Re-resolve pela identidade (código + TAG + equipamento) ao
      // gravar: descrição melhorada atualiza o mesmo plano, nunca duplica.
      let i=existente?lista.findIndex(p=>p.id===existente.id):-1;
      if(i<0)i=lista.findIndex(p=>chavePlanoEquip(p)===chavePlanoEquip(dados));
      if(i<0){const cand=lista.filter(p=>eqParteIdentidade(p.codigo)===eqParteIdentidade(dados.codigo)&&eqParteIdentidade(p.tag)===eqParteIdentidade(dados.tag)); if(cand.length===1)i=lista.indexOf(cand[0]);}
      if(i>=0){lista[i]={...impMesclar(lista[i],dados),atualizadaEm:agora};atualizados++;}
      else{lista.unshift({id:idNovo('pl'),descricao:'',equipe:'Mecânica',hhPrevista:0,ultimaData:'',tarefas:'',pecasNecessarias:'',...impMesclar({},dados),criadaEm:agora,atualizadaEm:agora});novos++;}
    });
    if(!salvarPlanos(lista)) return null;
    resumo.planos={novos,atualizados};
  }
  // Sobressalentes (estoque que muda gera movimentação de ajuste/entrada)
  if(previa.abas.sobressalentes?.validos.length){
    const lista=lerSobressalentes(); let novos=0,atualizados=0; const movs=[];
    previa.abas.sobressalentes.validos.forEach(({dados,existente})=>{
      // Re-resolve pelo código ao gravar (posição na planilha não conta;
      // prévia antiga ou duplicado já existente atualiza o mesmo item).
      let i=existente?lista.findIndex(p=>p.id===existente.id):-1;
      if(i<0)i=lista.findIndex(p=>chaveCodigoItem(p.codigo)===chaveCodigoItem(dados.codigo));
      if(i>=0){
        const antes=numEstoque(lista[i].estoque);
        // Código é a chave e não é renomeado na importação.
        lista[i]={...impMesclar(lista[i],dados),codigo:lista[i].codigo,atualizadaEm:agora};atualizados++;
        if(dados.estoque!==null&&dados.estoque!==antes)
          movs.push({peca:lista[i],tipo:'ajuste',qtd:dados.estoque-antes,motivo:`Ajuste por importação de planilha: de ${fmtQtdEstoque(antes)} para ${fmtQtdEstoque(dados.estoque)} ${lista[i].unidade||'un'}`});
      }else{
        const nova={id:idNovo('sb'),narrativa:'',sobressalente:true,marca:'',unidade:'un',estoque:0,minimo:0,local:'',equipamentos:'',fornecedor:'',preco:0,observacoes:'',...impMesclar({},dados),criadaEm:agora,atualizadaEm:agora};
        lista.unshift(nova);novos++;
        if(numEstoque(nova.estoque)>0) movs.push({peca:nova,tipo:'entrada',qtd:numEstoque(nova.estoque),motivo:'Estoque inicial por importação de planilha'});
      }
    });
    if(!salvarSobressalentes(lista)) return null;
    movs.forEach(m=>registrarMovEstoque(m.peca,m.tipo,m.qtd,m.motivo,''));
    resumo.sobressalentes={novos,atualizados};
  }
  // Ordens
  if(previa.abas.ordens?.validos.length){
    const lista=lerOrdens(); let novos=0,atualizados=0;
    const numerosUsados=new Set(lista.map(o=>normalizarTextoEq(o.numero)));
    const gerarNumero=()=>{
      const ano=new Date().getFullYear();
      let n=Math.max(0,...lista.map(o=>Number(String(o.numero||'').split('-').pop())).filter(Number.isFinite));
      let numero;
      do{ n++; numero=`OM-${ano}-${String(n).padStart(4,'0')}`; }while(numerosUsados.has(normalizarTextoEq(numero)));
      numerosUsados.add(normalizarTextoEq(numero));
      return numero;
    };
    previa.abas.ordens.validos.forEach(({dados,existente})=>{
      const {checklistTexto,numeroInterno,...resto}=dados;
      const checklist=checklistTexto?checklistTexto.split(/[|\r\n]+/).map(s=>s.trim()).filter(Boolean).map(t=>novoItemChecklist(t)):null;
      let i=existente?lista.findIndex(o=>o.id===existente.id):-1;
      if(i<0&&resto.numeroExterno)i=lista.findIndex(o=>normalizarTextoEq(o.numeroExterno)===normalizarTextoEq(resto.numeroExterno));
      if(i>=0){
        const mesclada=impMesclar(lista[i],resto);
        if(checklist&&checklist.length){
          // Reimportar (ex.: planilha exportada e revisada) não apaga as
          // tarefas já marcadas: mesmo texto mantém feito/quem/quando.
          const anteriores=new Map(checklistOrdem(lista[i]).map(it=>[normalizarTextoEq(it.texto),it]));
          mesclada.checklist=checklist.map(it=>{const a=anteriores.get(normalizarTextoEq(it.texto));return a?{...it,feito:a.feito,feitoPor:a.feitoPor,feitoEm:a.feitoEm}:it;});
        }
        lista[i]={...mesclada,atualizadaEm:agora};atualizados++;
      }else{
        // Interno é sempre OM-AAAA-NNNN gerado pelo app; só preserva o da
        // planilha exportada (mesmo padrão, ainda livre) ao implantar em
        // outro aparelho/empresa. Número do sistema externo nunca vira interno.
        const numero=(numeroInterno&&/^OM-\d{4}-\d+$/i.test(numeroInterno)&&!numerosUsados.has(normalizarTextoEq(numeroInterno)))
          ?numeroInterno.toUpperCase():gerarNumero();
        numerosUsados.add(normalizarTextoEq(numero));
        lista.unshift({id:idNovo('om'),numero,numeroExterno:'',dataAbertura:dataLocalISO(),setor:'',solicitante:'',responsavel:'',
          dataPrevista:'',hhPrevista:0,qtdTecnicos:1,hhRealizada:0,falha:'',materiais:'',recomendacoesSeguranca:'',observacaoAtividade:'',responsavelChapa:'',
          tecnicoNome:'',tecnicoChapa:'',dataHoraInicio:'',dataHoraFim:'',execucao:'',
          assinaturaExecutante:'',assinaturaConfirmada:false,assinaturaConfirmadaEm:'',
          ...impMesclar({},resto),numero,checklist:checklist||[],criadaEm:agora,atualizadaEm:agora});
        novos++;
      }
    });
    if(!salvarOrdens(lista)) return null;
    resumo.ordens={novos,atualizados};
  }
  if(reapontarEq.length){
    // Planos/ordens/FMEA/análises com código antigo + Nome passam ao
    // código novo; registro só com o código novo e Nome vazio/'—'
    // ganha o Nome do equipamento. Itens: TAG|Nome antigo vira novo.
    const equipamentosAgora=lerEquipamentos();
    const reapontarRegistro=r=>{
      if(!r)return false;
      let mudou=false;
      reapontarEq.forEach(m=>{
        const nomeReg=eqParteIdentidade(r.equipamento??r.nome);
        if((r.equipamentoId&&r.equipamentoId===m.id)||(eqParteIdentidade(r.tag)===eqParteIdentidade(m.de)&&nomeReg===eqParteIdentidade(m.nome))){
          if(m.ficaId&&'equipamentoId' in r)r.equipamentoId=m.ficaId;
          r.tag=m.para; mudou=true;
        }
      });
      const nomeResolvido=nomeEquipamentoRegistro(r,equipamentosAgora);
      if(nomeResolvido&&r.equipamento!==nomeResolvido&&(!String(r.equipamento||'').trim()||r.equipamento==='—'||eqParteIdentidade(r.equipamento)===eqParteIdentidade(r.tag))){
        r.equipamento=nomeResolvido; mudou=true;
      }
      return mudou;
    };
    const planosR=lerPlanos(); if(planosR.map(reapontarRegistro).some(Boolean))salvarPlanos(planosR);
    const ordensR=lerOrdens(); if(ordensR.map(reapontarRegistro).some(Boolean))salvarOrdens(ordensR);
    if(typeof lerFMEA==='function'){const f=lerFMEA(); if(f.map(reapontarRegistro).some(Boolean))salvarFMEA(f);}
    if(typeof lerAnalises==='function'){const a=lerAnalises(); if(a.map(reapontarRegistro).some(Boolean))salvarAnalises(a);}
    const itensR=lerSobressalentes(); let itensMudou=false;
    itensR.forEach(item=>{
      if(!item.equipamentos)return;
      let texto=String(item.equipamentos);
      reapontarEq.forEach(m=>{
        const antes=`${m.de}|${m.nome}`, depois=`${m.para}|${m.nome}`;
        if(texto.includes(antes)){texto=texto.split(antes).join(depois);itensMudou=true;}
      });
      item.equipamentos=texto;
    });
    if(itensMudou)salvarSobressalentes(itensR);
    resumo.codigosMigrados=reapontarEq.length;
  }
  marcarDadosAlterados('importacao-planilha');
  return resumo;
}

// ---- Planilha modelo (.xlsx gerada pelo app) ----
function impModeloAbas(){
  const instrucoes=[
    ['PCM Pro — Planilha modelo de importação'],
    [''],
    ['Como usar: preencha uma aba de cada vez. Colunas com * são obrigatórias. Apague as linhas de EXEMPLO antes de importar (se esquecer, o app ignora essas linhas e avisa na prévia).'],
    ['Ordem recomendada: 1) Equipamentos  2) Sobressalentes/Itens (aba única)  3) Planos  4) Ordens (opcional).'],
    ['Na importação, o app mostra prévia com novos, atualizações e erros antes de gravar; importar não apaga o que já existe — equipamento atualiza por TAG + Nome, plano por código + TAG + Nome, peça pelo código; e baixa o backup completo antes de gravar.'],
    [''],
    ['Equipamentos: aceita o formato Nome | Equipamento (código, ex.: LAM008) | Criticidade | Centro de Custo | Ano | Observações — a coluna Equipamento vale como TAG/código quando há Nome separado; também aceita TAG * | Nome (formato do modelo). A TAG é obrigatória e PODE REPETIR para equipamentos diferentes (ex.: LP-120-TA para ACABADOR A-1, A-2, A-3...). Quem separa é o Nome: a identidade é TAG + Nome. Mesmo TAG + Nome reimportado atualiza sem duplicar; nome diferente com a mesma TAG entra como outro equipamento. Se o Nome já existe uma única vez no app com código antigo, o código migra para o novo da planilha no mesmo cadastro (sem duplicar, vínculos reapontados); Nome repetido ou código já de outro equipamento gera erro na prévia. Se a TAG repete, o Nome é obrigatório. Criticidade: Criticidade: preencha só a letra A (alta), B (média) ou C (baixa) na coluna Criticidade (A/B/C). A matriz de 5 perguntas continua no cadastro do equipamento dentro do app, para quem quiser calcular por lá. Planilha antiga com as colunas Crit. Segurança/Produção/Qualidade/Custo/Reserva continua sendo aceita na importação. Célula vazia não apaga a criticidade cadastrada. Árvore estrutural: Área/Setor agrupa a planta e Pai (TAG) + Pai (Nome) ligam o componente ao equipamento-pai (ex.: motor dentro da prensa) — opcionais; se a TAG do pai repete, informe também Pai (Nome), senão o elo é ignorado com aviso na prévia. Componente sem área herda a área do pai. Pai que não existe vira aviso na prévia e o equipamento entra sem pai.'],
    ['Planos: código + TAG + Nome do equipamento + FT são a chave. FT em dias: FT = 90 e Unidade FT = Dias. Equipamento móvel/horímetro: FT (horas) = 250 (ou FT = 250 com Unidade FT = Horas), Horímetro da última manutenção e Horímetro atual (no plano ou na aba Equipamentos); próximo vencimento = horímetro da última + FT, sem virar data e fora do Mapa 52. Descrição como M.PREV 250 HORAS também é reconhecida quando o FT é 250 ou está vazio — o mesmo código de plano em equipamentos diferentes entra como planos diferentes, e reimportar atualiza sem duplicar. Se a TAG repete, o Nome é quem liga o plano no equipamento certo; nome que não bate com a TAG gera aviso na prévia e o plano entra com o texto, sem ligar num equipamento específico. Também aceita uma coluna só "Equipamento" ou "Equipamento (TAG)" trazendo só o código do equipamento (ex.: PEN003FB, ARR001), sem Nome separado: se esse código é TAG única no cadastro, o plano liga e guarda o Nome; senão entra com o próprio código como equipamento/TAG, sem erro. Equipe aceita Mecânica, Elétrica, MEC, ELE e ELE/MEC. Quem manda na periodicidade é o FT. Tarefas/checklist: uma tarefa por linha dentro da célula (Alt+Enter). Peças necessárias: uma por linha no formato CODIGO;QUANTIDADE. Plano que não roda mais: escreva OBSOLETO na coluna Peças necessárias (pode ir junto das peças, em outra linha) ou Obsoleto na coluna Status do plano — ele continua cadastrado como histórico, mas não gera ordem e não entra no Mapa 52, na Programação nem no planejamento. Para reativar, Status do plano = Ativo.'],
    ['Sobressalentes (aba única de itens): código e descrição obrigatórios. Narrativa completa = modelo, fator de redução, código do fabricante, marca e especificação, para comprar sem erro. Do Excel só sobe quem está Sobressalente = sim (fica em estoque; preencha estoque/mínimo/local): linha com não é ignorada na importação, contada na prévia e sem erro — a lista completa dos não fica guardada nesta planilha, fora do app. Sem a coluna Sobressalente (planilha antiga), entra como sempre foi. Item só catálogo continua existindo se cadastrado na mão no app (Itens do sistema). Equipamentos ligados: TAG|Nome separados por ponto e vírgula (ex.: LP-120-TA|ACABADOR A-1; PR-01|PRENSA 01). Só a TAG também aceita, mas se ela repete a peça não liga em nenhum equipamento específico e a prévia avisa.'],
    ['Técnicos NÃO entram nesta planilha: o cadastro de técnicos é só no app, na página Técnicos (nome e chapa em campos separados). Ele vai no backup completo, não na planilha de importação/exportação.'],
    ['Ordens: aba opcional — Equipamento (nome) + TAG ligam a ordem; se a TAG repete e o nome não bate, a prévia avisa e a ordem entra com o texto, sem ligar num equipamento específico. pensada para ordens abertas/planejadas na implantação. Número da ordem (externo): preencha só se a ordem já tem número em outro sistema; o app guarda esse número e, ao importar de novo a mesma planilha, atualiza a ordem em vez de duplicar. Sem sistema nenhum, deixe vazio: o número interno OM-ano-0001 é sempre gerado pelo app. Plano: código de corretiva configurado no app (padrão CORR) para corretiva; preventiva leva o código do plano (ex.: PM-001). HH prevista em horas decimais (2,5 = 2h30). Recomendações de segurança: deixe vazio para valer o texto padrão de Configurações, ou escreva o texto próprio daquela ordem.'],
    ['Datas no formato dd/mm/aaaa. Não mude o nome das abas nem das colunas. Guarde esta planilha preenchida: ela serve para implantar em outro cliente.']
  ];
  const abas=[{nome:'Instruções',linhas:instrucoes}];
  Object.values(IMP_ABAS).forEach(aba=>{
    abas.push({nome:aba.rotulo,linhas:[aba.colunas.slice(0,aba.colunasModelo||aba.colunas.length).filter(c=>c[3]!=='legado').map(c=>c[1]),...aba.exemplos]});
  });
  return abas;
}
async function baixarPlanilhaModelo(){
  if(typeof XLSX==='undefined'){
    alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
    return;
  }
  const wb=XLSX.utils.book_new();
  impModeloAbas().forEach(({nome,linhas})=>{
    const ws=XLSX.utils.aoa_to_sheet(linhas);
    ws['!cols']=linhas[0].map((_,i)=>({wch:Math.min(42,Math.max(16,...linhas.map(l=>String(l[i]??'').length+2)))}));
    XLSX.utils.book_append_sheet(wb,ws,nome);
  });
  await salvarPlanilhaApp(wb,'pcm-pro-planilha-modelo-importacao.xlsx');
}

// ---- Exportar planilha com os dados atuais (mesmo formato do modelo) ----
// Ciclo de revisão: exportar -> revisar no Excel -> subir de volta. A
// planilha exportada não se atualiza sozinha quando o app muda; por isso,
// antes de revisar, exporte de novo. O backup completo (JSON) continua
// sendo a cópia de segurança de tudo.
function impDataBR(iso){
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m?`${m[3]}/${m[2]}/${m[1]}`:'';
}
function impDataHoraBR(iso){
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  return m?`${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`:impDataBR(iso);
}
function impNumExport(v){
  if(v===null||v===undefined||v==='') return '';
  const n=Number(v);
  return Number.isFinite(n)?n:'';
}
function impExportarAbas(){
  const hoje=impDataBR(dataLocalISO());
  const instrucoes=[
    ['PCM Pro — Planilha com os dados atuais (exportada em '+hoje+')'],
    [''],
    ['Esta planilha saiu do app com os cadastros de agora, no mesmo formato do modelo de importação.'],
    ['Ciclo de revisão: 1) revise no Excel o que precisar; 2) salve; 3) volte em Configurações e Importação e clique em Subir planilha preenchida; 4) confira a prévia (só atualizações, se nada novo foi criado) e confirme.'],
    ['Atenção: esta planilha NÃO se atualiza sozinha. Se você alterar algo no app depois de exportar, exporte de novo antes de revisar, para não subir uma versão velha por cima.'],
    ['Importar nunca apaga: equipamento atualiza por TAG + Nome (TAG pode repetir), plano por código + TAG + Nome, peça pelo código e ordem pelo número externo ou pelo número interno (PCM Pro). Célula vazia não apaga o cadastro. Linha apagada da planilha NÃO exclui o cadastro no app.'],
    ['Técnicos não vão nesta planilha: o cadastro de técnicos é só no app (página Técnicos) e no backup completo.'],
    ['Período exportado: '+periodoRotulo()+'. A aba Ordens traz só as ordens desse período; Equipamentos, Sobressalentes/Itens e Planos são cadastros-base e vão completos, independente do período do topo (plano sem última data também vai). Para exportar ordens de outro mês, troque o período no seletor do topo do app e exporte de novo.'],
    ['A aba Ordens traz só as ordens abertas/planejadas (concluídas, encerradas e canceladas ficam fora), com o número externo (sistema externo, quando houver) e o número interno (PCM Pro) para a reimportação atualizar sem duplicar. Não apague essas duas colunas.'],
    ['O backup completo (JSON) continua sendo a cópia de segurança de tudo, incluindo histórico e movimentações. Esta planilha é para revisar cadastro, não substitui o backup.'],
    ['Datas em dd/mm/aaaa. Tarefas/checklist: uma por linha dentro da célula (Alt+Enter). Peças necessárias: uma por linha no formato CODIGO;QUANTIDADE. Plano em horas sai com FT (horas) e Unidade FT = Horas, com horímetros; plano obsoleto sai com Status do plano = Obsoleto (e entra de qualquer período, como histórico); na importação, OBSOLETO na coluna Peças necessárias também trava o plano. Não mude o nome das abas nem das colunas.']
  ];
  const cab=aba=>IMP_ABAS[aba].colunas.filter(c=>c[3]!=='legado').map(c=>c[1]);
  const equipamentos=lerEquipamentos().map(e=>[e.tag||'',e.nome||'',e.area||'',e.paiTag||'',e.paiNome||'',criticidadeLetraEq(e),e.centroCusto||'',e.fabricanteModelo||'',impNumExport(e.ano),impNumExport(e.horimetroAtual),e.observacoes||'']);
  const sobressalentes=lerSobressalentes().map(p=>[p.codigo||'',p.descricao||'',p.narrativa||'',ehSobressalente(p)?'sim':'nao',p.marca||'',p.unidade||'un',impNumExport(p.estoque),impNumExport(p.minimo),p.local||'',p.equipamentos||'',p.fornecedor||'',impNumExport(p.preco),p.observacoes||'']);
  const planos=lerPlanos().map(p=>[p.codigo||'',nomeEquipamentoRegistro(p)||'',p.tag||'',p.equipe||'',planoObsoleto(p)?'Obsoleto':'Ativo',p.descricao||'',planoEhHoras(p)?'':impNumExport(p.ft),planoEhHoras(p)?impNumExport(p.ft):'',planoEhHoras(p)?'Horas':'Dias',impNumExport(p.hhPrevista),impDataBR(p.ultimaData),impNumExport(p.ultimaHorimetro),impNumExport(p.horimetroAtual),String(p.tarefas||''),String(p.pecasNecessarias||'')]);
  const fechadas=['Concluída','Encerrada','Cancelada'];
  const ordens=ordensNoPeriodo(lerOrdens()).filter(o=>!fechadas.includes(o.status)).map(o=>[
    o.numeroExterno||'',impDataBR(o.dataAbertura),o.equipamento||'',o.tag||'',o.setor||'',o.tipo||'',planoOrdemTexto(o),o.prioridade||'',urgenciaEfetiva(o),o.solicitante||'',
    o.responsavel||progEquipeOrdem(o),o.status||'',impDataBR(o.dataPrevista),impNumExport(o.hhPrevista),
    qtdTecnicosOrdem(o),o.descricao||'',o.falha||'',o.materiais||'',recomendacoesSegurancaOrdem(o),o.numero||'',
    checklistOrdem(o).map(i=>i.texto).join('\n'),impNumExport(o.hhRealizada),o.tecnicoNome||'',o.tecnicoChapa||'',responsavelChapaOrdem(o),
    impDataHoraBR(o.dataHoraInicio),impDataHoraBR(o.dataHoraFim),o.execucao||'']);
  const dadosMaiusculas=linhas=>linhas.map(l=>l.map(c=>typeof c==='string'?maiusculasTexto(c):c));
  return [
    {nome:'Instruções',linhas:instrucoes},
    {nome:'Equipamentos',linhas:[cab('equipamentos'),...dadosMaiusculas(equipamentos)]},
    {nome:'Sobressalentes',linhas:[cab('sobressalentes'),...dadosMaiusculas(sobressalentes)]},
    {nome:'Planos',linhas:[cab('planos'),...dadosMaiusculas(planos)]},
    {nome:'Ordens',linhas:[cab('ordens'),...dadosMaiusculas(ordens)]}
  ];
}
async function exportarPlanilhaDadosAtuais(){
  if(typeof XLSX==='undefined'){
    alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
    return;
  }
  if(!usuarioAtual){alert('Entre no sistema para exportar.');return;}
  const wb=XLSX.utils.book_new();
  impExportarAbas().forEach(({nome,linhas})=>{
    const ws=XLSX.utils.aoa_to_sheet(linhas);
    ws['!cols']=linhas[0].map((_,i)=>({wch:Math.min(42,Math.max(16,...linhas.map(l=>String(l[i]??'').split('\n')[0].length+2)))}));
    XLSX.utils.book_append_sheet(wb,ws,nome);
  });
  await salvarPlanilhaApp(wb,`pcm-pro-dados-${dataLocalISO()}.xlsx`);
}

// ---- Planilha completa: TUDO que está no app, uma aba por parte ----
// Diferente de "Exportar dados atuais" (formato do modelo, período
// selecionado, só ordens abertas/planejadas, para revisar e reimportar),
// esta sai com tudo mesmo, sem filtro de período: todas as ordens
// (inclusive concluídas/encerradas/canceladas), técnicos, apontamentos,
// movimentações, programação semanal e do dia com histórico, anotações,
// análises, indicadores, agenda e Mapa 52 Semanas. É para enxergar,
// conferir e guardar os dados fora do app (empresa sem software nenhum);
// não substitui o backup completo (JSON), que é o arquivo de restaurar,
// nem leva senha/login nem o conteúdo binário dos anexos (só a lista).
function pcCel(v){ return typeof v==='string'?maiusculasTexto(v):(v===undefined||v===null?'':v); }
function pcLinhas(linhas){ return linhas.map(l=>l.map(pcCel)); }
function pcTempoHoras(h){
  if(h===null||h===undefined||h==='')return '';
  const n=Number(h); return Number.isFinite(n)?formatarHorasMinutos(Math.round(n*60)):'';
}
function pcData(v){
  if(!v)return '';
  const s=String(v);
  if(/^\d{2}\/\d{2}\/\d{4}/.test(s))return s.slice(0,10);
  return impDataBR(s)||s;
}
function pcDataHora(v){
  if(!v)return '';
  const s=String(v);
  if(/^\d{2}\/\d{2}\/\d{4}/.test(s))return s;
  return impDataHoraBR(s)||s;
}
function pcSimNao(v){ return v?'SIM':'NÃO'; }
function planilhaCompletaAbas(){
  const equipamentos=lerEquipamentos();
  const itens=lerSobressalentes();
  const movs=lerMovEstoque();
  const planos=lerPlanos();
  const ordens=lerOrdens();
  const tecnicos=lerTecnicos();
  const progCfg=lerProgramacaoConfig();
  const pdRascunho=lerProgramacaoDia();
  const pdHistorico=lerProgramacaoDiaHistorico();
  const anotacoes=lerListaLocalStorage(`pcm_anotacoes_${usuarioAtual}`);
  const analises=lerAnalises();
  const fmeaTodos=fmeaDados(null).linhas;
  const mapaRetrabalhoPC=retrabalhoMapa(ordens);
  const retrabalhoPC=o=>{const info=mapaRetrabalhoPC.get(o.id);return info
    ?['SIM',info.dias,info.deNumero||'',info.situacao==='confirmado'?'Confirmado':(info.situacao==='descartado'?'Descartado (fora do %)':'Aguardando confirmação')]
    :['NÃO','','',''];};
  const indicadores=lerListaLocalStorage(`historicoMetricas_${usuarioAtual}`);
  let mapa52=null;
  try{ const m=JSON.parse(localStorage.getItem('pcmProMapa52')||'null'); mapa52=m?dadosEmMaiusculas(m):null; }catch(e){}
  const diasSalvos=Object.values(pdHistorico.dias||{}).sort((a,b)=>String(a.data).localeCompare(String(b.data)));
  const linhasPd=[];
  diasSalvos.forEach(dia=>{
    (dia.linhas||[]).filter(pdLinhaPreenchida).forEach(l=>linhasPd.push([
      pcData(dia.data),'SALVA',pdTipoLinha(l)==='corretiva'?'Corretiva':'Preventiva',
      l.ordem||'',l.atividade||'',impNumExport(pdHHNumero(l.hh)),pcTempoHoras(pdHHNumero(l.hh)),l.tecnico||'',pcDataHora(dia.salvaEm||dia.atualizadaEm)]));
  });
  // Rascunho do dia aberto entra também, marcado, se ainda não é um dia salvo igual.
  const rascunhoLinhas=(pdRascunho.linhas||[]).filter(pdLinhaPreenchida);
  const jaSalvo=diasSalvos.find(d=>d.data===pdRascunho.data);
  const rascunhoIgualSalvo=jaSalvo&&JSON.stringify(pdLinhasComparaveis(rascunhoLinhas).sort())===JSON.stringify(pdLinhasComparaveis(jaSalvo.linhas).sort());
  if(rascunhoLinhas.length&&!rascunhoIgualSalvo){
    rascunhoLinhas.forEach(l=>linhasPd.push([
      pcData(pdRascunho.data),'DIA ABERTO (RASCUNHO)',pdTipoLinha(l)==='corretiva'?'Corretiva':'Preventiva',
      l.ordem||'',l.atividade||'',impNumExport(pdHHNumero(l.hh)),pcTempoHoras(pdHHNumero(l.hh)),l.tecnico||'',pcDataHora(pdRascunho.atualizadaEm)]));
  }
  linhasPd.sort((a,b)=>String(a[0]).split('/').reverse().join('').localeCompare(String(b[0]).split('/').reverse().join('')));
  const apontamentos=[];
  ordens.forEach(o=>{
    tecnicosApontamentoOrdem(o).forEach((t,i)=>apontamentos.push([
      o.numero||'',o.numeroExterno||'',pcData(o.dataAbertura),o.equipamento||'',o.tag||'',o.status||'',
      i+1,t.nome||'',t.chapa||'',impNumExport(t.horas),pcTempoHoras(t.horas),
      pcDataHora(o.dataHoraInicio),pcDataHora(o.dataHoraFim),impNumExport(o.hhRealizada),pcTempoHoras(o.hhRealizada)]));
  });
  const progSemanal=[];
  ['Mecânica','Elétrica'].forEach(eq=>{
    const p=progCfg.padrao?.[eq]||{};
    progSemanal.push(['PADRÃO (TODO DIA)',eq,impNumExport(progNum(p.tecnicos)||''),impNumExport(progNum(p.horas)||''),pcTempoHoras(progNum(p.horas)||''),impNumExport(progNum(p.tecnicos)*progNum(p.horas)||''),pcTempoHoras(progNum(p.tecnicos)*progNum(p.horas)||'')]);
  });
  Object.entries(progCfg.porData||{}).sort(([a],[b])=>a.localeCompare(b)).forEach(([data,equipes])=>{
    ['Mecânica','Elétrica'].forEach(eq=>{
      if(!equipes||equipes[eq]===undefined)return;
      const c=equipes[eq]||{};
      progSemanal.push([pcData(data),eq,impNumExport(progNum(c.tecnicos)||''),impNumExport(progNum(c.horas)||''),pcTempoHoras(progNum(c.horas)||''),impNumExport(progNum(c.tecnicos)*progNum(c.horas)||''),pcTempoHoras(progNum(c.tecnicos)*progNum(c.horas)||'')]);
    });
  });
  const listaTexto=v=>(Array.isArray(v)?v:[]).map(x=>String(x??'').trim()).filter(Boolean).join('\n');
  const acoesTexto=(lista,fmt)=>(Array.isArray(lista)?lista:[]).map(fmt).filter(Boolean).join('\n');
  const analisesLinhas=analises.map(a=>{
    const d=a.dados||{};
    return [a.titulo||'',AN_TIPOS[a.tipo]||a.tipo||'',pcData(a.data),a.status||'',a.equipamento||'',a.tag||'',
      a.ordemNumero||'',a.ordemExterno||'',a.responsavel||'',
      d.descricao||'',d.fato||'',d.componente||'',d.causa||'',
      listaTexto(d.porques),d.causaRaiz||'',
      acoesTexto(d.corretivas,c=>{const n=anNormalizarCorretiva(c);return [n.acao,n.responsavel?'RESP.: '+n.responsavel:'',n.data?'DATA: '+pcData(n.data):''].filter(Boolean).join(' · ');}),
      acoesTexto(d.preventivas,p=>[p?.acao,p?.responsavel?'RESP.: '+p.responsavel:'',p?.prazo?'PRAZO: '+pcData(p.prazo):''].filter(Boolean).join(' · ')),
      d.problema||'',listaTexto(d.maquina),listaTexto(d.metodo),listaTexto(d.material),listaTexto(d.maoObra),
      listaTexto(d.meioAmbiente),listaTexto(d.medicao),d.conclusao||'',
      acoesTexto(d.acoes,x=>[x?.oque?'O QUÊ: '+x.oque:'',x?.porque?'POR QUÊ: '+x.porque:'',x?.onde?'ONDE: '+x.onde:'',x?.quando?'QUANDO: '+pcData(x.quando):'',x?.quem?'QUEM: '+x.quem:'',x?.como?'COMO: '+x.como:'',x?.quanto?'QUANTO: '+x.quanto:''].filter(Boolean).join(' · ')),
      d.planejar||'',d.executar||'',d.verificar||'',d.agir||'',d.resultado||'',
      a.tipo==='oee'?((d.periodoInicio?pcData(d.periodoInicio):'')+' a '+(d.periodoFim?pcData(d.periodoFim):'')):'',
      a.tipo==='oee'?impNumExport(calcularOEE(d).disponibilidade):'',
      a.tipo==='oee'?impNumExport(calcularOEE(d).performance):'',
      a.tipo==='oee'?impNumExport(calcularOEE(d).qualidade):'',
      a.tipo==='oee'?impNumExport(calcularOEE(d).oee):'',
      a.tipo==='oee'?((d.producaoReal??'')+'/'+(d.producaoMeta??'')):'',
      a.tipo==='oee'?((d.pecasBoas??'')+'/'+(d.pecasTotal??'')):'',
      a.tipo==='oee'?(d.conclusao||''):'',
      pcDataHora(a.criadaEm),pcDataHora(a.atualizadaEm)];
  });
  const chavesIndicadores=[];
  indicadores.forEach(h=>Object.keys(h?.resultados||{}).forEach(k=>{if(!chavesIndicadores.includes(k))chavesIndicadores.push(k);}));
  const indicadoresLinhas=indicadores.map(h=>[
    h.equipamento||'',pcData(h.data),pcDataHora(h.timestamp),h.notas||'',
    ...chavesIndicadores.map(k=>{
      const v=h.resultados?.[k];
      if(v===undefined||v===null||v==='')return '';
      return (k==='MTBF'||k==='MTTR')?formatarHorasMinutos(v):impNumExport(v);
    })]);
  // Agenda PCM é a rotina fixa da tela (não é cadastro): sai como está no app.
  const agendaLinhas=[];
  if(typeof document!=='undefined'){
    document.querySelectorAll('#page-agenda .agenda-dia').forEach(dia=>{
      const nomeDia=(dia.querySelector('h5')?.textContent||'').trim();
      dia.querySelectorAll('.agenda-item').forEach(item=>{
        const descs=[...item.querySelectorAll('.agenda-desc')].map(e=>e.textContent.trim());
        agendaLinhas.push([nomeDia,(item.querySelector('.agenda-hora')?.textContent||'').trim(),
          (item.querySelector('.agenda-titulo')?.textContent||'').trim(),descs.join('\n')]);
      });
    });
  }
  const mapaLinhas=[];
  if(mapa52){
    const cols={};let max=0;
    MAPA52_CAMPOS.forEach(c=>{cols[c]=String(mapa52[c]||'').split(/\r?\n/);max=Math.max(max,cols[c].length);});
    for(let i=0;i<max;i++){
      const linha=[mapa52.ano||'',...MAPA52_CAMPOS.map(c=>(cols[c][i]||'').trim())];
      if(linha.slice(1).some(Boolean))mapaLinhas.push(linha);
    }
  }
  const hoje=impDataBR(dataLocalISO());
  const resumo=[
    ['PCM Pro — Planilha completa (tudo do app), exportada em '+hoje],
    [''],
    ['Esta planilha traz TUDO que está salvo no app neste aparelho, uma aba por parte, sem filtro de período:'],
    ['Equipamentos: '+equipamentos.length+' · Sobressalentes/Itens: '+itens.length+' ('+itens.filter(ehSobressalente).length+' sobressalentes, '+(itens.length-itens.filter(ehSobressalente).length)+' só catálogo) · Movimentações de estoque: '+movs.length],
    ['Planos: '+planos.length+' · Ordens (todas, inclusive concluídas/encerradas/canceladas): '+ordens.length+' · Apontamentos de técnicos: '+apontamentos.length+' · Técnicos: '+tecnicos.length],
    ['Programação do Dia: '+linhasPd.length+' linha(s) em '+diasSalvos.length+' dia(s) salvo(s) (+ dia aberto, se houver) · Anotações: '+anotacoes.length+' · Análises PCM: '+analises.length+' · FMEA (modos de falha): '+fmeaTodos.length+' · Retrabalhos detectados: '+[...mapaRetrabalhoPC.values()].filter(i=>i.situacao!=='descartado').length+' · Indicadores salvos: '+indicadores.length],
    [''],
    ['Para que serve: enxergar, conferir, filtrar e guardar os dados fora do app — por exemplo, numa empresa sem software nenhum, depois de muito tempo usando o PCM Pro.'],
    ['Ela NÃO substitui o backup completo (JSON), que continua sendo o arquivo para restaurar tudo no app, e não leva senha/login nem o conteúdo dos anexos das ordens (na aba Ordens vai só a lista de anexos).'],
    ['Para revisar cadastro e subir de volta, use Exportar dados atuais (formato do modelo de importação). Esta planilha completa é de leitura/conferência.'],
    ['Equipamento e TAG vão em colunas separadas, como no ERP. Datas em dd/mm/aaaa. Tempos: abaixo de 60 em minutos; de 60 em diante em horas:minutos (h:min), com a coluna em horas decimais ao lado para somar/filtrar.'],
    ['Usuário: '+usuarioAtual+' · Código de corretiva configurado: '+codigoCorretiva()+' · Período selecionado no app (não filtra esta planilha): '+periodoRotulo()]
  ];
  const abas=[
    {nome:'Instruções',linhas:resumo},
    {nome:'Equipamentos',linhas:[['TAG','Equipamento','Área/Setor','Pai (TAG)','Pai (Nome)','Criticidade (A/B/C)','Centro de Custo','Fabricante/Modelo','Ano','Horímetro atual','Observações','Criado em','Atualizado em'],
      ...equipamentos.map(e=>[e.tag||'',e.nome||'',e.area||'',e.paiTag||'',e.paiNome||'',criticidadeLetraEq(e),e.centroCusto||'',e.fabricanteModelo||'',impNumExport(e.ano),impNumExport(e.horimetroAtual),e.observacoes||'',pcDataHora(e.criadaEm),pcDataHora(e.atualizadaEm)])]},
    {nome:'Sobressalentes e Itens',linhas:[['Código','Descrição','Narrativa completa','Sobressalente','Marca/Fabricante','Unidade','Estoque atual','Estoque mínimo','Local guardado','Equipamentos (TAG|Nome)','Fornecedor','Preço estimado (R$)','Valor em estoque (R$)','Situação','Comprar (sugerido)','Observações','Criado em','Atualizado em'],
      ...itens.map(p=>[p.codigo||'',p.descricao||'',p.narrativa||'',pcSimNao(ehSobressalente(p)),p.marca||'',p.unidade||'un',impNumExport(p.estoque),impNumExport(p.minimo),p.local||'',p.equipamentos||'',p.fornecedor||'',impNumExport(p.preco),ehSobressalente(p)?impNumExport(numEstoque(p.estoque)*numEstoque(p.preco)):'',ehSobressalente(p)?statusPeca(p).rotulo:'Só catálogo',ehSobressalente(p)?impNumExport(qtdSugeridaCompra(p)):'',p.observacoes||'',pcDataHora(p.criadaEm),pcDataHora(p.atualizadaEm)])]},
    {nome:'Movimentações Estoque',linhas:[['Data','Código','Tipo','Quantidade','Efeito no estoque','Motivo','Ordem (OM)','Registrado em'],
      ...movs.map(m=>[pcData(m.data),m.codigo||'',m.tipo||'',impNumExport(m.quantidade),impNumExport(efeitoMovEstoque(m)),m.motivo||'',m.om||'',pcDataHora(m.criadaEm)])]},
    {nome:'Planos',linhas:[['Código do plano','Equipamento','TAG','Equipe','Status do plano','Descrição','FT','Unidade FT','HH prevista (h)','HH prevista (tempo)','Data da última manutenção','Horímetro da última manutenção','Horímetro atual','Próxima manutenção','Próximo horímetro','Situação','Tarefas / Checklist','Peças necessárias','Criado em','Atualizado em'],
      ...planos.map(p=>{const st=planoStatus(p);return [p.codigo||'',nomeEquipamentoRegistro(p)||'',p.tag||'',p.equipe||'',planoObsoleto(p)?'Obsoleto':'Ativo',p.descricao||'',impNumExport(p.ft),planoEhHoras(p)?'Horas':'Dias',impNumExport(p.hhPrevista),pcTempoHoras(p.hhPrevista),pcData(p.ultimaData),impNumExport(st.ultima),impNumExport(st.atual),st.proxima?dataBRPlano(st.proxima):'',impNumExport(st.proximoHorimetro),st.rotulo,String(p.tarefas||''),String(p.pecasNecessarias||''),pcDataHora(p.criadaEm),pcDataHora(p.atualizadaEm)];})]},
    {nome:'Ordens',linhas:[['Número interno (PCM Pro)','Número externo','Data de abertura','Equipamento','TAG','Setor','Tipo','Plano','Prioridade','Urgência','Prioridade calculada','Solicitante','Responsável/Equipe','Chapa do responsável','Status','Data prevista','HH prevista (h)','HH prevista (tempo)','Qtd. técnicos','HH total prevista (h)','HH total prevista (tempo)','HH realizada (h)','HH realizada (tempo)','Técnicos apontados (chapa - nome: horas)','Descrição do serviço','Falha/Necessidade','Materiais/Recursos','Recomendações de segurança','Checklist','Itens vinculados','Anexos (lista)','Início','Término','Serviço executado','Observação da atividade','Execução confirmada','Criada em','Atualizada em','Retrabalho','Retrabalho (dias depois)','Ordem anterior do retrabalho','Situação do retrabalho'],
      ...ordens.map(o=>[o.numero||'',o.numeroExterno||'',pcData(o.dataAbertura),o.equipamento||'',o.tag||'',o.setor||'',o.tipo||'',planoOrdemTexto(o),o.prioridade||'',urgenciaEfetiva(o),(()=>{const pr=prioridadeCalculada(o,eqDoRegistro(o,equipamentos));return pr.classe+' ('+pr.pontos+' pts · '+pr.letra+')';})(),o.solicitante||'',o.responsavel||progEquipeOrdem(o),responsavelChapaOrdem(o),o.status||'',pcData(o.dataPrevista),impNumExport(o.hhPrevista),pcTempoHoras(o.hhPrevista),qtdTecnicosOrdem(o),impNumExport(hhTotalOrdem(o)),pcTempoHoras(hhTotalOrdem(o)),impNumExport(o.hhRealizada),pcTempoHoras(o.hhRealizada),textoTecnicosApontamento(o),descricaoSemChecklist(o.descricao||''),o.falha||'',o.materiais||'',recomendacoesSegurancaOrdem(o),checklistOrdem(o).map(i=>(i.feito?'☑ ':'☐ ')+i.texto+(checklistMetaTexto(i)?' ('+checklistMetaTexto(i)+')':'')).join('\n'),itensVinculadosOrdem(o).map(i=>`${i.codigo} x ${fmtQtdEstoque(i.quantidade)} ${i.unidade} — ${i.descricao} (${rotuloTipoVinculo(i.tipo)})`).join('\n'),anexosOrdem(o).map(a=>[a.tipo,a.nome,a.legenda,fmtTamanhoArquivo(a.tamanho)].filter(Boolean).join(' · ')).join('\n'),pcDataHora(o.dataHoraInicio),pcDataHora(o.dataHoraFim),o.execucao||'',o.observacaoAtividade||'',pcSimNao(!!o.assinaturaConfirmada),pcDataHora(o.criadaEm),pcDataHora(o.atualizadaEm),...retrabalhoPC(o)])]},
    {nome:'Apontamentos Técnicos',linhas:[['Ordem (interno)','Número externo','Data de abertura','Equipamento','TAG','Status da ordem','Nº do técnico na atividade','Técnico','Chapa','Horas dele (h)','Horas dele (tempo)','Início','Término','HH realizada da ordem (h)','HH realizada da ordem (tempo)'],...apontamentos]},
    {nome:'Técnicos',linhas:[['Nome','Chapa','Equipe','Função','Turno','Telefone','Situação','Criado em','Atualizado em'],
      ...tecnicos.map(t=>[t.nome||'',t.chapa||'',equipeValidaPlano(t.equipe),t.funcao||'',t.turno||'',t.telefone||'',tecnicoAtivo(t)?'Ativo':'Inativo',pcDataHora(t.criadaEm),pcDataHora(t.atualizadaEm)])]},
    {nome:'Programação Semanal',linhas:[['Data / padrão','Equipe','Qtd. técnicos','Horas por técnico (h)','Horas por técnico (tempo)','HH disponível (h)','HH disponível (tempo)'],...progSemanal]},
    {nome:'Programação do Dia',linhas:[['Data','Situação do dia','Tipo','Nº da Ordem','Atividade','HH (h)','HH (tempo)','Técnico','Salva em'],...linhasPd]},
    {nome:'Anotações',linhas:[['Data','Hora','Anotação','TAG','Urgência','Prioridade calculada','Concluída'],
      ...anotacoes.map(a=>[pcData(a.data),a.hora||'',a.texto||'',anotacaoTagEfetiva(a),urgenciaEfetiva(a),(()=>{const pr=prioridadeCalculada(a,eqDoRegistro({equipamento:a.equipamento,tag:anotacaoTagEfetiva(a,equipamentos)},equipamentos));return pr.classe+' ('+pr.pontos+' pts · '+pr.letra+')';})(),pcSimNao(!!a.concluida)])]},
    {nome:'Análises PCM',linhas:[['Título','Tipo de análise','Data','Status','Equipamento','TAG','Ordem (interno)','Número externo','Responsável','Descrição da ocorrência','Fato','Componente que falhou','Causa (ranking)','5 Porquês','Causa raiz','Corretivas','Preventivas','Problema','Ishikawa — Máquina','Ishikawa — Método','Ishikawa — Material','Ishikawa — Mão de obra','Ishikawa — Meio ambiente','Ishikawa — Medição','Conclusão Ishikawa','Ações 5W2H','PDCA — Planejar','PDCA — Executar','PDCA — Verificar','PDCA — Agir','PDCA — Resultado','OEE — Período','OEE — Disponibilidade %','OEE — Performance %','OEE — Qualidade %','OEE %','OEE — Produção real/meta','OEE — Peças boas/total','OEE — Conclusão','Criada em','Atualizada em'],...analisesLinhas]},
    {nome:'FMEA',linhas:[[...FMEA_COLUNAS,'Criado em','Atualizado em'],
      ...fmeaTodos.map(l=>[...fmeaLinhaArray(l),pcDataHora(l.criadaEm),pcDataHora(l.atualizadaEm)])]},
    {nome:'Indicadores',linhas:[['Equipamento','Data de referência','Calculado em','Notas',...chavesIndicadores],...indicadoresLinhas]},
    {nome:'Agenda PCM',linhas:[['Dia da semana','Horário','Atividade da rotina','Descrição'],...agendaLinhas]},
    {nome:'Mapa 52 Semanas',linhas:[['Ano','Manutenção (plano)','Equipamento','Descrição','FT','Equipe','Data (última manutenção)'],...mapaLinhas]}
  ];
  return abas.map(a=>({nome:a.nome,linhas:pcLinhas(a.linhas)}));
}
async function baixarPlanilhaCompleta(){
  if(typeof XLSX==='undefined'){
    alert('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
    return;
  }
  if(!usuarioAtual){alert('Entre no sistema para baixar a planilha completa.');return;}
  const wb=XLSX.utils.book_new();
  const abas=planilhaCompletaAbas();
  abas.forEach(({nome,linhas})=>{
    const ws=XLSX.utils.aoa_to_sheet(linhas.length?linhas:[['']]);
    const largura=Math.max(...linhas.map(l=>l.length),1);
    ws['!cols']=Array.from({length:largura},(_,i)=>({wch:Math.min(46,Math.max(14,...linhas.map(l=>String(l[i]??'').split('\n')[0].length+2)))}));
    if(nome!=='Instruções'&&linhas.length>1){
      ws['!autofilter']={ref:XLSX.utils.encode_range({s:{r:0,c:0},e:{r:linhas.length-1,c:largura-1}})};
    }
    XLSX.utils.book_append_sheet(wb,ws,nome);
  });
  const salvoCompleta=await salvarPlanilhaApp(wb,`pcm-pro-planilha-completa-${dataLocalISO()}.xlsx`);
  alert(`Planilha completa gerada (${salvoCompleta.via==='pasta'?`na pasta "${salvoCompleta.pasta}" como `:''}${salvoCompleta.nome}) com ${abas.length} abas: ${abas.map(a=>a.nome).join(', ')}. Ela traz tudo que está no app, sem filtro de período. Para restaurar o app, o arquivo continua sendo o backup completo (JSON).`);
}

// ---- Leitura do arquivo (.xlsx via SheetJS, .csv próprio) ----
function impParseCSV(texto){
  const primeiraLinha=String(texto).split(/\r?\n/)[0]||'';
  const sep=(primeiraLinha.match(/;/g)||[]).length>=(primeiraLinha.match(/,/g)||[]).length?';':',';
  const linhas=[]; let linha=[],campo='',aspas=false;
  const s=String(texto).replace(/^\uFEFF/,'');
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(aspas){
      if(c==='"'){ if(s[i+1]==='"'){campo+='"';i++;} else aspas=false; }
      else campo+=c;
    }else if(c==='"'&&campo===''){ aspas=true; }
    else if(c===sep){ linha.push(campo); campo=''; }
    else if(c==='\n'||c==='\r'){
      if(c==='\r'&&s[i+1]==='\n') i++;
      linha.push(campo); campo=''; linhas.push(linha); linha=[];
    }else campo+=c;
  }
  if(campo!==''||linha.length){ linha.push(campo); linhas.push(linha); }
  return linhas;
}
function impAbaDoCSV(linhas){
  // CSV tem uma aba só: descobre pelo cabeçalho qual cadastro é.
  let melhor=null;
  Object.keys(IMP_ABAS).forEach(aba=>{
    const mapa=impMapearCabecalho(aba,linhas[0]||[]);
    const pontos=Object.keys(mapa).length;
    if(pontos>=2&&(!melhor||pontos>melhor.pontos)) melhor={aba,pontos};
  });
  return melhor?melhor.aba:null;
}
function impEhCSVLegadoTecnicos(linhas){
  // Planilha antiga tinha aba Técnicos; hoje o cadastro é só no app.
  const cab=(linhas[0]||[]).map(impNorm);
  const tem=(...nomes)=>nomes.some(n=>cab.includes(n));
  return tem('nome','nome do tecnico')&&tem('chapa','chapa matricula','matricula')
    &&tem('funcao','turno','telefone','ativo','ativo sim nao')
    &&!tem('equipamento','equipamento tag','descricao','descricao do servico');
}
function impLerArquivo(event){
  const file=event.target.files&&event.target.files[0];
  event.target.value='';
  if(!file) return;
  if(!usuarioAtual){alert('Entre no sistema para importar.');return;}
  const nome=file.name.toLowerCase();
  const mostrarErro=msg=>{ impPreviaAtual=null; impRenderizarPrevia(null,msg); };
  if(nome.endsWith('.csv')){
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const linhas=impParseCSV(reader.result);
        if(impEhCSVLegadoTecnicos(linhas)){mostrarErro('Técnicos não entram na planilha de importação: o cadastro de técnicos é só no app, na página Técnicos.');return;}
        const aba=impAbaDoCSV(linhas);
        if(!aba){mostrarErro('Não reconheci o cabeçalho do CSV. Use uma aba da planilha modelo salva como CSV, sem mudar os nomes das colunas.');return;}
        impPreviaAtual=impAnalisarPlanilha({[aba]:linhas});
        impRenderizarPrevia(impPreviaAtual);
      }catch(e){ mostrarErro('Não consegui ler o CSV: '+e.message); }
    };
    reader.readAsText(file,'UTF-8');
    return;
  }
  if(nome.endsWith('.xlsx')||nome.endsWith('.xls')){
    if(typeof XLSX==='undefined'){
      mostrarErro('A biblioteca de planilha ainda não carregou. Conecte na internet uma vez e recarregue o app; depois ela fica guardada para uso offline.');
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const wb=XLSX.read(new Uint8Array(reader.result),{type:'array',cellDates:true});
        const abas={};
        wb.SheetNames.forEach(nomeAba=>{
          const chave=Object.keys(IMP_ABAS).find(a=>impNorm(IMP_ABAS[a].rotulo)===impNorm(nomeAba));
          if(!chave) return; // Instruções e abas extras são ignoradas
          abas[chave]=XLSX.utils.sheet_to_json(wb.Sheets[nomeAba],{header:1,defval:'',raw:true});
        });
        if(!Object.keys(abas).length){
          mostrarErro('Não achei as abas Equipamentos, Planos, Sobressalentes ou Ordens neste arquivo. Use a planilha modelo baixada do app. Técnicos não entram na planilha: o cadastro é só no app.');
          return;
        }
        impPreviaAtual=impAnalisarPlanilha(abas);
        impRenderizarPrevia(impPreviaAtual);
      }catch(e){ mostrarErro('Não consegui ler a planilha: '+e.message); }
    };
    reader.readAsArrayBuffer(file);
    return;
  }
  mostrarErro('Formato não aceito. Suba a planilha modelo em .xlsx ou um .csv.');
}
function impRenderizarPrevia(previa,erro){
  const area=document.getElementById('imp-previa');
  if(!area) return;
  if(erro){ area.innerHTML=`<div class="imp-erro"><i class="fas fa-exclamation-triangle"></i> ${escapeHtml(erro)}</div>`; return; }
  if(!previa){ area.innerHTML=''; return; }
  const linhasAbas=Object.keys(IMP_ABAS).map(aba=>{
    const r=previa.abas[aba];
    if(!r) return '';
    const novos=r.validos.filter(v=>!v.existente).length;
    const atualizam=r.validos.length-novos;
    const ignorados=[r.exemplos?r.exemplos+' exemplo(s)':'',r.ignoradosNao?r.ignoradosNao+' não (só sobe SIM)':''].filter(Boolean).join(' · ');
    return `<tr><td><strong>${IMP_ABAS[aba].rotulo}</strong></td><td>${novos} novo(s)</td><td>${atualizam} atualiza(m)</td><td>${r.erros.length?`<span class="imp-erro-txt">${r.erros.length} erro(s)</span>`:'—'}</td><td>${ignorados?ignorados+' ignorado(s)':'—'}</td></tr>`;
  }).join('');
  const erros=Object.keys(IMP_ABAS).flatMap(aba=>(previa.abas[aba]?.erros||[]).map(e=>`${IMP_ABAS[aba].rotulo} — ${e}`));
  const avisosImp=Object.keys(IMP_ABAS).flatMap(aba=>(previa.abas[aba]?.avisos||[]).map(e=>`${IMP_ABAS[aba].rotulo} — ${e}`));
  const mesesPrevia=previa.meses||impMesesDosRegistros(previa);
  const linhaMeses=(rotulo,itens)=>itens.length
    ?`<p class="imp-aviso"><i class="fas fa-calendar-days"></i> <strong>Meses dos registros — ${rotulo}:</strong> ${itens.map(x=>`${escapeHtml(x.rotulo)}: ${x.qtd}`).join(' · ')}</p>`:'';
  const avisoFora=mesesPrevia.foraDoPeriodo
    ?`<p class="imp-aviso"><i class="fas fa-triangle-exclamation"></i> ${mesesPrevia.foraDoPeriodo} ordem(ns) são de fora do período selecionado (${escapeHtml(periodoRotulo())}). Elas entram no app normalmente, mas só aparecem nas telas de ordens quando você selecionar aqueles meses (ou Todos os meses) no seletor do topo. Os planos são cadastro e aparecem na tela de Planos em qualquer período.</p>`:'';
  const blocoMeses=linhaMeses('Ordens',mesesPrevia.ordens)+linhaMeses('Planos (próxima manutenção)',mesesPrevia.planos)+avisoFora;
  area.innerHTML=`<div class="imp-previa-box">
    <h4><i class="fas fa-search"></i> Prévia da importação — nada foi gravado ainda</h4>
    <div class="table-responsive"><table class="table table-hover align-middle"><thead><tr><th>Aba</th><th>Novos</th><th>Atualizam</th><th>Erros</th><th>Ignorados</th></tr></thead><tbody>${linhasAbas}</tbody></table></div>
    ${blocoMeses}
    ${previa.totalExemplos?`<p class="imp-aviso"><i class="fas fa-info-circle"></i> ${previa.totalExemplos} linha(s) de exemplo do modelo foram ignoradas. Apague-as da planilha quando puder.</p>`:''}
    ${previa.totalIgnoradosNao?`<p class="imp-aviso"><i class="fas fa-info-circle"></i> ${previa.totalIgnoradosNao} item(ns) com Sobressalente = não foram ignorados: do Excel só sobe quem está SIM. Os não continuam na planilha, fora do app.</p>`:''}
    ${avisosImp.length?`<p class="imp-aviso"><i class="fas fa-info-circle"></i> <strong>Avisos (não travam a importação):</strong></p><ul class="imp-lista-erros">${avisosImp.slice(0,30).map(e=>`<li>${escapeHtml(e)}</li>`).join('')}</ul>`:''}
    ${erros.length?`<p class="imp-aviso"><strong>Linhas com erro não entram</strong> (as demais importam normalmente). Corrija na planilha e importe de novo se quiser:</p><ul class="imp-lista-erros">${erros.slice(0,30).map(e=>`<li>${escapeHtml(e)}</li>`).join('')}${erros.length>30?`<li>... e mais ${erros.length-30} erro(s).</li>`:''}</ul>`:''}
    <p class="text-muted"><small>Importar nunca apaga o que já existe: só adiciona ou atualiza. Antes de gravar, o app baixa o backup completo para você poder voltar atrás.</small></p>
    <div class="om-actions">
      <button class="btn btn-success" onclick="impConfirmarImportacao()" ${previa.totalValidos?'':'disabled'}><i class="fas fa-file-import"></i> Confirmar importação (${previa.totalValidos} registro(s))</button>
      <button class="btn btn-outline-light" onclick="impCancelarPrevia()">Cancelar</button>
    </div></div>`;
  area.scrollIntoView({behavior:'smooth',block:'start'});
}
function impCancelarPrevia(){ impPreviaAtual=null; impRenderizarPrevia(null); }
async function impConfirmarImportacao(){
  if(!impPreviaAtual||!impPreviaAtual.totalValidos) return;
  if(!confirm(`Importar ${impPreviaAtual.totalValidos} registro(s) da planilha?\n\nAntes de gravar, o app baixa o backup completo (JSON) dos dados atuais. Guarde esse arquivo: é ele que permite voltar atrás.\n\nOK = baixar backup e importar\nCancelar = não importar`)) return;
  await fazerBackupCompleto({origem:'automatico-importacao'});
  const resumo=impAplicarPrevia(impPreviaAtual);
  impPreviaAtual=null;
  if(!resumo){ impRenderizarPrevia(null,'Não consegui gravar a importação (espaço do navegador?). Seus dados anteriores continuam como estavam; confira e tente de novo.'); return; }
  const partes=Object.entries(resumo).map(([aba,r])=>`${IMP_ABAS[aba].rotulo}: ${r.novos} novo(s), ${r.atualizados} atualizado(s)`);
  const area=document.getElementById('imp-previa');
  if(area) area.innerHTML=`<div class="imp-sucesso"><i class="fas fa-check-circle"></i> <strong>Importação concluída.</strong> ${escapeHtml(partes.join(' · '))}. Confira nas telas de cada cadastro e faça um novo backup quando terminar de conferir.</div>`;
  ['renderizarEquipamentos','renderizarPlanos','renderizarOrdens','renderizarProgramacao','renderizarSobressalentes','renderizarItensSistema']
    .forEach(f=>{ if(typeof window[f]==='function') window[f](); });
  atualizarBackupUI();
}

// ==================== ANÁLISES PCM ====================
// Tratativas do PCM: 5 Porquês, Espinha de Peixe (Ishikawa 6M), 5W2H e
// PDCA. Cada análise baixa em Word editável (.doc) para o gestor revisar.
const AN_TIPOS={'5porques':'5 Porquês','ishikawa':'Espinha de Peixe','5w2h':'5W2H','pdca':'PDCA','oee':'OEE','fmea':'FMEA'};
const AN_CAUSAS=['Desgaste natural','Falta de lubrificação','Falta de preventiva','Operação incorreta','Qualidade do material','Instalação/montagem','Elétrica','Contaminação','Outro'];
const AN_6M=[['maquina','Máquina'],['metodo','Método'],['material','Material'],['maoObra','Mão de obra'],['meioAmbiente','Meio ambiente'],['medicao','Medição']];
function chaveAnalises(){ return `pcm_analises_${usuarioAtual}`; }
function lerAnalises(){ return migrarEquipTagLista(chaveAnalises(),lerListaLocalStorage(chaveAnalises())); }
function salvarAnalises(lista){ const ok=salvarLocalStorage(chaveAnalises(),lista); if(ok)marcarDadosAlterados('analises'); return ok; }
function anDadosVazios(tipo){
  if(tipo==='5porques')return{descricao:'',fato:'',porques:['','','','',''],causaRaiz:'',componente:'',causa:'',corretivas:[{acao:'',responsavel:'',data:''}],preventivas:[{acao:'',responsavel:'',prazo:''}]};
  if(tipo==='ishikawa')return{problema:'',maquina:[''],metodo:[''],material:[''],maoObra:[''],meioAmbiente:[''],medicao:[''],conclusao:''};
  if(tipo==='5w2h')return{acoes:[{oque:'',porque:'',onde:'',quando:'',quem:'',como:'',quanto:''}]};
  if(tipo==='oee')return{periodoInicio:'',periodoFim:'',tempoPlanejadoHoras:'',tempoParadaHoras:'',disponibilidadeManual:'',producaoReal:'',producaoMeta:'',pecasBoas:'',pecasTotal:'',conclusao:''};
  return{problema:'',planejar:'',executar:'',verificar:'',agir:'',resultado:''};
}
function anStatusClasse(s){ return s==='Concluída'?'concluida':(s==='Em revisão'?'revisao':'Aberta'); }
function anDataBR(v){ if(!v)return '—'; const p=String(v).slice(0,10).split('-'); return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:String(v); }
function oeeNumero(v){ const n=parseFloat(String(v??'').replace(',','.')); return Number.isFinite(n)?n:null; }
function oeePct(v){ return v===null||v===undefined||!Number.isFinite(v)?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'; }
function calcularOEE(d){
  d=d||{};
  const planejado=oeeNumero(d.tempoPlanejadoHoras),parada=oeeNumero(d.tempoParadaHoras);
  const manual=oeeNumero(d.disponibilidadeManual);
  let disponibilidade=null;
  if(manual!==null)disponibilidade=Math.max(0,Math.min(100,manual));
  else if(planejado>0&&parada!==null)disponibilidade=Math.max(0,Math.min(100,(planejado-parada)/planejado*100));
  const real=oeeNumero(d.producaoReal),meta=oeeNumero(d.producaoMeta);
  const performance=(real!==null&&meta>0)?Math.max(0,Math.min(100,real/meta*100)):null;
  const boas=oeeNumero(d.pecasBoas),total=oeeNumero(d.pecasTotal);
  const qualidade=(boas!==null&&total>0)?Math.max(0,Math.min(100,boas/total*100)):null;
  const oee=(disponibilidade!==null&&performance!==null&&qualidade!==null)
    ?disponibilidade*performance*qualidade/10000:null;
  return{disponibilidade,performance,qualidade,oee};
}
function oeeParadaDasOrdens(tag,inicio,fim,equipamento){
  const tagN=normalizarTextoEq(tag||'');
  if(!tagN&&!equipamento)return{horas:0,ordens:0};
  const listaEq=lerEquipamentos();
  const eq=eqResolverNaLista(equipamento,tag,listaEq);
  let horas=0,ordens=0;
  lerOrdens().forEach(o=>{
    if(!o||o.status==='Cancelada'||(eq?!eqRegistroLigaEquipamento(o,eq,listaEq):eqChaveIdentidade(o.tag,o.equipamento)!==eqChaveIdentidade(tag,equipamento)))return;
    const data=String(o.dataAbertura||o.dataPrevista||'').slice(0,10);
    if(inicio&&data&&data<inicio)return;
    if(fim&&data&&data>fim)return;
    const calc=calcularTempoExecucaoOrdem(o.dataHoraInicio,o.dataHoraFim);
    let h=0;
    if(calc&&calc.valido)h=calc.horas;
    else if(Number(o.hhRealizada)>0)h=Number(o.hhRealizada)/Math.max(1,qtdTecnicosOrdem(o));
    if(h>0){horas+=h;ordens++;}
  });
  return{horas:Math.round(horas*100)/100,ordens};
}
function renderizarAnalises(){
  const lista=analisesNoPeriodo(lerAnalises());
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  set('an-total',lista.length);
  set('an-abertas',lista.filter(a=>a.status==='Aberta').length);
  set('an-revisao',lista.filter(a=>a.status==='Em revisão').length);
  set('an-concluidas',lista.filter(a=>a.status==='Concluída').length);
  renderizarRankingAnalises(lista);
  const busca=(document.getElementById('an-busca')?.value||'').toLowerCase();
  const tipo=document.getElementById('an-filtro-tipo')?.value||'';
  const status=document.getElementById('an-filtro-status')?.value||'';
  if(tipo==='fmea'){renderizarAnalisesFMEA(busca);return;}
  const filtradas=lista.filter(a=>(!tipo||a.tipo===tipo)&&(!status||a.status===status)&&(!busca||[a.titulo,a.equipamento,a.tag,a.ordemNumero,a.ordemExterno,a.responsavel,a.dados?.causa,a.dados?.componente,a.dados?.causaRaiz].some(x=>String(x||'').toLowerCase().includes(busca))));
  const tbody=document.getElementById('an-tabela'); if(!tbody)return;
  if(!filtradas.length){tbody.innerHTML=`<tr><td colspan="6" class="om-empty">Nenhuma análise em ${escapeHtml(periodoRotulo())}. Comece por um 5 Porquês ou troque o mês no seletor do topo.</td></tr>`;return;}
  renderizarLinhasEmLotes(tbody, filtradas, a=>`<tr>
    <td><strong>${escapeHtml(a.titulo||'(sem título)')}</strong>${a.tipo==='5porques'?`<span class="an-causa-raiz-lista${a.dados?.causaRaiz?'':' vazia'}"><strong>CAUSA RAIZ</strong>${escapeHtml(a.dados?.causaRaiz||'NÃO IDENTIFICADA')}</span>`:''}${a.tipo==='oee'?`<br><small class="text-muted">OEE: ${oeePct(calcularOEE(a.dados).oee)}</small>`:''}</td>
    <td><span class="an-tipo">${escapeHtml(AN_TIPOS[a.tipo]||a.tipo)}</span></td>
    <td>${escapeHtml(a.equipamento||'—')}${a.tag?`<br><small class="text-muted">TAG ${escapeHtml(a.tag)}</small>`:''}${a.ordemNumero||a.ordemExterno?`<br><small class="text-muted">${escapeHtml([a.ordemNumero,a.ordemExterno?'Nº externo: '+a.ordemExterno:''].filter(Boolean).join(' · '))}</small>`:''}</td>
    <td>${escapeHtml(anDataBR(a.data))}</td>
    <td><span class="an-status ${anStatusClasse(a.status)}">${escapeHtml(a.status||'Aberta')}</span></td>
    <td><button class="om-icon-btn" title="Visualização rápida" onclick="verAnaliseRapido('${a.id}')"><i class="fas fa-eye"></i></button><button class="om-icon-btn" title="Baixar Word para o gestor" onclick="baixarAnaliseWord('${a.id}')"><i class="fas fa-file-word"></i></button><button class="om-icon-btn" title="Editar" onclick="novaAnalise('${a.tipo}','${a.id}')"><i class="fas fa-edit"></i></button><button class="om-icon-btn" title="Excluir" onclick="excluirAnalise('${a.id}')"><i class="fas fa-trash"></i></button></td></tr>`);
}
function renderizarRankingAnalises(lista){
  const area=document.getElementById('an-ranking'); if(!area)return;
  const conta=(vals)=>{const m=new Map();vals.map(v=>String(v||'').trim()).filter(Boolean).forEach(v=>m.set(v,(m.get(v)||0)+1));return [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5);};
  const card=(titulo,itens)=>{
    if(!itens.length)return `<div class="an-rank-card"><h5>${titulo}</h5><p class="text-muted">Sem dados ainda.</p></div>`;
    const max=itens[0][1];
    return `<div class="an-rank-card"><h5>${titulo}</h5>${itens.map(([nome,n])=>`<div class="an-rank-linha"><span>${escapeHtml(nome)}</span><strong>${n}</strong><span class="an-rank-barra"><span style="width:${Math.round(n/max*100)}%"></span></span></div>`).join('')}</div>`;
  };
  const cinco=lista.filter(a=>a.tipo==='5porques');
  area.innerHTML=`<div class="an-ranking">${card('Causas mais repetidas',conta(cinco.map(a=>a.dados?.causa)))}${card('Componentes que mais falham',conta(cinco.map(a=>a.dados?.componente)))}${card('Equipamentos com mais análises',conta(lista.map(a=>rotuloEquipTag(a))))}</div>`;
}
function anLinhaTexto(valor,classe,placeholder){
  return `<div class="an-lista-item"><input class="form-control ${classe}" value="${escapeHtml(valor||'')}" maxlength="500" placeholder="${escapeHtml(placeholder||'')}"><button type="button" class="om-icon-btn" title="Remover" onclick="this.closest('.an-lista-item').remove()"><i class="fas fa-trash"></i></button></div>`;
}
function anAdicionarLinha(areaId,classe,placeholder){
  const area=document.getElementById(areaId); if(!area)return;
  area.insertAdjacentHTML('beforeend',anLinhaTexto('',classe,placeholder));
  area.lastElementChild.querySelector('input')?.focus();
}
function anLinhaPreventiva(p){
  p=p||{acao:'',responsavel:'',prazo:''};
  return `<div class="an-lista-item an-prev-item"><input class="form-control an-prev-acao" value="${escapeHtml(p.acao||'')}" maxlength="500" placeholder="O que será feito para não acontecer de novo"><input class="form-control an-prev-resp" value="${escapeHtml(p.responsavel||'')}" maxlength="100" placeholder="Responsável" style="max-width:200px"><input type="date" class="form-control an-prev-prazo" value="${escapeHtml(p.prazo||'')}"><button type="button" class="om-icon-btn" title="Remover" onclick="this.closest('.an-lista-item').remove()"><i class="fas fa-trash"></i></button></div>`;
}
function anAdicionarPreventiva(){ const a=document.getElementById('an-preventivas'); if(a){a.insertAdjacentHTML('beforeend',anLinhaPreventiva());a.lastElementChild.querySelector('input')?.focus();} }
function anNormalizarCorretiva(c){
  // Corretiva antiga era texto puro; nova tem ação, responsável e data.
  if(typeof c==='string')return{acao:c,responsavel:'',data:''};
  return{acao:String(c?.acao||''),responsavel:String(c?.responsavel||''),data:String(c?.data||c?.prazo||'')};
}
function anLinhaCorretiva(c){
  c=anNormalizarCorretiva(c);
  return `<div class="an-lista-item an-corr-item"><input class="form-control an-corr-acao" value="${escapeHtml(c.acao)}" maxlength="500" placeholder="O que foi feito para colocar para rodar"><input class="form-control an-corr-resp" value="${escapeHtml(c.responsavel)}" maxlength="100" placeholder="Responsável" style="max-width:200px"><input type="date" class="form-control an-corr-data" value="${escapeHtml(c.data)}"><button type="button" class="om-icon-btn" title="Remover" onclick="this.closest('.an-lista-item').remove()"><i class="fas fa-trash"></i></button></div>`;
}
function anAdicionarCorretiva(){ const a=document.getElementById('an-corretivas'); if(a){a.insertAdjacentHTML('beforeend',anLinhaCorretiva());a.lastElementChild.querySelector('input')?.focus();} }
function anLinha5W2H(a){
  a=a||{};
  const campo=(nome,rotulo,tipo)=>`<div><label>${rotulo}</label><input class="form-control an-5w-${nome}" type="${tipo||'text'}" value="${escapeHtml(a[nome]||'')}" maxlength="500"></div>`;
  return `<div class="an-secao an-5w-item"><div class="om-form-grid">${campo('oque','O quê? *')}${campo('porque','Por quê?')}${campo('onde','Onde?')}${campo('quando','Quando?','date')}${campo('quem','Quem?')}${campo('quanto','Quanto custa?')}<div class="om-span-2"><label>Como?</label><input class="form-control an-5w-como" value="${escapeHtml(a.como||'')}" maxlength="800"></div><div><label>&nbsp;</label><button type="button" class="btn btn-outline-light" onclick="this.closest('.an-5w-item').remove()"><i class="fas fa-trash"></i> Remover ação</button></div></div></div>`;
}
function anAdicionar5W2H(){ const a=document.getElementById('an-5w-acoes'); if(a)a.insertAdjacentHTML('beforeend',anLinha5W2H()); }
function anEspinhaSVG(d){
  // Desenho simples da espinha: eixo + 6 ossos com os 6M e o problema na cabeça.
  const rotulos=AN_6M.map(([,r])=>r);
  const ossos=rotulos.map((r,i)=>{
    const cima=i<3; const x=140+(i%3)*230; const y2=cima?55:245;
    return `<line x1="${x}" y1="150" x2="${x+90}" y2="${y2}" stroke="#60a5fa" stroke-width="3"/><text x="${x+95}" y="${cima?50:262}" fill="#93c5fd" font-size="17" font-weight="bold">${escapeHtml(r)}</text>`;
  }).join('');
  const problema=String(d?.problema||'Problema').slice(0,42);
  return `<div class="an-espinha"><svg viewBox="0 0 980 300" width="100%" style="min-width:640px" role="img" aria-label="Espinha de peixe"><line x1="40" y1="150" x2="790" y2="150" stroke="#e5e7eb" stroke-width="4"/>${ossos}<rect x="790" y="105" width="180" height="90" rx="12" fill="#172554" stroke="#60a5fa"/><text x="880" y="145" fill="#fff" font-size="15" font-weight="bold" text-anchor="middle">PROBLEMA</text><text x="880" y="170" fill="#bfdbfe" font-size="13" text-anchor="middle">${escapeHtml(problema)}</text></svg></div>`;
}
function anSecaoTipo(tipo,d){
  if(tipo==='5porques'){
    const porques=[0,1,2,3,4].map(i=>`<div><label>Porquê ${i+1}?</label><input class="form-control an-porque" value="${escapeHtml(d.porques?.[i]||'')}" maxlength="500" placeholder="${i===0?'Por que aconteceu?':'Por que isso aconteceu?'}" oninput="anSugerirCausaRaiz()"></div>`).join('');
    return `<div class="an-secao om-span-full"><h5>Dinâmica dos 5 Porquês</h5>
    <div class="om-form-grid">
      <div class="om-span-2"><label>Descrição — detalhes da ocorrência</label><textarea class="form-control" id="an-descricao" maxlength="2000" placeholder="Narre os detalhes: quando, onde, como foi percebido, impacto...">${escapeHtml(d.descricao||'')}</textarea></div>
      <div><label>Fato — o que é a ocorrência</label><textarea class="form-control" id="an-fato" maxlength="1000" placeholder="Ex.: Bomba parou por rolamento travado">${escapeHtml(d.fato||'')}</textarea></div>
      <div><label>Componente que falhou</label><input class="form-control" id="an-componente" value="${escapeHtml(d.componente||'')}" maxlength="120" placeholder="Ex.: Rolamento 6205" list="an-componentes"><datalist id="an-componentes">${[...new Set(lerAnalises().map(a=>a.dados?.componente).filter(Boolean))].map(c=>`<option value="${escapeHtml(c)}">`).join('')}</datalist></div>
      <div><label>Causa (para o ranking)</label><select class="form-control" id="an-causa"><option value="">Selecione...</option>${AN_CAUSAS.map(c=>`<option ${d.causa===c?'selected':''}>${c}</option>`).join('')}</select></div>
      ${porques}
      <div class="om-span-full an-causa-raiz-bloco">
        <label for="an-causa-raiz"><strong>CAUSA RAIZ</strong>${infoIconeHTML('É a resposta final da cadeia dos porquês — normalmente o último porquê preenchido. O app preenche este bloco automaticamente; se você editar o texto, ele preserva a sua edição e não sobrescreve.','Causa raiz')}</label>
        <input class="form-control" id="an-causa-raiz" value="${escapeHtml(d.causaRaiz||'')}" maxlength="500" data-manual="${d.causaRaiz?'1':'0'}" oninput="anMarcarCausaRaizManual()">
        <div class="an-causa-raiz-rodape"><button type="button" class="btn btn-outline-light btn-sm" id="an-causa-raiz-usar-ultimo" onclick="anUsarUltimoPorqueCausaRaiz()" hidden>Usar último porquê</button></div>
      </div>
    </div>
    <label style="margin-top:8px">Corretivas — o que foi feito para colocar para rodar (pode ser mais de uma)</label>
    <div id="an-corretivas">${(d.corretivas?.length?d.corretivas:[{}]).map(c=>anLinhaCorretiva(c)).join('')}</div>
    <button type="button" class="btn btn-outline-light btn-sm" onclick="anAdicionarCorretiva()"><i class="fas fa-plus"></i> Adicionar corretiva</button>
    <label style="margin-top:14px">Preventivas — o que será feito para não acontecer de novo (pode ser mais de uma)</label>
    <div id="an-preventivas">${(d.preventivas?.length?d.preventivas:[{}]).map(p=>anLinhaPreventiva(p)).join('')}</div>
    <button type="button" class="btn btn-outline-light btn-sm" onclick="anAdicionarPreventiva()"><i class="fas fa-plus"></i> Adicionar preventiva</button>
    </div>`;
  }
  if(tipo==='ishikawa'){
    return `<div class="an-secao om-span-full"><h5>Espinha de Peixe — Ishikawa 6M</h5>
    <label>Problema (cabeça do peixe) *</label><input class="form-control" id="an-problema" value="${escapeHtml(d.problema||'')}" maxlength="300" placeholder="Ex.: Paradas repetidas da bomba" oninput="document.getElementById('an-espinha-area').innerHTML=anEspinhaSVG({problema:this.value})">
    <div id="an-espinha-area">${anEspinhaSVG(d)}</div>
    <div class="om-form-grid">${AN_6M.map(([chave,rotulo])=>`<div class="an-secao"><h5>${rotulo}</h5><div id="an-6m-${chave}">${(d[chave]?.length?d[chave]:['']).map(c=>anLinhaTexto(c,'an-6m-'+chave,'Causa em '+rotulo)).join('')}</div><button type="button" class="btn btn-outline-light btn-sm" onclick="anAdicionarLinha('an-6m-${chave}','an-6m-${chave}','Outra causa')"><i class="fas fa-plus"></i> Adicionar causa</button></div>`).join('')}</div>
    <label>Conclusão / causa mais provável</label><textarea class="form-control" id="an-conclusao" maxlength="1500">${escapeHtml(d.conclusao||'')}</textarea></div>`;
  }
  if(tipo==='5w2h'){
    return `<div class="an-secao om-span-full"><h5>Plano de ação 5W2H</h5><div id="an-5w-acoes">${(d.acoes?.length?d.acoes:[{}]).map(a=>anLinha5W2H(a)).join('')}</div><button type="button" class="btn btn-outline-light btn-sm" onclick="anAdicionar5W2H()"><i class="fas fa-plus"></i> Adicionar ação</button></div>`;
  }
  if(tipo==='oee'){
    const campo=(id,rotulo,valor,ph)=>`<div><label>${rotulo}</label><input class="form-control" id="${id}" type="number" min="0" step="any" inputmode="decimal" value="${escapeHtml(valor??'')}" placeholder="${ph||''}" oninput="anAtualizarOEE()"></div>`;
    return `<div class="an-secao om-span-full"><h5>OEE — Eficiência Global do Equipamento${infoIconeHTML('OEE = Disponibilidade × Performance × Qualidade. Disponibilidade: tempo rodando sobre o tempo planejado. Performance: produção real sobre a meta. Qualidade: peças boas sobre o total produzido.','OEE')}</h5>
    <div class="om-form-grid">
      <div><label>Período — início</label><input class="form-control" id="an-oee-inicio" type="date" value="${escapeHtml(d.periodoInicio||'')}"></div>
      <div><label>Período — fim</label><input class="form-control" id="an-oee-fim" type="date" value="${escapeHtml(d.periodoFim||'')}"></div>
      ${campo('an-oee-planejado','Tempo planejado de produção (h)',d.tempoPlanejadoHoras,'Ex.: 176')}
      <div><label>Tempo de parada (h)${infoIconeHTML('Some as paradas do período ou toque em Puxar parada das ordens: o app soma o tempo das ordens da TAG no período (início/término; sem isso, HH realizada dividida pelos técnicos). Confira e ajuste na mão se precisar.','Tempo de parada')}</label><input class="form-control" id="an-oee-parada" type="number" min="0" step="any" inputmode="decimal" value="${escapeHtml(d.tempoParadaHoras??'')}" placeholder="Ex.: 14" oninput="anAtualizarOEE()"><button type="button" class="btn btn-outline-light btn-sm" style="margin-top:6px" onclick="anPuxarParadaOEE()"><i class="fas fa-download"></i> Puxar parada das ordens</button></div>
      ${campo('an-oee-disp-manual','Disponibilidade manual (%) — opcional',d.disponibilidadeManual,'Preenche só se já tiver o %')}
      ${campo('an-oee-real','Produção real',d.producaoReal,'Ex.: 8500')}
      ${campo('an-oee-meta','Meta de produção',d.producaoMeta,'Ex.: 10000')}
      ${campo('an-oee-boas','Peças boas',d.pecasBoas,'Ex.: 8160')}
      ${campo('an-oee-total','Peças produzidas (total)',d.pecasTotal,'Ex.: 8500')}
    </div>
    <div id="an-oee-resultado"></div>
    <label>Conclusão / onde está a maior perda</label><textarea class="form-control" id="an-oee-conclusao" maxlength="1500">${escapeHtml(d.conclusao||'')}</textarea></div>`;
  }
  return `<div class="an-secao om-span-full"><h5>Ciclo PDCA</h5><div class="om-form-grid">
    <div class="om-span-2"><label>Problema / objetivo</label><textarea class="form-control" id="an-pdca-problema" maxlength="1000">${escapeHtml(d.problema||'')}</textarea></div>
    <div><label>P — Planejar</label><textarea class="form-control" id="an-pdca-planejar" maxlength="2000" placeholder="Meta, causas, plano...">${escapeHtml(d.planejar||'')}</textarea></div>
    <div><label>D — Executar</label><textarea class="form-control" id="an-pdca-executar" maxlength="2000" placeholder="O que foi feito, quando, por quem...">${escapeHtml(d.executar||'')}</textarea></div>
    <div><label>C — Verificar</label><textarea class="form-control" id="an-pdca-verificar" maxlength="2000" placeholder="Resultado medido, antes x depois...">${escapeHtml(d.verificar||'')}</textarea></div>
    <div><label>A — Agir</label><textarea class="form-control" id="an-pdca-agir" maxlength="2000" placeholder="Padronizar ou corrigir e girar de novo...">${escapeHtml(d.agir||'')}</textarea></div>
    <div class="om-span-2"><label>Resultado / conclusão</label><textarea class="form-control" id="an-pdca-resultado" maxlength="1500">${escapeHtml(d.resultado||'')}</textarea></div>
    </div></div>`;
}
let anCausaRaizSugerida='';
function anAtualizarBotaoCausaRaiz(){
  const campo=document.getElementById('an-causa-raiz');
  const botao=document.getElementById('an-causa-raiz-usar-ultimo');
  if(!campo||!botao)return;
  botao.hidden=campo.dataset.manual!=='1';
}
function anMarcarCausaRaizManual(){
  const campo=document.getElementById('an-causa-raiz');
  if(campo)campo.dataset.manual='1';
  anAtualizarBotaoCausaRaiz();
}
function anUsarUltimoPorqueCausaRaiz(){
  const campo=document.getElementById('an-causa-raiz');
  if(campo)campo.dataset.manual='0';
  anSugerirCausaRaiz();
}
function anSugerirCausaRaiz(){
  const porques=[...document.querySelectorAll('.an-porque')].map(i=>i.value.trim()).filter(Boolean);
  const ultimo=porques[porques.length-1]||'';
  const campo=document.getElementById('an-causa-raiz');
  // Causa raiz já gravada ou editada na mão nunca é sobrescrita;
  // sem edição manual, acompanha o último porquê preenchido.
  if(campo&&campo.dataset.manual!=='1')campo.value=ultimo;
  anCausaRaizSugerida=ultimo;
  anAtualizarBotaoCausaRaiz();
}
function anDadosOEEForm(){
  const val=id=>document.getElementById(id)?.value||'';
  return{periodoInicio:val('an-oee-inicio'),periodoFim:val('an-oee-fim'),
    tempoPlanejadoHoras:val('an-oee-planejado'),tempoParadaHoras:val('an-oee-parada'),
    disponibilidadeManual:val('an-oee-disp-manual'),producaoReal:val('an-oee-real'),
    producaoMeta:val('an-oee-meta'),pecasBoas:val('an-oee-boas'),pecasTotal:val('an-oee-total'),
    conclusao:val('an-oee-conclusao')};
}
function anAtualizarOEE(){
  const area=document.getElementById('an-oee-resultado'); if(!area)return;
  const r=calcularOEE(anDadosOEEForm());
  const barra=(rotulo,v,cor)=>`<div class="oee-linha"><span>${rotulo}</span><span class="oee-barra"><span style="width:${v===null?0:Math.round(v)}%;background:${cor}"></span></span><strong>${oeePct(v)}</strong></div>`;
  const cor=r.oee===null?'#94a3b8':(r.oee>=85?'#22c55e':(r.oee>=60?'#f59e0b':'#ef4444'));
  area.innerHTML=`<div class="oee-card">
    ${barra('Disponibilidade',r.disponibilidade,'#38bdf8')}
    ${barra('Performance',r.performance,'#a78bfa')}
    ${barra('Qualidade',r.qualidade,'#34d399')}
    <div class="oee-total"><span>OEE</span><strong style="color:${cor}">${oeePct(r.oee)}</strong></div>
  </div>`;
}
function anPuxarParadaOEE(){
  const tag=document.getElementById('an-tag')?.value||'';
  const equipamento=document.getElementById('an-equipamento')?.value||'';
  if(!tag.trim()&&!equipamento.trim()){alert('Preencha o equipamento e a TAG para puxar a parada das ordens.');return;}
  const d=anDadosOEEForm();
  const r=oeeParadaDasOrdens(tag,d.periodoInicio,d.periodoFim,equipamento);
  const campo=document.getElementById('an-oee-parada');
  if(campo)campo.value=r.horas;
  anAtualizarOEE();
  alert(r.ordens?`Parada somada de ${r.ordens} ordem(ns) do equipamento (TAG + nome) no período: ${String(r.horas).replace('.',',')} h. Confira e ajuste se precisar.`:'Nenhuma ordem do equipamento com tempo no período. Preencha a parada na mão.');
}
function novaAnalise(tipo,id=null){
  if(tipo==='fmea'){abrirAnaliseFMEA();return;}
  const atual=id?lerAnalises().find(a=>a.id===id):null;
  if(atual)tipo=atual.tipo;
  const d={...anDadosVazios(tipo),...(atual?.dados||{})};
  const v=k=>escapeHtml(atual?.[k]??'');
  const ordens=lerOrdens();
  anCausaRaizSugerida='';
  const modal=abrirJanelaAnalise(`<section class="om-form" id="an-editor"><div class="om-form-topo"><h3 id="an-form-titulo"><i class="fas fa-search-plus"></i> ${atual?'Editar':'Nova'} análise — ${escapeHtml(AN_TIPOS[tipo])}${assistenteSugestoesAtivo()?infoIconeHTML('Assistente de sugestões (teste): toque num campo e as sugestões aparecem logo abaixo dele — um toque preenche ou acrescenta, sempre editável. Confira antes de salvar; nada sai do aparelho.','Assistente de sugestões'):''}</h3><button type="button" class="item-detalhe-fechar" aria-label="Fechar formulário da análise" title="Fechar" onclick="fecharFormAnalise()"><i class="fas fa-times"></i></button></div>
  <form id="form-analise" data-analise-id="${atual?atual.id:''}" data-tipo="${tipo}" onsubmit="salvarAnalise(event)">
  <div class="om-form-grid">
    <div class="om-span-2"><label>Título da análise *</label><input class="form-control" name="titulo" value="${v('titulo')}" required maxlength="200" placeholder="Ex.: Falha repetida da bomba BBA-01"></div>
    <div><label>Status</label><select class="form-control" name="status">${['Aberta','Em revisão','Concluída'].map(s=>`<option ${((atual?.status||'Aberta')===s)?'selected':''}>${s}</option>`).join('')}</select></div>
    <div><label>Equipamento</label><input class="form-control" name="equipamento" id="an-equipamento" value="${v('equipamento')}" maxlength="120" placeholder="Ex.: Bomba Centrífuga" onchange="preencherTagPeloEquipamento(this)"></div>
    <div><label>TAG</label><input class="form-control" name="tag" id="an-tag" value="${v('tag')}" maxlength="60" placeholder="Ex.: BBA-01" onchange="preencherEquipamentoPelaTag(this)"></div>
    <div><label>Ordem ligada (existente)</label><select class="form-control" name="ordemId" id="an-ordem-select" onchange="anAoEscolherOrdem()"><option value="">Sem ordem / digitar ao lado</option>${ordens.map(o=>`<option value="${escapeHtml(o.id)}" ${atual?.ordemId===o.id?'selected':''}>${escapeHtml(o.numero||'')}${o.numeroExterno?' · Nº externo: '+escapeHtml(o.numeroExterno):''} — ${escapeHtml(o.equipamento||'')}</option>`).join('')}</select></div>
    <div><label>Ou número da ordem (digitar)</label><input class="form-control" name="ordemManual" value="${escapeHtml(atual&&!atual.ordemId?(atual.ordemExterno||atual.ordemNumero||''):'')}" maxlength="80" placeholder="Ex.: número do sistema externo"></div>
    <div><label>Data</label><input class="form-control" name="data" type="date" value="${v('data')||dataLocalISO()}"></div>
    <div><label>Responsável pela análise</label><input class="form-control" name="responsavel" value="${v('responsavel')}" maxlength="120"></div>
    ${anSecaoTipo(tipo,d)}
    <div class="om-span-full"><label>Observações</label><textarea class="form-control" name="observacoes" maxlength="2000">${v('observacoes')}</textarea></div>
  </div>
  <div class="om-actions"><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Salvar análise</button><button class="btn btn-outline-light" type="button" onclick="fecharFormAnalise()">Cancelar</button></div>
  </form></section>`);
  if(tipo==='oee')anAtualizarOEE();
  if(tipo==='5porques')anSugerirCausaRaiz();
  modal.querySelector('input[name="titulo"]')?.focus({preventScroll:true});
}
function anAoEscolherOrdem(){
  const sel=document.getElementById('an-ordem-select');
  const ordem=lerOrdens().find(o=>o.id===sel?.value);
  const eq=document.getElementById('an-equipamento');
  if(ordem&&eq&&!eq.value.trim())eq.value=ordem.equipamento||''; const tg=document.getElementById('an-tag'); if(ordem&&tg&&!tg.value.trim())tg.value=ordem.tag||'';
}
function anColetarDados(tipo){
  const val=id=>document.getElementById(id)?.value.trim()||'';
  const textos=classe=>[...document.querySelectorAll('.'+classe)].map(i=>i.value.trim()).filter(Boolean);
  if(tipo==='5porques')return{descricao:val('an-descricao'),fato:val('an-fato'),
    porques:[...document.querySelectorAll('.an-porque')].map(i=>i.value.trim()),
    causaRaiz:val('an-causa-raiz'),componente:val('an-componente'),causa:val('an-causa'),
    corretivas:[...document.querySelectorAll('.an-corr-item')].map(r=>({acao:r.querySelector('.an-corr-acao').value.trim(),responsavel:r.querySelector('.an-corr-resp').value.trim(),data:r.querySelector('.an-corr-data').value})).filter(c=>c.acao),
    preventivas:[...document.querySelectorAll('.an-prev-item')].map(r=>({acao:r.querySelector('.an-prev-acao').value.trim(),responsavel:r.querySelector('.an-prev-resp').value.trim(),prazo:r.querySelector('.an-prev-prazo').value})).filter(p=>p.acao)};
  if(tipo==='ishikawa'){const d={problema:val('an-problema'),conclusao:val('an-conclusao')};AN_6M.forEach(([c])=>d[c]=textos('an-6m-'+c));return d;}
  if(tipo==='5w2h')return{acoes:[...document.querySelectorAll('.an-5w-item')].map(r=>({oque:r.querySelector('.an-5w-oque').value.trim(),porque:r.querySelector('.an-5w-porque').value.trim(),onde:r.querySelector('.an-5w-onde').value.trim(),quando:r.querySelector('.an-5w-quando').value,quem:r.querySelector('.an-5w-quem').value.trim(),como:r.querySelector('.an-5w-como').value.trim(),quanto:r.querySelector('.an-5w-quanto').value.trim()})).filter(a=>a.oque)};
  if(tipo==='oee')return anDadosOEEForm();
  return{problema:val('an-pdca-problema'),planejar:val('an-pdca-planejar'),executar:val('an-pdca-executar'),verificar:val('an-pdca-verificar'),agir:val('an-pdca-agir'),resultado:val('an-pdca-resultado')};
}
function salvarAnalise(event){
  event.preventDefault();
  const form=event.target; const tipo=form.dataset.tipo; const id=form.dataset.analiseId||null;
  const fd=new FormData(form);
  const ordem=lerOrdens().find(o=>o.id===fd.get('ordemId'));
  const manual=String(fd.get('ordemManual')||'').trim();
  const sepAn=separarEquipamentoTag(fd.get('equipamento'),fd.get('tag')); const dados={tipo,titulo:String(fd.get('titulo')||'').trim(),equipamento:sepAn.equipamento,tag:sepAn.tag,
    ordemId:ordem?ordem.id:'',ordemNumero:ordem?(ordem.numero||''):'',ordemExterno:ordem?(ordem.numeroExterno||''):manual,
    data:String(fd.get('data')||''),responsavel:String(fd.get('responsavel')||'').trim(),
    status:String(fd.get('status')||'Aberta'),observacoes:String(fd.get('observacoes')||'').trim(),
    dados:anColetarDados(tipo),atualizadaEm:new Date().toISOString()};
  if(!dados.titulo){alert('Dê um título à análise.');return;}
  const lista=lerAnalises();
  if(id){const i=lista.findIndex(a=>a.id===id);if(i<0){alert('Análise não encontrada.');return;}lista[i]={...lista[i],...dados};}
  else lista.unshift({id:`an_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,...dados,criadaEm:new Date().toISOString()});
  if(salvarAnalises(lista)){fecharFormAnalise();renderizarAnalises();alert(id?'Análise atualizada com sucesso.':'Análise salva com sucesso.');}
}
function excluirAnalise(id){
  if(!confirm('Excluir esta análise?'))return;
  if(salvarAnalises(lerAnalises().filter(a=>a.id!==id)))renderizarAnalises();
}
// ---- Word editável (.doc) para o gestor revisar ----
function anWordTabela(cabecalho,linhas){
  const th=cabecalho.map(c=>`<th style="background:#172554;color:#fff;border:1px solid #94a3b8;padding:6px;text-align:left">${escapeHtml(c)}</th>`).join('');
  const trs=linhas.map(l=>`<tr>${l.map(c=>`<td style="border:1px solid #94a3b8;padding:6px;vertical-align:top">${escapeHtml(String(c??'')).replace(/\n/g,'<br>')}</td>`).join('')}</tr>`).join('');
  return `<table style="border-collapse:collapse;width:100%;margin:8px 0 16px"><tr>${th}</tr>${trs||`<tr><td colspan="${cabecalho.length}" style="border:1px solid #94a3b8;padding:6px">—</td></tr>`}</table>`;
}
function anWordCorpo(a){
  const d=a.dados||{};
  if(a.tipo==='5porques'){
    const porques=(d.porques||[]).map((p,i)=>[`Porquê ${i+1}?`,p||'—']);
    return `<h2>Descrição da ocorrência</h2><p>${escapeHtml(d.descricao||'—').replace(/\n/g,'<br>')}</p>
    <h2>Fato</h2><p>${escapeHtml(d.fato||'—')}</p>
    <p><b>Componente que falhou:</b> ${escapeHtml(d.componente||'—')} &nbsp; <b>Causa:</b> ${escapeHtml(d.causa||'—')}</p>
    <h2>5 Porquês</h2>${anWordTabela(['Pergunta','Resposta'],porques)}
    <h2>CAUSA RAIZ</h2><p style="background:#fff7ed;border:2px solid #d97706;border-left:8px solid #d97706;padding:12px 14px;font-size:14pt"><b>${escapeHtml(d.causaRaiz||'NÃO IDENTIFICADA')}</b></p>
    <h2>Corretivas — o que foi feito para colocar para rodar</h2>${anWordTabela(['#','Corretiva','Responsável','Data'],(d.corretivas||[]).map((c,i)=>{const n=anNormalizarCorretiva(c);return[i+1,n.acao,n.responsavel||'—',anDataBR(n.data)];}))}
    <h2>Preventivas — o que será feito para não acontecer de novo</h2>${anWordTabela(['#','Preventiva','Responsável','Prazo'],(d.preventivas||[]).map((p,i)=>[i+1,p.acao,p.responsavel||'—',anDataBR(p.prazo)]))}`;
  }
  if(a.tipo==='ishikawa'){
    return `<h2>Problema</h2><p><b>${escapeHtml(d.problema||'—')}</b></p>
    <h2>Espinha de Peixe — causas por categoria (6M)</h2>${anWordTabela(['Categoria','Causas'],AN_6M.map(([c,r])=>[r,(d[c]||[]).join('\n')||'—']))}
    <h2>Conclusão / causa mais provável</h2><p>${escapeHtml(d.conclusao||'—').replace(/\n/g,'<br>')}</p>`;
  }
  if(a.tipo==='5w2h'){
    return `<h2>Plano de ação 5W2H</h2>${anWordTabela(['O quê?','Por quê?','Onde?','Quando?','Quem?','Como?','Quanto custa?'],(d.acoes||[]).map(x=>[x.oque,x.porque,x.onde,anDataBR(x.quando),x.quem,x.como,x.quanto]))}`;
  }
  if(a.tipo==='oee'){
    const r=calcularOEE(d);
    const num=v=>v===null||v===undefined||v===''?'—':String(v).replace('.',',');
    return `<h2>OEE — Eficiência Global do Equipamento</h2>
    ${anWordTabela(['Indicador','Valor','Base'],[
      ['Período',(d.periodoInicio?anDataBR(d.periodoInicio):'—')+' a '+(d.periodoFim?anDataBR(d.periodoFim):'—'),''],
      ['Disponibilidade',oeePct(r.disponibilidade),'Tempo planejado: '+num(d.tempoPlanejadoHoras)+' h · Parada: '+num(d.tempoParadaHoras)+' h'+(d.disponibilidadeManual!==''&&d.disponibilidadeManual!=null?' · Manual: '+num(d.disponibilidadeManual)+'%':'')],
      ['Performance',oeePct(r.performance),'Produção real: '+num(d.producaoReal)+' · Meta: '+num(d.producaoMeta)],
      ['Qualidade',oeePct(r.qualidade),'Peças boas: '+num(d.pecasBoas)+' · Total: '+num(d.pecasTotal)],
      ['OEE',oeePct(r.oee),'Disponibilidade × Performance × Qualidade']])}
    <h2>Conclusão / onde está a maior perda</h2><p>${escapeHtml(d.conclusao||'—').replace(/\n/g,'<br>')}</p>`;
  }
  return `<h2>Problema / objetivo</h2><p>${escapeHtml(d.problema||'—').replace(/\n/g,'<br>')}</p>
  ${anWordTabela(['Etapa','Registro'],[['P — Planejar',d.planejar||'—'],['D — Executar',d.executar||'—'],['C — Verificar',d.verificar||'—'],['A — Agir',d.agir||'—']])}
  <h2>Resultado / conclusão</h2><p>${escapeHtml(d.resultado||'—').replace(/\n/g,'<br>')}</p>`;
}
function anWordHTML(a){
  const ordem=[a.ordemNumero,a.ordemExterno?'Nº externo: '+a.ordemExterno:''].filter(Boolean).join(' · ')||'—';
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${escapeHtml(a.titulo||'Análise PCM')}</title>
  <style>body{font-family:Calibri,Arial,sans-serif;text-transform:uppercase;color:#111827;font-size:12pt}h1{color:#172554;font-size:20pt;margin-bottom:2px}h2{color:#172554;font-size:14pt;margin:18px 0 6px}.sub{color:#475569;margin-top:0}.rodape{color:#64748b;font-size:10pt;margin-top:24px}</style></head><body>
  <h1>${escapeHtml(AN_TIPOS[a.tipo]||'Análise PCM')} — ${escapeHtml(a.titulo||'')}</h1>
  ${anWordTabela(['Campo','Informação'],[['Equipamento',a.equipamento||'—'],['TAG',a.tag||'—'],['Ordem ligada',ordem],['Data',anDataBR(a.data)],['Responsável pela análise',a.responsavel||'—'],['Status',a.status||'Aberta']])}
  ${anWordCorpo(a)}
  ${a.observacoes?`<h2>Observações</h2><p>${escapeHtml(a.observacoes).replace(/\n/g,'<br>')}</p>`:''}
  </body></html>`;
}
async function baixarAnaliseWord(id){
  const a=lerAnalises().find(x=>x.id===id); if(!a)return;
  const slug=String(a.titulo||'analise').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'analise';
  await salvarArquivoApp(new Blob(['\ufeff'+anWordHTML(a)],{type:'application/msword;charset=utf-8;'}),`analise-${a.tipo}-${slug}.doc`);
}
async function baixarTodasAnalisesWord(){
  const lista=analisesNoPeriodo(lerAnalises());
  if(!lista.length){alert(`Nenhuma análise em ${periodoRotulo()} para baixar.`);return;}
  // Um por vez, na mesma pasta lembrada: nome repetido ganha sufixo.
  for(const a of lista)await baixarAnaliseWord(a.id);
  alert(`${lista.length} análise(s) em Word salva(s), um arquivo por análise, na pasta dos arquivos do app (ou nos downloads deste aparelho).`);
}
