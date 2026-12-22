/* Casilla «Visible» en la cabecera (junto a Claro/Oscuro), solo con el perfil docente: publica visibilidad.json con la clave de GitHub del panel Docente */
function visHeader(keys,nombre){const API="https://api.github.com/repos/etadrod/artefactos-26-27/contents/visibilidad.json",PIN="6c8f4c40e57cfdb9e934b46b9b1b54ec714fd36841e273e170f027766ccda77a";
 const TXT='No es el código 0112: es la clave personal de GitHub, un texto largo que empieza por <b>github_pat_</b> o <b>ghp_</b>. Es la misma del panel Docente. Se guarda en este navegador y no se vuelve a pedir. Si no la tienes o ha caducado, <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">crea una nueva aquí</a>.',FMT=/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/,MALF="Eso no es una clave de GitHub. La clave empieza por github_pat_ o ghp_ y es un texto largo. El código 0112 ya lo has puesto al entrar como docente.",E401="GitHub no acepta la clave: está caducada, se ha borrado o está mal copiada. Crea una nueva en GitHub (Settings > Developer settings > Fine-grained tokens) con acceso al repositorio artefactos-26-27 y permiso Contents: Read and write.",E403="La clave es válida, pero no tiene permiso de escritura en artefactos-26-27. En GitHub, edita la clave: Repository access > artefactos-26-27 y Permissions > Contents: Read and write.";
 let tok="";try{tok=localStorage.getItem("gh_tok")||""}catch(x){}
 const H=()=>({Authorization:"Bearer "+tok,Accept:"application/vnd.github+json"}),dec=c=>JSON.parse(decodeURIComponent(escape(atob(c.replace(/\n/g,"")))));
 const L=document.createElement("label");L.className="vhd";L.title="Mostrar u ocultar «"+nombre+"» al alumnado en la página principal. Solo con el perfil docente.";
 L.innerHTML='<input type="checkbox"> <span>Visible</span>';L.style.cssText="display:inline-flex;gap:.35rem;align-items:center;border:1px solid currentColor;border-radius:6px;padding:.2rem .55rem;font:inherit;font-size:.85rem;font-weight:600;cursor:pointer;color:inherit";
 const cb=L.querySelector("input"),tx=L.querySelector("span");cb.style.cssText="width:1rem;height:1rem;margin:0;accent-color:#2e7d32";
 let showing=false;const upd=()=>{L.hidden=!showing;L.style.display=showing?"inline-flex":"none"};const msg=(t,ms)=>{tx.textContent=t;clearTimeout(msg._t);if(ms)msg._t=setTimeout(()=>tx.textContent=cb.checked?"Visible":"Oculta",ms)};
 const esDoc=()=>{try{return sessionStorage.getItem("doc_ok")==="1"}catch(x){return false}};
 const REC="vis_recent",recLee=()=>{try{return JSON.parse(localStorage.getItem(REC)||"{}")||{}}catch(x){return {}}},recAnota=(ks,val)=>{const o=recLee();ks.forEach(k=>o[k]={v:!!val,t:Date.now()});try{localStorage.setItem(REC,JSON.stringify(o))}catch(x){}},
 recAplica=v=>{const o=recLee(),now=Date.now();for(const k in o){if(now-o[k].t<15*60e3)v[k]=o[k].v;else delete o[k]}try{localStorage.setItem(REC,JSON.stringify(o))}catch(x){}return v},
 leerVis=async pages=>{if(tok&&esDoc()){try{const r=await fetch(API+"?t="+Date.now(),{headers:H(),cache:"no-store"});if(r.ok){const j=await r.json();return dec(j.content)}}catch(x){}}
  let v={};try{const r=await fetch(pages+"?t="+Date.now(),{cache:"no-store"});if(r.ok)v=await r.json()||{}}catch(x){}return recAplica(v)};

 const dlg=(tit,txt,ph,bt)=>new Promise(ok=>{const d=document.createElement("dialog");d.style.cssText="max-width:30rem;border-radius:10px;padding:1rem";
  d.innerHTML='<form method="dialog"><p><b>'+tit+'</b></p><p style="font-size:.9rem">'+txt+'</p><input type="password" style="width:100%;padding:.4rem" autocomplete="off" placeholder="'+ph+'"><p class="vm" style="color:#b3261e;font-size:.85rem;min-height:1em;margin:.3rem 0"></p><p style="display:flex;gap:.5rem;justify-content:flex-end;margin-top:.5rem"><button type="button" data-a="n">Cancelar</button><button type="submit" data-a="s">'+bt+'</button></p></form>';
  document.body.appendChild(d);d.showModal?d.showModal():d.setAttribute("open","");const inp=d.querySelector("input");setTimeout(()=>inp.focus(),50);
  const fin=v=>{d.close&&d.close();d.remove();ok(v)};d.querySelector('[data-a="n"]').onclick=()=>fin(null);d.oncancel=()=>fin(null);
  d.querySelector("form").onsubmit=ev=>{ev.preventDefault();fin({v:inp.value.trim(),d})}});
 async function pideCodigo(){for(;;){const r=await dlg("Código docente","Para ocultar o publicar esta actividad escribe tu código docente.","Código","Continuar");if(!r)return false;
   const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("artefactos-26-27:"+r.v)),hx=[...new Uint8Array(b)].map(z=>z.toString(16).padStart(2,"0")).join("");
   if(hx===PIN){try{sessionStorage.setItem("doc_ok","1")}catch(x){}return true}alert("Código incorrecto.")}}
 async function pub(val){const back=()=>{cb.checked=!val;msg(cb.checked?"Visible":"Oculta")};
  if(!esDoc()&&!(await pideCodigo()))return back();
  if(!tok){for(;;){const r=await dlg("Clave de GitHub (solo la primera vez)",TXT,"github_pat_…","Guardar y publicar");tok=r&&r.v||"";if(!tok)return back();if(FMT.test(tok))break;alert(MALF);tok=""}try{localStorage.setItem("gh_tok",tok)}catch(x){}}
  msg("Publicando…");cb.disabled=true;
  try{const r=await fetch(API+"?t="+Date.now(),{headers:H()});if(r.status==401||r.status==403){tok="";try{localStorage.removeItem("gh_tok")}catch(x){}cb.checked=!val;msg("Clave de GitHub no válida",4000);alert(r.status==401?E401:E403);return}
   let sha=null,v={};if(r.ok){const j=await r.json();sha=j.sha;v=dec(j.content)}keys.forEach(k=>v[k]=!!val);
   const w=await fetch(API,{method:"PUT",headers:H(),body:JSON.stringify({message:"Visibilidad: "+nombre+(val?" visible":" oculta")+" (desde la herramienta)",content:btoa(unescape(encodeURIComponent(JSON.stringify(v,null,1)))),...(sha?{sha}:{})})});
   if(!w.ok){if(w.status==401||w.status==403||w.status==404){tok="";try{localStorage.removeItem("gh_tok")}catch(x){}alert(w.status==401?E401:E403)}cb.checked=!val;msg(w.status==409?"Repite":"Error "+w.status,4000);return}
   recAnota(keys,val);msg(val?"Visible ✓":"Oculta ✓",4000)}catch(x){cb.checked=!val;msg("Sin conexión",4000)}finally{cb.disabled=false}}
 cb.onchange=()=>pub(cb.checked);
 const cargaV=()=>leerVis(new URL("../visibilidad.json",location.href).href).then(v=>{if(cb.disabled)return;cb.checked=!keys.every(k=>v&&v[k]===false);msg(cb.checked?"Visible":"Oculta")});cargaV();
 showing=esDoc();upd();let n=0;(function pon(){const g=document.querySelector('header.top [role="group"][aria-label="Accesibilidad"]');if(g){g.prepend(L)}else if(n++<50)setTimeout(pon,100);else{L.style.cssText+=";position:fixed;top:8px;right:8px;z-index:60;background:var(--surface,#fff)";document.body.appendChild(L)}})();
 return{show(on){const was=showing;showing=!!on||esDoc();upd();if(showing&&!was)cargaV()}}}

/* ======================================================================
   ENTREGAS: perfil docente genérico para las herramientas del kit (barrio, pliego, inspección).
   El alumno guarda su .json (lleva su nombre); el docente carga las entregas, las ve en solo
   lectura, descarga el informe PDF de cada una o todos en ZIP. El trabajo propio del docente
   se guarda antes y se recupera al terminar.
   cfg: {id, nombre, keys, open:"#input-de-abrir", rub:"id-del-boton-de-la-rubrica"}
   ====================================================================== */
function ENTREGAS(cfg){
 const PIN="6c8f4c40e57cfdb9e934b46b9b1b54ec714fd36841e273e170f027766ccda77a",EK="ent_"+cfg.id,SN="ent_snap_"+cfg.id,VK="ent_view_"+cfg.id;
 const ss={g:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};
 const ls={g:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},s:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){toast2("Memoria del navegador llena")}}};
 const e=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const slug=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\w.-]+/g,"_").replace(/^_+|_+$/g,"")||"alumno";
 const toast2=(t,ms)=>{if(typeof toast==="function")toast(t,ms);else console.log(t)};
 let DOC=ss.g("doc_ok")==="1"||ss.g("ent_doc_ok")==="1";
 const VH=visHeader(cfg.keys,cfg.nombre);
 let E=ls.g(EK,[])||[];const svE=()=>ls.s(EK,E);
 const RK=()=>{const R=window.RUBRICAS||{},ks=Object.keys(R),q=new URLSearchParams(location.search).get("aev");return "rub_"+(ks.includes(q)?q:ks[0])};
 const nombreAl=()=>((ls.g(RK(),{})||{}).al||"").trim();
 /* 1) el .json del alumno lleva su nombre */
 const sf0=window.saveFile;
 const pideNombre=()=>new Promise(ok=>{const d=document.createElement("dialog");d.style.cssText="max-width:28rem;border-radius:10px;padding:1rem";
  d.innerHTML='<p><b>Tu nombre y apellidos</b></p><p style="font-size:.9rem">Van dentro del archivo para que tu profesor sepa de quién es la entrega.</p><input type="text" style="width:100%;padding:.4rem"><p style="display:flex;gap:.5rem;justify-content:flex-end;margin-top:.8rem"><button type="button" data-a="n">Cancelar</button><button type="button" data-a="s">Guardar</button></p>';
  document.body.appendChild(d);d.showModal?d.showModal():d.setAttribute("open","");const fin=v=>{d.close&&d.close();d.remove();ok(v)};
  d.querySelector('[data-a="n"]').onclick=()=>fin("");d.querySelector('[data-a="s"]').onclick=()=>fin(d.querySelector("input").value.trim())});
 window.saveFile=function(name,data){if(CAP){CAP.res({fn:name,blob:data instanceof Blob?data:new Blob([data])});return}
  if(/\.json$/i.test(name)&&typeof data==="string"){let o;try{o=JSON.parse(data)}catch(x){return sf0.apply(this,arguments)}
   const go=al=>{if(!al){toast2("No se ha guardado: falta tu nombre");return}const st=ls.g(RK(),{al:"",gr:"",self:{}});if(!st.al){st.al=al;ls.s(RK(),st)}
    o._alumno=al;o._fecha=new Date().toISOString();return sf0.call(this,name.replace(/\.json$/i,"")+"_"+slug(al)+".json",JSON.stringify(o))};
   const al=nombreAl();if(al)return go(al);pideNombre().then(go);return}
  return sf0.apply(this,arguments)};
 let CAP=null;
 /* 2) instantánea del trabajo propio del docente */
 const snap=()=>{if(ss.g(SN))return;const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^ent_/.test(k))o[k]=localStorage.getItem(k)}try{ss.s(SN,JSON.stringify(o))}catch(x){window.__entSnap=o}};
 const restaura=()=>{let o=null;try{o=JSON.parse(ss.g(SN)||"null")}catch(x){}o=o||window.__entSnap;if(!o)return;
  const borrar=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^ent_/.test(k)&&!(k in o))borrar.push(k)}borrar.forEach(k=>localStorage.removeItem(k));
  Object.entries(o).forEach(([k,v])=>{try{localStorage.setItem(k,v)}catch(x){}});ss.s(SN,null)};
 const espera=ms=>new Promise(r=>setTimeout(r,ms));
 async function abrir(en){const inp=document.querySelector(cfg.open);if(!inp)throw new Error("sin entrada");const dt=new DataTransfer();dt.items.add(new File([JSON.stringify(en.S)],"entrega.json",{type:"application/json"}));inp.files=dt.files;inp.dispatchEvent(new Event("change",{bubbles:true}));await espera(500)}
 async function pdfDe(en){await abrir(en);const b=document.getElementById(cfg.rub);if(!b)throw new Error("sin rúbrica");b.click();await espera(250);
  const dl=document.querySelector("dialog.rubdlg[open]")||document.querySelector("dialog.rubdlg");const al=dl&&dl.querySelector("#rubAl");if(al){al.value=en.al;al.dispatchEvent(new Event("input",{bubbles:true}))}
  const p=new Promise(res=>{CAP={res}});const t=setTimeout(()=>CAP&&CAP.res(null),25000);dl.querySelector("#rubPdf").click();const r=await p;clearTimeout(t);CAP=null;
  const x=dl.querySelector(".rub-x");if(x)x.click();if(!r)return null;return{fn:"Informe_"+slug(cfg.nombre)+"_"+slug(en.al)+".pdf",blob:r.blob}}
 const bajar=(fn,blob)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
 const fin=()=>{restaura();ss.s(VK,null);location.reload()};
 async function unPdf(i){snap();ocupado(true);try{const r=await pdfDe(E[i]);if(r)bajar(r.fn,r.blob);else toast2("No se pudo crear el PDF")}catch(x){toast2("No se pudo crear el PDF")}
  if(ss.g(VK)==null){await espera(1200);fin()}else{await abrir(E[+ss.g(VK)]);ocupado(false)}}
 async function zip(){if(!E.length)return;snap();ocupado(true,"Preparando "+E.length+" informes…");
  try{if(!window.JSZip)await new Promise((ok,ko)=>{const s=document.createElement("script");s.src="../vendor/jszip.min.js";s.onload=ok;s.onerror=()=>{const t=document.createElement("script");t.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";t.onload=ok;t.onerror=ko;document.head.appendChild(t)};document.head.appendChild(s)});
   const z=new JSZip(),us={},sin=[];for(const en of E){let r=null;try{r=await pdfDe(en)}catch(x){}if(!r){sin.push(en.al);continue}let fn=r.fn;if(us[fn]){us[fn]++;fn=fn.replace(/\.pdf$/,"_"+us[fn]+".pdf")}else us[fn]=1;z.file(fn,r.blob)}
   bajar("Informes_"+slug(cfg.nombre)+".zip",await z.generateAsync({type:"blob"}));if(sin.length)ls.s("ent_aviso",{t:"Sin informe: "+sin.join(", ")})}catch(x){ls.s("ent_aviso",{t:"No se pudo crear el ZIP. Revisa la conexión."})}
  await espera(1500);fin()}
 function ocupado(on,t){let o=document.getElementById("entBusy");if(!o){o=document.createElement("div");o.id="entBusy";o.style.cssText="position:fixed;inset:0;z-index:90;background:rgba(10,20,40,.55);color:#fff;display:flex;align-items:center;justify-content:center;font:600 1.1rem system-ui;text-align:center;padding:1rem";document.body.appendChild(o)}o.textContent=t||"Generando informe…";o.style.display=on?"flex":"none"}
 function cargar(files){let n=0,m=0;const rd=f=>new Promise(ok=>{const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(String(r.result).replace(/^\uFEFF/,""));if(!o||typeof o!=="object"||Array.isArray(o))throw 0;
   const al=(o._alumno||f.name.replace(/\.json$/i,"").replace(/_/g," ")).trim(),k=E.findIndex(x=>x.al.toLowerCase()===al.toLowerCase());const en={al,fecha:o._fecha||(f.lastModified?new Date(f.lastModified).toISOString():""),S:o};if(k>=0)E[k]=en;else E.push(en);n++}catch(x){m++}ok()};r.readAsText(f)});
  Promise.all([...files].map(rd)).then(()=>{E.sort((a,b)=>a.al.localeCompare(b.al,"es"));svE();pinta();toast2(n+" entregas cargadas"+(m?" · "+m+" archivos no válidos":""),4000)})}
 /* 3) interfaz */
 const main=document.querySelector("main:not([style])")||document.querySelector("main");
 const sec=document.createElement("section");sec.className="panel entdoc";main.appendChild(sec);
 const bar=document.createElement("div");bar.className="entbar";bar.hidden=true;document.body.appendChild(bar);
 const st=document.createElement("style");st.textContent='main.entmode>:not(.entdoc){display:none!important}.entbar{position:fixed;top:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;z-index:80;display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;background:#fff4d6;color:#3a2a00;border:1px solid #e0b84a;border-radius:8px;padding:.6rem .8rem;box-shadow:0 4px 14px rgba(0,0,0,.25)}.entbar[hidden]{display:none}.entdoc .lnk{background:none;border:0;padding:0;color:inherit;text-decoration:underline;font:inherit;font-weight:600;cursor:pointer}.entdoc .row-in{display:flex;gap:.6rem;align-items:flex-end;flex-wrap:wrap}.entdoc tr.sel td{background:var(--sunk,#eef1f5)}';document.head.appendChild(st);
 function lock(){main.querySelectorAll("input,select,textarea").forEach(x=>{if(!x.closest(".entdoc"))x.disabled=true})}
 function pinta(){const V=ss.g(VK)!=null?+ss.g(VK):null;VH.show(DOC);main.classList.toggle("entmode",DOC&&V==null);
  if(!DOC){sec.innerHTML=`<h3>Perfil docente</h3><form class="row-in entF"><label class="f">Código docente<input type="password" class="entC" autocomplete="off"></label><button class="btn ghost sm" type="submit">Entrar</button><span class="small muted entM"></span></form>`;
   sec.querySelector(".entF").onsubmit=async ev=>{ev.preventDefault();const c=sec.querySelector(".entC").value.trim(),b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("artefactos-26-27:"+c)),hx=[...new Uint8Array(b)].map(z=>z.toString(16).padStart(2,"0")).join("");
    if(hx!==PIN){sec.querySelector(".entM").textContent="Código incorrecto.";return}DOC=true;ss.s("ent_doc_ok","1");ss.s("doc_ok","1");pinta();window.scrollTo(0,0)};bar.hidden=true;return}
  const rows=E.map((en,i)=>`<tr${V===i?' class="sel"':""}><td><button type="button" class="lnk" data-en="ver" data-i="${i}">${e(en.al)}</button></td><td class="small">${en.fecha?new Date(en.fecha).toLocaleDateString("es-ES"):"—"}</td><td><button type="button" class="btn ghost sm" data-en="pdf" data-i="${i}">Informe PDF</button></td><td><button type="button" class="btn ghost sm" data-en="quitar" data-i="${i}" aria-label="Quitar">×</button></td></tr>`).join("");
  sec.innerHTML=`<h3>Perfil docente · ${e(cfg.nombre)}</h3><p class="small"><button type="button" class="btn ghost sm" data-en="out">Salir del perfil docente</button></p>
   <h4>Entregas del alumnado</h4><p class="small muted">Descarga del Campus los .json que entrega el alumnado y cárgalos aquí (puedes elegir varios a la vez). Pulsa un nombre para ver su trabajo.</p>
   <div class="btns"><label class="btn" for="entIn" style="cursor:pointer">Cargar entregas (.json)</label><input type="file" id="entIn" accept=".json,application/json" multiple hidden></div>
   ${E.length?`<div class="tbl"><table><thead><tr><th>Alumno/a</th><th>Guardado el</th><th></th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
   <div class="btns"><button type="button" class="btn" data-en="zip">Descargar todos los PDF (ZIP)</button><button type="button" class="btn ghost sm" data-en="vaciar" style="margin-left:auto">Vaciar la lista</button></div>`:'<p class="note">Todavía no has cargado ninguna entrega.</p>'}`;
  sec.querySelector("#entIn").onchange=ev=>{if(ev.target.files.length)cargar(ev.target.files);ev.target.value=""};
  bar.hidden=V==null;bar.innerHTML=V==null?"":`<span>Estás viendo el trabajo de <b>${e((E[V]||{}).al)}</b>. Solo lectura.</span><button type="button" class="btn sm" data-en="pdf" data-i="${V}">Informe PDF</button><button type="button" class="btn ghost sm" data-en="salir">Volver a la lista</button>`;
  if(V!=null)lock()}
 const arma=b=>{if(b.dataset.arm==="1")return true;b.dataset.arm="1";const o=b.textContent;b.textContent=b.dataset.en==="vaciar"?"Pulsa otra vez para vaciar":"¿Quitar? Pulsa otra vez";setTimeout(()=>{b.dataset.arm="";b.textContent=o},3000);return false};
 document.addEventListener("click",async ev=>{const b=ev.target.closest("[data-en]");if(!b)return;const i=+b.dataset.i;
  ({ver:async()=>{snap();ss.s(VK,String(i));ocupado(true,"Abriendo…");await abrir(E[i]);ocupado(false);pinta();window.scrollTo(0,0)},
    pdf:()=>unPdf(i),zip:()=>zip(),salir:()=>fin(),
    quitar:()=>{if(!arma(b))return;E.splice(i,1);svE();if(ss.g(VK)!=null)fin();else pinta()},
    vaciar:()=>{if(!arma(b))return;E=[];svE();if(ss.g(VK)!=null)fin();else pinta()},
    out:()=>{DOC=false;ss.s("ent_doc_ok",null);ss.s("doc_ok",null);if(ss.g(VK)!=null)fin();else pinta()}})[b.dataset.en]()});
 /* al recargar en mitad de una vista, vuelve a abrir esa entrega */
 const av=ls.g("ent_aviso",null);if(av){ls.s("ent_aviso",null);setTimeout(()=>toast2(av.t,7000),600)}
 if(DOC&&ss.g(VK)!=null&&E[+ss.g(VK)]){setTimeout(async()=>{await abrir(E[+ss.g(VK)]);pinta()},400)}
 pinta()}
