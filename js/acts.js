const Acts = {
  current: 0,

  showAct(num) {
    // Hide all acts
    document.querySelectorAll(".act").forEach((el) => {
      el.classList.remove("visible");
      el.classList.add("hidden");
    });

    this.current = num;
    State.act = num;

    switch (num) {
      case 0:
        this._threshold();
        break;
      case 1:
        this._breath();
        break;
      case 2:
        this._vessel();
        break;
      case 3:
        this._becoming();
        break;
      case 4:
        this._mirror();
        break;
    }
  },

  _threshold() {
    const el = document.getElementById("threshold");
    el.classList.remove("hidden");
    // Small delay then resolve text
    setTimeout(() => {
      el.classList.add("visible");
      document.getElementById("threshold-text").classList.add("resolved");
    }, 500);

    // After 4 seconds, transition to breath
    setTimeout(() => {
      if (State.act === 0) {
        document.getElementById("threshold-text").classList.remove("resolved");
        document.getElementById("threshold-text").style.opacity = "0";
        setTimeout(() => this.showAct(1), 2000);
      }
    }, 4000);
  },

  _breath() {
    const el = document.getElementById("breath");
    el.classList.remove("hidden");
    setTimeout(() => el.classList.add("visible"), 300);

    // Ring appears
    const ring = document.getElementById("breath-ring");
    setTimeout(() => ring.classList.add("visible"), 1000);

    // Wait for user to hold still (breath sync)
    this._waitForBreathSync();
  },

  _waitForBreathSync() {
    let stillTicks = 0;
    const interval = setInterval(() => {
      if (State.mouseSpeed < 0.5) {
        stillTicks++;
        State.orbBreathProgress = Math.min(1, stillTicks / 30); // ~30 ticks = ~1.5s still

        if (stillTicks >= 60) {
          // ~3 seconds of stillness
          clearInterval(interval);
          this._growOrb();
        }
      } else {
        stillTicks = 0;
        State.orbBreathProgress = 0;
      }
    }, 50);

    // Fallback: after 15s just proceed
    setTimeout(() => {
      if (State.act === 1) {
        clearInterval(interval);
        this._growOrb();
      }
    }, 15000);
  },

  _growOrb() {
    const orb = document.getElementById("orb");
    orb.classList.add("grown");

    // Audio chime
    if (window.audio) window.audio.playChime(1.5);

    setTimeout(() => {
      if (State.act === 1) this.showAct(2);
    }, 3000);
  },

  _vessel() {
    const el = document.getElementById("vessel");
    el.classList.remove("hidden");

    const prompt = document.getElementById("vessel-prompt");
    setTimeout(() => prompt.classList.add("visible"), 500);

    const input = document.getElementById("intention-input");
    setTimeout(() => {
      input.focus();
    }, 1500);

    // On input: letters become stars
    let typingTimeout;
    input.addEventListener("input", () => {
      if (window.audio) window.audio.playTypingReverb();

      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        const val = input.value;
        if (val.length > 0) {
          const lastChar = val[val.length - 1];
          const rect = input.getBoundingClientRect();
          window.StarAPI?.createStar(
            rect.left + rect.width / 2 + (Math.random() - 0.5) * 40,
            rect.top - 10 + (Math.random() - 0.5) * 20,
            lastChar,
          );
        }
      }, 100);
    });

    // On Enter or blur: dissolve
    const dissolve = () => {
      const text = input.value.trim();
      if (!text) return;
      if (State.vesselDone) return;
      State.vesselDone = true;

      // Save to localStorage
      localStorage.setItem(STORAGE_KEY, text);
      localStorage.setItem(
        STORAGE_META_KEY,
        JSON.stringify({
          timestamp: Date.now(),
          intention: text,
        }),
      );

      // Dissolve animation
      this._dissolve(text);
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        dissolve();
      }
    });
    input.addEventListener("blur", () => {
      setTimeout(dissolve, 2000);
    });
  },

  _dissolve(text) {
    const input = document.getElementById("intention-input");
    input.disabled = true;

    // Letters lift off one by one
    const chars = text.split("");
    const inputRect = input.getBoundingClientRect();
    const centerX = inputRect.left + inputRect.width / 2;
    const centerY = inputRect.top + inputRect.height / 2;

    chars.forEach((char, i) => {
      setTimeout(() => {
        window.StarAPI?.createStar(
          centerX + (Math.random() - 0.5) * 100,
          centerY - 20 - i * 5,
          char,
        );
      }, i * 120);
    });

    // After all chars lifted, collapse into orb
    const totalDissolveTime = chars.length * 120 + 600;

    setTimeout(() => {
      // 1.2 second pause (uncomfortably long)
      setTimeout(() => {
        if (window.audio) window.audio.playDissolveChime();

        // Fade out vessel
        const vessel = document.getElementById("vessel");
        vessel.style.transition = "opacity 4s cubic-bezier(0.19, 1, 0.22, 1)";
        vessel.style.opacity = "0";

        setTimeout(() => {
          this.showAct(3);
        }, 4000);
      }, 1200);
    }, totalDissolveTime);
  },

  _becoming() {
    // Act 3 is passive — stars just grow over time
    // Check if we should show mirror
    const meta = JSON.parse(localStorage.getItem(STORAGE_META_KEY) || "{}");
    if (meta.timestamp && Date.now() - meta.timestamp > STAR_GROWTH.week) {
      setTimeout(() => this.showAct(4), 5000);
    } else {
      // Show mirror after a while anyway
      setTimeout(() => this.showAct(4), 15000);
    }
  },

  _mirror() {
    const el = document.getElementById("mirror");
    el.classList.remove("hidden");

    const prompt = document.getElementById("mirror-prompt");
    setTimeout(() => prompt.classList.add("visible"), 500);

    const input = document.getElementById("mirror-input");
    setTimeout(() => input.focus(), 1500);

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this._showMirrorResponse(input.value.trim());
      }
    });

    // Show mirror response after delay anyway
    setTimeout(() => {
      if (!State.mirrorDone) {
        const phrases = MIRROR_PHRASES;
        const phrase = phrases[Math.floor(Math.random() * phrases.length)];
        const response = document.getElementById("mirror-response");
        response.textContent = phrase;
        response.classList.add("visible");
        State.mirrorDone = true;

        if (window.audio) window.audio.playChime(0.5);
      }
    }, 10000);
  },

  _showMirrorResponse(userText) {
    if (State.mirrorDone) return;
    State.mirrorDone = true;

    // Use bloom filter to check if words are positive
    const bloom = new BloomFilter();
    bloom.seedWith(userText);

    let response;
    if (bloom.has("love") || bloom.has("light") || bloom.has("peace")) {
      response = "this I already knew";
    } else {
      const phrases = MIRROR_PHRASES;
      response = phrases[Math.floor(Math.random() * phrases.length)];
    }

    // Type it out slowly
    const el = document.getElementById("mirror-response");
    el.textContent = "";
    el.classList.add("visible");

    let i = 0;
    const typeInterval = setInterval(() => {
      if (i < response.length) {
        el.textContent += response[i];
        i++;
      } else {
        clearInterval(typeInterval);
        if (window.audio) window.audio.playChime(0.5);
      }
    }, 80);
  },
};
