/* Mon Colis : animations et interactions. Ajouter avant </body> : <script src="effets.js" defer></script> */
(function () {
  "use strict";
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);
  const creer = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const AVION = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.5 12c0-.8-.7-1.5-1.5-1.5h-5L10 2H8l2.5 8.5H5.8L4 8H2.5l1 4-1 4H4l1.8-2.5h4.7L8 22h2l5-8.5h5c.8 0 1.5-.7 1.5-1.5z"/></svg>';

  document.head.appendChild(creer(`<style>
  .fx-scene { --c: 110px; height: calc(var(--c) * 2); display: flex; align-items: center; justify-content: center; perspective: 700px; position: relative; cursor: grab; touch-action: pan-y; user-select: none; border: 0; background: none; width: 100%; }
  .fx-scene:active { cursor: grabbing; }
  .fx-saut { transform-style: preserve-3d; }
  .fx-saut.go { animation: fx-saut .8s cubic-bezier(.3,1.6,.5,1); }
  .fx-cube { width: var(--c); height: var(--c); position: relative; transform-style: preserve-3d; }
  .fx-cube i { position: absolute; inset: 0; background: linear-gradient(135deg, #d9a470, #b57c4a); border: 2px solid #9f6a3c; border-radius: 6px; }
  .fx-cube i::after { content: ""; position: absolute; left: 40%; width: 20%; top: 0; bottom: 0; background: rgba(217,45,45,.85); }
  .fx-cube i:nth-child(1) { transform: translateZ(calc(var(--c) / 2)); }
  .fx-cube i:nth-child(2) { transform: rotateY(180deg) translateZ(calc(var(--c) / 2)); }
  .fx-cube i:nth-child(3) { transform: rotateY(90deg) translateZ(calc(var(--c) / 2)); filter: brightness(.85); }
  .fx-cube i:nth-child(4) { transform: rotateY(-90deg) translateZ(calc(var(--c) / 2)); filter: brightness(.85); }
  .fx-cube i:nth-child(5) { transform: rotateX(90deg) translateZ(calc(var(--c) / 2)); filter: brightness(1.12); }
  .fx-cube i:nth-child(6) { transform: rotateX(-90deg) translateZ(calc(var(--c) / 2)); filter: brightness(.65); }
  .fx-cube i:nth-child(1)::before { content: "MON COLIS"; position: absolute; z-index: 1; left: 8px; right: 8px; bottom: 12px; background: #fff; color: #17181b; font: 800 11px/1.8 sans-serif; text-align: center; font-style: normal; border-radius: 3px; }
  .fx-orbite { position: absolute; width: calc(var(--c) * 2.3); height: calc(var(--c) * 2.3); transform: rotateX(72deg); pointer-events: none; }
  .fx-orbite div { position: absolute; inset: 0; border: 2px dashed rgba(15,138,82,.5); border-radius: 50%; animation: fx-tour 4s linear infinite; }
  .fx-orbite svg { position: absolute; width: 38px; left: calc(50% - 19px); top: -19px; color: #d92d2d; }
  .thanks-icon { font-size: 0 !important; }
  .thanks:not([hidden]) > * { animation: fx-monte .7s both; }
  .thanks:not([hidden]) > :nth-child(2) { animation-delay: .15s; }
  .thanks:not([hidden]) > :nth-child(3) { animation-delay: .3s; }
  .thanks:not([hidden]) > :nth-child(4) { animation-delay: .45s; }
  .thanks:not([hidden]) > :nth-child(5) { animation-delay: .6s; }
  .thanks:not([hidden]) > :nth-child(6) { animation-delay: .75s; }
  .thanks h3 { background: linear-gradient(90deg, #d92d2d, #c68b59, #0f8a52, #d92d2d); background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: fx-monte .7s .15s both, fx-couleurs 4s linear infinite !important; }
  .fx-route { position: relative; margin-top: 20px; height: 78px; font: 800 12px sans-serif; color: var(--ink-soft); }
  .fx-route svg.fx-trace { position: absolute; inset: 0; width: 100%; height: 56px; overflow: visible; }
  .fx-route path.fx-ligne { fill: none; stroke: var(--kraft); stroke-width: 2.5; stroke-dasharray: 6 7; animation: fx-file 1s linear infinite; vector-effect: non-scaling-stroke; }
  .fx-avion { position: absolute; width: 30px; height: 30px; margin: -15px; color: var(--red); left: 0; top: 0; }
  .fx-avion svg { width: 100%; height: 100%; }
  .fx-route span { position: absolute; bottom: 0; }
  .fx-route span:nth-of-type(2) { left: 0; } .fx-route span:nth-of-type(3) { left: 50%; transform: translateX(-50%); } .fx-route span:nth-of-type(4) { right: 0; }
  .fx-barre { position: fixed; top: 0; left: 0; height: 4px; width: 100%; transform-origin: 0 0; transform: scaleX(0); background: linear-gradient(90deg, #d92d2d, #c68b59, #0f8a52); z-index: 200; }
  .fx-flip { animation: fx-flip .55s cubic-bezier(.22,1,.36,1); }
  .btn, .chip, .preset { position: relative; overflow: hidden; }
  .fx-onde { position: absolute; width: 20px; height: 20px; margin: -10px; border-radius: 50%; background: rgba(255,255,255,.65); pointer-events: none; animation: fx-onde .6s ease-out forwards; }
  .chip .fx-onde, .preset .fx-onde, .btn-outline .fx-onde { background: rgba(198,139,89,.45); }
  .fx-confettis { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 300; }
  @keyframes fx-tour { to { transform: rotate(360deg); } }
  @keyframes fx-saut { 40% { transform: translateY(-38px) scale(1.12); } }
  @keyframes fx-monte { from { opacity: 0; transform: translateY(24px) scale(.9); } }
  @keyframes fx-couleurs { to { background-position: 300% 0; } }
  @keyframes fx-file { to { stroke-dashoffset: -13; } }
  @keyframes fx-flip { from { opacity: .2; transform: perspective(500px) rotateX(-80deg); } }
  @keyframes fx-onde { to { transform: scale(12); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .fx-orbite div, .fx-route path.fx-ligne, .thanks > *, .thanks h3, .fx-flip, .fx-saut.go { animation: none !important; } }
  </style>`));

  function confettis(x, y) {
    if (calme) return;
    const c = creer('<canvas class="fx-confettis" aria-hidden="true"></canvas>');
    document.body.appendChild(c);
    c.width = innerWidth; c.height = innerHeight;
    const g = c.getContext("2d");
    const couleurs = ["#d92d2d", "#0f8a52", "#c68b59", "#f5b83d", "#2f6fed"];
    const p = Array.from({ length: 150 }, (_, i) => ({ x, y, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 3, a: Math.random() * 6, l: 6 + Math.random() * 7, c: couleurs[i % 5] }));
    const debut = performance.now();
    (function image(t) {
      g.clearRect(0, 0, c.width, c.height);
      p.forEach((q) => {
        q.vy += .38; q.vx *= .985; q.vy *= .985; q.x += q.vx; q.y += q.vy; q.a += .2;
        g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = q.c;
        g.fillRect(-q.l / 2, -q.l / 4, q.l, q.l / 2 * Math.abs(Math.cos(q.a * 1.7)) + 1); g.restore();
      });
      if (t - debut < 2800) requestAnimationFrame(image); else c.remove();
    })(debut);
  }

  // Colis 3D : tourne seul, se manipule à la souris ou au doigt, saute au clic
  function colis(taille, label) {
    const s = creer(`<button type="button" class="fx-scene" aria-label="${label}" style="--c:${taille}px"><div class="fx-saut"><div class="fx-cube"><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="fx-orbite" aria-hidden="true"><div>${AVION}</div></div></button>`);
    const cube = s.querySelector(".fx-cube"), saut = s.querySelector(".fx-saut");
    let rx = -20, ry = 35, pris = false, px = 0, py = 0, chemin = 0;
    const tourner = () => { cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
    s.addEventListener("pointerdown", (e) => { pris = true; chemin = 0; px = e.clientX; py = e.clientY; s.setPointerCapture(e.pointerId); });
    s.addEventListener("pointermove", (e) => {
      if (!pris) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      chemin += Math.abs(dx) + Math.abs(dy); ry += dx * .8; rx -= dy * .8; px = e.clientX; py = e.clientY; tourner();
    });
    ["pointerup", "pointercancel"].forEach((n) => s.addEventListener(n, () => { pris = false; }));
    s.addEventListener("click", () => {
      if (chemin > 8) return;
      saut.classList.remove("go"); void saut.offsetWidth; saut.classList.add("go");
      const r = s.getBoundingClientRect(); confettis(r.left + r.width / 2, r.top + r.height / 2);
    });
    tourner();
    if (!calme) (function boucle() { if (!pris && s.offsetParent) { ry += .5; tourner(); } requestAnimationFrame(boucle); })();
    return s;
  }

  // 1. Remerciement
  const merci = $("#thanks"), icone = $(".thanks-icon");
  if (merci && icone) {
    icone.removeAttribute("aria-hidden");
    icone.replaceChildren(colis(100, "Faire sauter le colis"));
    merci.querySelectorAll("p").forEach((p) => { p.textContent = p.textContent.replace(/\s*✈️📦/u, ""); });
    new MutationObserver(() => {
      if (merci.hidden) return;
      merci.scrollIntoView({ block: "center", behavior: calme ? "auto" : "smooth" });
      setTimeout(() => confettis(innerWidth / 2, innerHeight * .65), 350);
    }).observe(merci, { attributes: true, attributeFilter: ["hidden"] });
  }

  // 2. Accueil : colis 3D + trajet animé
  const vitrine = $(".brand-showcase");
  if (vitrine) {
    const stats = vitrine.querySelector(".showcase-stats");
    const scene = colis(96, "Faire tourner le colis");
    scene.style.transform = "translateZ(30px)";
    vitrine.insertBefore(scene, stats);
    const route = creer(`<div class="fx-route"><svg class="fx-trace" viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden="true"><path class="fx-ligne" d="M3 48 Q28 -6 50 40 T97 30"/></svg><div class="fx-avion">${AVION}</div><span>Tana</span><span>France</span><span>Monde</span></div>`);
    vitrine.appendChild(route);
    const trace = route.querySelector("path"), avion = route.querySelector(".fx-avion"), svg = route.querySelector("svg");
    const placer = (k) => {
      const L = trace.getTotalLength(), a = trace.getPointAtLength(k * L), b = trace.getPointAtLength(Math.min(L, k * L + 1));
      const fx = svg.clientWidth / 100, angle = Math.atan2(b.y - a.y, (b.x - a.x) * fx) * 180 / Math.PI;
      avion.style.transform = `translate(${a.x * fx}px, ${a.y}px) rotate(${angle}deg)`;
    };
    if (calme) placer(.5); else (function voler(t) { placer(((t || 0) / 5000) % 1 * .99); requestAnimationFrame(voler); })();
  }

  // 3. Le total « bascule » quand il change
  ["#simTotal", "#simAir", "#simLastMile"].forEach((id) => {
    const el = $(id); if (!el) return;
    el.style.display = "block";
    let avant = el.textContent;
    new MutationObserver(() => {
      if (el.textContent === avant) return;
      avant = el.textContent;
      el.classList.remove("fx-flip"); void el.offsetWidth; el.classList.add("fx-flip");
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });

  // 4. Onde au clic
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .chip, .preset");
    if (!b || calme) return;
    const r = b.getBoundingClientRect(), o = creer('<span class="fx-onde"></span>');
    o.style.left = e.clientX - r.left + "px"; o.style.top = e.clientY - r.top + "px";
    b.appendChild(o); setTimeout(() => o.remove(), 650);
  });

  // 5. Cartes en relief sous la souris
  if (!calme && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".zone-card, .step-card").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transition = "transform .08s";
        el.style.transform = `perspective(600px) rotateY(${(x - .5) * 16}deg) rotateX(${(.5 - y) * 16}deg) translateY(-6px)`;
        el.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, #fbe9d2, #fff 65%)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = el.style.background = el.style.transition = ""; });
    });
  }

  // 6. Barre de progression de lecture
  const barre = creer('<div class="fx-barre" aria-hidden="true"></div>');
  document.body.appendChild(barre);
  const avancer = () => { const max = document.documentElement.scrollHeight - innerHeight; barre.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
  addEventListener("scroll", avancer, { passive: true }); avancer();
})();
