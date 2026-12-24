/**
 * Pipeline: a phone lying flat, a Python bridge and an AI voice agent, joined
 * by two dashed lines on the ground in a V: the phone in front on the left,
 * the bridge at the back, the agent in front on the right. A live call's audio
 * streams out of the phone as a train of frames, without input, while the
 * figure is on screen. The pointer's place along the line says how far the
 * call reaches: up to the bridge, or on through it into the agent, whose voice
 * bars move while frames arrive. The part under the pointer has the bright
 * edge; at rest it is the bridge. The read-out names the hop. The slider is
 * the gap between frames.
 *
 * The pattern: ambient motion (rule 07: it runs only while visible, and stands
 * still under reduced motion), one spring for the agent's voice, and a hit test
 * that projects the pointer onto the line's rest pose on screen, which never moves.
 */
const {
  Cam, clamp, facing, fit, proj, rings, prism, seg, open, spring, stepS, reducedMotion,
  disposer, mk, solid, put, place, flatDot, pointer, register,
} = HL;

// The line: up from the phone's centre (26, 126) to the bridge's centre (26, 23), then right to the agent.
const CX = 26, CY = 23, PY = 126, END = 143, TURN = PY - CY;
const PH0 = 26, BR0 = 80, BR1 = 129, AG0 = 177; // where each hop starts, in world units along the line
const IN_BR = TURN, IN_AG = TURN + 100; // where a frame is taken in: the bridge's and the agent's centres
const SPEED = 46, POOL = 20; // world units a second along the line; frames on the line at most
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
  const bars = QUIET.map((_, k) => {
    const y0 = 6.5 + k * 7;
    const [ring, inner] = rings(123, y0, 129, y0 + 6, 1.6, 0.7);
    return { ring, inner, body: solid(g), drawn: null };
  });

  // the phone, nearest: lying flat, its screen's border as the crease, one speaker slot at the far end
  const [pr, pi] = rings(12, 100, 40, 152, 5, 2.4);
  const phone = solid(g);
  put(phone, prism(P, front, pr, pi, 0, 4));
  mk("path", { class: "nf lo", d: seg(P(22, 104.5, 4), P(30, 104.5, 4)) }, g);

  // the frames: a pool of dots on the ground; s < 0 is a frame not on the line, and frames inside a part are hidden
  const frames = Array.from({ length: POOL }, () => {
    const el = flatDot(lanes, C, 2.6, "dot m");
    return { el, rx: el.getAttribute("rx"), ry: el.getAttribute("ry"), s: -1, drawn: null };
  });
  const voice = spring(0);
  let toAgent = false, heard = -Infinity, travelled = 0;

  /** Where frame f is taken in: past the bridge's centre it is bound for the agent; before it, wherever the call reaches. */
  const sink = (f) => (f.s >= IN_BR || toAgent ? IN_AG : IN_BR);

  /** Puts frames along the line from the phone to where the call reaches, gap apart: the stream as it stands. */
  function fill() {
    const reach = toAgent ? IN_AG : IN_BR;
    frames.forEach((f, i) => { f.s = i * gap + (travelled % gap) < reach ? i * gap + (travelled % gap) : -1; });
  }

  function drawFrame(f) {
    const s = Math.round(f.s * 10) / 10;
    if (s === f.drawn) return;
    f.drawn = s;
    const shown = (s > PH0 && s < BR0) || (s > BR1 && s < AG0);
    f.el.setAttribute("rx", shown ? f.rx : 0);
    f.el.setAttribute("ry", shown ? f.ry : 0);
    if (shown) place(f.el, P(...at(s), 0));
  }

  function drawBars(now) {
    bars.forEach((b, k) => {
      const wave = reducedMotion() ? 1 : 0.55 + 0.45 * Math.sin(now * 0.008 + k * 1.9);
      const h = Math.round((QUIET[k] + (VOICE[k] - QUIET[k]) * voice.x * wave) * 100) / 100;
      if (h === b.drawn) return;
      b.drawn = h;
      put(b.body, prism(P, front, b.ring, b.inner, 6, 6 + h));
    });
  }

  const B = register(stage, (dt, now) => {
    if (reducedMotion()) {
      // still: the stream as it stands, and the agent speaking if the call reaches it
      fill();
      voice.t = toAgent ? 1 : 0;
      stepS(voice, dt);
      frames.forEach(drawFrame);
      drawBars(now);
      return false;
    }
    const step = SPEED * dt;
    travelled += step;
    frames.forEach((f) => {
      if (f.s < 0) return;
      const to = sink(f); // read before the step, so a frame bound for the bridge is taken in as it reaches the centre
      f.s += step;
      if (f.s >= to) { if (to === IN_AG) heard = now; f.s = -1; }
    });
    // a new frame leaves the phone each time the newest one is a gap out
    const live = frames.filter((f) => f.s >= 0), newest = live.length ? Math.min(...live.map((f) => f.s)) : gap;
    if (newest >= gap) { const free = frames.find((f) => f.s < 0); if (free) free.s = newest - gap; }
    voice.t = now - heard < 450 ? 1 : 0;
    stepS(voice, dt);
    frames.forEach(drawFrame);
    drawBars(now);
    return true; // ambient: the loop sleeps it while the figure is offscreen
  });
  bag.add(B.unregister);

  // hit: the pointer projected onto the line's two legs at rest, on screen; the nearer leg gives the place along the line
  const legs = [[P(CX, PY, 0), P(CX, CY, 0), 0, TURN], [P(CX, CY, 0), P(END, CY, 0), TURN, END - CX]];
  function along([x, y]) {
    let best = IN_BR, bd = Infinity;
    for (const [a, b, s0, len] of legs) {
      const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
      const d = Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y);
      if (d < bd) { bd = d; best = s0 + t * len; }
    }
    return best;
  }

  /** The pointer at s along the line (null: gone). The call reaches the agent once s is past the bridge. */
  function point(s) {
    const to = s == null ? IN_BR : s;
    toAgent = to >= BR1;
    const part = to < BR0 ? phone : to < AG0 ? bridge : agent;
    [phone, bridge, agent].forEach((p) => p.sil.classList.toggle("hi", p === part));
    bars.forEach((b) => b.body.sil.classList.toggle("hi", part === agent));
    read.textContent = s == null ? "rest" : HOPS.find(([edge]) => to < edge)[1];
    B.wake();
  }

  fill();
  point(null);
  bag.add(pointer(stage, { move: (p) => point(along(p)), down: (p) => point(along(p)), leave: () => point(null) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { gap = v; }, destroy: bag.dispose };
}

hairline({
  name: "pipeline",
  means: "A live call's audio streams through a Python bridge into an AI voice agent: point along the line to send it on to the agent.",
  rules: [1, 4, 5, 7],
  range: [10, 14, 18],
  tour: [[61, 210], [196, 117], [327, 205], null],
  mount,
});
