(function () {
  const canvas = document.getElementById("stars");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const stars = [];
  const spatialHash = new SpatialHash(60);

  function createStar(x, y, text) {
    const star = {
      x: x || window.innerWidth / 2 + (Math.random() - 0.5) * 200,
      y: y || window.innerHeight / 2 + (Math.random() - 0.5) * 200,
      vx: (Math.random() - 0.5) * 0.1,
      vy: (Math.random() - 0.5) * 0.1,
      size: 1 + Math.random() * 2,
      brightness: 0.5 + Math.random() * 0.5,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.01 + Math.random() * 0.02,
      text: text || "",
      age: Date.now(),
    };
    stars.push(star);
    spatialHash.insert(star);
    return star;
  }

  // Seed initial stars
  for (let i = 0; i < 40; i++) {
    createStar();
  }

  // Load saved constellation from localStorage
  function loadConstellation() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const meta = JSON.parse(localStorage.getItem(STORAGE_META_KEY) || "{}");
      if (saved && meta.timestamp) {
        State.intention = saved;
        State.intentionTimestamp = meta.timestamp;

        // Grow over time based on real elapsed time
        const elapsed = Date.now() - meta.timestamp;
        const tree = new IntentionTree();
        tree.seed(saved);
        tree.grow(elapsed);

        // Create visual stars from intention
        const words = saved.split(/\s+/);
        words.forEach((word, i) => {
          const angle = (i / words.length) * Math.PI * 2 + elapsed * 0.0001;
          const radius = 100 + (i % 3) * 40;
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight / 2;
          createStar(
            cx + Math.cos(angle) * radius,
            cy + Math.sin(angle) * radius,
            word,
          );
        });

        // Add alien star if grown past 1 day
        if (elapsed >= STAR_GROWTH.day) {
          createStar(
            window.innerWidth / 2 + (Math.random() - 0.5) * 200,
            window.innerHeight / 2 + (Math.random() - 0.5) * 200,
            "",
          );
        }

        return true;
      }
    } catch (e) {
      // corrupted data, ignore
    }
    return false;
  }

  loadConstellation();

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Ghosting: draw previous frame at 5% opacity instead of clearing
    // (handled by not fully clearing — we use a semi-transparent overlay)
    ctx.fillStyle = "rgba(26, 26, 34, 0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Re-clear properly for next frame (ghosting is simulated by the alpha fade above)
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Bloom effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = "rgba(244,239,230,0.4)";

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];

      // Update position
      s.x += s.vx;
      s.y += s.vy;
      s.pulse += s.pulseSpeed;

      // Orbit around center if it's a constellation star
      if (s.text && State.intention) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const elapsed = s.age ? Date.now() - s.age : 0;
        const baseAngle = Math.atan2(s.y - cy, s.x - cx);
        const baseRadius = Math.sqrt((s.x - cx) ** 2 + (s.y - cy) ** 2);
        const orbitSpeed = 0.0003;
        const newAngle =
          baseAngle + orbitSpeed * (Date.now() - (s.age || Date.now()));
        s.x = cx + Math.cos(newAngle) * baseRadius;
        s.y = cy + Math.sin(newAngle) * baseRadius;
      }

      // React to cursor proximity via spatial hash
      const nearby = spatialHash.query(State.mouseX, State.mouseY, 100);
      let react = false;
      for (const n of nearby) {
        if (n === s) {
          react = true;
          break;
        }
      }

      const pulseVal = Math.sin(s.pulse) * 0.3 + 0.7;
      const brightness = s.brightness * pulseVal * (react ? 1.5 : 1.0);

      const alpha = Math.min(1, brightness);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (react ? 1.5 : 1), 0, Math.PI * 2);

      if (s.isAlien || (s.age && Date.now() - s.age > STAR_GROWTH.day)) {
        ctx.fillStyle = `rgba(184,201,232,${alpha * 0.6})`;
      } else {
        ctx.fillStyle = `rgba(244,239,230,${alpha})`;
      }
      ctx.fill();

      // Draw text for constellation words
      if (s.text && s.size > 1.5) {
        ctx.shadowBlur = 0;
        ctx.font = `${Math.max(8, 10 + s.size * 2)}px 'Noto Serif', Georgia, serif`;
        ctx.fillStyle = `rgba(244,239,230,${alpha * 0.7})`;
        ctx.textAlign = "center";
        ctx.fillText(s.text, s.x, s.y - 8);
        ctx.shadowBlur = 15;
      }
    }

    ctx.shadowBlur = 0;
    requestAnimationFrame(render);
  }
  render();

  // Expose for acts.js to add stars
  window.StarAPI = { createStar, stars };
})();
