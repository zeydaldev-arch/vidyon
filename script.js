"use strict";
const $=id=>document.getElementById(id);
const seedVideos=[
{id:1,title:"Yapay zekâ geleceği nasıl şekillendiriyor?",creator:"ZEYDRION LAB",category:"Teknoloji",views:"12,4 B görüntüleme",age:"2 gün önce",duration:"12:48",symbol:"✧"},
{id:2,title:"Oyun dünyasında yeni nesil grafik teknolojileri",creator:"PIXEL ARENA",category:"Oyun",views:"8,1 B görüntüleme",age:"5 gün önce",duration:"18:22",symbol:"▣"},
{id:3,title:"Uzayın derinliklerine yolculuk",creator:"BİLİM ROTASI",category:"Bilim",views:"24 B görüntüleme",age:"1 hafta önce",duration:"09:36",symbol:"✦"},
{id:4,title:"Sıfırdan yazılıma: İlk web sayfanı oluştur",creator:"KOD ATÖLYESİ",category:"Eğitim",views:"5,7 B görüntüleme",age:"3 gün önce",duration:"21:05",symbol:"</>"},
{id:5,title:"Dijital çağda yaratıcı tasarımın gücü",creator:"DESIGN NORTH",category:"Tasarım",views:"3,2 B görüntüleme",age:"6 gün önce",duration:"14:10",symbol:"◈"},
{id:6,title:"Yeni sesler, yeni dünyalar",creator:"FREKANS",category:"Müzik",views:"16 B görüntüleme",age:"1 gün önce",duration:"04:52",symbol:"♫"},
{id:7,title:"Bilgisayarını daha verimli kullan",creator:"KOD ATÖLYESİ",category:"Eğitim",views:"9,2 B görüntüleme",age:"4 gün önce",duration:"08:42",symbol:"⌘"},
{id:8,title:"Teknolojide yarının fikirleri",creator:"ZEYDRION LAB",category:"Teknoloji",views:"18 B görüntüleme",age:"1 hafta önce",duration:"15:20",symbol:"⌁"},
{id:9,title:"Bağımsız oyun geliştirmeye giriş",creator:"PIXEL ARENA",category:"Oyun",views:"6,5 B görüntüleme",age:"2 hafta önce",duration:"11:03",symbol:"◉"},
{id:10,title:"Dünyayı değiştiren bilimsel keşifler",creator:"BİLİM ROTASI",category:"Bilim",views:"31 B görüntüleme",age:"3 hafta önce",duration:"16:40",symbol:"◎"},
{id:11,title:"Bir fikri ürüne dönüştürmek",creator:"ZEYDRION LAB",category:"Diğer",views:"4,8 B görüntüleme",age:"4 gün önce",duration:"10:12",symbol:"◇"},
{id:12,title:"Tasarımda sade ve güçlü anlatım",creator:"DESIGN NORTH",category:"Tasarım",views:"7,1 B görüntüleme",age:"2 hafta önce",duration:"07:55",symbol:"▱"}
];
let videos=seedVideos.map(v=>({...v,comments:[]})),activeVideo=null,activeCategory="Tümü",localObjectUrl=null;
const readSet=key=>new Set(JSON.parse(localStorage.getItem(key)||"[]"));
const liked=readSet("vidyon-liked"),history=readSet("vidyon-history"),subscriptions=readSet("vidyon-subs");
const escapeHTML=value=>String(value).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
function saveSet(key,set){localStorage.setItem(key,JSON.stringify([...set]))}
function notify(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(window.vidyonToastTimer);window.vidyonToastTimer=setTimeout(()=>$("toast").classList.remove("show"),2300)}
function nav(){return document.querySelector(".nav-item.active")?.dataset.nav||"home"}
function titleFor(page){return({home:["Önerilen videolar","Senin için seçilen içerikler"],shorts:["Shorts","Kısa videolar"],subscriptions:["Aboneliklerin","Takip ettiğin kanallardan videolar"],history:["İzleme geçmişi","İzlediğin videolar"],playlists:["Oynatma listeleri","Kaydettiğin içerikler"],liked:["Beğendiğin videolar","Beğenilerini burada bulabilirsin"],myvideos:["Videolarım","Bu tarayıcıda eklediğin videolar"],trending:["Trendler","Öne çıkan içerikler"],music:["Müzik","Müzik kategorisindeki videolar"],gaming:["Oyun","Oyun kategorisindeki videolar"],learning:["Eğitim","Öğrenme içerikleri"]})[page]||["VİDYON","Videoları keşfet"])}
function render(){
 const page=nav(),query=$("searchInput").value.trim().toLocaleLowerCase("tr");
 let list=videos.filter(v=>(activeCategory==="Tümü"||v.category===activeCategory)&&(v.title+" "+v.creator+" "+v.category).toLocaleLowerCase("tr").includes(query));
 if(page==="liked")list=list.filter(v=>liked.has(v.id));
 if(page==="history")list=list.filter(v=>history.has(v.id));
 if(page==="subscriptions")list=list.filter(v=>subscriptions.has(v.creator));
 if(page==="myvideos")list=list.filter(v=>v.local===true);
 if(page==="trending")list=list.slice().reverse();
 if(page==="music")list=list.filter(v=>v.category==="Müzik");
 if(page==="gaming")list=list.filter(v=>v.category==="Oyun");
 if(page==="learning")list=list.filter(v=>v.category==="Eğitim");
 if(page==="playlists")list=list.filter(v=>liked.has(v.id));
 $("videoGrid").classList.toggle("hidden",page==="shorts");
 $("shortsGrid").classList.toggle("hidden",page!=="shorts");
 $("emptyState").classList.toggle("hidden",page==="shorts"||list.length>0);
 const [heading,sub]=titleFor(page);$("pageTitle").textContent=heading;$("pageSubtitle").textContent=sub;
 $("videoGrid").innerHTML=list.map(v=>'<article class="video-card" data-video-id="'+v.id+'" tabindex="0" role="button" aria-label="'+escapeHTML(v.title)+'"><div class="thumbnail"><span class="thumbnail-symbol">'+escapeHTML(v.symbol||"▶")+'</span><span class="video-duration">'+escapeHTML(v.duration||"Yeni")+'</span></div><div class="video-info"><div class="creator-avatar">'+escapeHTML(v.creator.charAt(0))+'</div><div class="video-copy"><h3>'+escapeHTML(v.title)+'</h3><p>'+escapeHTML(v.creator)+'</p><p>'+escapeHTML(v.views)+" · "+escapeHTML(v.age)+'</p></div></div></article>').join("");
 $("shortsGrid").innerHTML=videos.slice(0,8).map(v=>'<article class="short-card" data-video-id="'+v.id+'" tabindex="0"><span>▶</span><strong>'+escapeHTML(v.title)+'</strong></article>').join("");
 $("resultCount").textContent=page==="shorts"?"":list.length+" video";
}
function switchNav(page){document.querySelectorAll("[data-nav]").forEach(button=>button.classList.toggle("active",button.dataset.nav===page));activeCategory="Tümü";document.querySelectorAll(".category-chip").forEach(b=>b.classList.toggle("selected",b.dataset.category==="Tümü"));render()}
function showComments(){const list=activeVideo?.comments||[];$("commentList").innerHTML=list.length?list.map(comment=>'<div class="comment">'+escapeHTML(comment)+'</div>').join(""):'<p class="muted">Henüz yorum yok.</p>'}
function openVideo(id){
 activeVideo=videos.find(v=>String(v.id)===String(id));if(!activeVideo)return;
 history.add(activeVideo.id);saveSet("vidyon-history",history);
 $("playerTitle").textContent=activeVideo.title;$("playerMeta").textContent=activeVideo.views+" · "+activeVideo.age;
 $("playerCreator").textContent=activeVideo.creator;$("playerCreatorAvatar").textContent=activeVideo.creator.charAt(0);
 $("playerLike").textContent=liked.has(activeVideo.id)?"♥ Beğenildi":"♡ Beğen";
 $("subscribeButton").textContent=subscriptions.has(activeVideo.creator)?"Abone olundu":"Abone ol";
 $("playerFrame").replaceChildren();if(activeVideo.url){const player=document.createElement("video");player.src=activeVideo.url;player.controls=true;player.autoplay=true;$("playerFrame").append(player)}else{$("playerFrame").textContent="▶"}
 showComments();$("videoModal").showModal();
}
document.addEventListener("click",event=>{
 const card=event.target.closest("[data-video-id]");if(card){openVideo(card.dataset.videoId);return}
 const close=event.target.closest("[data-close]");if(close){$(close.dataset.close).close();return}
 const navButton=event.target.closest("[data-nav]");if(navButton){switchNav(navButton.dataset.nav);if(innerWidth<851)$("sidebar").classList.remove("open");return}
 const chip=event.target.closest("[data-category]");if(chip){activeCategory=chip.dataset.category;document.querySelectorAll(".category-chip").forEach(b=>b.classList.toggle("selected",b===chip));switchNav("home");activeCategory=chip.dataset.category;document.querySelectorAll(".category-chip").forEach(b=>b.classList.toggle("selected",b.dataset.category===activeCategory));render()}
});
document.addEventListener("keydown",event=>{const card=event.target.closest("[data-video-id]");if(card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();openVideo(card.dataset.videoId)}});
$("homeLogo").addEventListener("click",event=>{event.preventDefault();$("searchInput").value="";switchNav("home")});
$("searchForm").addEventListener("submit",event=>{event.preventDefault();switchNav("home");render()});
$("searchInput").addEventListener("input",()=>{if(nav()!=="home")switchNav("home");render()});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
function setTheme(theme){document.documentElement.dataset.theme=theme;localStorage.setItem("vidyon-theme",theme);$("themeToggle").textContent=theme==="light"?"☾":"☼";$("settingsTheme").value=theme}
$("themeToggle").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="light"?"dark":"light"));
$("playerLike").addEventListener("click",()=>{if(!activeVideo)return;liked.has(activeVideo.id)?liked.delete(activeVideo.id):liked.add(activeVideo.id);saveSet("vidyon-liked",liked);$("playerLike").textContent=liked.has(activeVideo.id)?"♥ Beğenildi":"♡ Beğen";render()});
$("subscribeButton").addEventListener("click",()=>{if(!activeVideo)return;subscriptions.has(activeVideo.creator)?subscriptions.delete(activeVideo.creator):subscriptions.add(activeVideo.creator);saveSet("vidyon-subs",subscriptions);$("subscribeButton").textContent=subscriptions.has(activeVideo.creator)?"Abone olundu":"Abone ol";notify("Abonelik tercihin kaydedildi.")});
$("commentForm").addEventListener("submit",event=>{event.preventDefault();const value=$("commentInput").value.trim();if(!value||!activeVideo)return;activeVideo.comments.push(value);$("commentInput").value="";showComments()});
$("shareVideo").addEventListener("click",()=>{if(!activeVideo)return;const shareUrl=location.href.split("#")[0]+"#video-"+activeVideo.id;if(navigator.clipboard?.writeText){navigator.clipboard.writeText(shareUrl).then(()=>notify("Video bağlantısı kopyalandı.")).catch(()=>notify(shareUrl))}else notify(shareUrl)});
$("uploadOpen").addEventListener("click",()=>$("uploadModal").showModal());
$("uploadForm").addEventListener("submit",event=>{
 event.preventDefault();const file=$("uploadFile").files[0];if(!file)return;
 if(localObjectUrl)URL.revokeObjectURL(localObjectUrl);localObjectUrl=URL.createObjectURL(file);
 videos.unshift({id:"local-"+Date.now(),title:$("uploadTitle").value.trim(),creator:$("uploadCreator").value.trim(),category:$("uploadCategory").value,views:"Yerel önizleme",age:"Şimdi",duration:"Yerel",symbol:"▶",url:localObjectUrl,comments:[],local:true});
 $("uploadForm").reset();$("uploadModal").close();$("searchInput").value="";switchNav("myvideos");notify("Video bu tarayıcıya önizleme olarak eklendi.");
});
$("accountButton").addEventListener("click",()=>{$("displayName").value=localStorage.getItem("vidyon-name")||"";$("accountModal").showModal()});
$("accountForm").addEventListener("submit",event=>{event.preventDefault();const name=$("displayName").value.trim();if(!name)return;localStorage.setItem("vidyon-name",name);$("accountButton").textContent=name.charAt(0).toLocaleUpperCase("tr");$("accountModal").close();notify("Profil adı kaydedildi.")});
$("logoutButton").addEventListener("click",()=>{localStorage.removeItem("vidyon-name");$("accountButton").textContent="Z";$("accountModal").close();notify("Bu cihazdaki görünen ad temizlendi.")});
$("settingsOpen").addEventListener("click",()=>{$("settingsTheme").value=document.documentElement.dataset.theme;$("autoplaySetting").checked=localStorage.getItem("vidyon-autoplay")==="true";$("notificationsSetting").checked=localStorage.getItem("vidyon-notifications")==="true";$("languageSetting").value=localStorage.getItem("vidyon-language")||"tr";$("settingsModal").showModal();if(innerWidth<851)$("sidebar").classList.remove("open")});
$("helpOpen").addEventListener("click",()=>$("helpModal").showModal());
$("settingsTheme").addEventListener("change",event=>setTheme(event.target.value));
$("autoplaySetting").addEventListener("change",event=>localStorage.setItem("vidyon-autoplay",event.target.checked));
$("notificationsSetting").addEventListener("change",event=>localStorage.setItem("vidyon-notifications",event.target.checked));
$("languageSetting").addEventListener("change",event=>{localStorage.setItem("vidyon-language",event.target.value);notify("Dil tercihi kaydedildi. Arayüz çevirisi sonraki sürümde.")});
$("clearHistorySetting").addEventListener("click",()=>{history.clear();localStorage.removeItem("vidyon-history");render();notify("İzleme geçmişi temizlendi.")});
["videoModal","uploadModal","accountModal","settingsModal","helpModal"].forEach(id=>$(id).addEventListener("click",event=>{if(event.target===$(id))$(id).close()}));
const savedName=localStorage.getItem("vidyon-name");if(savedName)$("accountButton").textContent=savedName.charAt(0).toLocaleUpperCase("tr");
setTheme(localStorage.getItem("vidyon-theme")||"dark");render();
