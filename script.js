const gridEl = document.getElementById("gallery-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const lightbox = document.getElementById("lightbox");
const lightboxMedia = document.getElementById("lightbox-media");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxYear = document.getElementById("lightbox-year");
const lightboxDesc = document.getElementById("lightbox-desc");
const lightboxClose = document.getElementById("lightbox-close");

document.getElementById("year").textContent = new Date().getFullYear();

let allWorks = [];

// 1. 加载作品数据
async function loadWorks() {
  try {
    const res = await fetch("./works.json");
    if (!res.ok) throw new Error("无法加载 works.json");
    allWorks = await res.json();
    renderGallery("all");
  } catch (err) {
    gridEl.innerHTML = `
      <p class="status-tip">
        未能读取 works.json。请通过本地服务器预览（如 VS Code 的 Live Server 插件，或在终端运行 <code>python -m http.server 8000</code>），不要直接双击打开 HTML 文件。
      </p>`;
    console.error(err);
  }
}

// 2. 渲染画廊网格
function renderGallery(filterType) {
  const list = filterType === "all"
    ? allWorks
    : allWorks.filter((item) => item.type === filterType);

  if (list.length === 0) {
    gridEl.innerHTML = `<p class="status-tip">该分类下暂无作品。</p>`;
    return;
  }

  gridEl.innerHTML = "";
  list.forEach((item) => {
    const card = document.createElement("article");
    card.className = "work-card";
    card.tabIndex = 0;

    const isVideo = item.type === "video";
    card.innerHTML = `
      <div class="work-thumb-wrap">
        <img class="work-thumb" src="${item.thumb}" alt="${item.title}" loading="lazy" />
        ${isVideo ? '<span class="video-badge" aria-label="视频作品"></span>' : ""}
      </div>
      <div class="work-info">
        <h3 class="work-title">${item.title}</h3>
        <span class="work-meta">${item.category || ""} · ${item.year || ""}</span>
      </div>
    `;

    card.addEventListener("click", () => openLightbox(item));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(item);
      }
    });

    gridEl.appendChild(card);
  });
}

// 3. 打开灯箱
function openLightbox(item) {
  lightboxMedia.innerHTML = "";

  if (item.type === "video") {
    if (item.embedUrl) {
      const iframe = document.createElement("iframe");
      iframe.className = "lightbox-video-frame";
      iframe.src = item.embedUrl;
      iframe.allowFullscreen = true;
      iframe.setAttribute("frameborder", "0");
      iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
      lightboxMedia.appendChild(iframe);
    } else if (item.videoSrc) {
      const video = document.createElement("video");
      video.src = item.videoSrc;
      video.controls = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      lightboxMedia.appendChild(video);
    }
  } else {
    const img = document.createElement("img");
    img.src = item.src || item.thumb;
    img.alt = item.title;
    lightboxMedia.appendChild(img);
  }

  lightboxTitle.textContent = item.title;
  lightboxYear.textContent = [item.category, item.year].filter(Boolean).join(" / ");
  lightboxDesc.textContent = item.desc || "";

  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

// 4. 关闭灯箱（清空媒体节点以确保视频立即停止发声）
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxMedia.innerHTML = "";
  document.body.style.overflow = "";
}

// 事件绑定
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    renderGallery(btn.dataset.filter);
  });
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox.classList.contains("open")) {
    closeLightbox();
  }
});

loadWorks();
