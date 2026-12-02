(() => {"use strict";
const cfg={supabaseUrl:"https://bftgnubawqwvpbqkldpm.supabase.co",supabaseAnonKey:"sb_publishable_Uoky_Y8iSnzCu0wOa5_y-w_McGOJcJ4"};
const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey),target=document.getElementById("product-detail");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=(v,c="EUR")=>v==null?"":new Intl.NumberFormat(undefined,{style:"currency",currency:c}).format(Number(v));
const slug=new URLSearchParams(location.search).get("product");
const bag=JSON.parse(localStorage.getItem("hrmnx-shop-bag")||"[]");document.getElementById("bag-count").textContent=bag.reduce((n,x)=>n+(Number(x.quantity)||1),0);
async function load(){if(!slug){target.textContent="Product not found.";return;}
const {data:p,error}=await db.from("shop_products").select("*").eq("slug",slug).eq("is_active",true).maybeSingle();
if(error||!p){target.textContent="This product could not be found.";return;}
document.title=p.name+" | Hrmnx Shop";document.getElementById("crumb-title").textContent=p.name;
const artistUrl="artist.html?artist="+encodeURIComponent(p.artist_slug);
const image=p.image_url?'<img src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'">':'<div class="detail-placeholder">'+esc(p.artist_name||"HRMNX")+'</div>';
target.innerHTML='<div class="detail-gallery">'+image+'</div><section class="detail-info"><p class="eyebrow">OFFICIAL HRMNX PRODUCT</p><a class="detail-artist" href="'+artistUrl+'">'+esc(p.artist_name||"Hrmnx Artist")+'</a><h1>'+esc(p.name)+'</h1><p class="detail-edition">'+esc(p.edition||p.format||"Official edition")+'</p><div class="detail-price">'+esc(p.price!=null?money(p.price,p.currency||"EUR"):"Coming soon")+'</div><p class="detail-description">'+esc(p.description||"An official physical edition from Hrmnx Entertainment.")+'</p><div class="detail-stock">'+(p.available?"Available":"Availability to be confirmed")+'</div><button class="primary-link detail-buy" disabled>Checkout coming soon</button><p class="checkout-note">Secure checkout will be enabled once the fulfilment and payment API connection is confirmed.</p><a class="text-link" href="'+artistUrl+'">Explore more from '+esc(p.artist_name||"this artist")+' ↗</a></section>';
}load();})();