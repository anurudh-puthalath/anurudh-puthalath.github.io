/* Mounts Hairline figures into the page, in place of the bench: one figure per
 * [data-hairline-slot="<name>"] element, at its default intensity, with its
 * read-out written into the slot's [data-hairline-read] element.
 *
 * Scroll is a second hand. A slot with data-hairline-scroll="x,y x,y …" (points
 * in the figure's 400 × 320 viewBox) gets an unseen pointer that the page's
 * scroll walks along that path: at its first point as the figure comes up the
 * screen, at its last as it nears the top. The figure answers it exactly as it
 * answers a hand, through the engine's own pointer handling, and a real pointer
 * on the figure always wins.
 * The engine (hairline-kernel.js) is @lucasmarkes/hairline's, unchanged; MIT, see HAIRLINE-LICENSE.txt. */
(() => {
  const driven = [];
  let queued = false;

  /** The point at fraction p along a polyline of [x, y] points. */
  function pointAt(path, p) {
    const lens = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
    let d = p * lens.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const t = lens[i] ? Math.min(d / lens[i], 1) : 0, a = path[i], b = path[i + 1];
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
      d -= lens[i];
    }
    return path[0];
  }

  function steer(d) {
    if (d.hand) return;
    const r = d.stage.getBoundingClientRect(), vh = innerHeight, c = r.top + r.height / 2;
    if (r.bottom < -80 || r.top > vh + 80) return;
    // A figure already on screen when the page opens starts where it stands, so the first screen is never mid-answer.
    if (d.from == null) { d.from = Math.min(0.85 * vh, c + scrollY); d.to = Math.min(0.3 * vh, d.from - 0.3 * vh); }
    const p = Math.round(Math.min(Math.max((d.from - c) / (d.from - d.to), 0), 1) * 1000) / 1000;
    if (p === d.p) return;
    d.p = p;
    const [x, y] = pointAt(d.path, p);
    d.stage.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + (x / 400) * r.width, clientY: r.top + (y / 320) * r.height, pointerType: "scroll" }));
  }

  function steerAll() { queued = false; driven.forEach(steer); }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(steerAll); } }

  function drive(stage) {
    const path = (stage.dataset.hairlineScroll ?? "").trim().split(/\s+/).filter(Boolean).map((q) => q.split(",").map(Number));
    if (path.length < 2) return;
    const d = { stage, path, hand: false, p: null, from: null, to: null };
    stage.addEventListener("pointerenter", (e) => { if (e.isTrusted) d.hand = true; });
    // The engine lets a touch go 1.4 s after it lifts; the scroll takes the figure back just after.
    stage.addEventListener("pointerleave", (e) => {
      if (!e.isTrusted) return;
      d.hand = false;
      d.p = null;
      setTimeout(() => steer(d), e.pointerType === "mouse" ? 0 : 1500);
    });
    driven.push(d);
    if (driven.length === 1) { addEventListener("scroll", queue, { passive: true }); addEventListener("resize", () => { driven.forEach((x) => { x.from = null; x.p = null; }); queue(); }); }
    steer(d);
  }

  window.hairline = (figure) => {
    const stage = document.querySelector(`[data-hairline-slot="${figure.name}"]`);
    if (!stage || stage.dataset.hairline) return;
    HL.inject(document);
    stage.setAttribute("data-hairline", figure.name);
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", figure.means);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    const out = stage.closest("figure")?.querySelector("[data-hairline-read]");
    let text = null;
    const read = {
      get textContent() { return text; },
      set textContent(v) { text = v == null ? "" : String(v); if (out) out.textContent = text === "rest" ? "at rest" : text; },
    };
    figure.mount({ stage, svg, read }, figure.range[1]);
    if (text === null) read.textContent = "rest";
    drive(stage);
  };
})();
