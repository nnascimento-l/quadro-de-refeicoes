const Planner={
cands(prefs,meal){
  const ok=(r,eq)=>r.m.includes(meal)&&!r.a.some(x=>prefs.alergias.includes(x))&&(!eq||r.q.every(x=>prefs.cozinha.includes(x)));
  let l=DATA.receitas.filter(r=>ok(r,true));
  if(!l.length)l=DATA.receitas.filter(r=>ok(r,false));
  const cap=prefs.orcamento/(7*prefs.refeicoes.length*prefs.pessoas);
  const sc=r=>r.s.filter(x=>prefs.estilos.includes(x)).length*3-Math.max(0,r.c-cap)*1.5-Math.abs(r.c-cap)*.1;
  return l.sort((a,b)=>sc(b)-sc(a));
},
gerar(prefs){
  const dias=[];
  for(let d=0;d<7;d++){
    const dia={};
    prefs.refeicoes.forEach((m,k)=>{
      const l=this.cands(prefs,m);
      const pool=prefs.preparo==='marmita'?l.slice(0,2):l.slice(0,5);
      dia[m]=pool.length?pool[(d+k)%pool.length].id:null;
    });
    dias.push(dia);
  }
  return{dias};
},
receita:id=>DATA.receitas.find(r=>r.id===id),
trocar(prefs,plano,d,m){
  const atual=plano.dias[d][m],l=this.cands(prefs,m).filter(r=>r.id!==atual);
  if(!l.length)return;
  const usados=plano.dias.map(x=>x[m]);
  const nova=l.find(r=>!usados.includes(r.id))||l[0];
  plano.dias[d][m]=nova.id;
},
custo(prefs,plano){
  let t=0;plano.dias.forEach(d=>Object.values(d).forEach(id=>{if(id)t+=this.receita(id).c*prefs.pessoas}));return t;
},
compras(prefs,plano){
  const mapa={};
  plano.dias.forEach(d=>Object.values(d).forEach(id=>{
    if(!id)return;
    this.receita(id).i.forEach(s=>{
      const[n,q,u]=s.split('|'),k=n+'|'+u;
      mapa[k]=mapa[k]||{k,n,u,q:0};mapa[k].q+=parseFloat(q)*prefs.pessoas;
    });
  }));
  return Object.values(mapa).sort((a,b)=>a.n.localeCompare(b.n,'pt'));
},
qtd(q,u){
  const r=v=>String(Math.round(v*10)/10).replace('.',',');
  if(u==='g')return q>=1000?r(q/1000)+' kg':r(q)+' g';
  if(u==='ml')return q>=1000?r(q/1000)+' L':r(q)+' ml';
  const nome={un:'un',cs:'colher(es) de sopa',cc:'colher(es) de chá'}[u]||u;
  return r(Math.ceil(q*2)/2)+' '+nome;
}};
