const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const money=n=>"$"+Math.round(n).toLocaleString("es-AR");
const TEAM=[["Juani Lledo","Presidente · Coordinación general"],["Mariano Giribaldi","Producción"],["Maxi Giménez","Diseño y desarrollo de producto"],["Martín Chiminelli","Compras e insumos"],["Martín Peralta","Comercial y marketing"],["Joaquín Lede","Administración y finanzas"]];
// Los productos se leen del index.html (data-name, data-price, data-img)
const PR={};
$$(".card").forEach(c=>{PR[c.dataset.id]={id:+c.dataset.id,n:c.dataset.name,p:+c.dataset.price,img:c.dataset.img}});
let mode="pub",cat="Todos",cart=[],done=null;
const price=p=>mode==="inst"?p.p*0.85:p.p;
const esc=s=>String(s).replace(/</g,"&lt;");
$("#team").innerHTML=TEAM.map(t=>`<div>${t[0]}<span>${t[1]}</span></div>`).join("");
try{const s=JSON.parse(localStorage.getItem("coticoop-cart")||"[]");if(Array.isArray(s))cart=s.filter(i=>PR[i.id])}catch(e){}
function save(){try{localStorage.setItem("coticoop-cart",JSON.stringify(cart))}catch(e){}}
function grid(){
 $$(".card").forEach(c=>{
  const p=PR[c.dataset.id];
  c.style.display=(cat==="Todos"||c.dataset.cat===cat)?"":"none";
  c.querySelector(".price").innerHTML=money(price(p))+(mode==="inst"?`<s>${money(p.p)}</s>`:"");
 });
 $$(".chip").forEach(b=>b.classList.toggle("on",b.dataset.c===cat));
}
const total=()=>cart.reduce((a,i)=>a+i.q*price(PR[i.id]),0);
function render(){
 $("#cn").textContent=cart.reduce((a,i)=>a+i.q,0);
 $("#items").innerHTML=cart.length?cart.map((i,k)=>{const p=PR[i.id];return `<div class="it"><img src="${p.img}" alt=""><div class="t">${p.n}${i.nm?`<small>Nombre: ${esc(i.nm)}</small>`:""}<small>${money(price(p))} c/u</small></div><div class="q"><button data-q="${k}" data-d="-1">−</button>${i.q}<button data-q="${k}" data-d="1">+</button></div></div>`}).join(""):`<div class="empty">Todavía no agregaste nada.</div>`;
 $("#ft").innerHTML=done?`<div class="ok">${done}</div><button class="btn alt" id="nw">Hacer otro pedido</button>`:
 (cart.length?`<div class="tot"><span>Total${mode==="inst"?" (institucional)":""}</span><span>${money(total())}</span></div><input id="cl" type="text" placeholder="Tu nombre o el de tu institución"><button class="btn" id="go">Confirmar pedido</button>`:"");
}
function abrir(v){$("#dr").classList.toggle("open",v);$("#ov").style.display=v?"block":"none"}
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.dataset.c){cat=t.dataset.c;grid()}
 if(t.dataset.m){mode=t.dataset.m;$$("#tog button").forEach(b=>b.classList.toggle("on",b.dataset.m===mode));grid();render()}
 if(t.dataset.add){const id=+t.dataset.add,inp=$("#nm"+id),nm=inp?inp.value.trim():"";const f=cart.find(i=>i.id===id&&(i.nm||"")===nm);f?f.q++:cart.push({id,nm,q:1});if(inp)inp.value="";done=null;save();render();abrir(true)}
 if(t.dataset.q){const i=cart[+t.dataset.q];i.q+=+t.dataset.d;if(i.q<1)cart.splice(+t.dataset.q,1);save();render()}
 if(t.id==="cb")abrir(true);
 if(t.id==="cx"||t.id==="ov")abrir(false);
 if(t.id==="go"){
  const who=$("#cl").value.trim()||"Cliente";
  const lines=cart.map(i=>`• ${i.q} × ${PR[i.id].n}${i.nm?` (${i.nm})`:""}`).join("\n");
  done=esc(`¡Gracias, ${who}! Tu pedido N.º ${Math.floor(1000+Math.random()*9000)} quedó registrado.\n${lines}\nTotal: ${money(total())}\n\nEsta es una tienda de muestra: no se realizó ningún cobro.`);
  cart=[];save();render();
 }
 if(t.id==="nw"){done=null;render()}
});
grid();render();
