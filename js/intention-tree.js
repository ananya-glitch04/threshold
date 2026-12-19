class IntentionTree {
  constructor() {
    this.root = null;
  }

  seed(text) {
    this.root = {
      value: text,
      fragments: this._fragment(text),
      children: [],
      createdAt: Date.now(),
    };
  }

  _fragment(text) {
    const words = text.split(/\s+/).filter(Boolean);
    return words.map((w, i) => ({
      char: w,
      angle: (i / words.length) * Math.PI * 2,
      radius: 80 + Math.random() * 60,
      speed: 0.0002 + Math.random() * 0.0003,
      brightness: 0.5 + Math.random() * 0.5,
    }));
  }

  getWhisper() {
    if (!this.root) return null;
    if (Date.now() - this.root.createdAt < STAR_GROWTH.week) return null;
    if (this.root.whisper) return this.root.whisper;

    const words = this.root.value.split(/\s+/);
    const shuffled = [...words].sort(() => Math.random() - 0.5);
    const take = Math.max(2, Math.floor(shuffled.length * 0.6));
    const fragment = shuffled.slice(0, take);
    const templates = [
      `${fragment.join(" ")} — almost`,
      `the ${fragment[0]} of ${fragment[1] || fragment[0]}`,
      `already ${fragment.join(" ")}`,
      `${fragment.slice(-1)[0]} — but softer`,
    ];
    this.root.whisper = templates[Math.floor(Math.random() * templates.length)];
    return this.root.whisper;
  }

  grow(timeSinceCreation) {
    if (!this.root) return;
    if (
      timeSinceCreation >= STAR_GROWTH.day &&
      this.root.children.length === 0
    ) {
      const alien = {
        value: this._alienWord(),
        fragments: [
          {
            char: this._alienWord(),
            angle: Math.random() * Math.PI * 2,
            radius: 100 + Math.random() * 40,
            speed: -0.0001,
            brightness: 0.3,
          },
        ],
        children: [],
        createdAt: Date.now(),
        isAlien: true,
      };
      this.root.children.push(alien);
    }
  }

  _alienWord() {
    const s = ["tha", "ren", "vi", "lo", "su", "me", "na", "ko", "be", "ri"];
    let w = "";
    const len = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < len; i++) w += s[Math.floor(Math.random() * s.length)];
    return w;
  }
}
