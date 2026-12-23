/* Littlespring · hands microphone sound to the page in small pieces (used only while the 🎤 is listening). */
registerProcessor('ls-rec', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.n = 0 }
  process(i) { const c = i[0][0]; if (c) for (const x of c) { this.b[this.n++] = x; if (this.n === 2048) { this.port.postMessage(this.b.slice()); this.n = 0 } } return true }
});
