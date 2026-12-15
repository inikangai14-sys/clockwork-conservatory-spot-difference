// Mouse and keyboard: clicks on either panel, loupe tracking, H/M/Esc.

export function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export function bindInput(handlers) {
  for (const [canvas, side] of [[handlers.leftCanvas, "left"], [handlers.rightCanvas, "right"]]) {
    canvas.addEventListener("pointermove", (e) => handlers.onHover(side, panelPoint(canvas, e), e));
    canvas.addEventListener("pointerleave", () => handlers.onLeave());
    canvas.addEventListener("pointerdown", (e) => handlers.onPick(side, panelPoint(canvas, e)));
  }
  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "h") handlers.onHint();
    else if (key === "m") handlers.onToggleLoupe();
    else if (key === "escape") handlers.onMenu();
  });
  handlers.hintBtn.addEventListener("click", handlers.onHint);
  handlers.loupeBtn.addEventListener("click", handlers.onToggleLoupe);
  handlers.menuBtn.addEventListener("click", handlers.onMenu);
  handlers.rushBtn.addEventListener("click", () => handlers.onMode("rush"));
  handlers.zenBtn.addEventListener("click", () => handlers.onMode("zen"));
}
