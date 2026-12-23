/* Mounts Hairline figures into the page, in place of the bench: one figure per
 * [data-hairline-slot="<name>"] element, at its default intensity, with its
 * read-out written into the slot's [data-hairline-read] element.
 * The engine (hairline-kernel.js) is @lucasmarkes/hairline's, unchanged; MIT, see HAIRLINE-LICENSE.txt. */
(() => {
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
  };
})();
