const {useState,useEffect,useMemo}=React;
const TOKEN=()=>{try{return localStorage.getItem("tok")||""}catch(e){return""}};
const api=async(m,u,b)=>{const r=await fetch("/api"+u,{method:m,headers:{"Content-Type":"application/json",...(TOKEN()?{Authorization:"Bearer "+TOKEN()}:{})},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Try again.");return j};
const html=htm.bind(React.createElement);
const CATS=[["Electronics","💻"],["Fashion","👕"],["Home & Living","🛋️"],["Beauty","💄"],["Sports","⚽"],["Books","📚"],["Toys","🧸"],["Groceries","🛒"]];
const P=[
{id:1,n:"iPhone 15",c:"Electronics",b:"Apple",p:999,o:1099,e:"📱",r:4.8},
{id:2,n:"MacBook Air",c:"Electronics",b:"Apple",p:1199,o:1299,e:"💻",r:4.9},
{id:3,n:"AirPods Pro",c:"Electronics",b:"Apple",p:249,o:279,e:"🎧",r:4.7},
{id:4,n:"Smart Watch Series 10",c:"Electronics",b:"Samsung",p:79.99,o:99.99,e:"⌚",r:4.6},
{id:5,n:"Sport Shoes",c:"Sports",b:"Nike",p:59.99,o:79,e:"👟",r:4.5},
{id:6,n:"Leather Handbag",c:"Fashion",b:"Adidas",p:49,o:69,e:"👜",r:4.4},
{id:7,n:"Smart TV 55\"",c:"Electronics",b:"Samsung",p:899,o:999,e:"📺",r:4.6},
{id:8,n:"Wireless Earbuds",c:"Electronics",b:"Samsung",p:49.99,o:64.99,e:"🎵",r:4.3},
{id:9,n:"Armchair",c:"Home & Living",b:"Samsung",p:149,o:189,e:"🪑",r:4.2},
{id:10,n:"Football",c:"Sports",b:"Adidas",p:24,o:30,e:"⚽",r:4.5}
];
const money=v=>"$"+v.toFixed(2);
const useHash=()=>{const g=()=>(location.hash.slice(1)||"home");const[h,s]=useState(g());useEffect(()=>{const f=()=>{s(g());window.scrollTo(0,0)};addEventListener("hashchange",f);return()=>removeEventListener("hashchange",f)},[]);return h};
const Stars=({r})=>html`<span class="stars" aria-label=${r+" out of 5"}>${"★".repeat(Math.round(r))}${"☆".repeat(5-Math.round(r))}<span style=${{color:"var(--mute)",marginLeft:6}}>${r}</span></span>`;

function ProductCard({p,add}){return html`<div class="card">
 <a href=${"#product-"+p.id} class="img" aria-label=${p.n}>${p.e}</a>
 <div class="body"><h3><a href=${"#product-"+p.id}>${p.n}</a></h3><${Stars} r=${p.r}/>
 <div><span class="price">${money(p.p)}</span><span class="old">${money(p.o)}</span></div>
 <button class="btn" onClick=${()=>add(p,1)}>Add to cart</button></div></div>`}

function Home({add}){return html`<div class="container">
 <section class="hero"><div><h1>Big Sale</h1><div class="off">Up to 70% off</div>
  <p style=${{maxWidth:380,opacity:.85}}>Headphones, watches and everyday tech at the lowest prices of the season.</p>
  <a class="btn" href="#shop">Shop now</a></div><div class="big" aria-hidden="true">🎧</div></section>
 <div class="perks">${["🚚 Free shipping","↩️ Easy returns","🔒 Secure payment","💬 24/7 support"].map(t=>html`<div class="perk" key=${t}>${t}</div>`)}</div>
 <div class="sec"><h2>Popular categories</h2><a href="#categories">View all</a></div>
 <div class="row c6">${CATS.slice(0,6).map(([n,i])=>html`<a key=${n} class="cat" href="#shop"><span class="ic">${i}</span>${n}</a>`)}</div>
 <div class="sec"><h2>Best selling products</h2><a href="#shop">View all</a></div>
 <div class="row c2 c4m">${P.slice(0,4).map(p=>html`<${ProductCard} key=${p.id} p=${p} add=${add}/>`)}</div></div>`}

function Categories(){const[a,setA]=useState(0);return html`<div class="container"><div class="sec"><h2>All categories</h2><a href="#shop">View all products</a></div>
 <div class="shop"><nav class="filters" aria-label="Categories">${CATS.map(([n],i)=>html`<button key=${n} class=${"btn out block"} style=${{marginBottom:6,textAlign:"left",borderColor:a===i?"var(--gold2)":""}} onClick=${()=>setA(i)}>${n}</button>`)}</nav>
 <div><h3 style=${{marginBottom:12}}>${CATS[a][0]}</h3><div class="row c2 c3">${P.filter(p=>p.c===CATS[a][0]).slice(0,3).map(p=>html`<a key=${p.id} class="cat" href=${"#product-"+p.id}><span class="ic">${p.e}</span>${p.n}</a>`)}
 ${P.filter(p=>p.c===CATS[a][0]).length===0&&html`<div class="empty" style=${{gridColumn:"1/-1"}}>No products here yet. Browse all products instead.</div>`}</div>
 <p><a class="btn" href="#shop">Browse all products</a></p></div></div></div>`}

function Shop({add}){
 const[q,setQ]=useState("");const[cat,setCat]=useState([]);const[brand,setBrand]=useState([]);const[max,setMax]=useState(2000);const[sort,setSort]=useState("def");
 const tog=(arr,set,v)=>set(arr.includes(v)?arr.filter(x=>x!==v):[...arr,v]);
 const list=useMemo(()=>{let l=P.filter(p=>p.n.toLowerCase().includes(q.toLowerCase())&&(!cat.length||cat.includes(p.c))&&(!brand.length||brand.includes(p.b))&&p.p<=max);
  if(sort==="lo")l=[...l].sort((a,b)=>a.p-b.p);if(sort==="hi")l=[...l].sort((a,b)=>b.p-a.p);return l},[q,cat,brand,max,sort]);
 return html`<div class="container"><div class="sec"><h2>Shop all products</h2></div><div class="shop">
 <aside class="filters"><h3>Search</h3><input type="search" placeholder="Search products" value=${q} onInput=${e=>setQ(e.target.value)} style=${{width:"100%",padding:8,borderRadius:8,border:"1px solid var(--line)"}}/>
  <h3>Category</h3>${["Electronics","Fashion","Home & Living","Sports"].map(c=>html`<label key=${c}><input type="checkbox" checked=${cat.includes(c)} onChange=${()=>tog(cat,setCat,c)}/>${c}</label>`)}
  <h3>Max price: ${money(max)}</h3><input type="range" min="20" max="2000" step="10" value=${max} onInput=${e=>setMax(+e.target.value)} style=${{width:"100%"}}/>
  <h3>Brands</h3>${["Apple","Samsung","Nike","Adidas"].map(c=>html`<label key=${c}><input type="checkbox" checked=${brand.includes(c)} onChange=${()=>tog(brand,setBrand,c)}/>${c}</label>`)}</aside>
 <div><div class="tools"><span>${list.length} products</span><label>Sort by <select value=${sort} onChange=${e=>setSort(e.target.value)}><option value="def">Default</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></label></div>
 ${list.length?html`<div class="row c2 c3">${list.map(p=>html`<${ProductCard} key=${p.id} p=${p} add=${add}/>`)}</div>`:html`<div class="empty">No products match these filters. Clear a filter to see more.</div>`}</div></div></div>`}

function Product({id,add}){
 const p=P.find(x=>x.id===+id)||P[3];const[q,setQ]=useState(1);const[t,setT]=useState("Description");const[col,setCol]=useState(0);const[img,setImg]=useState(0);
 const cols=["#111","#1a56db","#e5e7eb"];const tx={Description:`The ${p.n} is designed for a smarter and healthier lifestyle, with advanced features and all-day battery.`,Reviews:`${p.r} average from 2,560 reviews. Buyers praise build quality and value.`,Shipping:"Free standard shipping in 3–5 business days. Express in 1–2 days for $9.99."};
 return html`<div class="container"><div class="crumb"><a href="#home">Home</a> / <a href="#shop">Shop</a> / ${p.n}</div>
 <div class="pd"><div class="gal"><div class="main" aria-label=${p.n}>${p.e}</div><div class="thumbs">${["","","",""].map((_,i)=>html`<button key=${i} class=${img===i?"on":""} aria-label=${"Image "+(i+1)} onClick=${()=>setImg(i)}>${p.e}</button>`)}</div></div>
 <div><h1 style=${{fontSize:"2rem"}}>${p.n}</h1><p><${Stars} r=${p.r}/> <span style=${{color:"var(--mute)"}}>(2,560 reviews)</span></p>
 <p style=${{fontSize:"1.8rem",margin:"8px 0"}}><b>${money(p.p)}</b><span class="old">${money(p.o)}</span><span class="badge">${Math.round((1-p.p/p.o)*100)}% OFF</span></p>
 <p style=${{color:"var(--ok)",fontWeight:600,margin:"4px 0"}}>✔ In stock · ✔ Free shipping</p>
 <div class="sw" style=${{margin:"14px 0"}}><b>Color</b>${cols.map((c,i)=>html`<button key=${c} class=${col===i?"on":""} style=${{background:c}} aria-label=${"Color "+(i+1)} onClick=${()=>setCol(i)}/>`)}</div>
 <div style=${{margin:"14px 0"}}><b>Quantity </b> <span class="qty"><button aria-label="Decrease" onClick=${()=>setQ(Math.max(1,q-1))}>−</button><span>${q}</span><button aria-label="Increase" onClick=${()=>setQ(q+1)}>+</button></span></div>
 <button class="btn block" onClick=${()=>add(p,q)}>Add to cart</button><a class="btn alt block" style=${{marginTop:10}} href="#cart" onClick=${()=>add(p,q,true)}>Buy now</a>
 <div class="tabs" role="tablist">${Object.keys(tx).map(k=>html`<button key=${k} role="tab" class=${t===k?"on":""} onClick=${()=>setT(k)}>${k}</button>`)}</div><p>${tx[t]}</p></div></div></div>`}

function Cart({cart,setCart}){
 const items=cart.map(c=>({...c,p:P.find(x=>x.id===c.id)}));const sub=items.reduce((s,i)=>s+i.p.p*i.q,0);
 const upd=(id,d)=>setCart(cart.map(c=>c.id===id?{...c,q:Math.max(1,c.q+d)}:c));
 if(!items.length)return html`<div class="container empty"><h2>Your cart is empty</h2><p>Add something you like and it will show up here.</p><a class="btn" href="#shop">Start shopping</a></div>`;
 return html`<div class="container"><div class="sec"><h2>Shopping cart</h2></div><div class="cart"><div>
 ${items.map(i=>html`<div class="item" key=${i.id}><div class="ic">${i.p.e}</div><div><b>${i.p.n}</b><div class="price">${money(i.p.p)}</div><button class="btn out" style=${{padding:"3px 10px",marginTop:6,fontSize:".8rem"}} onClick=${()=>setCart(cart.filter(c=>c.id!==i.id))}>Remove</button></div>
 <span class="qty"><button aria-label="Decrease" onClick=${()=>upd(i.id,-1)}>−</button><span>${i.q}</span><button aria-label="Increase" onClick=${()=>upd(i.id,1)}>+</button></span></div>`)}</div>
 <div class="sum"><h3 style=${{marginBottom:8}}>Order summary</h3><div class="r"><span>Subtotal</span><span>${money(sub)}</span></div><div class="r"><span>Shipping</span><span>$0.00</span></div><div class="r t"><span>Total</span><span>${money(sub)}</span></div>
 <a class="btn block" style=${{marginTop:12}} href="#checkout">Proceed to checkout</a><a class="btn out block" style=${{marginTop:8}} href="#shop">Continue shopping</a>
 </div></div></div>`}


/* ===== STAGE 2 ===== */
const DEL={std:{n:"Standard Delivery",d:"3–5 business days",p:0},exp:{n:"Express Delivery",d:"1–2 business days",p:9.99}};
const SEED=[{id:"ORD123456",date:"Nov 24, 2026",total:189.97,status:"Delivered",e:"⌚"},{id:"ORD123455",date:"Nov 20, 2026",total:79.99,status:"Shipped",e:"🎧"},{id:"ORD123454",date:"Nov 18, 2026",total:129,status:"Delivered",e:"👟"}];
const calc=(cart,dk)=>{const sub=cart.reduce((s,c)=>s+P.find(x=>x.id===c.id).p*c.q,0);const ship=DEL[dk].p;return{sub,ship,total:sub+ship}};
const Steps=({s})=>html`<ol class="steps">${["Shipping","Payment","Review"].map((l,i)=>html`<li key=${l} class=${i<s?"done":i===s?"cur":""}><b>${i<s?"✓":i+1}</b>${l}</li>`)}</ol>`;
const Pill=({s})=>html`<span class=${"pill "+s.toLowerCase()}>${s}</span>`;
function Summary({cart,dk,children}){const t=calc(cart,dk);return html`<aside class="sum"><h3 style=${{marginBottom:8}}>Order summary</h3>
 ${cart.map(c=>{const p=P.find(x=>x.id===c.id);return html`<div class="r" key=${c.id}><span>${p.e} ${p.n} × ${c.q}</span><span>${money(p.p*c.q)}</span></div>`})}
 <div class="r"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="r"><span>Shipping</span><span>${money(t.ship)}</span></div><div class="r t"><span>Total</span><span>${money(t.total)}</span></div>${children}</aside>`}
const Guard=({cart})=>html`<div class="container empty"><h2>Nothing to check out</h2><p>Your cart is empty.</p><a class="btn" href="#shop">Start shopping</a></div>`;

function Checkout({cart,ship,setShip,dk,setDk}){
 if(!cart.length)return html`<${Guard}/>`;
 const f=(k,l,t)=>html`<label class="fld">${l}<input type=${t||"text"} required value=${ship[k]} onInput=${e=>setShip({...ship,[k]:e.target.value})}/></label>`;
 return html`<div class="container"><${Steps} s=${0}/><form class="cart" onSubmit=${e=>{e.preventDefault();location.hash="payment"}}><div>
 <div class="panel"><h3>Shipping address</h3><div class="grid2">${f("name","Full name")}${f("phone","Phone","tel")}</div>${f("address","Street address")}<div class="grid2">${f("city","City")}${f("zip","Postal code")}</div></div>
 <div class="panel"><h3>Delivery method</h3>${Object.entries(DEL).map(([k,d])=>html`<label key=${k} class=${"opt "+(dk===k?"on":"")}><input type="radio" name="del" checked=${dk===k} onChange=${()=>setDk(k)}/><span><b>${d.n}</b><br/><small>${d.d}</small></span><b>${d.p?money(d.p):"Free"}</b></label>`)}</div></div>
 <${Summary} cart=${cart} dk=${dk}><button class="btn block" style=${{marginTop:12}}>Continue to payment</button></${Summary}></form></div>`}

function Payment({cart,dk,place}){
 if(!cart.length)return html`<${Guard}/>`;
 const[m,setM]=useState("Credit / Debit Card");const[c,setC]=useState({n:"",e:"",v:""});const[err,setErr]=useState("");
 const t=calc(cart,dk);
 const pay=ev=>{ev.preventDefault();if(m.startsWith("Credit")){if(c.n.replace(/\s/g,"").length!==16)return setErr("Enter a 16-digit card number.");if(!/^\d\d\s*\/\s*\d\d$/.test(c.e))return setErr("Enter expiry as MM / YY.");if(!/^\d{3,4}$/.test(c.v))return setErr("Enter the 3 or 4 digit CVV.")}setErr("");place(m)};
 return html`<div class="container"><${Steps} s=${1}/><form class="cart" onSubmit=${pay}><div class="panel"><h3>Payment method</h3>
 <div class="tabs" role="tablist">${["Credit / Debit Card","PayPal","JazzCash","Easypaisa"].map(k=>html`<button type="button" key=${k} role="tab" class=${m===k?"on":""} onClick=${()=>setM(k)}>${k}</button>`)}</div>
 ${m.startsWith("Credit")?html`<div style=${{marginTop:14}}><label class="fld">Card number<input inputMode="numeric" placeholder="1234 5678 9012 3456" maxLength="19" value=${c.n} onInput=${e=>setC({...c,n:e.target.value.replace(/[^\d]/g,"").replace(/(.{4})/g,"$1 ").trim()})}/></label>
 <div class="grid2"><label class="fld">Expiry date<input placeholder="MM / YY" maxLength="7" value=${c.e} onInput=${e=>setC({...c,e:e.target.value})}/></label><label class="fld">CVV<input inputMode="numeric" placeholder="123" maxLength="4" value=${c.v} onInput=${e=>setC({...c,v:e.target.value.replace(/\D/g,"")})}/></label></div>
 <label style=${{display:"flex",gap:8}}><input type="checkbox"/> Save card</label></div>`:html`<p class="note">You will confirm the ${m} payment of ${money(t.total)} on the next step.</p>`}
 ${err&&html`<p class="err" role="alert">${err}</p>`}
 <button class="btn block" style=${{marginTop:16}}>Pay ${money(t.total)}</button><p class="note">🔒 Secure and encrypted checkout (demo, no real payment).</p></div>
 <${Summary} cart=${cart} dk=${dk}/></form></div>`}

function Confirmation({last}){
 if(!last)return html`<div class="container empty"><h2>No recent order</h2><a class="btn" href="#orders">View my orders</a></div>`;
 return html`<div class="container"><div class="panel conf"><div class="tick" aria-hidden="true">✓</div><h1>Order placed successfully!</h1><p>Your order <b>#${last.id}</b> has been placed.</p>
 <a class="btn" href="#orders">Track your order</a><div class="det"><h3>Order details</h3><div class="r"><span>Total amount</span><b>${money(last.total)}</b></div><div class="r"><span>Payment method</span><b>${last.method}</b></div><div class="r"><span>Delivery</span><b>${DEL[last.dk].n}</b></div></div></div></div>`}

function Orders({orders}){
 const[f,setF]=useState("All");const[open,setOpen]=useState(null);const l=orders.filter(o=>f==="All"||o.status===f);
 return html`<div class="container"><div class="sec"><h2>My orders</h2></div><div class="tabs" role="tablist">${["All","Pending","Shipped","Delivered"].map(k=>html`<button key=${k} role="tab" class=${f===k?"on":""} onClick=${()=>setF(k)}>${k==="All"?"All orders":k}</button>`)}</div>
 <div style=${{marginTop:14}}>${l.length?l.map(o=>html`<div class="item ord" key=${o.id}><div class="ic">${o.e}</div><div><b>#${o.id}</b><br/><small>${o.date} · ${money(o.total)}</small>${open===o.id&&html`<p class="note">Status: ${o.status}. ${o.method?"Paid with "+o.method+".":"Paid online."} Thanks for shopping with us.</p>`}</div>
 <div style=${{textAlign:"right"}}><${Pill} s=${o.status}/><br/><button class="link" onClick=${()=>setOpen(open===o.id?null:o.id)}>${open===o.id?"Hide details":"View details"}</button></div></div>`):html`<div class="empty">No ${f.toLowerCase()} orders yet.</div>`}</div></div>`}

function Dashboard({orders}){
 const spent=orders.reduce((s,o)=>s+o.total,0);
 return html`<div class="container dash"><aside class="side"><div class="av">👤</div><b>John Doe</b><small>john@example.com</small>
 <a class="on" href="#dashboard">Dashboard</a><a href="#orders">My orders</a><a href="#checkout">Addresses</a><a href="#cart">Cart</a><a href="#shop">Continue shopping</a></aside>
 <div><h2>Welcome back, John!</h2><div class="row c3" style=${{margin:"16px 0"}}>${[["📦",orders.length,"Total orders"],["♡",2,"Wishlist"],["💰",money(spent),"Total spent"]].map(([i,v,l])=>html`<div class="stat" key=${l}><span>${i}</span><b>${v}</b><small>${l}</small></div>`)}</div>
 <div class="sec"><h2 style=${{fontSize:"1.2rem"}}>Recent orders</h2><a href="#orders">View all</a></div>
 ${orders.slice(0,3).map(o=>html`<div class="item ord" key=${o.id}><div class="ic">${o.e}</div><div><b>#${o.id}</b><br/><small>${o.date}</small></div><div style=${{textAlign:"right"}}><b>${money(o.total)}</b><br/><${Pill} s=${o.status}/></div></div>`)}</div></div>`}

function App(){
 const h=useHash();const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
 const[cart,setCart]=useState(()=>ld("cart",[]));const[orders,setOrders]=useState([]);const[last,setLast]=useState(null);const[toast,setToast]=useState("");
 const[ship,setShip]=useState({name:"John Doe",phone:"+1 234 567 8900",address:"123 Main Street",city:"New York, NY",zip:"10001"});const[dk,setDk]=useState("std");
 useEffect(()=>{try{localStorage.setItem("cart",JSON.stringify(cart));}catch(e){}},[cart]);
 const[admin,setAdmin]=useState(()=>!!TOKEN());const[,tk]=useState(0);useEffect(()=>{api("GET","/my-orders").then(setOrders).catch(()=>{})},[h]);
 const add=(p,q,silent)=>{setCart(c=>c.some(x=>x.id===p.id)?c.map(x=>x.id===p.id?{...x,q:x.q+q}:x):[...c,{id:p.id,q}]);if(!silent){setToast(p.n+" added to cart");setTimeout(()=>setToast(""),1800)}};
 const place=async method=>{try{const o=await api("POST","/orders",{items:cart,delivery:dk,method,shipping:ship});setOrders(l=>[o,...l]);setLast(o);setCart([]);api("GET","/products").then(l=>{P.splice(0,P.length,...l);tk(x=>x+1)}).catch(()=>{});location.hash="confirmation"}catch(e){setToast(e.message);setTimeout(()=>setToast(""),3000)}};
 const n=cart.reduce((s,c)=>s+c.q,0);const[pg,arg]=h.split("-");
 const nav=[["home","Home"],["categories","Categories"],["shop","Shop"],["orders","Orders"],["dashboard","Account"]];
 const V={categories:html`<${Categories}/>`,shop:html`<${Shop} add=${add}/>`,product:html`<${Product} id=${arg||4} add=${add} key=${arg}/>`,cart:html`<${Cart} cart=${cart} setCart=${setCart}/>`,checkout:html`<${Checkout} cart=${cart} ship=${ship} setShip=${setShip} dk=${dk} setDk=${setDk}/>`,payment:html`<${Payment} cart=${cart} dk=${dk} place=${place}/>`,confirmation:html`<${Confirmation} last=${last}/>`,orders:html`<${Orders} orders=${orders}/>`,dashboard:html`<${Dashboard} orders=${orders}/>`};
 if(pg==="admin")return html`<${Admin} route=${h.slice(6)||"login"} admin=${admin} setAdmin=${setAdmin} tick=${()=>tk(x=>x+1)}/>`;
 return html`<div><header><div class="container nav"><a class="logo" href="#home">ShopSphere</a>
 <form class="search" onSubmit=${e=>{e.preventDefault();location.hash="shop"}}><input aria-label="Search" placeholder="Search products"/><button aria-label="Search">🔍</button></form>
 <nav class="navlinks">${nav.map(([k,l])=>html`<a key=${k} href=${"#"+k} class=${pg===k?"on":""}>${l}</a>`)}</nav>
 <a class="cartbtn" href="#cart">🛒 Cart (${n})</a></div></header>
 <main>${V[pg]||html`<${Home} add=${add}/>`}</main><footer>© 2026 ShopSphere · <a href="#admin-login" style=${{textDecoration:"underline"}}>Admin</a></footer>${toast&&html`<div class="toast" role="status">${toast}</div>`}</div>`}

/* ===== STAGE 3: ADMIN ===== */
const AN=[["dashboard","Dashboard"],["products","Products"],["orders","Orders"],["settings","Settings"]];
const stk=p=>p.s??50;
const StockPill=({p})=>{const s=stk(p);return html`<span class=${"pill "+(s===0?"out":s<20?"":"delivered")}>${s===0?"Out of stock":s<20?"Low stock":"In stock"}</span>`};

function AdminLogin({setAdmin}){
 const[e,setE]=useState("");const[w,setW]=useState("");const[err,setErr]=useState("");
 const go=async ev=>{ev.preventDefault();try{const r=await api("POST","/auth/login",{email:e,password:w});localStorage.setItem("tok",r.token);setAdmin(true);location.hash="admin-dashboard"}catch(x){setErr(x.message)}};
 return html`<div class="alogin"><form class="panel" onSubmit=${go}><div class="tick" style=${{background:"var(--gold)"}} aria-hidden="true">🛍</div><h2 style=${{textAlign:"center",marginBottom:4}}>Admin login</h2><p class="note" style=${{textAlign:"center"}}>Enter your credentials</p>
 <label class="fld">Email address<input type="email" required value=${e} onInput=${x=>setE(x.target.value)}/></label><label class="fld">Password<input type="password" required value=${w} onInput=${x=>setW(x.target.value)}/></label>
 ${err&&html`<p class="err" role="alert">${err}</p>`}<button class="btn block">Log in</button><p class="note" style=${{textAlign:"center"}}>Demo: admin@shopsphere.com / admin123</p><p style=${{textAlign:"center"}}><a class="link" href="#home">Back to store</a></p></form></div>`}

function Admin({route,admin,setAdmin,tick}){
 const[toast,setToast]=useState("");const say=m=>{setToast(m);setTimeout(()=>setToast(""),1800)};const[all,setAll]=useState([]);useEffect(()=>{if(admin)api("GET","/orders").then(setAll).catch(()=>{try{localStorage.removeItem("tok")}catch(e){}setAdmin(false)})},[admin,route]);
 if(route==="login"||!admin)return html`<${AdminLogin} setAdmin=${setAdmin}/>`;
 const[pg,id]=route.split("-");
 const body=pg==="products"?html`<${AProducts} tick=${tick} say=${say}/>`:pg==="product"?html`<${AForm} id=${id} tick=${tick} key=${id}/>`:pg==="orders"?html`<${AOrders} orders=${all} setOrd=${setAll} say=${say}/>`:pg==="settings"?html`<${ASettings} say=${say}/>`:html`<${ADash} orders=${all}/>`;
 return html`<div class="adm"><aside class="aside"><div class="logo">ShopSphere Admin</div>${AN.map(([k,l])=>html`<a key=${k} href=${"#admin-"+k} class=${(pg===k||(k==="products"&&pg==="product"))?"on":""}>${l}</a>`)}
 <a href="#home">View store</a><button class="link" style=${{color:"#d9a521",textAlign:"left",padding:"9px 12px"}} onClick=${()=>{try{localStorage.removeItem("tok")}catch(e){}setAdmin(false);location.hash="admin-login"}}>Log out</button></aside><main class="amain">${body}</main>${toast&&html`<div class="toast" role="status">${toast}</div>`}</div>`}

function ADash({orders}){
 const sales=orders.reduce((s,o)=>s+o.total,0);const pts=[30,45,38,60,52,78,90];
 return html`<div><h2>Dashboard</h2><div class="row c2 c4m" style=${{margin:"16px 0"}}>${[["💰",money(sales),"Total sales"],["🧾",orders.length,"Total orders"],["📦",P.length,"Products"],["👥","1,248","Customers"]].map(([i,v,l])=>html`<div class="stat" key=${l}><span>${i}</span><b>${v}</b><small>${l}</small></div>`)}</div>
 <div class="panel"><h3>Sales overview (this month)</h3><svg viewBox="0 0 300 100" style=${{width:"100%",height:160}} role="img" aria-label="Sales trend rising over the month"><polyline fill="none" stroke="var(--gold2)" stroke-width="3" points=${pts.map((v,i)=>(i*50)+","+(100-v)).join(" ")}/>${pts.map((v,i)=>html`<circle key=${i} cx=${i*50} cy=${100-v} r="3" fill="var(--gold)"/>`)}</svg></div>
 <div class="panel"><h3>Recent orders</h3><${OTable} list=${orders.slice(0,3)}/></div></div>`}
const OTable=({list,children})=>html`<div class="tw"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Amount</th><th>Status</th>${children&&html`<th>Action</th>`}</tr></thead><tbody>${list.map(o=>html`<tr key=${o.id}><td>#${o.id}</td><td>${o.date}</td><td>${money(o.total)}</td><td><${Pill} s=${o.status}/></td>${children&&html`<td>${children(o)}</td>`}</tr>`)}</tbody></table></div>`;

function AProducts({tick,say}){
 const[q,setQ]=useState("");const[sure,setSure]=useState(null);const l=P.filter(p=>p.n.toLowerCase().includes(q.toLowerCase()));
 const del=async id=>{if(sure!==id)return setSure(id);try{await api("DELETE","/products/"+id);P.splice(P.findIndex(p=>p.id===id),1);tick();setSure(null);say("Product deleted")}catch(x){say(x.message)}};
 return html`<div><div class="tools"><h2>Manage products</h2><a class="btn" href="#admin-product">Add product</a></div><input type="search" class="asearch" placeholder="Search products" aria-label="Search products" value=${q} onInput=${e=>setQ(e.target.value)}/>
 <div class="panel tw"><table class="tbl"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Status</th><th>Action</th></tr></thead><tbody>${l.map(p=>html`<tr key=${p.id}><td>${p.e} ${p.n}</td><td>${money(p.p)}</td><td>${stk(p)}</td><td><${StockPill} p=${p}/></td><td><a class="link" href=${"#admin-product-"+p.id}>Edit</a> <button class="link" style=${{color:"#c0392b"}} onClick=${()=>del(p.id)}>${sure===p.id?"Confirm delete":"Delete"}</button></td></tr>`)}</tbody></table>${!l.length&&html`<div class="empty">No products match. Clear the search or add a product.</div>`}</div></div>`}

function AForm({id,tick}){
 const ed=P.find(p=>p.id===+id);const[f,setF]=useState(ed?{n:ed.n,c:ed.c,p:ed.p,s:stk(ed),d:ed.d||"",e:ed.e}:{n:"",c:"Electronics",p:"",s:100,d:"",e:"📦"});const[err,setErr]=useState("");
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const save=async ev=>{ev.preventDefault();if(!f.n.trim())return setErr("Enter a product name.");if(!(+f.p>0))return setErr("Enter a price above 0.");const d={n:f.n.trim(),c:f.c,p:+f.p,s:Math.max(0,Math.floor(+f.s||0)),d:f.d,e:f.e};try{const u=ed?await api("PUT","/products/"+ed.id,d):await api("POST","/products",d);if(ed)Object.assign(ed,u);else P.push(u);tick();location.hash="admin-products"}catch(x){setErr(x.message)}};
 return html`<form class="panel" style=${{maxWidth:640}} onSubmit=${save}><h2 style=${{marginBottom:12}}>${ed?"Edit product":"Add product"}</h2>
 <label class="fld">Product name<input value=${f.n} onInput=${set("n")} placeholder="Wireless headphones"/></label>
 <div class="grid2"><label class="fld">Category<select style=${{width:"100%",marginTop:4}} value=${f.c} onChange=${set("c")}>${CATS.map(([c])=>html`<option key=${c}>${c}</option>`)}</select></label><label class="fld">Icon<select style=${{width:"100%",marginTop:4}} value=${f.e} onChange=${set("e")}>${["📦","🎧","📱","💻","⌚","👟","👜","📺","🪑","⚽","📚","🧸"].map(c=>html`<option key=${c}>${c}</option>`)}</select></label></div>
 <div class="grid2"><label class="fld">Price ($)<input type="number" step="0.01" min="0" value=${f.p} onInput=${set("p")}/></label><label class="fld">Stock<input type="number" min="0" value=${f.s} onInput=${set("s")}/></label></div>
 <label class="fld">Description<textarea rows="4" value=${f.d} onInput=${set("d")} style=${{width:"100%",marginTop:4,padding:10,border:"1px solid var(--line)",borderRadius:8,background:"var(--bg)",color:"var(--ink)",font:"inherit"}}/></label>
 ${err&&html`<p class="err" role="alert">${err}</p>`}<div style=${{display:"flex",gap:10,justifyContent:"flex-end"}}><a class="btn out" href="#admin-products">Cancel</a><button class="btn">Save product</button></div></form>`}

function AOrders({orders,setOrd,say}){
 const[f,setF]=useState("All");const l=orders.filter(o=>f==="All"||o.status===f);
 return html`<div><h2>Manage orders</h2><div class="tabs" role="tablist">${["All","Pending","Shipped","Delivered"].map(k=>html`<button key=${k} role="tab" class=${f===k?"on":""} onClick=${()=>setF(k)}>${k}</button>`)}</div>
 <div class="panel tw" style=${{marginTop:14}}>${l.length?html`<${OTable} list=${l}>${o=>html`<select aria-label=${"Status for "+o.id} value=${o.status} onChange=${async e=>{try{const u=await api("PATCH","/orders/"+o.id+"/status",{status:e.target.value});setOrd(l=>l.map(x=>x.id===u.id?u:x));say("Order #"+o.id+" marked "+u.status)}catch(x){say(x.message)}}}>${["Pending","Shipped","Delivered"].map(s=>html`<option key=${s}>${s}</option>`)}</select>`}</${OTable}>`:html`<div class="empty">No ${f.toLowerCase()} orders.</div>`}</div></div>`}

function ASettings({say}){
 const[s,setS]=useState({name:"",cur:"USD ($)",tz:"UTC+0"});
 useEffect(()=>{api("GET","/settings").then(setS).catch(()=>{})},[]);
 const save=async e=>{e.preventDefault();try{setS(await api("PUT","/settings",s));say("Settings saved")}catch(x){say(x.message)}};
 return html`<form class="panel" style=${{maxWidth:560}} onSubmit=${save}><h2 style=${{marginBottom:12}}>Site settings</h2><label class="fld">Site name<input value=${s.name} onInput=${e=>setS({...s,name:e.target.value})}/></label>
 <div class="grid2"><label class="fld">Currency<select style=${{width:"100%",marginTop:4}} value=${s.cur} onChange=${e=>setS({...s,cur:e.target.value})}>${["USD ($)","PKR (Rs)","EUR (€)","GBP (£)"].map(c=>html`<option key=${c}>${c}</option>`)}</select></label>
 <label class="fld">Time zone<select style=${{width:"100%",marginTop:4}} value=${s.tz} onChange=${e=>setS({...s,tz:e.target.value})}>${["UTC+0","UTC+5 (Pakistan)","UTC+1","UTC-5"].map(c=>html`<option key=${c}>${c}</option>`)}</select></label></div><button class="btn">Save changes</button></form>`}

api("GET","/products").then(l=>P.splice(0,P.length,...l)).catch(()=>{}).finally(()=>ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`));
