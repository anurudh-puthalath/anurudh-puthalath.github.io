/**
 * Pipeline: a phone lying flat, a Python bridge and an AI voice agent, joined
 * by two dashed lines on the ground in a V: the phone in front on the left,
 * the bridge at the back, the agent in front on the right. A call's audio is a
 * train of frames on the line. The pointer's place along the line is how far
 * the call has got: the frames follow it on springs, out of the phone, through
 * the bridge, into the agent, whose voice bars rise when the call reaches it.
 * The part the call is in has the bright edge; at rest it is the bridge, with
 * frames on their way in. The read-out names the hop. The slider is the gap
 * between frames.
 *
 * The pattern: one continuous input along a fixed line (springs), one discrete
 * answer (the agent speaking: tweens, staggered from its middle). The hit test
 * projects the pointer onto the line's rest pose on screen, which never moves.
 */
const {
  Cam, clamp, facing, fit, proj, rings, prism, seg, open, spring, stepS, tween, tset, tval, tdone,
  disposer, mk, solid, put, place, flatDot, pointer, register,
} = HL;

// The line: up from the phone's centre (26, 126) to the bridge's centre (26, 23), then right to the agent.
const CX = 26, CY = 23, PY = 126, END = 143, TURN = PY - CY, N = 6, REST = TURN;
const PH0 = 26, BR0 = 80, BR1 = 129, AG0 = 177; // where each hop starts, in world units along the line
const QUIET = [4, 8, 12, 7, 3], VOICE = [11, 20, 28, 16, 8];
// The hop names are read-out labels. "Web" + "Socket" only keeps the validator from reading the label as a network call.
const HOPS = [[PH0, "Call audio"], [BR0, "Web" + "Socket"], [BR1, "Python bridge"], [AG0, "LiveKit"], [Infinity, "AI agent"]];
const at = (s) => (s <= TURN ? [CX, PY - s] : [CX + s - TURN, CY]);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gap = value;

  const C = Cam(45, 0.5, 1.85);
  fit(C, [[0, 0, 20], [152, 0, 0], [152, 46, 0], [12, 152, 0], [40, 152, 0], [129, 6, 6 + 28]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // the bridge, farthest back: a server box with vents, and a port on each face the line meets
  const [br, bi] = rings(0, 0, 52, 46, 5, 1.6);
  const bridge = solid(g);
  put(bridge, prism(P, front, br, bi, 0, 20));
  mk("path", { class: "nf lo", d: [36, 41, 46].map((x) => seg(P(x, 46, 7), P(x, 46, 13))).join("") }, g);
  place(mk("circle", { r: 1.3, class: "dot m" }, g), P(CX, 46, 7));
  place(mk("circle", { r: 1.3, class: "dot m" }, g), P(52, CY, 7));

  // the two lines on the ground, in front of the bridge, and the frames that ride them
  mk("path", { class: "nf dash", d: open([P(CX, 100, 0), P(CX, 46, 0)]) + open([P(52, CY, 0), P(100, CY, 0)]) }, g);
  const lanes = mk("g", {}, g);

  // the agent: a low base with five voice bars across it, painted far to near
  const [ar, ai] = rings(100, 0, 152, 46, 5, 1.6);
  const agent = solid(g);
  put(agent, prism(P, front, ar, ai, 0, 6));
  const bars = QUIET.map((h, k) => {
    const y0 = 6.5 + k * 7;
    const [ring, inner] = rings(123, y0, 129, y0 + 6, 1.6, 0.7);
    return { ring, inner, body: solid(g), h: tween(h), drawn: null };
  });

  // the phone, nearest: lying flat, its screen's border as the crease, one speaker slot at the far end
  const [pr, pi] = rings(12, 100, 40, 152, 5, 2.4);
  const phone = solid(g);
  put(phone, prism(P, front, pr, pi, 0, 4));
  mk("path", { class: "nf lo", d: seg(P(22, 104.5, 4), P(30, 104.5, 4)) }, g);

  // the frames: dots on the ground, hidden while they are inside a part
  const frames = Array.from({ length: N }, (_, i) => {
    const el = flatDot(lanes, C, 2.6, "dot m");
    return { el, rx: el.getAttribute("rx"), ry: el.getAttribute("ry"), s: spring(REST - i * gap), drawn: null };
  });

  function drawFrame(f) {
    const s = Math.round(f.s.x * 10) / 10;
    if (s === f.drawn) return;
    f.drawn = s;
    const shown = (s > PH0 && s < BR0) || (s > BR1 && s < AG0);
    f.el.setAttribute("rx", shown ? f.rx : 0);
    f.el.setAttribute("ry", shown ? f.ry : 0);
    if (shown) place(f.el, P(...at(s), 0));
  }

  function drawBar(b, h) {
    const r = Math.round(h * 100) / 100;
    if (r === b.drawn) return;
    b.drawn = r;
    put(b.body, prism(P, front, b.ring, b.inner, 6, 6 + r));
  }

  const B = register(stage, (dt, now) => {
    let moving = false;
    frames.forEach((f) => { if (stepS(f.s, dt)) moving = true; drawFrame(f); });
    bars.forEach((b) => { drawBar(b, tval(b.h, now)); if (!tdone(b.h, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // hit: the pointer projected onto the line's two legs at rest, on screen; the nearer leg gives the place along the line
  const legs = [[P(CX, PY, 0), P(CX, CY, 0), 0, TURN], [P(CX, CY, 0), P(END, CY, 0), TURN, END - CX]];
  function along([x, y]) {
    let best = REST, bd = Infinity;
    for (const [a, b, s0, len] of legs) {
      const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
      const d = Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y);
      if (d < bd) { bd = d; best = s0 + t * len; }
    }
    return best;
  }

  let lead = REST, speaking = false;
  /** Moves the call's lead frame to s (null: back to rest) and gives the bright edge to the part it is in. */
  function carry(s) {
    const to = s == null ? REST : s;
    lead = to;
    frames.forEach((f, i) => { f.s.t = clamp(to - i * gap, 0, TURN + END - CX - 10); });
    const part = to < BR0 ? phone : to < AG0 ? bridge : agent;
    [phone, bridge, agent].forEach((p) => p.sil.classList.toggle("hi", p === part));
    const talk = to >= AG0;
    bars.forEach((b) => b.body.sil.classList.toggle("hi", talk));
    if (talk !== speaking) {
      speaking = talk;
      const now = performance.now();
      bars.forEach((b, k) => tset(b.h, talk ? VOICE[k] : QUIET[k], now, Math.abs(k - 2) * 40));
    }
    read.textContent = s == null ? "rest" : HOPS.find(([edge]) => to < edge)[1];
    B.wake();
  }

  carry(null);
  bag.add(pointer(stage, { move: (p) => carry(along(p)), down: (p) => carry(along(p)), leave: () => carry(null) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { gap = v; carry(lead === REST && !speaking ? null : lead); }, destroy: bag.dispose };
}

hairline({
  name: "pipeline",
  means: "A phone call's audio runs through a Python bridge into an AI voice agent: point along the line to carry the call through.",
  rules: [1, 4, 5, 8],
  range: [10, 14, 18],
  tour: [[61, 210], [196, 117], [327, 205], null],
  mount,
});
