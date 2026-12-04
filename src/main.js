// ============================================================ Ahmad Farhan — main.js
// Vanilla, modul ES. Setiap fitur kecil & mandiri; tidak ada dependensi.

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// ============================================================ Boot intro
const boot = document.getElementById("boot");
const bootCount = document.getElementById("bootCount");
if (boot && !reduced) {
  let n = 0;
  const tick = () => {
    n = Math.min(100, n + Math.ceil(Math.random() * 7 + 2));
    bootCount.textContent = String(n).padStart(2, "0");
    if (n < 100) requestAnimationFrame(tick);
    else {
      setTimeout(() => boot.classList.add("is-done"), 260);
      setTimeout(() => boot.remove(), 900);
    }
  };
  requestAnimationFrame(tick);
} else if (boot) {
  boot.remove();
}

// ============================================================ Lenis smooth scroll (dinamis, optional)
let lenis = null;
async function initLenis() {
  if (reduced) return;
  try {
    const mod = await import("lenis");
    const Lenis = mod.default || mod.Lenis;
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  } catch (e) {
    // Lenis tidak kritis; fallback ke scroll native.
    console.warn("Lenis gagal dimuat, pakai scroll native.", e);
  }
}
initLenis();

// ============================================================ Header scroll state + progress bar
const head = document.getElementById("head");
const progressBar = document.getElementById("progressBar");
function onScroll() {
  const y = window.scrollY;
  if (head) head.classList.toggle("is-scrolled", y > 24);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  const pct = h > 0 ? (y / h) * 100 : 0;
  if (progressBar) progressBar.style.width = pct + "%";
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ============================================================ Scrollspy active nav
const navLinks = Array.from(document.querySelectorAll(".nav__link"));
const sectionMap = new Map();
navLinks.forEach((a) => {
  const id = a.getAttribute("href");
  if (id && id.startsWith("#") && id.length > 1) {
    const sec = document.querySelector(id);
    if (sec) sectionMap.set(sec, a);
  }
});
if (sectionMap.size) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const link = sectionMap.get(e.target);
        if (!link) return;
        if (e.isIntersecting) {
          navLinks.forEach((l) => {
            l.classList.remove("is-active");
            l.removeAttribute("aria-current");
          });
          link.classList.add("is-active");
          link.setAttribute("aria-current", "location");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );
  sectionMap.forEach((_, sec) => spy.observe(sec));
}

// ============================================================ Spotlight cursor
const spotlight = document.getElementById("spotlight");
if (spotlight && finePointer && !reduced) {
  let mx = 50, my = 50;
  let tx = 50, ty = 50;
  window.addEventListener("mousemove", (e) => {
    tx = (e.clientX / window.innerWidth) * 100;
    ty = (e.clientY / window.innerHeight) * 100;
    spotlight.classList.add("is-on");
  });
  window.addEventListener("mouseleave", () => spotlight.classList.remove("is-on"));
  function loop() {
    mx += (tx - mx) * 0.08;
    my += (ty - my) * 0.08;
    spotlight.style.setProperty("--mx", mx + "%");
    spotlight.style.setProperty("--my", my + "%");
    requestAnimationFrame(loop);
  }
  loop();
}

// ============================================================ Hero field canvas (partikel)
const field = document.getElementById("field");
if (field) {
  const ctx = field.getContext("2d");
  let w = 0, h = 0, dpr = 1;
  const pts = [];
  const N = reduced ? 0 : (window.innerWidth < 768 ? 40 : 90);
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = field.clientWidth;
    h = field.clientHeight;
    field.width = w * dpr;
    field.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function initPts() {
    pts.length = 0;
    for (let i = 0; i < N; i++) {
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.6 + 0.6,
        a: Math.random() * 0.6 + 0.2,
      });
    }
  }
  resize();
  initPts();
  window.addEventListener("resize", () => {
    resize();
    initPts();
  });

  let mx = w / 2, my = h / 2;
  window.addEventListener("mousemove", (e) => {
    const r = field.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);
    // garis koneksi
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      // tarikan ringan ke kursor
      const dx = mx - p.x, dy = my - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 140) {
        p.x += dx * 0.0008;
        p.y += dy * 0.0008;
      }
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 110) {
          ctx.strokeStyle = `rgba(255,106,61,${0.12 * (1 - d / 110)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      ctx.fillStyle = `rgba(244,241,234,${p.a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  if (N > 0) requestAnimationFrame(draw);
}

// ============================================================ Reveal on scroll
const revealEls = document.querySelectorAll("[data-reveal]");
if (revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -80px 0px", threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));
}

// Hero title rise (staggered)
const words = document.querySelectorAll(".display__word");
words.forEach((w, i) => {
  if (reduced) {
    w.classList.add("is-in");
    w.style.animationDelay = "0ms";
  } else {
    w.style.animationDelay = 120 + i * 140 + "ms";
    // trigger after boot-ish delay
    setTimeout(() => w.classList.add("is-in"), 80);
  }
});

// Count-up
// ============================================================ Live GitHub stats (cached)
async function loadGitHubStats() {
  const cacheKey = "gh-stats-h4nzy10";
  const ttl = 60 * 60 * 1000;
  let data = null;
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
    if (cached && Date.now() - cached.t < ttl) data = cached.d;
  } catch {}
  if (!data) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch("https://api.github.com/users/h4nzy10", { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const j = await res.json();
        data = { repos: j.public_repos ?? 17 };
        sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d: data }));
      }
    } catch {}
  }
  if (data?.repos) {
    document.querySelectorAll('[data-count="17"]').forEach((el) => {
      el.dataset.count = String(data.repos);
      el.textContent = reduced ? data.repos : el.textContent;
    });
  }
}
loadGitHubStats();

const counters = document.querySelectorAll("[data-count]");
const countIO = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      if (reduced) {
        el.textContent = target;
        countIO.unobserve(el);
        continue;
      }
      const dur = 900;
      const start = performance.now();
      function step(t) {
        const k = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * eased);
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      countIO.unobserve(el);
    }
  },
  { threshold: 0.6 }
);
counters.forEach((c) => countIO.observe(c));

// ============================================================ Magnetic buttons
if (finePointer && !reduced) {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    let rect;
    el.addEventListener("mouseenter", () => (rect = el.getBoundingClientRect()));
    el.addEventListener("mousemove", (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
      rect = null;
    });
  });

  // 3D tilt portrait
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

// ============================================================ Stack chips
const chips = document.querySelectorAll(".chip");
const stackUses = document.getElementById("stackUses");
const stackHint = document.getElementById("stackHint");
const projectMeta = {
  tokped: { name: "TokpedClone", tag: "Web · Next.js" },
  jatiluxe: { name: "Jatiluxe", tag: "Mobile · Flutter" },
  siswa: { name: "CRUD Data Siswa", tag: "Web · Supabase" },
  depok: { name: "Profil Kota Depok", tag: "Web · HTML" },
  blogger: { name: "BloggerGo", tag: "Mobile · Dart" },
  login: { name: "sistem-login-crud", tag: "CLI · Python" },
};
let activeChip = null;
// roving tabindex
chips.forEach((c, i) => {
  c.setAttribute("tabindex", i === 0 ? "0" : "-1");
});
let chipIndex = 0;
function focusChip(i) {
  chipIndex = (i + chips.length) % chips.length;
  chips.forEach((c, idx) => c.setAttribute("tabindex", idx === chipIndex ? "0" : "-1"));
  chips[chipIndex].focus();
}
chips.forEach((chip, i) => {
  chip.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      focusChip(i + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      focusChip(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusChip(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusChip(chips.length - 1);
    } else if (e.key === "Escape") {
      chips.forEach((c) => c.classList.remove("is-on", "is-dim"));
      // clear cross-highlight
      document.querySelectorAll(".card").forEach((c) => c.classList.remove("is-related", "is-dimmed"));
    }
  });
});

// cross-highlight cards on chip hover/activation
function highlightCardsFor(chip) {
  const projects = (chip.dataset.projects || "").split(/\s+/).filter(Boolean);
  document.querySelectorAll(".card").forEach((card) => {
    const pid = card.dataset.project;
    if (projects.length === 0) {
      card.classList.remove("is-related", "is-dimmed");
      return;
    }
    if (projects.includes(pid)) {
      card.classList.add("is-related");
      card.classList.remove("is-dimmed");
    } else {
      card.classList.add("is-dimmed");
      card.classList.remove("is-related");
    }
  });
}
function clearCardHighlight() {
  document.querySelectorAll(".card").forEach((c) => c.classList.remove("is-related", "is-dimmed"));
}
chips.forEach((chip) => {
  chip.addEventListener("mouseenter", () => highlightCardsFor(chip));
  chip.addEventListener("mouseleave", clearCardHighlight);
  chip.addEventListener("focus", () => highlightCardsFor(chip));
  chip.addEventListener("blur", clearCardHighlight);
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const same = activeChip === chip;
    chips.forEach((c) => {
      c.classList.remove("is-on", "is-dim");
      c.setAttribute("aria-pressed", "false");
    });
    if (same) {
      activeChip = null;
      if (stackHint) stackHint.textContent = "Pilih teknologi di samping.";
      if (stackUses)
        stackUses.innerHTML =
          '<p class="stack__empty">Teknologi yang saya pakai tersebar di 17 repo publik. Pilih salah satu untuk melihat kaitannya dengan karya unggulan.</p>';
      return;
    }
    activeChip = chip;
    chip.classList.add("is-on");
    chip.setAttribute("aria-pressed", "true");
    chips.forEach((c) => {
      if (c !== chip) c.classList.add("is-dim");
    });
    const projects = (chip.dataset.projects || "").split(/\s+/).filter(Boolean);
    if (stackHint) stackHint.textContent = chip.textContent + " — dipakai di";
    if (stackUses) {
      if (projects.length === 0) {
        stackUses.innerHTML =
          '<p class="stack__empty">Belum dipakai di karya unggulan, tapi ada di repo lain (lihat GitHub).</p>';
      } else {
        stackUses.innerHTML = projects
          .map((p) => {
            const m = projectMeta[p];
            if (!m) return "";
            return `<a class="stack__use" href="#work" data-jump="${p}"><span>${m.tag}</span>${m.name}</a>`;
          })
          .join("");
        stackUses.querySelectorAll("[data-jump]").forEach((a) => {
          a.addEventListener("click", (ev) => {
            ev.preventDefault();
            const card = document.querySelector(`[data-project="${a.dataset.jump}"]`);
            if (card) {
              card.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
              card.classList.add("is-flashed");
              setTimeout(() => card.classList.remove("is-flashed"), 1200);
            }
          });
        });
      }
    }
  });
});

// ============================================================ Card pointer-follow glow
const cardsAll = document.querySelectorAll("#workGrid .card");
if (finePointer && !reduced) {
  cardsAll.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--gx", x + "%");
      card.style.setProperty("--gy", y + "%");
    });
  });
}

// ============================================================ Filter karya
const filters = document.querySelectorAll(".filter");
const cards = document.querySelectorAll("#workGrid .card");
const filterCount = document.getElementById("filterCount");
const gridEmpty = document.getElementById("gridEmpty");
filters.forEach((f) => {
  f.addEventListener("click", () => {
    const val = f.dataset.filter;
    filters.forEach((x) => {
      x.classList.toggle("is-active", x === f);
      x.setAttribute("aria-pressed", String(x === f));
    });

    // FLIP
    const firstRects = new Map();
    cards.forEach((c) => {
      firstRects.set(c, c.getBoundingClientRect());
    });

    let shown = 0;
    cards.forEach((c) => {
      const tags = (c.dataset.tags || "").split(/\s+/);
      const show = val === "all" || tags.includes(val);
      c.hidden = !show;
      if (show) shown++;
    });
    if (filterCount) filterCount.textContent = shown + " karya";
    if (gridEmpty) gridEmpty.hidden = shown !== 0;

    if (reduced) return;
    cards.forEach((c) => {
      if (c.hidden) return;
      const first = firstRects.get(c);
      const last = c.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      if (dx === 0 && dy === 0) return;
      c.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.6 },
          { transform: "translate(0,0)", opacity: 1 },
        ],
        { duration: 360, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
      );
    });
  });
});
if (gridEmpty) {
  gridEmpty.querySelector("[data-filter='all']")?.addEventListener("click", () => {
    document.querySelector('.filter[data-filter="all"]')?.click();
  });
}

// ============================================================ Project dialog data
const projectData = {
  tokped: {
    kicker: "01 · Web",
    title: "TokpedClone",
    meta: ["Next.js 16", "React 19", "Tailwind CSS 4", "Vercel"],
    body: [
      "Halaman perusahaan Tokopedia dibangun ulang dari nol: hero dengan pencarian, cerita misi, dan deretan angka bisnis. Layout dan tipografi dimodifikasi, bukan sekadar copy.",
      "Ini proyek latihan frontend yang paling dekat dengan desain produksi — validasi bahwa saya bisa mereplikasi halaman nyata dengan akurasi tinggi.",
    ],
    links: [
      { label: "Buka demo", href: "https://tokpedclone.vercel.app" },
      { label: "Repo", href: "https://github.com/h4nzy10/tokpedclone" },
    ],
  },
  jatiluxe: {
    kicker: "02 · Mobile",
    title: "Jatiluxe",
    meta: ["Flutter", "Dart", "Node.js", "http"],
    body: [
      "Aplikasi e-commerce untuk UMKM furnitur kayu: katalog, keranjang, dan alur pemesanan. Dibangun dengan Flutter, dengan API Node terpisah di repo jatiluxe-api.",
      "Status: demo aplikasi ada, tapi API backend saat ini offline. Ini catatan jujur — bukan proyek yang siap dipakai.",
    ],
    links: [
      { label: "Repo aplikasi", href: "https://github.com/h4nzy10/jatiluxe-app" },
      { label: "Repo API", href: "https://github.com/h4nzy10/jatiluxe-api" },
    ],
  },
  siswa: {
    kicker: "03 · Web",
    title: "CRUD Data Siswa",
    meta: ["Next.js 16", "TypeScript", "Supabase", "Tailwind CSS 4"],
    body: [
      "Aplikasi CRUD data siswa dengan autentikasi dan sesi server lewat Supabase. Ini proyek pertama saya yang memakai TypeScript dan backend sungguhan.",
      "Fokus: validasi form, state loading, dan pemisahan antara server component dan client component.",
    ],
    links: [{ label: "Repo", href: "https://github.com/h4nzy10/CRUD_DATA_SISWA" }],
  },
  depok: {
    kicker: "04 · Web",
    title: "Profil Kota Depok",
    meta: ["HTML", "CSS", "GitHub Pages"],
    body: [
      "Proyek publik pertama: sejarah, geografi, dan pemerintahan Kota Depok. Satu halaman statis, tanpa framework.",
      "Nilai sentimentalnya tinggi — ini titik awal. Tampilannya sederhana, dan saya biarkan begitu sebagai pengingat.",
    ],
    links: [{ label: "Buka situs", href: "https://h4nzy10.github.io/profil-kota-depok/" }],
  },
  blogger: {
    kicker: "05 · Mobile",
    title: "BloggerGo",
    meta: ["Dart", "Database layer", "CLI"],
    body: [
      "Aplikasi catatan dengan klien Dart dan lapisan database dalam satu repo. Kecil, tapi ini tempat saya belajar memisahkan UI dari penyimpanan.",
    ],
    links: [{ label: "Repo", href: "https://github.com/h4nzy10/BloggerGo" }],
  },
  login: {
    kicker: "06 · CLI",
    title: "sistem-login-crud",
    meta: ["Python", "Terminal", "CRUD"],
    body: [
      "Alur login berbasis CRUD yang berjalan di terminal, ditulis dengan Python. Tidak ada UI, hanya logika dan struktur data.",
      "Proyek ini mengajarkan saya bahwa sebelum membangun tampilan, model data harus benar dulu.",
    ],
    links: [{ label: "Repo", href: "https://github.com/h4nzy10/sistem-login-crud" }],
  },
};

const dialog = document.getElementById("projectDialog");
const dlgContent = document.getElementById("dlgContent");
const projectKeys = Object.keys(projectData);
let currentProjectIndex = 0;
let lastTrigger = null;

function renderProject(key) {
  const d = projectData[key];
  if (!d) return;
  currentProjectIndex = projectKeys.indexOf(key);
  dlgContent.innerHTML = `
    <p class="dlg__kicker">${d.kicker}</p>
    <h3 id="dlgTitle">${d.title}</h3>
    <div class="dlg__meta">${d.meta.map((m) => `<span>${m}</span>`).join("")}</div>
    ${d.body.map((p) => `<p>${p}</p>`).join("")}
    <div class="dlg__actions">
      ${d.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.label} <span aria-hidden="true">↗</span></a>`).join("")}
      <button class="copybtn" type="button" data-copy="${d.links[0]?.href || ""}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10" stroke-linecap="round"/></svg>
        Salin tautan
      </button>
    </div>
  `;
  // bind copy
  dlgContent.querySelectorAll("[data-copy]").forEach((b) => {
    b.addEventListener("click", () => copyText(b.dataset.copy, b));
  });
}

document.querySelectorAll("[data-open]").forEach((btn) => {
  btn.addEventListener("click", () => {
    lastTrigger = btn;
    renderProject(btn.dataset.open);
    dialog.showModal();
  });
});
dialog?.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (e) => {
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
    dialog.close();
  }
});
dialog?.addEventListener("close", () => {
  if (lastTrigger) lastTrigger.focus();
});

function stepProject(dir) {
  const next = (currentProjectIndex + dir + projectKeys.length) % projectKeys.length;
  renderProject(projectKeys[next]);
}
dialog?.querySelector("[data-dlg-prev]")?.addEventListener("click", () => stepProject(-1));
dialog?.querySelector("[data-dlg-next]")?.addEventListener("click", () => stepProject(1));
dialog?.addEventListener("keydown", (e) => {
  if (!dialog.open) return;
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    stepProject(-1);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    stepProject(1);
  }
});
dialog?.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (e) => {
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
    dialog.close();
  }
});

// ============================================================ Command palette
const palette = document.getElementById("paletteDialog");
const paletteInput = document.getElementById("paletteInput");
const paletteList = document.getElementById("paletteList");
const paletteEmpty = document.getElementById("paletteEmpty");
const paletteOpen = document.getElementById("paletteOpen");

const paletteItems = [
  { label: "Beranda", meta: "Bagian", href: "#top" },
  { label: "Tentang", meta: "Bagian", href: "#about" },
  { label: "Stack", meta: "Bagian", href: "#stack" },
  { label: "Karya", meta: "Bagian", href: "#work" },
  { label: "Kontak", meta: "Bagian", href: "#contact" },
  { label: "TokpedClone", meta: "Proyek · Live", href: "https://tokpedclone.vercel.app" },
  { label: "Jatiluxe", meta: "Proyek · Repo", href: "https://github.com/h4nzy10/jatiluxe-app" },
  { label: "CRUD Data Siswa", meta: "Proyek · Repo", href: "https://github.com/h4nzy10/CRUD_DATA_SISWA" },
  { label: "Profil Kota Depok", meta: "Proyek · Live", href: "https://h4nzy10.github.io/profil-kota-depok/" },
  { label: "BloggerGo", meta: "Proyek · Repo", href: "https://github.com/h4nzy10/BloggerGo" },
  { label: "sistem-login-crud", meta: "Proyek · Repo", href: "https://github.com/h4nzy10/sistem-login-crud" },
  { label: "GitHub @h4nzy10", meta: "Tautan", href: "https://github.com/h4nzy10" },
  { label: "Kurangi animasi", meta: "Aksi", action: "motion" },
];

let paletteIndex = 0;
let paletteFiltered = [...paletteItems];

function fuzzyScore(needle, hay) {
  if (!needle) return 0;
  let score = 0;
  let hi = 0;
  let consecutive = 0;
  for (let i = 0; i < needle.length; i++) {
    const c = needle[i];
    const pos = hay.indexOf(c, hi);
    if (pos === -1) return -1;
    if (pos === hi) {
      consecutive++;
      score += 4 + consecutive;
    } else {
      consecutive = 0;
      score += 1;
      score -= Math.min(3, pos - hi);
    }
    hi = pos + 1;
  }
  // bonus for prefix
  if (hay.startsWith(needle)) score += 8;
  return score;
}

function highlight(text, needle) {
  if (!needle) return text;
  const lower = text.toLowerCase();
  const n = needle.toLowerCase();
  let res = "";
  let i = 0;
  let j = 0;
  while (i < text.length && j < n.length) {
    if (lower[i] === n[j]) {
      res += `<span class="palette__hl">${text[i]}</span>`;
      j++;
    } else {
      res += text[i];
    }
    i++;
  }
  res += text.slice(i);
  return res;
}

function renderPalette(q) {
  const needle = q.trim().toLowerCase();
  const scored = paletteItems
    .map((it) => ({ it, score: fuzzyScore(needle, (it.label + " " + it.meta).toLowerCase()) }))
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score || a.it.label.localeCompare(b.it.label));
  paletteFiltered = scored.map((x) => x.it);
  paletteIndex = 0;
  if (paletteEmpty) paletteEmpty.hidden = paletteFiltered.length !== 0;
  paletteList.innerHTML = paletteFiltered
    .map(
      (it, i) =>
        `<li class="palette__item${i === 0 ? " is-active" : ""}" data-i="${i}" role="option" aria-selected="${i === 0}">
          <span class="palette__itemTitle">${highlight(it.label, needle)}</span>
          <span class="palette__itemMeta">${highlight(it.meta, needle)}</span>
        </li>`
    )
    .join("");
  paletteList.querySelectorAll(".palette__item").forEach((li) => {
    li.addEventListener("click", () => activatePalette(parseInt(li.dataset.i, 10)));
    li.addEventListener("mouseenter", () => setPaletteIndex(parseInt(li.dataset.i, 10)));
  });
}

function setPaletteIndex(i) {
  paletteIndex = Math.max(0, Math.min(paletteFiltered.length - 1, i));
  paletteList.querySelectorAll(".palette__item").forEach((li, idx) => {
    li.classList.toggle("is-active", idx === paletteIndex);
    li.setAttribute("aria-selected", String(idx === paletteIndex));
  });
}

function activatePalette(i) {
  const it = paletteFiltered[i];
  if (!it) return;
  palette.close();
  if (it.action === "motion") {
    motionToggle?.click();
    return;
  }
  if (it.href.startsWith("#")) {
    const el = document.querySelector(it.href);
    if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  } else {
    window.open(it.href, "_blank", "noopener");
  }
}

let helpVisible = false;
function togglePaletteHelp() {
  helpVisible = !helpVisible;
  let help = document.getElementById("paletteHelp");
  if (!help) {
    help = document.createElement("div");
    help.id = "paletteHelp";
    help.className = "palette__help";
    help.innerHTML = `
      <div class="palette__helpRow"><span>Buka palet</span><kbd>⌘K / Ctrl+K</kbd></div>
      <div class="palette__helpRow"><span>Navigasi</span><kbd>↑ ↓</kbd></div>
      <div class="palette__helpRow"><span>Pilih</span><kbd>↵</kbd></div>
      <div class="palette__helpRow"><span>Bantuan ini</span><kbd>?</kbd></div>
      <div class="palette__helpRow"><span>Tutup</span><kbd>esc</kbd></div>
    `;
    document.querySelector(".palette__panel")?.appendChild(help);
  }
  help.hidden = !helpVisible;
}
paletteOpen?.addEventListener("click", () => {
  renderPalette("");
  palette.showModal();
  setTimeout(() => paletteInput?.focus(), 30);
});
paletteInput?.addEventListener("input", (e) => renderPalette(e.target.value));
paletteInput?.addEventListener("keydown", (e) => {
  if (e.key === "?") {
    e.preventDefault();
    togglePaletteHelp();
    return;
  }
  if (e.key === "ArrowDown") {
    e.preventDefault();
    setPaletteIndex(paletteIndex + 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    setPaletteIndex(paletteIndex - 1);
  } else if (e.key === "Enter") {
    e.preventDefault();
    activatePalette(paletteIndex);
  }
});

// Global shortcut ⌘K / Ctrl+K
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (palette.open) palette.close();
    else {
      renderPalette("");
      palette.showModal();
      setTimeout(() => paletteInput?.focus(), 30);
    }
  }
});

// ============================================================ Motion toggle
const motionToggle = document.getElementById("motionToggle");
let motionOff = reduced;
function applyMotionState() {
  document.documentElement.classList.toggle("motion-off", motionOff);
  motionToggle?.setAttribute("aria-pressed", String(motionOff));
  if (motionOff) {
    document.querySelectorAll(".marquee__track").forEach((t) => (t.style.animationPlayState = "paused"));
  } else {
    document.querySelectorAll(".marquee__track").forEach((t) => (t.style.animationPlayState = "running"));
  }
}
if (reduced) {
  motionOff = true;
  applyMotionState();
}
motionToggle?.addEventListener("click", () => {
  motionOff = !motionOff;
  applyMotionState();
});

// ============================================================ Form live counter + autosize textarea
const msgField = document.getElementById("message");
const msgCount = document.getElementById("messageCount");
function updateMsgCount() {
  if (!msgField || !msgCount) return;
  const n = msgField.value.length;
  const min = parseInt(msgField.getAttribute("minlength") || "10", 10);
  msgCount.textContent = n + " / " + min;
  msgCount.classList.toggle("is-low", n > 0 && n < min);
  // autosize
  msgField.style.height = "auto";
  msgField.style.height = Math.min(msgField.scrollHeight, 260) + "px";
}
msgField?.addEventListener("input", updateMsgCount);
updateMsgCount();

// ============================================================ Form validation
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
function setError(id, msg) {
  const input = document.getElementById(id);
  const err = document.getElementById(id + "Error");
  const field = input?.closest(".field");
  if (!msg) {
    field?.classList.remove("is-error");
    if (err) {
      err.hidden = true;
      err.textContent = "";
    }
    input?.removeAttribute("aria-invalid");
  } else {
    field?.classList.add("is-error");
    if (err) {
      err.hidden = false;
      err.textContent = msg;
    }
    input?.setAttribute("aria-invalid", "true");
  }
}
function validateField(id) {
  const el = document.getElementById(id);
  if (!el) return true;
  const v = el.value.trim();
  if (id === "name") {
    if (v.length < 2) {
      setError(id, "Nama minimal 2 karakter.");
      return false;
    }
  } else if (id === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      setError(id, "Email tidak valid.");
      return false;
    }
  } else if (id === "message") {
    if (v.length < 10) {
      setError(id, "Pesan minimal 10 karakter.");
      return false;
    }
  }
  setError(id, "");
  return true;
}
["name", "email", "message"].forEach((id) => {
  const el = document.getElementById(id);
  el?.addEventListener("blur", () => validateField(id));
  el?.addEventListener("input", () => {
    if (el.closest(".field")?.classList.contains("is-error")) validateField(id);
  });
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const honeypot = document.getElementById("_gotcha")?.value;
  if (honeypot) return;
  const ok = ["name", "email", "message"].map(validateField).every(Boolean);
  if (!ok) {
    formStatus.textContent = "Periksa kembali isian yang ditandai.";
    formStatus.className = "form__status is-err";
    return;
  }
  submitBtn.disabled = true;
  submitBtn.querySelector("span").textContent = "Mengirim…";
  formStatus.textContent = "";
  formStatus.className = "form__status";
  try {
    const res = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      form.reset();
      formStatus.textContent = "Terkirim. Terima kasih — saya akan membalas secepatnya.";
      formStatus.className = "form__status is-ok";
    } else {
      throw new Error("gagal");
    }
  } catch {
    formStatus.textContent = "Gagal mengirim. Coba lagi, atau hubungi via GitHub.";
    formStatus.className = "form__status is-err";
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector("span").textContent = "Kirim pesan";
  }
});

// ============================================================ Back to top
const backTop = document.getElementById("backTop");
if (backTop) {
  const onScrollTop = () => {
    backTop.hidden = false;
    backTop.classList.toggle("is-on", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScrollTop, { passive: true });
  onScrollTop();
  backTop.addEventListener("click", () => {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
}

// ============================================================ Copy-link toast
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toast) return;
  toast.innerHTML = msg;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-on"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-on");
    setTimeout(() => (toast.hidden = true), 220);
  }, 2200);
}
async function copyText(text, btn) {
  if (!text) return;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      ok = document.execCommand("copy");
    } catch {}
    ta.remove();
  }
  if (btn) {
    btn.classList.add("is-copied");
    const prev = btn.textContent;
    btn.innerHTML = `<span>Tersalin ✓</span>`;
    setTimeout(() => {
      btn.classList.remove("is-copied");
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10" stroke-linecap="round"/></svg> Salin tautan`;
    }, 1600);
  }
  showToast(ok ? "<strong>Tautan tersalin.</strong>" : "Gagal menyalin tautan.");
}

// copy buttons on cards (add via data-copy on .card__actions)
document.querySelectorAll("[data-copy]").forEach((b) => {
  b.addEventListener("click", () => copyText(b.dataset.copy, b));
});

// ============================================================ Year
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// ============================================================ Magnetic flash style injection (card jump)
const style = document.createElement("style");
style.textContent = `.card.is-flashed{outline:2px solid var(--accent);outline-offset:4px;}`;
document.head.appendChild(style);

// ============================================================ Close dialogs on ESC (native handles; ensure focus restore)
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    // native <dialog> closes automatically; nothing extra needed
  }
});
