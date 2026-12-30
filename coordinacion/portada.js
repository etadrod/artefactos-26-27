/* Portadas de EVB y GE6 y panel Docente de Coordinación.
   Alumnado: ve solo las actividades visibles, en el orden y con los textos publicados.
   Docente (código 0112): cambia el orden, la visibilidad, la referencia, el nombre y el enunciado de cada tarjeta.
   visibilidad.json: qué se ve (lo usan también las herramientas). portadas.json: orden y textos cambiados.
   Los textos originales y los enlaces salen de las tarjetas de {evb,ge6}/index.html. */
const PORTADA=(()=>{
const RAIZ=new URL("../",document.currentScript.src).href,API="https://api.github.com/repos/etadrod/artefactos-26-27/contents/",PIN="6c8f4c40e57cfdb9e934b46b9b1b54ec714fd36841e273e170f027766ccda77a";
const TXT='No es el código 0112: es la clave personal de GitHub, un texto largo que empieza por <b>github_pat_</b> o <b>ghp_</b>. Se guarda en este navegador y no se vuelve a pedir. Si no la tienes o ha caducado, <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">crea una nueva aquí</a>.',FMT=/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/,
MALF="Eso no es una clave de GitHub. La clave empieza por github_pat_ o ghp_ y es un texto largo.",
E401="GitHub no acepta la clave: está caducada, se ha borrado o está mal copiada. Crea una nueva con acceso al repositorio artefactos-26-27 y permiso Contents: Read and write.",
E403="La clave es válida, pero no tiene permiso de escritura en artefactos-26-27. En GitHub, edita la clave: Repository access > artefactos-26-27 y Permissions > Contents: Read and write.";
const NOM={evb:"EVB 1502",ge6:"GE6 1510"},CAMPOS=[["r","Referencia de la actividad",80],["n","Nombre",160],["e","Enunciado",600]];
const ls={g:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esDoc=()=>{try{return sessionStorage.getItem("doc_ok")==="1"}catch(e){return false}},ponDoc=v=>{try{v?sessionStorage.setItem("doc_ok","1"):sessionStorage.removeItem("doc_ok")}catch(e){}};
let tok="";try{tok=localStorage.getItem("gh_tok")||""}catch(e){}
const guardaTok=t=>{tok=t;try{t?localStorage.setItem("gh_tok",t):localStorage.removeItem("gh_tok")}catch(e){}};
const H=()=>({Authorization:"Bearer "+tok,Accept:"application/vnd.github+json"}),dec=c=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g,"")),z=>z.charCodeAt(0)))),
enc=o=>{let s="";new TextEncoder().encode(JSON.stringify(o,null,1)).forEach(z=>s+=String.fromCharCode(z));return btoa(s)};
const el=(t,a={},...h)=>{const e=document.createElement(t);for(const k in a){if(k==="class")e.className=a[k];else if(k.startsWith("on"))e[k]=a[k];else if(a[k]===true)e.setAttribute(k,"");else if(a[k]!==false&&a[k]!=null)e.setAttribute(k,a[k])}e.append(...h.filter(x=>x!=null));return e};

document.head.append(el("style",{},`
.pe{display:grid;gap:1rem;min-width:0}.pe h3{margin-top:.4rem}.pe-l{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}
.pe-i{background:var(--surface);border:1px solid var(--line);border-left:5px solid var(--navy);border-radius:var(--radius);padding:.6rem .8rem;display:grid;gap:.7rem;min-width:0}
.pe-i.oc{border-left-color:var(--line)}.pe-i.oc .pe-t{opacity:.65}.pe-i.mv{outline:3px solid var(--signal);outline-offset:-1px}
.pe-c{display:flex;flex-wrap:wrap;gap:.5rem .8rem;align-items:center}.pe-t{flex:1 1 16rem;min-width:0;display:grid;gap:.1rem;overflow-wrap:anywhere}.pe-t b{font:600 1.15rem var(--f-display)}.pe-t .muted{font-size:.92rem}
.pe-b,.pe-o{display:flex;gap:.35rem;align-items:center;flex-wrap:wrap}.pe button,.pe a.bt{border:1px solid var(--navy);background:transparent;color:var(--navy);border-radius:4px;padding:.35rem .7rem;min-height:2.4rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.pe button:disabled{opacity:.35;cursor:default}.pe button.pr{background:var(--navy);color:var(--navy-ink)}.pe .asa{cursor:grab;touch-action:none;border-color:var(--line);color:var(--muted)}
.pe label.vi{display:inline-flex;gap:.4rem;align-items:center;font-weight:600;min-width:6.2rem;cursor:pointer}.pe label.vi input{width:1.15rem;height:1.15rem;margin:0;accent-color:#2e7d32}
.pe-f{display:grid;gap:.6rem}.pe-f label{display:grid;gap:.2rem;font-weight:600}.pe-f input,.pe-f textarea{width:100%;font-weight:400;background:var(--bg);border:1px solid var(--line);border-radius:4px;padding:.45rem .55rem}
.pe-p{position:sticky;bottom:0;background:var(--bg);border-top:1px solid var(--line);padding:.7rem 0;display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;z-index:5}
dialog.pd{max-width:min(30rem,calc(100vw - 24px));border:1px solid var(--line);border-radius:10px;padding:1rem;background:var(--surface);color:var(--ink)}dialog.pd input{width:100%;padding:.45rem}`));

/* ---- diálogos: devuelve el texto escrito (o true si no hay campo); null si se cancela ---- */
function dlg(tit,txt,ph,bt,comprueba){return new Promise(ok=>{const inp=ph?el("input",{type:"password",autocomplete:"off",placeholder:ph,"aria-label":ph}):null,av=el("p",{class:"small","aria-live":"polite",style:"color:var(--ko);min-height:1.3em;margin:.3rem 0"}),p=el("p",{style:"margin:.5rem 0"});p.innerHTML=txt;
 const d=el("dialog",{class:"pd"}),fin=v=>{d.close();d.remove();ok(v)};
 const f=el("form",{onsubmit:async ev=>{ev.preventDefault();const v=inp?inp.value.trim():true,m=comprueba?await comprueba(v):"";if(m){av.textContent=m;return}fin(v)}},el("b",{},tit),p,inp,av,el("div",{class:"btns",style:"justify-content:flex-end"},el("button",{type:"button",class:"btn ghost",onclick:()=>fin(null)},"Cancelar"),el("button",{type:"submit",class:"btn"},bt)));
 d.oncancel=ev=>{ev.preventDefault();fin(null)};d.append(f);document.body.append(d);d.showModal();if(inp)inp.focus()})}
const okCod=async c=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("artefactos-26-27:"+c)))].map(z=>z.toString(16).padStart(2,"0")).join("")===PIN;
async function entrar(txt){if(await dlg("Código docente",txt,"Código","Entrar",async c=>await okCod(c)?"":"Código incorrecto.")===null)return false;ponDoc(true);return true}
async function pideTok(){const t=await dlg("Clave de GitHub (solo la primera vez)",TXT,"github_pat_…","Guardar y publicar",v=>FMT.test(v)?"":MALF);if(t===null)return false;guardaTok(t);return true}

/* ---- leer: el docente con clave, de GitHub; el resto, de la web. Lo recién publicado en este navegador manda 15 minutos ---- */
const REC={"visibilidad.json":"vis_recent","portadas.json":"port_recent"};
const recientes=(f,o)=>{const r=ls.g(REC[f])||{},now=Date.now();for(const k in r){if(now-r[k].t<9e5)o[k]=r[k].v;else delete r[k]}ls.s(REC[f],r);return o},anota=(f,o)=>{const r=ls.g(REC[f])||{};for(const k in o)r[k]={v:o[k],t:Date.now()};ls.s(REC[f],r)};
async function leer(f){if(tok&&esDoc())try{const r=await fetch(API+f+"?t="+Date.now(),{headers:H(),cache:"no-store"});if(r.ok)return dec((await r.json()).content)}catch(e){}
 try{const r=await fetch(RAIZ+f+"?t="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout?.(8000)});if(!r.ok)throw 0;const o=await r.json();ls.s("ult_"+f,o);return recientes(f,o)}catch(e){const u=ls.g("ult_"+f);return u?recientes(f,u):null}}
async function escribe(f,cambia,mensaje){for(let i=0;i<3;i++){const r=await fetch(API+f+"?t="+Date.now(),{headers:H(),cache:"no-store"});if(r.status===401||r.status===403)throw{clave:r.status};if(!r.ok&&r.status!==404)throw{n:r.status};
  let sha,o={};if(r.ok){const j=await r.json();sha=j.sha;o=dec(j.content)}const antes=JSON.stringify(o);cambia(o);if(JSON.stringify(o)===antes)return;
  const w=await fetch(API+f,{method:"PUT",headers:H(),body:JSON.stringify({message:mensaje,content:enc(o),...(sha?{sha}:{})})});if(w.ok)return;if(w.status===409)continue;if([401,403,404].includes(w.status))throw{clave:w.status===401?401:403};throw{n:w.status}}throw{n:409}}

/* ---- tarjetas ---- */
const deCartas=doc=>[...doc.querySelectorAll(".cards a.card[data-k]")].map(c=>{const q=s=>(c.querySelector(s)||{}).textContent||"";return{k:c.dataset.k,href:c.getAttribute("href"),fuera:c.getAttribute("target")==="_blank",o:{r:q(".eyebrow"),n:q("b"),e:q("span.muted")}}});
/* junta originales, textos cambiados, orden y visibilidad */
function junta(base,conf,vis){const c=conf||{},pos=new Map((Array.isArray(c.orden)?c.orden:[]).map((k,i)=>[k,i]));
 return base.map((b,i)=>({...b,i,t:{...b.o,...((c.txt||{})[b.k]||{})},v:vis[b.k]!==false})).sort((a,b)=>(pos.get(a.k)??1e3+a.i)-(pos.get(b.k)??1e3+b.i))}
const carta=x=>el("a",{class:"card","data-k":x.k,href:x.href,target:x.fuera?"_blank":null,rel:x.fuera?"noopener":null},x.t.r?el("span",{class:"eyebrow"},x.t.r):null,el("b",{},x.t.n),x.t.e?el("span",{class:"muted"},x.t.e):null);

/* ---- editor del docente ---- */
function editor(caja,mods){ // mods: [{m,base,url}] url = dirección de la portada del módulo, para resolver enlaces
 let D=null,ini="",ocupado=false;const abiertos=new Set(),aviso=el("span",{class:"small muted","aria-live":"polite"}),bP=el("button",{type:"button",class:"pr",onclick:publicar},"Publicar cambios"),bD=el("button",{type:"button",onclick:()=>{D=JSON.parse(ini);abiertos.clear();pinta();estado()}},"Descartar cambios"),cuerpo=el("div",{class:"pe"});
 const foto=()=>JSON.stringify(D),sucio=()=>!!D&&foto()!==ini,estado=t=>{bP.disabled=bD.disabled=ocupado||!sucio();aviso.textContent=t??(sucio()?"Tienes cambios sin publicar.":"")};
 caja.className="pe";caja.replaceChildren(el("p",{class:"muted"},"Cargando…"));
 async function carga(){const[v,p]=await Promise.all([leer("visibilidad.json"),leer("portadas.json")]);if(!v){caja.replaceChildren(el("p",{class:"muted"},"No se ha podido cargar la lista. Recarga la página."));return}
  D={};for(const m of mods)D[m.m]=junta(m.base,(p||{})[m.m],v);ini=foto();caja.replaceChildren(el("p",{class:"muted"},"Arrastra ⠿ o usa las flechas para cambiar el orden. Las actividades sin marcar no aparecen en la página del alumnado. Nada cambia en la web hasta que pulses «Publicar cambios»."),cuerpo,el("div",{class:"pe-p"},bP,bD,aviso));pinta();estado()}
 function mueve(m,k,n){const L=D[m],i=L.findIndex(x=>x.k===k),j=Math.max(0,Math.min(L.length-1,n));if(i===j)return;L.splice(j,0,L.splice(i,1)[0])}
 function pinta(foco){cuerpo.replaceChildren(...mods.flatMap(({m,url})=>{const L=D[m],ul=el("ul",{class:"pe-l"});ul.append(...L.map((x,i)=>fila(m,url,L,x,i,ul)));return[mods.length>1?el("h3",{},NOM[m]):null,ul].filter(Boolean)}));if(foco)cuerpo.querySelector(foco)?.focus()}
 function fila(m,url,L,x,i,ul){const id=m+"-"+x.i,li=el("li",{class:"pe-i"+(x.v?"":" oc"),"data-key":x.k});
  const tx=el("div",{class:"pe-t"}),pt=()=>tx.replaceChildren(...[x.t.r?el("span",{class:"eyebrow"},x.t.r):null,el("b",{},x.t.n||"(sin nombre)"),x.t.e?el("span",{class:"muted"},x.t.e):null].filter(Boolean));pt();
  const vt=el("span",{},x.v?"Visible":"Oculta"),cb=el("input",{type:"checkbox",checked:x.v,"aria-label":"Visible: "+x.t.n,onchange:()=>{x.v=cb.checked;vt.textContent=x.v?"Visible":"Oculta";li.classList.toggle("oc",!x.v);estado()}});
  const fl=(d,s,n)=>el("button",{type:"button",id:id+s,disabled:d,"aria-label":n+" «"+x.t.n+"»",onclick:()=>{const j=i+(s==="u"?-1:1);mueve(m,x.k,j);const tope=s==="u"?j===0:j===L.length-1;pinta("#"+id+(tope?(s==="u"?"d":"u"):s));estado()}},s==="u"?"↑":"↓");
  const asa=el("button",{type:"button",class:"asa",tabindex:"-1","aria-hidden":"true",title:"Arrastrar para mover"},"⠿");
  asa.onpointerdown=e=>{if(e.button)return;e.preventDefault();asa.setPointerCapture(e.pointerId);li.classList.add("mv");
   asa.onpointermove=ev=>{const o=[...ul.children].filter(z=>z!==li),s=o.find(z=>{const r=z.getBoundingClientRect();return ev.clientY<r.top+r.height/2});if((s||null)!==li.nextElementSibling){ul.insertBefore(li,s||null);if(!asa.hasPointerCapture(e.pointerId))asa.setPointerCapture(e.pointerId)}};
   asa.onpointerup=asa.onpointercancel=()=>{asa.onpointermove=asa.onpointerup=asa.onpointercancel=null;const nk=[...ul.children].map(z=>z.dataset.key);L.sort((a,b)=>nk.indexOf(a.k)-nk.indexOf(b.k));pinta();estado()}};
  const f=el("div",{class:"pe-f",id:id+"f",hidden:!abiertos.has(id)}),ins=CAMPOS.map(([c,n,mx])=>{const q=el(c==="e"?"textarea":"input",{maxlength:mx,rows:c==="e"?3:null,type:c==="e"?null:"text",oninput:()=>{x.t[c]=q.value.replace(/\s+/g," ").trimStart();pt();estado()}});q.value=x.t[c];return[q,el("label",{},n,q)]});
  f.append(...ins.map(z=>z[1]),el("div",{class:"pe-b"},el("button",{type:"button",onclick:()=>{x.t={...x.o};CAMPOS.forEach(([c],j)=>ins[j][0].value=x.t[c]);pt();estado()}},"Recuperar los textos originales")));
  const be=el("button",{type:"button","aria-expanded":String(!f.hidden),"aria-controls":id+"f",onclick:()=>{f.hidden=!f.hidden;f.hidden?abiertos.delete(id):abiertos.add(id);be.setAttribute("aria-expanded",String(!f.hidden));be.textContent=f.hidden?"Editar":"Cerrar";if(!f.hidden)ins[0][0].focus()}},f.hidden?"Editar":"Cerrar");
  li.append(el("div",{class:"pe-c"},el("div",{class:"pe-o"},asa,fl(i===0,"u","Subir"),fl(i===L.length-1,"d","Bajar")),tx,el("div",{class:"pe-b"},el("label",{class:"vi"},cb,vt),be,el("a",{class:"bt",href:new URL(x.href,url).href,target:"_blank",rel:"noopener"},"Abrir"))),f);return li}
 async function publicar(){const vacia=mods.flatMap(z=>D[z.m]).find(x=>!x.t.n.trim());if(vacia){estado("Falta el nombre de «"+vacia.o.n+"».");return}if(!tok&&!await pideTok())return;
  ocupado=true;estado("Publicando…");cuerpo.inert=true;const A=JSON.parse(ini),dv={},dp={};
  for(const{m}of mods){D[m].forEach(x=>{CAMPOS.forEach(([c])=>x.t[c]=x.t[c].trim());if(x.v!==A[m].find(z=>z.k===x.k).v)dv[x.k]=x.v});const sel=L=>JSON.stringify(L.map(x=>[x.k,x.t]));
   if(sel(D[m])!==sel(A[m])){const txt={};D[m].forEach(x=>{const t={};CAMPOS.forEach(([c])=>{if(x.t[c]!==x.o[c])t[c]=x.t[c]});if(Object.keys(t).length)txt[x.k]=t});dp[m]={orden:D[m].map(x=>x.k),txt}}}
  let t;try{const q=mods.map(z=>NOM[z.m].split(" ")[0]).join(" y ");
   if(Object.keys(dv).length){await escribe("visibilidad.json",o=>Object.assign(o,dv),"Visibilidad de "+q+" (panel docente)");anota("visibilidad.json",dv);for(const{m}of mods)A[m].forEach(x=>{if(x.k in dv)x.v=dv[x.k]});ini=JSON.stringify(A)}
   if(Object.keys(dp).length){await escribe("portadas.json",o=>Object.assign(o,dp),"Orden y textos de "+q+" (panel docente)");anota("portadas.json",dp)}
   ini=foto();t="Publicado. El alumnado lo verá en unos minutos."}
  catch(e){if(e&&e.clave){guardaTok("");t=(e.clave===401?E401:E403)+" Pulsa «Publicar cambios» para poner otra."}else t=e&&e.n===409?"Otro cambio a la vez. Vuelve a pulsar «Publicar cambios».":e&&e.n?"No se ha podido publicar (error "+e.n+"). Tus cambios siguen aquí.":"Sin conexión. Tus cambios siguen aquí: vuelve a intentarlo."}
  ocupado=false;cuerpo.inert=false;pinta();estado(t)}
 const sal=e=>{if(sucio()){e.preventDefault();e.returnValue=""}};addEventListener("beforeunload",sal);
 carga();return{sucio,cierra(){removeEventListener("beforeunload",sal);caja.replaceChildren();caja.className=""}}}
const descartar=()=>dlg("Tienes cambios sin publicar","Si sales ahora, se perderán.",null,"Salir sin publicar");

/* ---- portada de un módulo ---- */
function portada(m){const cs=document.querySelector(".cards"),base=deCartas(document),ed=el("div",{hidden:true});cs.after(ed);let E=null;
 async function publico(){const[v,p]=await Promise.all([leer("visibilidad.json"),leer("portadas.json")]);const L=v?junta(base,(p||{})[m],v).filter(x=>x.v):[];
  cs.replaceChildren(...(L.length?L.map(carta):[el("p",{class:"muted"},v?"Ahora no hay actividades disponibles.":"No se ha podido cargar la lista. Recarga la página.")]));document.body.classList.add("vready")}
 function pinta(){const d=esDoc();bd.textContent=d?"Salir de docente":"Docente";cs.hidden=d;ed.hidden=!d;if(d){if(!E)E=editor(ed,[{m,base,url:location.href}])}else{if(E){E.cierra();E=null}publico()}}
 const bd=el("button",{type:"button",style:"background:transparent;color:inherit;border:1px solid currentColor;border-radius:6px;padding:.2rem .55rem;font:inherit;font-size:.85rem;font-weight:600;cursor:pointer;line-height:1.4;opacity:.9",onclick:async()=>{if(esDoc()){if(E&&E.sucio()&&!await descartar())return;ponDoc(false);pinta()}else if(await entrar("Con el código puedes ordenar, ocultar y editar las actividades de esta página."))pinta()}});
 let n=0;(function pon(){const g=document.querySelector('header.top [role="group"][aria-label="Accesibilidad"]');if(g)g.prepend(bd);else if(n++<50)setTimeout(pon,100)})();pinta()}

/* ---- panel Docente: los dos módulos juntos ---- */
async function panel(caja){caja.replaceChildren(el("p",{class:"muted"},"Cargando…"));try{const mods=await Promise.all(["evb","ge6"].map(async m=>{const url=RAIZ+"coordinacion/"+m+"/index.html",r=await fetch(url,{cache:"no-store"});if(!r.ok)throw 0;return{m,url,base:deCartas(new DOMParser().parseFromString(await r.text(),"text/html"))}}));return editor(caja,mods)}catch(e){caja.replaceChildren(el("p",{class:"muted"},"No se ha podido cargar la lista. Recarga la página."));return null}}
return{portada,panel,okCod,esDoc,ponDoc,descartar,olvida:()=>guardaTok("")}})();
