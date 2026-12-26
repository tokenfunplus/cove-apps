// Each pair is a seamless 1792px sRGB albedo and a linear height field.
// The small UI crops never cause a full-size texture to be decoded.
window.Strata = (() => {
  const owners = new WeakMap();
  const indexOf = (i) => Number.isInteger(i) && i >= 0 && i < 4 ? i : 0;
  const preview = (i) => window.GRAINS[indexOf(i)][2];

  function apply(material, index, onReady) {
    const i = indexOf(index);
    let owner = owners.get(material);
    if (!owner) {
      owner = { active: -1, pending: null };
      owners.set(material, owner);
      const release = () => {
        owner.pending = null;
        if (owner.active >= 0) {
          material.map.dispose();
          material.bumpMap.dispose();
          material.map = material.bumpMap = null;
        }
        owners.delete(material);
        material.removeEventListener("dispose", release);
      };
      material.addEventListener("dispose", release);
    }
    if (owner.active === i) {
      owner.pending = null;
      return;
    }
    if (owner.pending?.index === i) {
      if (onReady) owner.pending.ready = onReady;
      return;
    }

    // Keep the old surface visible through both decodes. A stale request never
    // touches the material, including during fast taps or an undo.
    const task = (owner.pending = { index: i, ready: onReady });
    const images = window.GRAINS[i].slice(0, 2).map((url) => {
      const image = new Image();
      image.src = url;
      return image;
    });
    Promise.all(images.map((image) => image.decode())).then(() => {
      if (owner.pending !== task) return;
      const [map, bump] = images.map((image) => {
        const texture = new THREE.Texture(image);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(40 / 5.8, 18 / 5.8);
        texture.anisotropy = 4;
        texture.needsUpdate = true;
        return texture;
      });
      map.colorSpace = THREE.SRGBColorSpace;
      if (owner.active >= 0) {
        material.map.dispose();
        material.bumpMap.dispose();
      } else material.needsUpdate = true;
      material.map = map;
      material.bumpMap = bump;
      material.bumpScale = [0.045, 0.052, 0.021, 0.039][i];
      material.roughness = [0.63, 0.84, 0.76, 0.5][i];
      owner.active = i;
      owner.pending = null;
      task.ready?.();
    }, () => {
      // Keep the previous pair or the untiled base under memory pressure.
      if (owner.pending === task) owner.pending = null;
    });
  }
  return { preview, apply };
})();
