// Keep a common construction and animation API for the aquarium and specimen viewer.
window.Marine = (() => {
  function make(k, seed) {
    if (!["jelly", "seahorse"].includes(k)) return Swimmers.make(k, seed);
    return Drifters.make(k, seed);
  }
  function animate(model, t, speed = 1) {
    if (model.userData.drifter) return Drifters.animate(model, t, speed);
    Swimmers.animate(model, t, speed);
  }
  return { make, animate };
})();
