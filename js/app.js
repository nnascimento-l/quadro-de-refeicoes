const $=s=>document.querySelector(s),LS='marmita.v1';
const DEF={mercados:[],orcamento:250,preparo:'marmita',refeicoes:['almoco','jantar'],pessoas:2,estilos:[],alergias:[],cozinha:['fogao']};
let S;try{S=JSON.parse(localStorage.getItem(LS))}catch(e){}
S=S||{prefs:DEF,plano:null,checks:{},step:0,tab:'plano',dia:new Date().getDay()};
S.favs=S.favs||[];
let loading=0,modal=null;
const coracao=id=>`<button class="fav ${S.favs.includes(id)?'on':''}" data-a="fav" data-id="${id}" aria-label="Favoritar">${S.favs.includes(id)?'♥':'♡'}</button>`;
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const brl2=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const nivel=v=>!v?'Digite um valor':v<200?'Econômico':v<450?'Padrão':'Reforçado';
const cor=id=>`hsl(${id*47%360} 80% 90%)`;
const nomeEstilo=k=>(DATA.estilos.find(e=>e[0]===k)||[])[1];
const on=(k,v)=>S.prefs[k].includes(v);
const opt=(k,v,label,em,max)=>`<button class="opt ${on(k,v)?'on':''}" data-a="tog" data-k="${k}" data-v="${v}" data-max="${max||''}">${em?`<span class="em">${em}</span>`:''}${label}</button>`;

function welcome(){
  return `<div class="welcome"><img class="logo" src="img/logo.png" alt="Quadro de Refeições" onerror="this.outerHTML='<div class=&quot;logo fb&quot;>🍱</div>'"><h1>Quadro de Refeições</h1><p class="sub">Monte seu plano de refeições e a lista de compras da semana em poucos minutos.</p></div><div class="bar"><button class="btn" data-a="start">Começar</button></div>`;
}
function wizard(){
  const p=S.prefs,st=S.step,T=7;
  const dots=`<div class="dots">${Array.from({length:T},(_,i)=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`;
  let h='',ok=true;
  if(st===0){ok=p.mercados.length>0;h=`<h1>Onde você faz compras?</h1><p class="sub">Escolha até 3 mercados <span class="count">${p.mercados.length}/3</span></p><div class="grid">${DATA.mercados.map(m=>opt('mercados',m,m,'🛒',3)).join('')}</div>`}
  if(st===1){ok=p.orcamento>0;h=`<h1>Quanto quer gastar por semana?</h1><p class="sub">Digite o valor da sua compra semanal.</p><div class="money"><span>R$</span><input id="orc" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" value="${p.orcamento||''}" placeholder="0"></div><span class="lvl" id="ol">${nivel(p.orcamento)}</span><p class="fine" id="oe">Valor total da compra da semana, em reais.</p><div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:14px">${[120,200,350,600].map(v=>`<button class="opt" style="justify-content:center;padding:10px 4px" data-a="orc" data-v="${v}">${v}</button>`).join('')}</div>`}
  if(st===2)h=`<h1>Como você prefere cozinhar?</h1><p class="sub">Isso muda a repetição das receitas na semana.</p><div class="grid"><button class="opt big ${p.preparo==='marmita'?'on':''}" data-a="one" data-k="preparo" data-v="marmita">🍱 Faço marmitas para a semana<small>Poucas receitas, cozinhadas em lote</small></button><button class="opt big ${p.preparo==='hora'?'on':''}" data-a="one" data-k="preparo" data-v="hora">🍳 Cozinho na hora<small>Mais variedade ao longo da semana</small></button></div>`;
  if(st===3){ok=p.refeicoes.length>0;h=`<h1>Quais refeições entram no plano?</h1><p class="sub">Escolha uma ou mais. Os lanches são opcionais e entram no custo e na lista de compras.</p><div class="grid">${DATA.refeicoes.map(r=>opt('refeicoes',r[0],r[1],r[2])).join('')}</div><h2>Quantas pessoas?</h2><div class="step"><span>Porções por refeição</span><div><button data-a="pes" data-v="-1">−</button> <b>${p.pessoas}</b> <button data-a="pes" data-v="1">+</button></div></div>`}
  if(st===4){ok=p.estilos.length>0;h=`<h1>Qual é o seu estilo?</h1><p class="sub">Escolha até 3 <span class="count">${p.estilos.length}/3</span></p><div class="grid">${DATA.estilos.map(e=>opt('estilos',e[0],e[1],'',3)).join('')}</div>`}
  if(st===5)h=`<h1>Alguma alergia ou restrição?</h1><p class="sub">Vamos tirar essas receitas do plano.</p><div class="grid"><button class="opt ${p.alergias.length?'':'on'}" data-a="tog" data-k="alergias" data-v="nenhuma">Nenhuma</button>${DATA.alergias.map(e=>opt('alergias',e[0],e[1])).join('')}</div>`;
  if(st===6){ok=p.cozinha.length>0;h=`<h1>O que tem na sua cozinha?</h1><p class="sub">Só vamos sugerir o que você consegue preparar.</p><div class="grid">${DATA.cozinha.map(c=>opt('cozinha',c[0],c[1],c[2])).join('')}</div>`}
  return `${dots}${h}<div class="bar"><button class="btn sec" data-a="back">Voltar</button><button class="btn" id="nx" data-a="${st===T-1?'build':'next'}" ${ok?'':'disabled'}>${st===T-1?'Montar meu plano':'Continuar'}</button></div>`;
}
function loadingView(){
  const it=['Conferindo suas preferências','Selecionando receitas para você','Montando sua lista de compras','Seu plano está pronto'];
  return `<div class="load"><div class="spin">🍱</div><h1>${loading<3?'Buscando receitas':'Juntando tudo'}</h1><p class="sub">Só um instante…</p>${it.map((t,i)=>`<div class="chk ${loading>i?'ok':''}"><span>${loading>i?'✓':''}</span>${t}</div>`).join('')}</div>`;
}
function weekDates(){const h=new Date();h.setDate(h.getDate()-h.getDay());return Array.from({length:7},(_,i)=>{const d=new Date(h);d.setDate(h.getDate()+i);return d.getDate()})}
function card(id,m,mealLabel){
  const r=Planner.receita(id);
  return `<div class="card" data-a="open" data-id="${id}"><div class="pic" style="background:${cor(id)}">${r.e}</div><div><h3>${r.n}</h3><div class="meta">${brl2(r.c)} por porção</div><span class="tag">${nomeEstilo(r.s[0])}</span></div><div class="acts">${coracao(id)}<button class="swap" data-a="swap" data-m="${m}">Trocar</button></div></div>`;
}
function planoView(){
  const p=S.prefs,dt=weekDates(),d=S.plano.dias[S.dia];
  return `<div class="head"><div><small>Custo estimado do plano</small><b>${brl(Planner.custo(p,S.plano))}</b> <small style="display:inline">por semana</small></div><div style="text-align:right">${p.mercados.map(m=>`<em>${m}</em>`).join('')}</div></div>
  <div class="days">${DATA.dias.map((n,i)=>`<button class="day ${i===S.dia?'on':''}" data-a="day" data-v="${i}">${n}<b>${dt[i]}</b></button>`).join('')}</div>
  <div class="meals">${DATA.refeicoes.filter(r=>p.refeicoes.includes(r[0])).map(r=>`<section><h2>${r[2]} ${r[1]}</h2>${d[r[0]]?card(d[r[0]],r[0]):'<p class="sub">Nenhuma receita compatível com suas restrições.</p>'}</section>`).join('')}</div>
  <button class="btn sec" style="width:100%;margin-top:14px" data-a="refazer">Refazer preferências</button>`;
}
function comprasView(){
  const l=Planner.compras(S.prefs,S.plano),n=l.filter(x=>S.checks[x.k]).length;
  return `<h1>Lista de compras</h1><p class="sub">${n} de ${l.length} itens comprados · quantidades para a semana toda</p><div class="prog"><div style="width:${n/l.length*100}%"></div></div>
  <div class="lista">${l.map(x=>`<button class="li ${S.checks[x.k]?'ok':''}" data-a="chk" data-k="${x.k}"><i>${S.checks[x.k]?'✓':''}</i>${x.n}<b>${Planner.qtd(x.q,x.u)}</b></button>`).join('')}</div>`;
}
function cozinhaView(){
  const ids=[...new Set(S.plano.dias.flatMap(d=>Object.values(d)).filter(Boolean))];
  const item=id=>{const r=Planner.receita(id);return `<div class="card" data-a="open" data-id="${id}"><div class="pic" style="background:${cor(id)}">${r.e}</div><div><h3>${r.n}</h3><div class="meta">${r.p.length} passos · ${r.q.length?r.q.map(q=>DATA.cozinha.find(c=>c[0]===q)[1]).join(', '):'sem fogo'}</div></div><div class="acts">${coracao(id)}</div></div>`};
  const outras=ids.filter(i=>!S.favs.includes(i));
  return `<h1>Cozinha</h1><p class="sub">Toque em uma receita para ver e cozinhar passo a passo.</p><h2>♥ Favoritas</h2>${S.favs.length?`<div class="cards">${S.favs.map(item).join('')}</div>`:'<p class="sub">Toque no ♡ de uma receita para guardá-la aqui.</p>'}${outras.length?`<h2>Do seu plano</h2><div class="cards">${outras.map(item).join('')}</div>`:''}`;
}
function tabs(){return `<nav class="tabs"><div class="brand">🍱 Quadro de Refeições</div>${[['plano','📅','Plano'],['compras','🛒','Compras'],['cozinha','👩‍🍳','Cozinha']].map(t=>`<button class="${S.tab===t[0]?'on':''}" data-a="tab" data-v="${t[0]}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</nav>`}
function modalView(){
  const r=Planner.receita(modal.id),n=S.prefs.pessoas;
  if(modal.cook!==null){
    const t=r.p.length,c=modal.cook;
    return `<div class="cook"><div class="hero" style="background:${cor(r.id)}">${r.e}<button class="x" data-a="cback">✕</button></div><div class="prog"><div style="width:${(c+1)/t*100}%"></div></div><div class="meta">Passo ${c+1} de ${t}</div><p>${r.p[c]}</p><div class="bar" style="position:static;margin-bottom:10px"><button class="btn sec" data-a="cprev" ${c?'':'disabled'}>Anterior</button>${c<t-1?'<button class="btn" data-a="cnext">Próximo</button>':'<button class="btn" data-a="cback">Concluir</button>'}</div><button class="btn sec" data-a="cback" style="flex:none">Voltar aos ingredientes</button></div>`;
  }
  return `<div class="sheet"><div class="hero" style="background:${cor(r.id)}">${r.e}${coracao(r.id)}<button class="x" data-a="close">✕</button></div><h1>${r.n}</h1><p class="meta">${brl2(r.c)} por porção · <span class="tag" style="margin:0">${nomeEstilo(r.s[0])}</span></p>
  <h2>Ingredientes <span class="count">${n} porç${n>1?'ões':'ão'}</span></h2>${r.i.map(s=>{const[a,q,u]=s.split('|');return `<div class="ing"><span>${a}</span><b>${Planner.qtd(q*n,u)}</b></div>`}).join('')}
  <h2>Passos</h2><ol>${r.p.map(s=>`<li>${s}</li>`).join('')}</ol>
  <h2>Nutrição por porção</h2><div class="nut"><div><b>${r.nu[0]} g</b><small>Carboidratos</small></div><div><b>${r.nu[1]} g</b><small>Proteínas</small></div><div><b>${r.nu[2]} g</b><small>Gorduras</small></div></div><p class="fine">Valores nutricionais estimados.</p>
  <div class="bar"><button class="btn" data-a="cook">Cozinhar passo a passo</button></div></div>`;
}
function render(){
  const a=$('#app');
  a.className=(S.plano&&!loading)?'main':'';
  document.body.classList.toggle('lock',!!modal);
  a.innerHTML=loading?loadingView():!S.plano?(S.started?wizard():welcome()):(S.tab==='plano'?planoView():S.tab==='compras'?comprasView():cozinhaView())+tabs();
  $('#modal').innerHTML=modal?modalView():'';
}
function build(){
  loading=1;render();
  const iv=setInterval(()=>{
    loading++;
    if(loading>4){clearInterval(iv);loading=0;S.plano=Planner.gerar(S.prefs);S.checks={};S.tab='plano';S.dia=new Date().getDay();save()}
    render();
  },750);
}
document.addEventListener('click',e=>{
  if(e.target.id==='modal'){history.back();return}
  const t=e.target.closest('[data-a]');if(!t)return;
  const a=t.dataset.a,P=S.prefs;
  if(a==='swap')e.stopPropagation();
  if(a==='tog'){const{k,v}=t.dataset,max=+t.dataset.max;
    if(k==='alergias'&&v==='nenhuma')P.alergias=[];
    else if(P[k].includes(v))P[k]=P[k].filter(x=>x!==v);
    else if(!max||P[k].length<max)P[k].push(v);}
  if(a==='fav'){const id=+t.dataset.id;S.favs=S.favs.includes(id)?S.favs.filter(x=>x!==id):[...S.favs,id]}
  if(a==='orc')P.orcamento=+t.dataset.v;
  if(a==='one')P[t.dataset.k]=t.dataset.v;
  if(a==='pes')P.pessoas=Math.min(8,Math.max(1,P.pessoas+ +t.dataset.v));
  if(a==='next')S.step++;
  if(a==='back'){if(S.step)S.step--;else S.started=false}
  if(a==='start')S.started=true;
  if(a==='build'){save();return build()}
  if(a==='day')S.dia=+t.dataset.v;
  if(a==='tab'){S.tab=t.dataset.v;scrollTo(0,0)}
  if(a==='swap')Planner.trocar(P,S.plano,S.dia,t.dataset.m);
  if(a==='chk')S.checks[t.dataset.k]=!S.checks[t.dataset.k];
  if(a==='refazer'){S.plano=null;S.step=0}
  if(a==='open'){modal={id:+t.dataset.id,cook:null};history.pushState({m:'det'},'')}
  if(a==='close'){history.back();return}
  if(a==='cook'){modal.cook=0;history.pushState({m:'cook'},'')}
  if(a==='cnext')modal.cook++;
  if(a==='cprev')modal.cook--;
  if(a==='cback'){history.back();return}
  save();render();
});
document.addEventListener('input',e=>{
  if(e.target.id!=='orc')return;
  const d=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=d;
  const v=+d||0;S.prefs.orcamento=v;
  const ok=v>0;
  $('#ol').textContent=nivel(v);
  $('#nx').disabled=!ok;save();
});
addEventListener('popstate',()=>{const m=history.state&&history.state.m;if(!m)modal=null;else if(modal&&m==='det')modal.cook=null;render()});
let tx=0,noSwipe=false;
document.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;noSwipe=!!e.target.closest('.days')},{passive:true});
document.addEventListener('touchend',e=>{
  if(!S.plano||modal||loading||noSwipe||S.tab!=='plano')return;
  const dx=e.changedTouches[0].clientX-tx;
  if(Math.abs(dx)>70){S.dia=Math.min(6,Math.max(0,S.dia+(dx<0?1:-1)));save();render()}
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='orc'&&e.key==='Enter'){const b=$('#nx');if(b&&!b.disabled)b.click();return}
  if(e.target.tagName==='INPUT')return;
  if(modal){
    if(e.key==='Escape')return history.back();
    if(modal.cook!==null){const n=Planner.receita(modal.id).p.length;
      if(e.key==='ArrowRight'&&modal.cook<n-1){modal.cook++;render()}
      if(e.key==='ArrowLeft'&&modal.cook>0){modal.cook--;render()}}
    return;
  }
  if(S.plano&&!loading&&S.tab==='plano'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
    S.dia=Math.min(6,Math.max(0,S.dia+(e.key==='ArrowRight'?1:-1)));save();render();
  }
});
history.replaceState(null,'');
render();
