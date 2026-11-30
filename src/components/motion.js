(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function populateStarfield(groupEl, count = 75, seed = 1337, maxY = 1480) {
    if (!groupEl) return [];
    const rand = mulberry32(seed);
    const stars = [];
    for (let i = 0; i < count; i++) {
      const cx = Math.round(rand() * 1040 + 20);
      const cy = Math.round(rand() * (maxY - 40) + 20);
      const r = +(1.5 + rand() * 3.8).toFixed(2);
      const isCross = i % 9 === 0;
      const fill = i % 3 === 0 ? "#CBD5FF" : i % 7 === 0 ? "#FFEBA8" : "#FFFFFF";
      const baseOpacity = +(0.38 + rand() * 0.62).toFixed(2);

      if (isCross) {
        const arm = r * 2.8;
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute(
          "d",
          `M ${cx} ${cy - arm} Q ${cx} ${cy} ${cx + arm} ${cy} Q ${cx} ${cy} ${cx} ${cy + arm} Q ${cx} ${cy} ${cx - arm} ${cy} Q ${cx} ${cy} ${cx} ${cy - arm} Z`
        );
        path.setAttribute("fill", fill);
        path.setAttribute("opacity", String(baseOpacity));
        groupEl.appendChild(path);
        stars.push(path);
      } else {
        const circle = document.createElementNS(SVG_NS, "circle");
        circle.setAttribute("cx", String(cx));
        circle.setAttribute("cy", String(cy));
        circle.setAttribute("r", String(r));
        circle.setAttribute("fill", fill);
        circle.setAttribute("opacity", String(baseOpacity));
        groupEl.appendChild(circle);
        stars.push(circle);
      }
    }
    return stars;
  }

  function squashImpact(tl, target, atTime, opts = {}) {
    const sx = opts.squashX ?? 1.26;
    const sy = opts.squashY ?? 0.76;
    const origin = opts.transformOrigin ?? "50% 100%";
    tl.to(
      target,
      {
        scaleX: sx,
        scaleY: sy,
        duration: 0.08,
        ease: "power2.out",
        transformOrigin: origin,
      },
      atTime
    );
    tl.to(
      target,
      {
        scaleX: 0.93,
        scaleY: 1.09,
        duration: 0.1,
        ease: "power2.out",
        transformOrigin: origin,
      },
      atTime + 0.08
    );
    tl.to(
      target,
      {
        scaleX: 1,
        scaleY: 1,
        duration: 0.22,
        ease: "elastic.out(1.05, 0.45)",
        transformOrigin: origin,
      },
      atTime + 0.18
    );
  }

  function anticipateAndPop(tl, target, atTime, opts = {}) {
    const origin = opts.transformOrigin ?? "50% 80%";
    tl.to(
      target,
      {
        scaleX: 1.16,
        scaleY: 0.82,
        duration: 0.09,
        ease: "power2.in",
        transformOrigin: origin,
      },
      atTime
    );
    tl.to(
      target,
      {
        scaleX: 0.86,
        scaleY: 1.18,
        duration: 0.12,
        ease: "power3.out",
        transformOrigin: origin,
      },
      atTime + 0.09
    );
    tl.to(
      target,
      {
        scaleX: 1,
        scaleY: 1,
        duration: 0.22,
        ease: "back.out(2.0)",
        transformOrigin: origin,
      },
      atTime + 0.21
    );
  }

  function cameraShake(tl, target, atTime, intensity = 16, duration = 0.32) {
    const steps = Math.max(4, Math.round(duration / 0.035));
    const stepDur = duration / steps;
    for (let i = 0; i < steps - 1; i++) {
      const decay = 1 - i / steps;
      const signX = i % 2 === 0 ? 1 : -1;
      const signY = i % 3 === 0 ? -1 : 1;
      const ampX = Math.round(intensity * decay * signX);
      const ampY = Math.round(intensity * 0.72 * decay * signY);
      const rot = +(intensity * 0.06 * decay * signX).toFixed(2);
      tl.to(
        target,
        {
          x: ampX,
          y: ampY,
          rotation: rot,
          duration: stepDur,
          ease: "none",
          transformOrigin: "50% 50%",
        },
        atTime + i * stepDur
      );
    }
    tl.to(
      target,
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration: stepDur,
        ease: "power2.out",
        transformOrigin: "50% 50%",
      },
      atTime + (steps - 1) * stepDur
    );
  }

  function getSceneData(sceneId) {
    const data = window.__TIMING_DATA__;
    if (!data || !Array.isArray(data.scenes)) return null;
    return data.scenes.find((s) => s.id === sceneId) || null;
  }

  function findWordTime(sceneId, wordNeedle, fallbackLocalSec = 0) {
    const scene = getSceneData(sceneId);
    if (!scene || !Array.isArray(scene.words)) return fallbackLocalSec;
    const needle = wordNeedle.toLowerCase();
    const match = scene.words.find((w) => w.word.toLowerCase().includes(needle));
    if (!match) return fallbackLocalSec;
    return Math.max(0, +(match.start - scene.start).toFixed(3));
  }

  window.SlapstickMotion = {
    populateStarfield,
    squashImpact,
    anticipateAndPop,
    cameraShake,
    getSceneData,
    findWordTime,
  };
})();
