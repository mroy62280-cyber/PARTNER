import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const grid = document.querySelector("#product-grid");
const cartPanel = document.querySelector("#cart-panel");
const cart = new Map();
let products = [];

const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
function toast(message){const el=document.querySelector("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}

async function loadProducts(){
  try {
    const snap = await getDocs(collection(db,"products"));
    products = snap.docs.map(d=>({id:d.id,...d.data()})).filter(p=>p.active !== false);
    if (!products.length) throw new Error("No products seeded");
    renderProducts();
  } catch (error) {
    // Friendly local preview fallback; Firestore products appear once backend is seeded.
    products = [
      {id:"citrus-spark",name:"Citrus Spark",description:"Bright citrus notes with a crisp sparkling finish.",price:249,tone:"#d5a64f"},
      {id:"berry-blush",name:"Berry Blush",description:"A lively blend of berries and delicate bubbles.",price:279,tone:"#a65e66"},
      {id:"orchard-green",name:"Orchard Green",description:"Fresh apple and botanical-inspired flavour.",price:259,tone:"#7e9560"}
    ];
    renderProducts();
  }
}
function renderProducts(){
  grid.innerHTML = products.map(p=>`<article class="product-card">
    <div class="product-art"><div class="mini-bottle" style="--tone:${safe(p.tone||"#82965d")}"></div></div>
    <h3>${safe(p.name)}</h3><p>${safe(p.description||"Alcohol-free sparkling refreshment.")}</p>
    <div class="product-meta"><strong>${money(Number(p.price)||0)}</strong><button data-add="${safe(p.id)}">Add to cart</button></div>
  </article>`).join("");
  grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>add(b.dataset.add)));
}
function safe(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function add(id){const p=products.find(x=>x.id===id);if(!p)return;cart.set(id,{...p,qty:(cart.get(id)?.qty||0)+1});renderCart();toast("Added to your cart")}
function renderCart(){
  const lines=[...cart.values()];
  document.querySelector("#cart-count").textContent=lines.reduce((n,p)=>n+p.qty,0);
  document.querySelector("#cart-items").innerHTML=lines.length?lines.map(p=>`<div class="cart-line"><span>${safe(p.name)} × ${p.qty}<br>${money(p.price*p.qty)}</span><button data-remove="${safe(p.id)}">Remove</button></div>`).join(""):"<p>Your cart is empty.</p>";
  document.querySelector("#cart-total").textContent=money(lines.reduce((n,p)=>n+p.price*p.qty,0));
  document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart.delete(b.dataset.remove);renderCart()}));
}
document.querySelector("#cart-toggle").addEventListener("click",()=>{cartPanel.classList.add("open");cartPanel.setAttribute("aria-hidden","false")});
document.querySelector("#cart-close").addEventListener("click",()=>{cartPanel.classList.remove("open");cartPanel.setAttribute("aria-hidden","true")});
document.querySelector("#checkout").addEventListener("click",async()=>{
  const lines=[...cart.values()];
  if(!lines.length){toast("Your cart is empty");return}
  try{
    const order={items:lines.map(p=>({productId:p.id,name:p.name,quantity:p.qty,unitPrice:Number(p.price)})),
      total:lines.reduce((n,p)=>n+p.price*p.qty,0),status:"demo_pending",createdAt:serverTimestamp()};
    await addDoc(collection(db,"orders"),order);
    cart.clear();renderCart();toast("Demo order saved successfully");
  }catch(e){console.error(e);toast("Could not save order. Check Firebase setup.");}
});
loadProducts();
