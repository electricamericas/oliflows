// ============================================================================
// Interacciones de Oliflows — sustituyen a webflow.js + Webflow Interactions (IX2)
// + los scripts jQuery/Finsweet del original.
//
// Cada bloque cita la interacción IX2 original (nombre entre comillas) para
// poder compararlas. Equivalencias de easing Webflow → GSAP:
//   inQuint → power4.in · outQuint → power4.out · inOutQuint → power4.inOut
//   outQuart → power3.out · inOutQuad → power1.inOut · ease → power1.out
//
// Cambios deliberados respecto al original (decisión "visual 1:1, código limpio"):
//   - Sin auto-scroll forzado a los 2 s ni bloqueo del scroll al cargar.
//   - La transición entre páginas dura 0,5 s (antes 1,5 s).
//   - Sin jQuery 1.4, sin Finsweet (su slider no tenía elementos asociados).
// ============================================================================
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { AnimationItem } from "lottie-web";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T & Element>(sel) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll(sel)) as T[];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------------------
// Lottie (carga diferida: lottie-web pesa, solo se baja si hay animaciones)
// ---------------------------------------------------------------------------
async function loadLottie(el: HTMLElement | null, opts: { loop?: boolean; autoplay?: boolean } = {}) {
  if (!el?.dataset.lottie) return null;
  const { default: lottie } = await import("lottie-web/build/player/lottie_light");
  const anim = lottie.loadAnimation({
    container: el,
    renderer: "svg",
    loop: opts.loop ?? false,
    autoplay: opts.autoplay ?? false,
    path: el.dataset.lottie,
  });
  await new Promise<void>((resolve) => anim.addEventListener("DOMLoaded", () => resolve()));
  return anim;
}

/** Lleva un Lottie a un % de su duración (como PLUGIN_LOTTIE de IX2). */
function lottieTo(anim: AnimationItem | null, state: { p: number }, percent: number, duration: number, ease = "none") {
  if (!anim) return;
  const total = anim.totalFrames - 1;
  return gsap.to(state, {
    p: percent,
    duration,
    ease,
    overwrite: true,
    onUpdate: () => anim.goToAndStop((state.p / 100) * total, true),
  });
}

// ---------------------------------------------------------------------------
// Nav: logo, icono-ola y menú a pantalla completa
// ---------------------------------------------------------------------------
async function initNav() {
  // "P-all(mouse hover) Logo wrapper in/out": la versión de color aparece desenfocándose
  const logo = $(".logo-wrapper");
  const logoGlow = logo?.querySelector(".logo.absolute");
  const desktop = window.matchMedia("(min-width: 992px)");
  if (logo && logoGlow) {
    logo.addEventListener("mouseenter", () => desktop.matches && gsap.to(logoGlow, { filter: "blur(0px)", duration: 0.5, ease: "power1.out" }));
    logo.addEventListener("mouseleave", () => desktop.matches && gsap.to(logoGlow, { filter: "blur(100px)", duration: 0.5, ease: "power1.out" }));
  }

  // "Hover /// social link in/out"
  for (const link of $$(".side-bar-link")) {
    const hover = link.querySelector(".social-bar.absolute");
    if (!hover) continue;
    link.addEventListener("mouseenter", () => gsap.to(hover, { opacity: 1, duration: 0.5, ease: "power1.out" }));
    link.addEventListener("mouseleave", () => gsap.to(hover, { opacity: 0, duration: 0.5, ease: "power1.out" }));
  }

  const toggle = $<HTMLButtonElement>(".nav-bar-menu");
  const menu = $(".nav-menu-2");
  const bg = $(".nav-menu-background");
  const texts = $$(".nav-menu-link-text");
  if (!toggle || !menu || !bg) return;

  const icon = $(".hamburguer-iucon");
  const anim = await loadLottie(icon);
  const state = { p: 0 };
  let open = false;

  // "hamburguer hover in/out"
  toggle.addEventListener("mouseenter", () => !open && lottieTo(anim, state, 70, 2, "power1.out"));
  toggle.addEventListener("mouseleave", () => !open && lottieTo(anim, state, 0, 2, "power1.out"));

  const openMenu = () => {
    open = true;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Cerrar menú");
    // "Open - Nav Bar Menu"
    gsap.set(menu, { display: "flex" });
    gsap.to(toggle, { filter: "hue-rotate(-59deg)", duration: 0.5 });
    gsap.to(bg, { scale: 1, duration: 1, ease: "power4.inOut", overwrite: true });
    lottieTo(anim, state, 100, 1);
    gsap.to(texts, { yPercent: 0, y: 0, duration: 1, ease: "power4.inOut", delay: 0.4, stagger: 0, overwrite: true });
  };
  const closeMenu = (onDone?: () => void) => {
    open = false;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
    // "Close - Nav Bar Menu"
    lottieTo(anim, state, 0, 0.7);
    gsap.to(toggle, { filter: "hue-rotate(0deg)", duration: 0.5 });
    gsap.to(texts, { yPercent: 100, duration: 0.7, ease: "power4.out", overwrite: true });
    gsap.to(bg, {
      scale: 0,
      duration: 0.8,
      delay: 0.1,
      ease: "power1.inOut",
      overwrite: true,
      onComplete: () => {
        gsap.set(menu, { display: "none" });
        onDone?.();
      },
    });
  };

  gsap.set(texts, { yPercent: 101, y: 0 });
  toggle.addEventListener("click", () => (open ? closeMenu() : openMenu()));
  document.addEventListener("keydown", (e) => e.key === "Escape" && open && closeMenu());
}

// ---------------------------------------------------------------------------
// Transición entre páginas ("P-all (click) transition page": fade-out de .main)
// ---------------------------------------------------------------------------
function initPageTransitions() {
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download") || a.dataset.video !== undefined) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (reduceMotion) return;
    e.preventDefault();
    document.documentElement.classList.add("is-leaving");
    window.setTimeout(() => (location.href = url.href), 500);
  });
  // Volver con el botón "atrás" (bfcache) no debe dejar la página en blanco
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) document.documentElement.classList.remove("is-leaving");
  });
}

// ---------------------------------------------------------------------------
// Lightbox de vídeo (sustituye a w-lightbox)
// ---------------------------------------------------------------------------
function embedUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`;
    if (host.endsWith("youtube.com")) {
      // Algunos enlaces del original traen "?v=ID?si=…" (mal formados)
      const id = (u.searchParams.get("v") ?? u.pathname.split("/").pop() ?? "").split("?")[0];
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    if (host.endsWith("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).find((s) => /^\d+$/.test(s));
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : null;
    }
  } catch {}
  return null;
}

function initLightbox() {
  const box = $("#oli-lightbox");
  const frame = box?.querySelector(".oli-lightbox__frame");
  if (!box || !frame) return;
  let lastFocus: HTMLElement | null = null;

  const close = () => {
    box.classList.remove("is-open");
    frame.innerHTML = "";
    lastFocus?.focus();
  };
  document.addEventListener("click", (e) => {
    const trigger = (e.target as Element).closest<HTMLElement>("[data-video]");
    if (!trigger) return;
    e.preventDefault();
    const src = embedUrl(trigger.dataset.video ?? "");
    if (!src) return; // enlaces vacíos del original (p.ej. logo "Mafia") no hacen nada
    lastFocus = trigger;
    frame.innerHTML = `<iframe src="${src}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Vídeo"></iframe>`;
    box.classList.add("is-open");
    box.querySelector<HTMLButtonElement>(".oli-lightbox__close")?.focus();
  });
  box.addEventListener("click", (e) => {
    if (e.target === box || (e.target as Element).closest(".oli-lightbox__close")) close();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && box.classList.contains("is-open") && close());
}

// ---------------------------------------------------------------------------
// Slider (sustituye a w-slider): flechas, puntos, swipe e infinito
// ---------------------------------------------------------------------------
type SliderApi = { go: (i: number) => void };

function initSlider(root: HTMLElement, onChange?: (active: HTMLElement, prev: HTMLElement | null) => void): SliderApi | null {
  const mask = root.querySelector<HTMLElement>(".w-slider-mask");
  const slides = $$<HTMLElement>(".w-slide", root);
  if (!mask || slides.length === 0) return null;
  const duration = Number(root.dataset.duration ?? 500) / 1000;
  const nav = root.querySelector<HTMLElement>(".w-slider-nav");
  let index = 0;

  // Puntos de navegación
  const dots = slides.map((_, i) => {
    const dot = document.createElement("div");
    dot.className = "w-slider-dot" + (i === 0 ? " w-active" : "");
    dot.setAttribute("role", "button");
    dot.setAttribute("tabindex", "0");
    dot.setAttribute("aria-label", `Mostrar slide ${i + 1} de ${slides.length}`);
    dot.addEventListener("click", () => go(i));
    nav?.appendChild(dot);
    return dot;
  });

  function go(i: number) {
    const prev = slides[index] ?? null;
    index = (i + slides.length) % slides.length;
    const offset = slides[index].offsetLeft - slides[0].offsetLeft;
    gsap.to(slides, { x: -offset, duration, ease: "power1.out", overwrite: true });
    dots.forEach((d, n) => d.classList.toggle("w-active", n === index));
    slides.forEach((s, n) => s.setAttribute("aria-hidden", String(n !== index)));
    if (prev !== slides[index]) onChange?.(slides[index], prev);
  }

  root.querySelector(".w-slider-arrow-left")?.addEventListener("click", () => go(index - 1));
  root.querySelector(".w-slider-arrow-right")?.addEventListener("click", () => go(index + 1));
  for (const arrow of $$(".w-slider-arrow-left, .w-slider-arrow-right", root)) {
    arrow.setAttribute("role", "button");
    arrow.setAttribute("tabindex", "0");
    arrow.setAttribute("aria-label", arrow.classList.contains("w-slider-arrow-left") ? "Anterior" : "Siguiente");
    arrow.addEventListener("keydown", (e) => (e as KeyboardEvent).key === "Enter" && (arrow as HTMLElement).click());
  }

  // Swipe
  let startX: number | null = null;
  mask.addEventListener("pointerdown", (e) => (startX = e.clientX));
  mask.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  });

  window.addEventListener("resize", () => go(index));
  slides.forEach((s, n) => s.setAttribute("aria-hidden", String(n !== 0)));
  return { go };
}

// ---------------------------------------------------------------------------
// Tabs (sustituye a w-tabs) — About: Sports / Wedding / Nature / Backstage
// ---------------------------------------------------------------------------
function initTabs(root: HTMLElement) {
  const links = $$<HTMLElement>(".w-tab-link", root);
  const panes = $$<HTMLElement>(".w-tab-pane", root);
  const select = (i: number) => {
    links.forEach((l, n) => {
      l.classList.toggle("w--current", n === i);
      l.setAttribute("aria-selected", String(n === i));
    });
    panes.forEach((p, n) => {
      const active = n === i;
      p.classList.toggle("w--tab-active", active);
      if (active) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" });
    });
    window.dispatchEvent(new Event("resize")); // recoloca el slider de la pestaña visible
  };
  links.forEach((l, i) => {
    l.addEventListener("click", (e) => {
      e.preventDefault();
      select(i);
    });
    l.addEventListener("keydown", (e) => (e as KeyboardEvent).key === "Enter" && select(i));
  });
}

// ---------------------------------------------------------------------------
// Animaciones de scroll compartidas
// ---------------------------------------------------------------------------
function initReveals() {
  // "P-All(scroll in view) elements in": sube 110px y aparece
  const targets = [
    ...$$("[data-ix='reveal']"),
    ...$$(".quote-icon, .partner-img.mb-2, .partner-title, .paragraph.partner"),
  ];
  for (const el of targets) {
    if (!el.matches("[data-ix='reveal']")) gsap.set(el, { opacity: 0, y: 110 });
    ScrollTrigger.create({
      trigger: el,
      start: "top 95%",
      once: true,
      onEnter: () => {
        gsap.to(el, { opacity: 1, duration: 0.5, ease: "power4.in" });
        gsap.to(el, { y: 0, duration: 1, ease: "power1.out" });
      },
    });
  }
}

async function initFooter() {
  // "P-all(while scroll in view) footer": del 35 % al 100 % del scroll de la página
  // la ola avanza hasta el 70 % y la rejilla baja 20px.
  const wave = $(".wave[data-lottie]");
  const grid = $("[data-ix='footer-grid']");
  if (!wave && !grid) return;
  const anim = await loadLottie(wave);
  const update = (self: ScrollTrigger) => {
    const q = gsap.utils.clamp(0, 1, (self.progress - 0.35) / 0.65);
    if (anim) anim.goToAndStop(q * 0.7 * (anim.totalFrames - 1), true);
    if (grid) gsap.set(grid, { y: q * 20 });
  };
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
}

// ---------------------------------------------------------------------------
// Páginas
// ---------------------------------------------------------------------------
function initHome() {
  // "P-Home (after load) Hero"
  const tl = gsap.timeline();
  tl.to("[data-ix='hero-media']", { yPercent: 0, y: 0, duration: 1, ease: "power1.out" }, 0)
    .to("[data-ix='hero-text'], [data-ix='hero-play']", { opacity: 1, duration: 1, ease: "power3.out" }, 0.5)
    .to("[data-ix='hero-text'], [data-ix='hero-play']", { y: 0, duration: 1.5, ease: "power3.out" }, 0.5);

  // "P-Home (Page load) services loop": las palabras aparecen y desaparecen en bucle
  const words = $$("[data-ix='service']");
  if (words.length) {
    const loop = gsap.timeline({ repeat: -1 });
    for (const w of words) {
      loop.to(w, { opacity: 1, duration: 0.5, ease: "power4.in" }).to(w, { opacity: 0, duration: 0.5, ease: "power4.in" });
    }
  }

  const clients = $(".clients-slider");
  if (clients) initSlider(clients);
}

function initAbout() {
  // "P-About (after load) Hero"
  gsap.timeline()
    .to("[data-ix='about-image']", { x: 0, xPercent: 0, duration: 1, ease: "power1.out" }, 0.1)
    .to("[data-ix='about-title']", { opacity: 1, duration: 1, ease: "power3.out" }, 0.2)
    .to("[data-ix='about-title']", { x: 0, duration: 1.5, ease: "power3.out" }, 0.2)
    .to("[data-ix='about-text']", { opacity: 1, duration: 1, ease: "power3.out" }, 0.5)
    .to("[data-ix='about-text']", { x: 0, duration: 1.5, ease: "power3.out" }, 0.5);

  for (const tabs of $$(".w-tabs")) initTabs(tabs);

  // "P-About(slide change) Slide flow in / in 2": la foto entra desde la izquierda
  for (const slider of $$(".slider-flow")) {
    initSlider(slider, (active, prev) => {
      const inEl = active.querySelector(".flow-slide-img-wrapper");
      const outEl = prev?.querySelector(".flow-slide-img-wrapper");
      if (inEl) gsap.fromTo(inEl, { xPercent: -100 }, { xPercent: 0, duration: 1, ease: "power4.out" });
      if (outEl) gsap.to(outEl, { xPercent: -100, duration: 2, ease: "power4.out" });
    });
  }
}

function initContact() {
  // "P-Contact (finish load) intro"
  const details = $$("[data-ix='contact-detail']");
  const tl = gsap.timeline();
  tl.to("[data-ix='contact-mask']", { x: 0, xPercent: 0, duration: 1, ease: "power3.out" }, 0)
    .to("[data-ix='contact-img']", { opacity: 1, duration: 1, ease: "power4.in" }, 0.7)
    .to("[data-ix='contact-title']", { opacity: 1, duration: 0.5, ease: "power4.in" }, 0.7)
    .to("[data-ix='contact-title']", { y: 0, duration: 1, ease: "power1.out" }, 0.7);
  details.forEach((d, i) => {
    const at = 0.8 + Math.min(i, 1) * 0.1;
    tl.to(d, { opacity: 1, duration: 0.5, ease: "power4.in" }, at).to(d, { y: 0, duration: 1, ease: "power1.out" }, at);
  });
}

function initProject() {
  // "P-Project (after load) Hero"
  gsap.timeline()
    .to("[data-ix='project-media']", { yPercent: 0, y: 0, duration: 1, ease: "power1.out" }, 0)
    .to("[data-ix='project-details']", { opacity: 1, duration: 1, ease: "power3.out" }, 0.5)
    .to("[data-ix='project-details']", { y: 0, duration: 1.5, ease: "power3.out" }, 0.5)
    .to("[data-ix='project-overlay']", { opacity: 0.8, duration: 0.5, ease: "power1.out" }, 0.5)
    .to("[data-ix='project-play']", { scale: 1, duration: 0.5, ease: "power1.out" }, 1);

  // "P-Project(while scroll in view) Parrallax img (left/right)"
  for (const img of $$(".img-parrallax-project")) {
    const dir = img.classList.contains("right") ? -1 : 1;
    gsap.set(img, { opacity: 0, xPercent: 10 * dir, yPercent: 0, rotationY: -3 * dir, transformPerspective: 1000 });
    gsap
      .timeline({ scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } })
      .to(img, { opacity: 1, duration: 0.25, ease: "none" }, 0)
      .to(img, { xPercent: 0, yPercent: -20, rotationY: 0, duration: 0.6, ease: "none" }, 0)
      .to(img, { duration: 0.4 }, 0.6);
  }

  // "P-Project (scroll in view) next project 2"
  const item = $("[data-ix='next-item']");
  if (item) {
    const seq: [string, number][] = [
      [".h3.dark:not(.small)", 0],
      [".h3.dark.small", 0.2],
      ["[data-ix='next-label']", 0.4],
      [".next-project-arrow", 0.6],
    ];
    ScrollTrigger.create({
      trigger: item,
      start: "top 90%",
      once: true,
      onEnter: () => {
        for (const [sel, delay] of seq) {
          const el = item.querySelector(sel);
          if (!el) continue;
          gsap.to(el, { x: 0, duration: 1, delay, ease: "power1.out" });
          gsap.to(el, { opacity: 1, duration: 0.5, delay, ease: "power1.out" });
        }
      },
    });
  }
}

// ---------------------------------------------------------------------------
export function initSite() {
  initPageTransitions();
  initLightbox();
  initNav();

  if (reduceMotion) {
    gsap.set("[data-ix], .img-parrallax-project, .next-project-arrow, .collection-item-next-project .h3", {
      clearProps: "all",
      opacity: 1,
    });
  }

  const main = document.getElementById("main");
  if (main?.classList.contains("page-home")) initHome();
  if (main?.classList.contains("page-about")) initAbout();
  if (main?.classList.contains("page-contact")) initContact();
  if (main?.classList.contains("page-project")) initProject();

  if (!reduceMotion) initReveals();
  initFooter();
}
