/* Hrmnx Shop storefront. Catalog and artists are loaded from the Hrmnx Supabase database. */
(() => {
  "use strict";
  const config = window.HRMNX_SHOP_CONFIG || {
    supabaseUrl: "https://bftgnubawqwvpbqkldpm.supabase.co",
    supabaseAnonKey: "sb_publishable_Uoky_Y8iSnzCu0wOa5_y-w_McGOJcJ4"
  };
  const $ = (id) => document.getElementById(id);
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = (value,currency="EUR") => value == null || value === "" ? "" : new Intl.NumberFormat(undefined,{style:"currency",currency}).format(Number(value));
  const client = window.supabase?.createClient(config.supabaseUrl,config.supabaseAnonKey);
  let products = [], artists = [];
  function artistHref(slug){return "artist.html?artist="+encodeURIComponent(slug);}
  function productHref(slug){return "product.html?product="+encodeURIComponent(slug);}
  function productCard(p){
    const image=p.image_url?'<img src="'+escapeHTML(p.image_url)+'" alt="'+escapeHTML(p.name)+'" loading="lazy">':'<div class="product-placeholder"><span>'+escapeHTML(p.artist_name||"HRMNX")+'</span><small>'+escapeHTML(p.format||"OFFICIAL EDITION")+'</small></div>';
    return '<article class="product-card"><a class="product-image" href="'+productHref(p.slug)+'">'+image+'<span class="product-kind">'+escapeHTML(p.format||"Physical edition")+'</span></a><div class="product-meta"><div><a href="'+productHref(p.slug)+'" class="product-name">'+escapeHTML(p.name)+'</a><a class="product-detail" href="'+artistHref(p.artist_slug)+'">'+escapeHTML(p.artist_name||"Hrmnx Artist")+'</a><p class="product-edition">'+escapeHTML(p.edition||"")+'</p></div><span class="product-price">'+(p.price!=null?escapeHTML(money(p.price,p.currency||"EUR")):'<small>COMING SOON</small>')+'</span></div><a class="product-action" href="'+productHref(p.slug)+'">View product <span>↗</span></a></article>';
  }
  function renderProducts(list){
    const grid=$("product-grid"),status=$("catalog-status"); if(!grid)return;
    if(!list.length){grid.innerHTML='<div class="empty-state"><strong>The collection is being prepared.</strong><p>New official products will appear here as soon as they are published.</p></div>';if(status)status.textContent="";return;}
    if(status)status.textContent="";
    grid.innerHTML=list.map(productCard).join("");
  }
  function renderArtists(){
    const grid=$("artist-grid");if(!grid)return;
    if(!artists.length){grid.innerHTML='<p class="empty-state">Artist shops are being prepared.</p>';return;}
    grid.innerHTML=artists.map(a=>{
      const image=a.banner_url||a.avatar_url;
      const count=products.filter(p=>p.artist_slug===a.slug).length;
      return '<a class="artist-card" href="'+artistHref(a.slug)+'">'+(image?'<img src="'+escapeHTML(image)+'" alt="" loading="lazy">':'<div class="artist-placeholder">'+escapeHTML(a.name)+'</div>')+'<span class="artist-card-shade"></span><span class="artist-card-info"><strong>'+escapeHTML(a.name)+'</strong><small>'+count+' '+(count===1?'PRODUCT':'PRODUCTS')+'</small></span><span class="artist-arrow">↗</span></a>';
    }).join("");
  }
  async function loadAds(){
    const wrap=$("shop-ads");if(!wrap||!client)return;
    try{
      const {data,error}=await client.from("shop_ads").select("id,title,image_url,link_url,placement").eq("is_active",true).in("placement",["homepage","both"]).order("sort_order",{ascending:true});
      if(error)throw error;
      if(!data?.length){wrap.innerHTML='<div class="ad-empty">Special releases, limited editions and artist announcements will be featured here.</div>';return;}
      wrap.innerHTML=data.map(ad=>'<a class="shop-ad" href="'+escapeHTML(ad.link_url)+'" aria-label="'+escapeHTML(ad.title)+'"><img src="'+escapeHTML(ad.image_url)+'" alt="'+escapeHTML(ad.title)+'" loading="lazy"><span class="ad-label">HRMNX SHOP / FEATURED</span></a>').join("");
    }catch(e){console.warn("Shop ads unavailable:",e);wrap.innerHTML="";}
  }
  async function load(){
    if(!client){$("catalog-status").textContent="The shop catalog is temporarily unavailable.";return;}
    try{
      const [a,p]=await Promise.all([
        client.from("artists").select("id,name,slug,avatar_url,banner_url").order("name"),
        client.from("shop_products").select("id,slug,name,artist_name,artist_slug,format,edition,description,price,currency,image_url,available,is_active,sort_order,release_date").eq("is_active",true).order("sort_order",{ascending:true})
      ]);
      if(a.error)throw a.error;if(p.error)throw p.error;
      artists=a.data||[];products=p.data||[];
      const heroArt=document.querySelector(".hero-art");
      const heroVisual=products.find(item=>item.image_url)?.image_url || artists.find(item=>item.banner_url)?.banner_url || artists.find(item=>item.avatar_url)?.avatar_url;
      if(heroArt&&heroVisual){
        const visual=document.createElement("img");
        visual.className="hero-product-visual";
        visual.src=heroVisual;
        visual.alt="";
        visual.loading="eager";
        heroArt.prepend(visual);
        heroArt.classList.add("has-product");
      }
      renderArtists();renderProducts(products);loadAds();
    }catch(e){console.error("Hrmnx Shop catalog error:",e);$("catalog-status").textContent="We couldn't load the collection. Please try again later.";}
  }
  $("shop-search")?.addEventListener("input",e=>{
    const q=e.target.value.trim().toLowerCase();
    const filtered=products.filter(p=>[p.name,p.artist_name,p.format,p.edition].some(v=>String(v||"").toLowerCase().includes(q)));
    renderProducts(filtered);
    $("new")?.scrollIntoView({behavior:"smooth",block:"start"});
  });
  const bag=JSON.parse(localStorage.getItem("hrmnx-shop-bag")||"[]");
  if($("bag-count"))$("bag-count").textContent=bag.reduce((n,x)=>n+(Number(x.quantity)||1),0);
  window.HrmnxShop={applyTheme(theme={}){const root=document.documentElement;const vars={backgroundColor:"--page",textColor:"--ink",accentColor:"--accent",panelColor:"--panel"};for(const [k,v] of Object.entries(vars))if(typeof theme[k]==="string")root.style.setProperty(v,theme[k]);}};
  load();
})();