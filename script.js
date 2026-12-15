const demoVideos = [
  { id: 1, title: "Yapay zekâ geleceği nasıl şekillendiriyor?", creator: "ZEYDRION LAB", category: "Teknoloji", views: "12,4 B görüntüleme", age: "2 gün önce", duration: "12:48", symbol: "✧", comments: ["Gelecek gerçekten heyecan verici!"] },
  { id: 2, title: "Oyun dünyasında yeni nesil grafik teknolojileri", creator: "PIXEL ARENA", category: "Oyun", views: "8,1 B görüntüleme", age: "5 gün önce", duration: "18:22", symbol: "🎮", comments: [] },
  { id: 3, title: "Uzayın derinliklerine yolculuk", creator: "BİLİM ROTASI", category: "Bilim", views: "24 B görüntüleme", age: "1 hafta önce", duration: "09:36", symbol: "✦", comments: ["Harika anlatım."] },
  { id: 4, title: "Sıfırdan yazılıma: İlk web sayfanı oluştur", creator: "KOD ATÖLYESİ", category: "Eğitim", views: "5,7 B görüntüleme", age: "3 gün önce", duration: "21:05", symbol: "</>", comments: [] },
  { id: 5, title: "Dijital çağda yaratıcı tasarımın gücü", creator: "DESIGN NORTH", category: "Tasarım", views: "3,2 B görüntüleme", age: "6 gün önce", duration: "14:10", symbol: "◈", comments: [] },
  { id: 6, title: "Yeni sesler, yeni dünyalar", creator: "FREKANS", category: "Müzik", views: "16 B görüntüleme", age: "1 gün önce", duration: "04:52", symbol: "♫", comments: [] }
];

let videos = demoVideos.slice();
let selectedCategory = "Tümü";
let activeVideo = null;
let localVideoUrl = null;
let toastTimer = null;
const liked = new Set(JSON.parse(localStorage.getItem("vidyon-liked") || "[]"));
const history = new Set(JSON.parse(localStorage.getItem("vidyon-history") || "[]"));

const $ = (id) => document.getElementById(id);
const grid = $("videoGrid");

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function renderVideos() {
  const query = $("searchInput").value.trim().toLocaleLowerCase("tr");
  let list = videos.filter((video) => {
    const categoryMatch = selectedCategory === "Tümü" || video.category === selectedCategory;
    const queryMatch = (video.title + " " + video.creator + " " + video.category).toLocaleLowerCase("tr").includes(query);
    return categoryMatch && queryMatch;
  });
  const nav = document.querySelector(".nav-item.active")?.dataset.nav || "home";
  if (nav === "liked") list = list.filter((video) => liked.has(video.id));
  if (nav === "history") list = list.filter((video) => history.has(video.id));
  if (nav === "subscriptions") list = list.filter((video) => video.creator === "ZEYDRION LAB");
  if (nav === "trending") list = list.slice().reverse();

  grid.innerHTML = list.map((video) => {
    const avatar = escapeHtml(video.creator.slice(0, 1).toLocaleUpperCase("tr"));
    return '<article class="video-card" data-video-id="' + video.id + '" tabindex="0" role="button" aria-label="' + escapeHtml(video.title) + '">' +
      '<div class="thumbnail"><span class="thumb-symbol">' + escapeHtml(video.symbol || "▶") + '</span><span class="duration">' + escapeHtml(video.duration || "00:00") + '</span></div>' +
      '<div class="card-info"><div class="card-avatar">' + avatar + '</div><div class="card-copy"><h3>' + escapeHtml(video.title) + '</h3><p>' + escapeHtml(video.creator) + '</p><p class="card-meta">' + escapeHtml(video.views || "Yeni video") + ' · ' + escapeHtml(video.age || "Şimdi") + '</p></div></div></article>';
  }).join("");
  $("emptyState").classList.toggle("hidden", list.length > 0);
}

function openVideo(id) {
  activeVideo = videos.find((video) => video.id === Number(id));
  if (!activeVideo) return;
  history.add(activeVideo.id);
  localStorage.setItem("vidyon-history", JSON.stringify(Array.from(history)));
  $("playerCategory").textContent = activeVideo.category;
  $("playerTitle").textContent = activeVideo.title;
  $("playerMeta").textContent = (activeVideo.views || "Yeni video") + " · " + (activeVideo.age || "Şimdi");
  $("playerCreator").textContent = activeVideo.creator;
  $("playerCreatorAvatar").textContent = activeVideo.creator.slice(0, 1).toLocaleUpperCase("tr");
  $("playerLike").textContent = liked.has(activeVideo.id) ? "♥ Beğenildi" : "♡ Beğen";
  $("playerLike").classList.toggle("liked", liked.has(activeVideo.id));
  const frame = $("playerFrame");
  frame.innerHTML = '<div class="player-placeholder"><span>▶</span><p>Bu örnek içerik için gerçek video akışı henüz bağlı değil.</p></div>';
  if (activeVideo.objectUrl) {
    frame.innerHTML = "";
    const player = document.createElement("video");
    player.src = activeVideo.objectUrl;
    player.controls = true;
    player.autoplay = true;
    frame.appendChild(player);
  }
  renderComments();
  $("videoModal").showModal();
}

function renderComments() {
  const comments = activeVideo?.comments || [];
  $("commentList").innerHTML = comments.length ? comments.map((comment) => '<div class="comment-item">' + escapeHtml(comment) + '</div>').join("") : '<p class="muted">Henüz yorum yok. İlk yorumu sen yaz.</p>';
}

document.addEventListener("click", (event) => {
  const card = event.target.closest("[data-video-id]");
  if (card) openVideo(card.dataset.videoId);
  const close = event.target.closest("[data-close]");
  if (close) $(close.dataset.close).close();
  const category = event.target.closest("[data-category]");
  if (category) {
    selectedCategory = category.dataset.category;
    document.querySelectorAll(".category-chip").forEach((chip) => chip.classList.toggle("selected", chip === category));
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    document.querySelector('[data-nav="home"]').classList.add("active");
    renderVideos();
  }
  const nav = event.target.closest("[data-nav]");
  if (nav) {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item === nav));
    $("pageTitle").textContent = ({ home: "Keşfetmeye başla.", trending: "Öne çıkanlar.", subscriptions: "Kanalların.", history: "İzleme geçmişin.", liked: "Beğendiğin videolar." })[nav.dataset.nav];
    renderVideos();
    if (window.innerWidth <= 760) $("sidebar").classList.remove("open");
  }
});

grid.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-video-id]")) {
    event.preventDefault();
    openVideo(event.target.dataset.videoId);
  }
});

$("searchForm").addEventListener("submit", (event) => { event.preventDefault(); renderVideos(); });
$("searchInput").addEventListener("input", renderVideos);
$("resetFilters").addEventListener("click", () => {
  $("searchInput").value = "";
  selectedCategory = "Tümü";
  document.querySelectorAll(".category-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.category === "Tümü"));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.nav === "home"));
  renderVideos();
});
$("playerLike").addEventListener("click", () => {
  if (!activeVideo) return;
  if (liked.has(activeVideo.id)) liked.delete(activeVideo.id); else liked.add(activeVideo.id);
  localStorage.setItem("vidyon-liked", JSON.stringify(Array.from(liked)));
  $("playerLike").textContent = liked.has(activeVideo.id) ? "♥ Beğenildi" : "♡ Beğen";
  $("playerLike").classList.toggle("liked", liked.has(activeVideo.id));
  renderVideos();
});
$("commentForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!activeVideo) return;
  const value = $("commentInput").value.trim();
  if (!value) return;
  activeVideo.comments.push(value);
  $("commentInput").value = "";
  renderComments();
});
$("uploadOpen").addEventListener("click", () => $("uploadModal").showModal());
$("uploadFile").addEventListener("change", () => {
  const file = $("uploadFile").files[0];
  $("fileName").textContent = file ? file.name : "Video dosyası seç";
});
$("uploadForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const file = $("uploadFile").files[0];
  if (!file) return;
  if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
  localVideoUrl = URL.createObjectURL(file);
  const video = {
    id: Date.now(),
    title: $("uploadTitle").value.trim(),
    creator: $("uploadCreator").value.trim(),
    category: $("uploadCategory").value,
    views: "Yerel önizleme",
    age: "Şimdi",
    duration: "Yüklenen",
    symbol: "▶",
    comments: [],
    objectUrl: localVideoUrl
  };
  videos.unshift(video);
  $("uploadForm").reset();
  $("fileName").textContent = "Video dosyası seç";
  $("uploadModal").close();
  selectedCategory = "Tümü";
  document.querySelectorAll(".category-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.category === "Tümü"));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.nav === "home"));
  renderVideos();
  showToast("Video bu tarayıcıda önizlemeye eklendi.");
});
$("accountButton").addEventListener("click", () => {
  $("displayName").value = localStorage.getItem("vidyon-name") || "";
  $("accountModal").showModal();
});
$("accountForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("displayName").value.trim();
  if (!name) return;
  localStorage.setItem("vidyon-name", name);
  $("accountButton").textContent = name.slice(0, 1).toLocaleUpperCase("tr");
  $("accountModal").close();
  showToast("Profil adı bu tarayıcıya kaydedildi.");
});
$("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("vidyon-name");
  $("accountButton").textContent = "Z";
  $("displayName").value = "";
  $("accountModal").close();
  showToast("Yerel profil temizlendi.");
});
$("menuToggle").addEventListener("click", () => $("sidebar").classList.toggle("open"));
$("videoModal").addEventListener("click", (event) => {
  if (event.target === $("videoModal")) $("videoModal").close();
});
$("uploadModal").addEventListener("click", (event) => {
  if (event.target === $("uploadModal")) $("uploadModal").close();
});
$("accountModal").addEventListener("click", (event) => {
  if (event.target === $("accountModal")) $("accountModal").close();
});

const savedName = localStorage.getItem("vidyon-name");
if (savedName) $("accountButton").textContent = savedName.slice(0, 1).toLocaleUpperCase("tr");
renderVideos();


// Monochrome theme switch (dark by default, preference saved locally).
const themeToggle = $("themeToggle");
const savedTheme = localStorage.getItem("vidyon-theme") || "dark";
document.documentElement.dataset.theme = savedTheme;
themeToggle.textContent = savedTheme === "light" ? "☾" : "☼";
themeToggle.setAttribute("aria-label", savedTheme === "light" ? "Koyu temaya geç" : "Açık temaya geç");
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("vidyon-theme", nextTheme);
  themeToggle.textContent = nextTheme === "light" ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", nextTheme === "light" ? "Koyu temaya geç" : "Açık temaya geç");
});


// Settings: persist supported local preferences in this browser.
const settingsOpen = $("settingsOpen");
settingsOpen.addEventListener("click", () => {
  $("settingsTheme").value = document.documentElement.dataset.theme || "dark";
  $("autoplaySetting").checked = localStorage.getItem("vidyon-autoplay") === "true";
  $("notificationsSetting").checked = localStorage.getItem("vidyon-notifications") === "true";
  $("languageSetting").value = localStorage.getItem("vidyon-language") || "tr";
  $("settingsModal").showModal();
  if (window.innerWidth <= 760) $("sidebar").classList.remove("open");
});
$("settingsTheme").addEventListener("change", (event) => {
  const nextTheme = event.target.value;
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("vidyon-theme", nextTheme);
  themeToggle.textContent = nextTheme === "light" ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", nextTheme === "light" ? "Koyu temaya geç" : "Açık temaya geç");
});
$("autoplaySetting").addEventListener("change", (event) => localStorage.setItem("vidyon-autoplay", String(event.target.checked)));
$("notificationsSetting").addEventListener("change", (event) => localStorage.setItem("vidyon-notifications", String(event.target.checked)));
$("languageSetting").addEventListener("change", (event) => {
  localStorage.setItem("vidyon-language", event.target.value);
  showToast(event.target.value === "tr" ? "Dil tercihi Türkçe olarak kaydedildi." : "English preference saved. Translation will be added in a future update.");
});
$("clearHistorySetting").addEventListener("click", () => {
  history.clear();
  localStorage.removeItem("vidyon-history");
  renderVideos();
  showToast("İzleme geçmişi bu tarayıcıdan temizlendi.");
});
$("settingsModal").addEventListener("click", (event) => {
  if (event.target === $("settingsModal")) $("settingsModal").close();
});
