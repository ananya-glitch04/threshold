(function () {
  const canvas = document.getElementById("cursor-trail");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const particles = [];
  const MAX_PARTICLES = 200;
  let lastX = window.innerWidth / 2;
  let lastY = window.innerHeight / 2;
  let speed = 0;

  window.addEventListener("mousemove", (e) => {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    speed = Math.sqrt(dx * dx + dy * dy);
    lastX = e.clientX;
    lastY = e.clientY;

    const count = Math.min(3, Math.floor(speed / 10) + 1);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.2 - 0.1,
        life: 1.0,
        decay: 0.004 + Math.random() * 0.003,
        size: 1 + Math.random() * 2,
      });
    }

    if (particles.length > MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES);
    }
  });

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const alpha = p.life * 0.4;
      const colors = ["244,239,230", "184,201,232", "232,201,216"];
      const c = colors[Math.floor(Math.random() * colors.length)];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c},${alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(render);
  }
  render();
})();
