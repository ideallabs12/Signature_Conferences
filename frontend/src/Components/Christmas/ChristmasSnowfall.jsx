import React, { useEffect, useRef } from "react";

/**
 * Multi-depth 3D Snowfall Component
 * Renders natural snowfall across three depth planes (back, mid, front)
 * with perspective sizing, bokeh depth-of-field blur, organic wind gusts,
 * sinusoidal flutter, and subtle mouse parallax.
 *
 * Props:
 * - layer: "all" | "back" | "mid" | "front" | "back-mid" (default: "all")
 * - scope: "fixed" | "absolute" (default: "fixed")
 * - zIndex: number (default: 40)
 * - intensity: number (default: 1) — multiplier for snowflake count
 * - parallax: boolean (default: true)
 */

const LAYER_CONFIGS = {
  back: {
    countDesktop: 75,
    countMobile: 35,
    radiusMin: 1.0,
    radiusMax: 2.3,
    speedMin: 18,
    speedMax: 38,
    opacityMin: 0.22,
    opacityMax: 0.48,
    swayAmpMin: 8,
    swayAmpMax: 20,
    swayFreqMin: 0.35,
    swayFreqMax: 0.85,
    windFactor: 0.35,
    parallaxFactor: 6,
    blurStrength: 0.35, // soft distant mist
    isCrystalChance: 0,
  },
  mid: {
    countDesktop: 55,
    countMobile: 26,
    radiusMin: 2.4,
    radiusMax: 4.8,
    speedMin: 42,
    speedMax: 78,
    opacityMin: 0.55,
    opacityMax: 0.88,
    swayAmpMin: 18,
    swayAmpMax: 42,
    swayFreqMin: 0.5,
    swayFreqMax: 1.15,
    windFactor: 0.75,
    parallaxFactor: 16,
    blurStrength: 0.15, // crisp focal plane
    isCrystalChance: 0.25,
  },
  front: {
    countDesktop: 22,
    countMobile: 10,
    radiusMin: 6.5,
    radiusMax: 13.5,
    speedMin: 90,
    speedMax: 155,
    opacityMin: 0.32,
    opacityMax: 0.68,
    swayAmpMin: 32,
    swayAmpMax: 70,
    swayFreqMin: 0.65,
    swayFreqMax: 1.3,
    windFactor: 1.35,
    parallaxFactor: 34,
    blurStrength: 0.78, // foreground bokeh depth-of-field
    isCrystalChance: 0,
  },
};

function rand(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Pre-renders a soft radial snowflake sprite to an offscreen canvas
 * so drawing hundreds of depth-blurred flakes stays 60fps with zero shadowBlur cost.
 */
function createFlakeSprite(size, blurStrength) {
  const dim = Math.ceil(size * 2 + 4);
  const off = document.createElement("canvas");
  off.width = dim;
  off.height = dim;
  const ctx = off.getContext("2d");
  const cx = dim / 2;
  const cy = dim / 2;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
  const coreStop = Math.max(0.08, 0.55 - blurStrength * 0.48);
  const midStop = Math.max(coreStop + 0.15, 0.82 - blurStrength * 0.25);

  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(coreStop, "rgba(245, 250, 255, 0.88)");
  grad.addColorStop(midStop, `rgba(225, 240, 255, ${(0.35 * (1 - blurStrength * 0.45)).toFixed(2)})`);
  grad.addColorStop(1, "rgba(220, 238, 255, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.fill();

  return off;
}

/**
 * Pre-renders a delicate 6-point ice crystal sprite for midground focal flakes.
 */
function createCrystalSprite(size) {
  const dim = Math.ceil(size * 2 + 6);
  const off = document.createElement("canvas");
  off.width = dim;
  off.height = dim;
  const ctx = off.getContext("2d");
  const cx = dim / 2;
  const cy = dim / 2;

  // Soft outer glow
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  glow.addColorStop(0.45, "rgba(230, 244, 255, 0.35)");
  glow.addColorStop(1, "rgba(230, 244, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.fill();

  // Subtle 6-arm star
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = Math.max(0.7, size * 0.14);
  ctx.lineCap = "round";
  const arm = size * 0.78;
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * arm, cy + Math.sin(angle) * arm);
    ctx.stroke();
  }

  return off;
}

function resolveLayers(layerProp) {
  if (layerProp === "back") return ["back"];
  if (layerProp === "mid") return ["mid"];
  if (layerProp === "front") return ["front"];
  if (layerProp === "back-mid") return ["back", "mid"];
  return ["back", "mid", "front"];
}

export default function ChristmasSnowfall({
  layer = "all",
  scope = "fixed",
  zIndex = 40,
  intensity = 1,
  parallax = true,
  className = "",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect user reduced-motion preference
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (motionQuery?.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const activeLayers = resolveLayers(layer);
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;

    // Smooth mouse parallax target
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 };

    const onMouseMove = (e) => {
      if (!parallax) return;
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    // Build reusable sprite cache per layer
    const sprites = {
      back: createFlakeSprite(8, LAYER_CONFIGS.back.blurStrength),
      mid: createFlakeSprite(12, LAYER_CONFIGS.mid.blurStrength),
      midCrystal: createCrystalSprite(14),
      front: createFlakeSprite(24, LAYER_CONFIGS.front.blurStrength),
    };

    let flakes = [];

    const createFlake = (layerName, initialRandomY = false) => {
      const cfg = LAYER_CONFIGS[layerName];
      // Continuous depth z in [0, 1] within the layer for natural micro-variation
      const depthT = Math.random();
      const radius = cfg.radiusMin + depthT * (cfg.radiusMax - cfg.radiusMin);
      const speed = cfg.speedMin + depthT * (cfg.speedMax - cfg.speedMin);
      const opacity = cfg.opacityMin + depthT * (cfg.opacityMax - cfg.opacityMin);
      const isCrystal = layerName === "mid" && Math.random() < cfg.isCrystalChance;

      return {
        layerName,
        x: rand(-40, width + 40),
        y: initialRandomY ? rand(-height * 0.1, height + 20) : rand(-radius * 4 - 40, -radius * 2),
        radius,
        speed,
        baseOpacity: opacity,
        swayAmp: rand(cfg.swayAmpMin, cfg.swayAmpMax),
        swayFreq: rand(cfg.swayFreqMin, cfg.swayFreqMax),
        swayPhase: rand(0, Math.PI * 2),
        driftSpeed: rand(-8, 12) * cfg.windFactor,
        windFactor: cfg.windFactor,
        parallaxFactor: cfg.parallaxFactor * (0.7 + depthT * 0.6),
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(1.2, 2.8),
        rotation: rand(0, Math.PI * 2),
        rotationSpeed: rand(-0.6, 0.6),
        isCrystal,
      };
    };

    const initFlakes = () => {
      const isMobile = window.innerWidth < 768;
      const list = [];
      for (const layerName of activeLayers) {
        const cfg = LAYER_CONFIGS[layerName];
        const baseCount = isMobile ? cfg.countMobile : cfg.countDesktop;
        const count = Math.max(4, Math.round(baseCount * intensity));
        for (let i = 0; i < count; i++) {
          list.push(createFlake(layerName, true));
        }
      }
      flakes = list;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (scope === "absolute" && parent) {
        width = parent.clientWidth || window.innerWidth;
        height = parent.clientHeight || window.innerHeight;
      } else {
        width = window.innerWidth;
        height = window.innerHeight;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (flakes.length === 0) {
        initFlakes();
      }
    };

    resize();

    let resizeObserver = null;
    if (scope === "absolute" && canvas.parentElement && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener("resize", resize);
    if (parallax) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
    }

    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now) => {
      // Clamp delta so tab switches don't cause jumps
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Smoothly ease mouse parallax
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3.5);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3.5);

      // Natural winter wind gust (gentle layered sine waves)
      const windGust =
        Math.sin(elapsed * 0.28) * 16 +
        Math.sin(elapsed * 0.73 + 1.4) * 8 +
        10; // slight prevailing breeze to the right

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        // Vertical fall + subtle organic speed wobble
        const verticalWobble = 1 + Math.sin(elapsed * f.swayFreq * 0.8 + f.swayPhase) * 0.12;
        f.y += f.speed * verticalWobble * dt;

        // Horizontal drift from prevailing wind + individual sway
        const swayVel =
          Math.cos(elapsed * f.swayFreq + f.swayPhase) * f.swayAmp * f.swayFreq * 0.45;
        f.x += (windGust * f.windFactor + f.driftSpeed + swayVel) * dt;
        f.rotation += f.rotationSpeed * dt;

        // Wrap around horizontally and respawn smoothly at top
        const margin = f.radius * 3 + 50;
        if (f.y > height + margin) {
          f.y = -margin * 0.6;
          f.x = rand(-40, width + 40);
        }
        if (f.x > width + margin) {
          f.x = -margin;
        } else if (f.x < -margin) {
          f.x = width + margin;
        }

        // Apply 3D depth parallax offset
        const drawX = f.x - mouse.x * f.parallaxFactor;
        const drawY = f.y - mouse.y * (f.parallaxFactor * 0.45);

        // Subtle shimmer/twinkle
        const twinkle = 0.85 + 0.15 * Math.sin(elapsed * f.twinkleSpeed + f.twinklePhase);
        ctx.globalAlpha = Math.max(0, Math.min(1, f.baseOpacity * twinkle));

        const drawSize = f.radius * 2.4;

        if (f.isCrystal) {
          ctx.save();
          ctx.translate(drawX, drawY);
          ctx.rotate(f.rotation);
          ctx.drawImage(sprites.midCrystal, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          ctx.restore();
        } else {
          const sprite = sprites[f.layerName];
          ctx.drawImage(sprite, drawX - drawSize / 2, drawY - drawSize / 2, drawSize, drawSize);
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      if (parallax) {
        window.removeEventListener("mousemove", onMouseMove);
      }
    };
  }, [layer, scope, intensity, parallax]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: scope === "absolute" ? "absolute" : "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex,
        pointerEvents: "none",
      }}
    />
  );
}
