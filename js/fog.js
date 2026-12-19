(function () {
  const fogEl = document.getElementById("fog");
  if (!fogEl) return;

  let fogX = 0.5;
  let fogY = 0.5;
  let targetX = 0.5;
  let targetY = 0.5;

  window.addEventListener("mousemove", (e) => {
    targetX = e.clientX / window.innerWidth;
    targetY = e.clientY / window.innerHeight;
  });

  function render() {
    // Smooth parallax — fog layer moves with mouse
    fogX += (targetX - fogX) * 0.02;
    fogY += (targetY - fogY) * 0.02;

    const offsetX = (fogX - 0.5) * 60;
    const offsetY = (fogY - 0.5) * 60;

    fogEl.style.background = `
      radial-gradient(ellipse at ${fogX * 100}% ${fogY * 100}%,
        transparent 30%,
        rgba(26,26,34,0.5) 60%,
        rgba(26,26,34,0.85) 100%)
    `;
    fogEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;

    requestAnimationFrame(render);
  }
  render();
})();
