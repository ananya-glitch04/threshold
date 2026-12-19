(function () {
  // Initialize audio on first interaction
  window.audio = new AudioEngine();

  document.addEventListener(
    "click",
    () => {
      window.audio.init();
      window.audio.resume();
    },
    { once: false },
  );

  document.addEventListener(
    "keydown",
    () => {
      window.audio.init();
      window.audio.resume();
    },
    { once: false },
  );

  // Check localStorage for returning user
  function checkReturningUser() {
    try {
      const meta = JSON.parse(localStorage.getItem(STORAGE_META_KEY) || "{}");
      if (meta.timestamp && meta.intention) {
        State.intention = meta.intention;
        State.intentionTimestamp = meta.timestamp;
        const elapsed = Date.now() - meta.timestamp;

        if (elapsed >= STAR_GROWTH.week) {
          // Return after a week — show mirror directly
          Acts.showAct(4);
          return;
        } else if (elapsed >= STAR_GROWTH.day) {
          // Return after a day — show becoming
          Acts.showAct(3);
          return;
        } else if (elapsed >= STAR_GROWTH.hour) {
          // Return after an hour
          Acts.showAct(2);
          return;
        }
      }
    } catch (e) {
      // ignore
    }

    // First visit — start from threshold
    Acts.showAct(0);
  }

  // Whisper system — idle detection
  function whisperSystem() {
    setInterval(() => {
      const idle = Date.now() - State.lastActivity;
      if (idle > WHISPER_THRESHOLD && Math.random() < 0.02) {
        const whisperEl = document.getElementById("whisper");
        const text = WHISPERS[Math.floor(Math.random() * WHISPERS.length)];
        whisperEl.textContent = text;
        whisperEl.classList.add("visible");

        setTimeout(() => {
          whisperEl.classList.remove("visible");
        }, 8000);
      }
    }, 5000);
  }

  // Chromatic aberration based on cursor speed
  function chromaticDrift() {
    setInterval(() => {
      const speed = State.mouseSpeed;
      const offset = Math.min(4, speed * 0.1);
      document.body.style.filter =
        offset > 0.5
          ? `drop-shadow(${-offset}px 0 rgba(184,201,232,0.3)) drop-shadow(${offset}px 0 rgba(232,201,216,0.3))`
          : "none";
    }, 100);
  }

  // Start
  checkReturningUser();
  whisperSystem();
  chromaticDrift();

  // Expose Acts globally
  window.Acts = Acts;
})();
