/**
 * Capacity: a server rack on a plinth with six slots. The pointer's height
 * sets how many servers are provisioned; each one slides in from the back of
 * the rack on the 700ms lift curve, staggered outwards from the slot under the
 * pointer. The newest server's edge is the bright one. The read-out counts the
 * instances. The slider is the stagger, in ms.
 *
 * The pattern: discrete items. Tweens, a stagger by distance, and a hit test
 * on the slots' rest centres, which never move. Servers slide along -y, away
 * from the viewer, so painting bottom to top stays true in every pose.
 */
const {
  Cam, clamp, facing, fit, proj, rings, prism, seg, tdone, tset, tval, tween,
  disposer, mk, solid, put, place, pointer, register,
} = HL;

const N = 6, W = 104, D = 64, HS = 10, PITCH = 16, BASE = 9, SL = 44, REST_N = 2;
const PX0 = -10, PX1 = W + 10, PY0 = -10, PY1 = D + 10;
const TOP = BASE + (N - 1) * PITCH + HS;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // Fitted to the rack with a server slid fully back, so nothing leaves the frame in any pose.
  const C = Cam(45, 0.5, 1.5);
  fit(C, [[PX0, PY0, 0], [PX1, PY1, 0], [PX1, PY0, 0], [PX0, PY1, 0], [0, -SL, TOP], [W, -SL, TOP], [PX0, PY1, TOP]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);

  // the plinth the rack stands on
  const [pr, pi] = rings(PX0, PY0, PX1, PY1, 6, 1.6);
  put(solid(g), prism(P, front, pr, pi, 0, BASE - 2));

  // the servers, bottom to top; each keeps its own group so its paint order never changes
  const [ring, inner] = rings(0, 0, W, D, 3.5, 1.2);
  const slots = [];
  for (let k = 0; k < N; k++) {
    const grp = mk("g", {}, g);
    const body = solid(grp);
    const vents = mk("path", { class: "nf lo" }, grp);
    const led = mk("circle", { r: 1.3, class: "dot m" }, grp);
    slots.push({ k, grp, body, vents, led, p: tween(k < REST_N ? 1 : 0), drawn: null });
  }

  // two rails at the open corners, with one dot per slot; painted last, as they stand nearest
  const z0 = BASE, z1 = TOP;
  const rails = mk("path", { class: "nf lo" }, g);
  rails.setAttribute("d", seg(P(PX0 + 4, PY1 - 4, z0), P(PX0 + 4, PY1 - 4, z1)) + seg(P(PX1 - 4, PY0 + 4, z0), P(PX1 - 4, PY0 + 4, z1)));
  const ticks = [];
  for (let k = 0; k < N; k++) {
    const t = mk("circle", { r: 1.1, class: "dot off" }, g);
    place(t, P(PX0 + 4, PY1 - 4, BASE + k * PITCH + HS / 2));
    ticks.push(t);
  }

  /** Server k at presence p: slid back by SL at 0, flush at 1. */
  function draw(s, p) {
    const r = Math.round(p * 1000) / 1000;
    if (r === s.drawn) return;
    s.drawn = r;
    if (r <= 0.001) {
      // not provisioned: nothing of it is drawn
      put(s.body, { sil: "", crease: "" });
      s.vents.setAttribute("d", "");
      s.led.setAttribute("r", 0);
      return;
    }
    s.led.setAttribute("r", 1.3);
    const dy = -SL * (1 - r), zb = BASE + s.k * PITCH;
    const ring2 = ring.map((q) => ({ ...q, v: q.v + dy })), inner2 = inner.map((q) => ({ ...q, v: q.v + dy }));
    put(s.body, prism(P, front, ring2, inner2, zb, zb + HS));
    const zm = zb + HS / 2, y = D + dy;
    s.vents.setAttribute("d", [12, 20, 28, 36, 44].map((u) => seg(P(u, y, zm - 2.2), P(u, y, zm + 2.2))).join(""));
    place(s.led, P(W - 10, y, zm));
  }

  // hit: the slot whose REST centre, on screen, is nearest the pointer's height. Rest centres never move.
  const centres = slots.map((s) => P(W / 2, D / 2, BASE + s.k * PITCH + HS / 2));
  const xs = [P(0, D, 0)[0] - 14, P(W, 0, 0)[0] + 14];
  function hit([x, y]) {
    if (x < xs[0] || x > xs[1]) return -1;
    let best = -1, bd = Infinity;
    centres.forEach((c, k) => { const d = Math.abs(c[1] - y); if (d < bd) { bd = d; best = k; } });
    return bd < PITCH * 2 ? best : -1;
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    slots.forEach((s) => { draw(s, tval(s.p, now)); if (!tdone(s.p, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  let top = REST_N - 1, chosen = -2;
  /** Provisions slots 0..a (a = -1 goes back to rest). The stagger spreads out from the slot chosen. */
  function setTop(a) {
    if (a === chosen) return;
    chosen = a;
    const now = performance.now(), want = a < 0 ? REST_N - 1 : a, from = a < 0 ? top : a;
    top = want;
    slots.forEach((s, k) => {
      tset(s.p, k <= want ? 1 : 0, now, Math.abs(k - from) * stag);
      const isTop = k === want;
      s.body.sil.classList.toggle("hi", isTop);
      s.led.setAttribute("class", isTop ? "dot" : "dot m");
      ticks[k].setAttribute("class", k <= want ? "dot m" : "dot off");
    });
    read.textContent = a < 0 ? "rest" : String(want + 1).padStart(2, "0");
    B.wake();
  }

  setTop(-1); // rest: the top server is the bright one
  bag.add(pointer(stage, { move: (p) => setTop(hit(p)), down: (p) => setTop(hit(p)), leave: () => setTop(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "capacity",
  means: "A server rack with six slots: point higher and more servers slide in, one after another, from the slot you chose.",
  rules: [1, 2, 5, 8],
  range: [0, 45, 90],
  tour: [[200, 230], [200, 110], [200, 170], null],
  mount,
});
