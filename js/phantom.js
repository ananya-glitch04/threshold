(function () {
  const phantom = document.getElementById("phantom");
  if (!phantom) return;

  let px = window.innerWidth / 2;
  let py = window.innerHeight / 2;
  let tx = px;
  let ty = py;
  let stopped = false;
  let stopTimer = null;

  window.addEventListener("mousemove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    stopped = false;

    if (stopTimer) clearTimeout(stopTimer);
    stopTimer = setTimeout(
      () => {
        // Phantom occasionally stops while user keeps moving
        if (Math.random() < 0.15) {
          stopped = true;
        }
      },
      800 + Math.random() * 1200,
    );
  });

  function render() {
    if (!stopped) {
      // Cubic-bezier(.22,1,.36,1) lag — phantom trails behind
      const dx = tx - px;
      const dy = ty - py;
      px += dx * 0.04;
      py += dy * 0.04;
    }

    // Slight random drift even when still
    if (stopped) {
      px += (Math.random() - 0.5) * 0.3;
      py += (Math.random() - 0.5) * 0.3;
    }

    phantom.style.transform = `translate(${px - 15}px, ${py - 40}px)`;
    requestAnimationFrame(render);
  }
  render();
})();
