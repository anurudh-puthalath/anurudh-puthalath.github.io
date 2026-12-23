/**
 * Gate: a campus turnstile. A post with a QR reader on its lid holds a swing
 * arm across the lane to a receiving post. As the pointer comes near the lane
 * the arm swings open, more the closer it is, on a spring; leaving lets it
 * settle back, a little ajar. At rest the reader's code is the bright mark;
 * once the arm answers, the bright goes to the arm. The read-out is the arm's
 * opening in degrees. The slider is the reach, in world units.
 *
 * The pattern: a continuous field read on the ground plane, which never moves;
 * one spring, a clamped falloff, and a fixed paint order that stays true
 * because the arm only ever swings away from the viewer.
 */
const {
  Cam, circ, clamp, facing, fit, proj, prism, rings, rrect, spring, stepS, unproj,
  disposer, mk, solid, put, place, pointer, register, rad,
} = HL;

const A = [0, 0, 24, 24], AH = 58, B = [100, 4, 116, 20], BH = 46;
const HX = 26, HY = 12, Z0 = 38, Z1 = 42, L = 74, MAX = 82, REST = -7;
const LANE = [63, 12];
const CODE = [1, 1, 0, 1, 0, 1, 0, 1, 1];

/** A ring of samples turned by th degrees about the hinge. */
function turn(ring, th) {
  const c = Math.cos(rad(th)), s = Math.sin(rad(th));
  return ring.map((q) => ({ u: HX + q.u * c - q.v * s, v: HY + q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
}
const shift = (ring, du, dv) => ring.map((q) => ({ ...q, u: q.u + du, v: q.v + dv }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;

  const tip = (th) => [HX + L * Math.cos(rad(th)), HY + L * Math.sin(rad(th))];
  const C = Cam(45, 0.5, 1.72);
  const open = tip(-MAX);
  fit(C, [[-14, open[1] - 8, 0], [126, 34, 0], [-14, 34, 0], [126, open[1] - 8, 0], [0, 0, AH], [B[2], B[3], BH]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // the ground slab the gate stands on: it covers the arm's whole swing
  const [gr, gi] = rings(-14, open[1] - 8, 126, 34, 8, 2);
  put(solid(g), prism(P, front, gr, gi, 0, 3));

  // the post, with the reader's code on its lid
  const [ar, ai] = rings(...A, 5, 1.5);
  put(solid(g), prism(P, front, ar, ai, 3, AH));
  const dots = CODE.map((on, k) => {
    const d = mk("circle", { r: 1.25, class: on ? "dot" : "dot off" }, g);
    place(d, P(12 + ((k % 3) - 1) * 4.4, 12 + (Math.floor(k / 3) - 1) * 4.4, AH));
    return d;
  });

  // the arm and its hub, nearer than the post and farther than the receiving post
  const hub = solid(g), arm = solid(g);
  const hubRing = shift(circ(3.4, 16), HX, HY), hubInner = shift(circ(2.4, 16), HX, HY);
  put(hub, prism(P, front, hubRing, hubInner, Z0 - 4, Z1 + 3));
  const bar = rrect(0, -2.2, L, 2.2, 2.2, 4), barIn = rrect(0.9, -1.3, L - 0.9, 1.3, 1.3, 4);

  // the receiving post the arm closes against
  const [br, bi] = rings(...B, 4, 1.4);
  put(solid(g), prism(P, front, br, bi, 3, BH));

  const sp = spring(REST);
  let drawn = null;
  function draw(th) {
    const r = Math.round(th * 10) / 10;
    if (r === drawn) return;
    drawn = r;
    put(arm, prism(P, front, turn(bar, r), turn(barIn, r), Z0, Z1));
  }
  draw(REST);

  const B2 = register(stage, (dt) => { const moving = stepS(sp, dt); draw(sp.x); return moving; });
  bag.add(B2.unregister);

  let lit = false;
  function light(on) {
    if (on === lit) return;
    lit = on;
    arm.sil.classList.toggle("hi", on);
    dots.forEach((d, k) => { if (CODE[k]) d.setAttribute("class", on ? "dot m" : "dot"); });
  }

  // hit: the pointer on the ground plane, which never moves; the opening falls off with distance from the lane
  function aim(p) {
    const [x, y] = unproj(C, p[0], p[1], 0);
    const near = clamp(1 - Math.hypot(x - LANE[0], y - LANE[1]) / reach, 0, 1);
    const deg = Math.round(MAX * near * near * (3 - 2 * near));
    sp.t = -Math.max(deg, -REST);
    light(deg > 6);
    read.textContent = `${deg}°`;
    B2.wake();
  }
  function rest() { sp.t = REST; light(false); read.textContent = "rest"; B2.wake(); }

  bag.add(pointer(stage, { move: aim, down: aim, leave: rest }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";

  return { set: (v) => { reach = v; }, destroy: bag.dispose };
}

hairline({
  name: "gate",
  means: "A campus turnstile with a QR reader: come near the lane and its arm swings open, wider the closer you are.",
  rules: [1, 3, 4, 8],
  range: [40, 70, 110],
  tour: [[300, 230], [215, 170], [175, 140], null],
  mount,
});
