// ---------------------------------------------
// API bazası
// ---------------------------------------------
const API_BASE = "https://api.tvmaze.com";

// ---------------------------------------------
// Kömekçi funksiyalar
// ---------------------------------------------
function stripHtml(html) {
  if (!html) return "Təsvir yoxdur.";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

function getPosterUrl(show) {
  if (show.image && show.image.original) return show.image.original;
  if (show.image && show.image.medium) return show.image.medium;
  return "https://placehold.co/300x450/16181D/9CA3AF?text=No+Image";
}

// ---------------------------------------------
// MOVIE CARD yaratmaq (Bootstrap card, createElement ile)
// ---------------------------------------------
function createMovieCard(show) {
  // Bootstrap grid-inde her kart bir "col" iceresinde olmalidir
  const col = document.createElement("div");
  col.className = "col";

  const card = document.createElement("div");
  card.className = "card h-100 movie-card";
  card.addEventListener("click", () => {
    window.location.href = `details.html?id=${show.id}`;
  });

  const posterWrap = document.createElement("div");
  posterWrap.className = "position-relative movie-card__poster-wrap";

  const poster = document.createElement("img");
  poster.className = "card-img-top movie-card__poster";
  poster.src = getPosterUrl(show);
  poster.alt = show.name;

  const rating = document.createElement("span");
  rating.className = "badge movie-card__rating position-absolute top-0 end-0 m-2";
  rating.textContent = show.rating && show.rating.average ? `★ ${show.rating.average}` : "★ -";

  posterWrap.appendChild(poster);
  posterWrap.appendChild(rating);

  // --- Hover-da acilan panel ---
  const hoverPanel = document.createElement("div");
  hoverPanel.className = "movie-card__hover-panel";

  const controls = document.createElement("div");
  controls.className = "hover-controls";

  const playBtn = document.createElement("button");
  playBtn.className = "hover-btn hover-btn--play";
  playBtn.textContent = "▶";
  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    window.location.href = `details.html?id=${show.id}`;
  });

  const infoBtn = document.createElement("button");
  infoBtn.className = "hover-btn hover-btn--info";
  infoBtn.textContent = "i";
  infoBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    window.location.href = `details.html?id=${show.id}`;
  });

  controls.appendChild(playBtn);
  controls.appendChild(infoBtn);

  const hoverTitle = document.createElement("h3");
  hoverTitle.className = "hover-title";
  hoverTitle.textContent = show.name;

  const hoverMeta = document.createElement("p");
  hoverMeta.className = "hover-meta";
  const year = show.premiered ? show.premiered.slice(0, 4) : "";
  const genre = show.genres && show.genres.length ? show.genres[0] : "";
  const runtime = show.runtime ? `${show.runtime} dəq` : "";
  hoverMeta.textContent = [year, genre, runtime].filter(Boolean).join(" • ");

  const hoverDesc = document.createElement("p");
  hoverDesc.className = "hover-desc";
  hoverDesc.textContent = stripHtml(show.summary);

  hoverPanel.appendChild(controls);
  hoverPanel.appendChild(hoverTitle);
  hoverPanel.appendChild(hoverMeta);
  hoverPanel.appendChild(hoverDesc);

  card.appendChild(posterWrap);
  card.appendChild(hoverPanel);
  col.appendChild(card);

  return col;
}

// ---------------------------------------------
// GRID render
// ---------------------------------------------
function renderGrid(shows) {
  const grid = document.getElementById("moviesGrid");
  const loading = document.getElementById("loadingText");
  if (!grid) return;

  grid.innerHTML = "";

  if (!shows.length) {
    if (loading) {
      loading.textContent = "Nəticə tapılmadı.";
      loading.style.display = "block";
    }
    return;
  }

  if (loading) loading.style.display = "none";

  shows.forEach(show => {
    grid.appendChild(createMovieCard(show));
  });
}

// ---------------------------------------------
// SLIDER (Bootstrap Carousel — animasiyani ve avto-slide-i
// artiq Bootstrap-in oz JS-i idare edir, biz sadece
// carousel-item ve indicator-lari doldururuq)
// ---------------------------------------------
function renderSlider(shows) {
  const track = document.getElementById("sliderTrack");
  const dotsWrap = document.getElementById("sliderDots");
  if (!track) return;

  const slidesData = shows.slice(0, 5);

  track.innerHTML = "";
  dotsWrap.innerHTML = "";

  slidesData.forEach((show, index) => {
    // --- carousel-item ---
    const item = document.createElement("div");
    item.className = "carousel-item" + (index === 0 ? " active" : "");

    const slide = document.createElement("div");
    slide.className = "slide";
    slide.style.backgroundImage = `url(${getPosterUrl(show)})`;

    const overlay = document.createElement("div");
    overlay.className = "slide__overlay carousel-caption text-start";

    const title = document.createElement("h2");
    title.className = "slide__title";
    title.textContent = show.name;

    const meta = document.createElement("div");
    meta.className = "slide__meta";
    const genreText = show.genres && show.genres.length ? show.genres.join(" • ") : "";
    const ratingText = show.rating && show.rating.average ? `★ ${show.rating.average}` : "";
    meta.textContent = [ratingText, genreText, show.premiered ? show.premiered.slice(0, 4) : ""]
      .filter(Boolean)
      .join("   •   ");

    const desc = document.createElement("p");
    desc.className = "slide__desc";
    desc.textContent = stripHtml(show.summary);

    const btn = document.createElement("a");
    btn.className = "btn btn-danger slide__btn";
    btn.href = `details.html?id=${show.id}`;
    btn.textContent = "Ətraflı bax";

    overlay.appendChild(title);
    overlay.appendChild(meta);
    overlay.appendChild(desc);
    overlay.appendChild(btn);
    slide.appendChild(overlay);
    item.appendChild(slide);
    track.appendChild(item);

    // --- indicator düyməsi ---
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("data-bs-target", "#heroCarousel");
    dot.setAttribute("data-bs-slide-to", index);
    if (index === 0) {
      dot.className = "active";
      dot.setAttribute("aria-current", "true");
    }
    dotsWrap.appendChild(dot);
  });
}

// ---------------------------------------------
// SEARCH
// ---------------------------------------------
async function searchShows(query) {
  const grid = document.getElementById("moviesGrid");
  const loading = document.getElementById("loadingText");
  const sectionTitle = document.getElementById("sectionTitle");

  if (!grid) return;

  if (loading) {
    loading.style.display = "block";
    loading.textContent = "Axtarılır...";
  }

  try {
    const res = await fetch(`${API_BASE}/search/shows?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    const shows = data.map(item => item.show);

    if (sectionTitle) {
      sectionTitle.textContent = query ? `"${query}" üçün nəticələr` : "Bütün Şoular";
    }

    renderGrid(shows);
  } catch (err) {
    if (loading) loading.textContent = "Xəta baş verdi. Yenidən cəhd edin.";
    console.error(err);
  }
}

function initSearch() {
  const input = document.getElementById("searchInput");
  const btn = document.getElementById("searchBtn");
  if (!input || !btn) return;

  const doSearch = () => {
    const query = input.value.trim();
    if (query.length === 0) {
      initIndexPage();
      return;
    }
    searchShows(query);
  };

  btn.addEventListener("click", doSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doSearch();
  });
}

// ---------------------------------------------
// INDEX SƏHİFƏSİ
// ---------------------------------------------
async function initIndexPage() {
  const grid = document.getElementById("moviesGrid");
  if (!grid) return;

  const loading = document.getElementById("loadingText");
  const sectionTitle = document.getElementById("sectionTitle");
  if (sectionTitle) sectionTitle.textContent = "Bütün Şoular";
  if (loading) {
    loading.style.display = "block";
    loading.textContent = "Yüklənir...";
  }

  try {
    const res = await fetch(`${API_BASE}/shows`);
    const shows = await res.json();

    renderSlider(shows.filter(s => s.rating && s.rating.average).slice(0, 10));
    renderGrid(shows.slice(0, 40));
  } catch (err) {
    if (loading) loading.textContent = "Məlumatlar yüklənərkən xəta baş verdi.";
    console.error(err);
  }
}

// ---------------------------------------------
// DETAILS SƏHİFƏSİ
// ---------------------------------------------
function createEpisodeItem(ep) {
  const item = document.createElement("div");
  item.className = "episode-item list-group-item d-flex align-items-center";

  const num = document.createElement("div");
  num.className = "episode-item__num";
  num.textContent = `S${ep.season}E${ep.number}`;

  const name = document.createElement("div");
  name.className = "episode-item__name";
  name.textContent = ep.name;

  const date = document.createElement("div");
  date.className = "episode-item__date";
  date.textContent = ep.airdate || "";

  item.appendChild(num);
  item.appendChild(name);
  item.appendChild(date);

  return item;
}

async function initDetailsPage() {
  const container = document.getElementById("detailsContent");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    container.innerHTML = '<p class="loading">Show tapılmadı.</p>';
    return;
  }

  try {
    const [showRes, episodesRes] = await Promise.all([
      fetch(`${API_BASE}/shows/${id}`),
      fetch(`${API_BASE}/shows/${id}/episodes`)
    ]);

    const show = await showRes.json();
    const episodes = await episodesRes.json();

    document.title = `${show.name} | PrototypeFilm`;

    container.innerHTML = "";

    // --- poster sütunu ---
    const posterCol = document.createElement("div");
    posterCol.className = "col-md-4";

    const poster = document.createElement("img");
    poster.className = "details__poster img-fluid rounded";
    poster.src = getPosterUrl(show);
    poster.alt = show.name;

    posterCol.appendChild(poster);

    // --- info sütunu ---
    const infoCol = document.createElement("div");
    infoCol.className = "col-md-8";

    const title = document.createElement("h1");
    title.className = "details__title";
    title.textContent = show.name;

    const meta = document.createElement("div");
    meta.className = "details__meta d-flex flex-wrap gap-2";

    if (show.rating && show.rating.average) {
      const ratingTag = document.createElement("span");
      ratingTag.className = "badge tag tag--rating";
      ratingTag.textContent = `★ ${show.rating.average}`;
      meta.appendChild(ratingTag);
    }

    if (show.premiered) {
      const yearTag = document.createElement("span");
      yearTag.className = "badge tag";
      yearTag.textContent = show.premiered.slice(0, 4);
      meta.appendChild(yearTag);
    }

    if (show.status) {
      const statusTag = document.createElement("span");
      statusTag.className = "badge tag";
      statusTag.textContent = show.status;
      meta.appendChild(statusTag);
    }

    (show.genres || []).forEach(g => {
      const genreTag = document.createElement("span");
      genreTag.className = "badge tag";
      genreTag.textContent = g;
      meta.appendChild(genreTag);
    });

    const summary = document.createElement("p");
    summary.className = "details__summary mt-3";
    summary.textContent = stripHtml(show.summary);

    infoCol.appendChild(title);
    infoCol.appendChild(meta);
    infoCol.appendChild(summary);

    container.appendChild(posterCol);
    container.appendChild(infoCol);

    const episodesList = document.getElementById("episodesList");
    episodesList.innerHTML = "";

    if (episodes.length === 0) {
      episodesList.innerHTML = '<p class="loading">Bölüm məlumatı yoxdur.</p>';
    } else {
      episodes.forEach(ep => episodesList.appendChild(createEpisodeItem(ep)));
    }

  } catch (err) {
    container.innerHTML = '<p class="loading">Məlumat yüklənərkən xəta baş verdi.</p>';
    console.error(err);
  }
}

// ---------------------------------------------
// BAŞLANĞIC
// ---------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initSearch();

  if (document.getElementById("moviesGrid")) {
    initIndexPage();
  }

  if (document.getElementById("detailsContent")) {
    initDetailsPage();
  }
});