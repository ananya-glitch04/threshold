const State = {
  act: 0,
  mouseX: window.innerWidth / 2,
  mouseY: window.innerHeight / 2,
  mouseSpeed: 0,
  lastMouseX: window.innerWidth / 2,
  lastMouseY: window.innerHeight / 2,
  idleTime: 0,
  lastActivity: Date.now(),
  intention: "",
  intentionTimestamp: null,
  orbBreathHeld: false,
  orbBreathProgress: 0,
  orbGrown: false,
  vesselDone: false,
  mirrorDone: false,
  whispersShown: 0,
  chromaticOffset: 0,
};

function resetIdle() {
  State.idleTime = 0;
  State.lastActivity = Date.now();
}

window.addEventListener("mousemove", (e) => {
  State.mouseX = e.clientX;
  State.mouseY = e.clientY;
  const dx = e.clientX - State.lastMouseX;
  const dy = e.clientY - State.lastMouseY;
  State.mouseSpeed = Math.sqrt(dx * dx + dy * dy);
  State.lastMouseX = e.clientX;
  State.lastMouseY = e.clientY;
  resetIdle();
});

window.addEventListener("mouseleave", () => {
  State.mouseSpeed = 0;
});

window.addEventListener("keydown", resetIdle);
window.addEventListener("touchstart", resetIdle);
