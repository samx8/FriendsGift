// parallax.js — V7-PARALLAX: los fondos (.banda-bg) siguen al mouse.
// Setea --mx/--my en -0.5..0.5 sobre :root con lerp suave en rAF; el movimiento vive SOLO en
// transform del lado CSS (presupuesto perf de Phase 1). Reduced-motion => no-op (politica vigente).
export function initParallax() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = null;
  const paso = () => {
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    const root = document.documentElement;
    root.style.setProperty("--mx", x.toFixed(4));
    root.style.setProperty("--my", y.toFixed(4));
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.001) { raf = requestAnimationFrame(paso); } else { raf = null; }
  };
  window.addEventListener("mousemove", (e) => {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = e.clientY / window.innerHeight - 0.5;
    if (raf === null) raf = requestAnimationFrame(paso);
  }, { passive: true });
}
