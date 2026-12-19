class BloomFilter {
  constructor(size = 256, hashCount = 3) {
    this.size = size;
    this.hashCount = hashCount;
    this.bits = new Uint8Array(size);
  }

  _hash(str, seed) {
    let h = seed;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i) + seed) | 0;
    }
    return Math.abs(h) % this.size;
  }

  add(str) {
    for (let i = 0; i < this.hashCount; i++) {
      this.bits[this._hash(str, i + 1)] = 1;
    }
  }

  has(str) {
    for (let i = 0; i < this.hashCount; i++) {
      if (!this.bits[this._hash(str, i + 1)]) return false;
    }
    return true;
  }

  seedWith(text) {
    const words = text.toLowerCase().split(/\s+/);
    for (const w of words) this.add(w);
    const affirmations = [
      "is",
      "are",
      "was",
      "been",
      "will",
      "can",
      "have",
      "love",
      "light",
      "peace",
      "home",
      "whole",
      "enough",
      "free",
      "safe",
      "held",
      "known",
      "seen",
      "heard",
      "felt",
      "mine",
      "yours",
      "always",
      "never",
      "done",
      "here",
      "there",
      "now",
    ];
    for (const w of affirmations) this.add(w);
  }
}
