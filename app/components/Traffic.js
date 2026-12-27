"use client";

import { useEffect, useRef, useState } from "react";
import { traffic } from "@/content/portfolio";
import s from "../style.module.css";

const POOL = traffic[0].count;
const INK = 0xfff0f2f2; // paper, as ABGR
const HOT = 0xff2f44ef; // the red, lifted so it reads on black

// Even dot positions inside a number: a hexagonal grid, sized so that exactly `count` points land on the glyphs.
function layout(text, count, W, H, style) {
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const set = (size) => {
    ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${-0.05 * size}px`;
  };
  set(100);
  const size = Math.min((W * 97) / ctx.measureText(text).width, H / 0.88);
  set(size);
  ctx.fillText(text, 0, size * 0.75);
  const { data } = ctx.getImageData(0, 0, W, H);

  const grid = (pitch) => {
    const points = [];
    for (let row = 0, y = pitch / 2; y < H; row++, y += pitch * 0.866)
      for (let x = row % 2 ? pitch : pitch / 2; x < W; x += pitch)
        if (data[((y | 0) * W + (x | 0)) * 4 + 3] > 127) points.push([x, y]);
    return points;
  };
  let area = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 127) area++;
  let low = 0.5 * Math.sqrt(area / count);
  let high = 1.5 * Math.sqrt(area / count);
  for (let i = 0; i < 9; i++) {
    const middle = (low + high) / 2;
    if (grid(middle).length >= count) low = middle;
    else high = middle;
  }
  const points = grid(low);
  // Drop the few extra points evenly, then sort by x so neighbours travel together.
  const kept = Array.from({ length: count }, (_, i) => points[Math.floor((i * points.length) / count)]);
  kept.sort((a, b) => a[0] - b[0]);
  return { points: kept, radius: Math.max(0.5, low * 0.36) };
}

function start(canvas, number, still) {
  const ctx = canvas.getContext("2d");
  const style = getComputedStyle(number);
  let W, H, dpr, per, image, pixels, x, y, tx, ty, speed, shown, radius, goal, frame, last, visible, choice;
  const pointer = { x: 0, y: 0, on: false };
  const cache = new Map();

  function size() {
    const small = canvas.clientWidth < 600;
    dpr = small ? 3 : 2; // finer than the screen on purpose: a tight grid shows stripes otherwise
    per = small ? 5 : 1; // a phone has no room for 50,000 dots
    W = Math.round(canvas.clientWidth * dpr);
    H = Math.round(canvas.clientHeight * dpr);
    Object.assign(canvas, { width: W, height: H });
    image = ctx.createImageData(W, H);
    pixels = new Uint32Array(image.data.buffer);
    cache.clear();
    const n = POOL / per;
    [x, y, tx, ty, speed] = Array.from({ length: 5 }, () => new Float32Array(n));
    for (let i = 0; i < n; i++) {
      x[i] = (i / n) * W * 0.8 + Math.random() * W * 0.2;
      y[i] = Math.random() * H;
      speed[i] = 0.05 + Math.random() * 0.11;
    }
    radius = dpr / 2;
  }

  // Every dot in the pool heads for a place in the number. For a smaller number several dots share
  // a place and land as one, so what you see is the exact count.
  function aim(item) {
    if (!cache.has(item)) cache.set(item, layout(item.value, item.count / per, W, H, style));
    const { points, radius: r } = cache.get(item);
    shown = points.length;
    goal = r;
    for (let i = 0; i < x.length; i++) [tx[i], ty[i]] = points[Math.floor((i * shown) / x.length)];
    if (still) {
      x.set(tx);
      y.set(ty);
      radius = r;
    }
    wake();
  }

  function draw(now) {
    const step = still ? 1 : Math.min((now - last) / 16.7, 3) || 1;
    last = now;
    const n = x.length;
    const share = n / shown;
    const reach = 90 * dpr;
    let moving = 0;
    radius += (goal - radius) * Math.min(1, 0.08 * step);
    const disc = (r) => {
      const rows = [];
      for (let dy = -Math.floor(r); dy <= r; dy++) rows.push([dy, Math.sqrt(r * r - dy * dy)]);
      return rows;
    };
    const full = disc(radius);
    const speck = disc(Math.min(radius, dpr / 2));
    pixels.fill(0);
    for (let i = 0; i < n; i++) {
      let gx = tx[i];
      let gy = ty[i];
      let colour = INK;
      if (pointer.on) {
        const dx = gx - pointer.x;
        const dy = gy - pointer.y;
        const far = Math.hypot(dx, dy);
        if (far < reach) {
          const push = ((1 - far / reach) ** 2 * 46 * dpr) / (far || 1);
          gx += dx * push;
          gy += dy * push;
          colour = HOT;
        }
      }
      const k = still ? 1 : 1 - (1 - speed[i]) ** step;
      const mx = (gx - x[i]) * k;
      const my = (gy - y[i]) * k;
      x[i] += mx;
      y[i] += my;
      const left = Math.abs(gx - x[i]) + Math.abs(gy - y[i]);
      const extra = share > 1 && i > 0 && Math.floor((i * shown) / n) === Math.floor(((i - 1) * shown) / n);
      if (left > 0.4) moving++;
      else if (extra) continue;
      for (const [dy, half] of extra ? speck : full) {
        const row = Math.round(y[i]) + dy;
        if (row < 0 || row >= H) continue;
        const from = Math.max(0, Math.round(x[i] - half));
        const to = Math.min(W, Math.max(from + 1, Math.round(x[i] + half)));
        for (let c = from; c < to; c++) pixels[row * W + c] = colour;
      }
    }
    ctx.putImageData(image, 0, 0);
    frame = visible && (moving || Math.abs(goal - radius) > 0.02) ? requestAnimationFrame(draw) : 0;
  }

  function wake() {
    if (frame || !visible || !choice) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }

  const move = (event) => {
    const box = canvas.getBoundingClientRect();
    Object.assign(pointer, { x: (event.clientX - box.left) * dpr, y: (event.clientY - box.top) * dpr, on: true });
    wake();
  };
  const leave = () => {
    pointer.on = false;
    wake();
  };
  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      wake();
    },
    { threshold: 0.3 }
  );
  let width = canvas.clientWidth;
  const resized = new ResizeObserver(() => {
    if (canvas.clientWidth === width) return;
    width = canvas.clientWidth;
    size();
    if (choice) aim(choice);
  });

  size();
  seen.observe(canvas);
  resized.observe(canvas);
  if (!still) {
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
  }
  return {
    show(item) {
      choice = item;
      aim(item);
    },
    stop() {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    },
  };
}

// The scale of the work, drawn at scale: a number made of that many dots.
export default function Traffic() {
  const [picked, setPicked] = useState(traffic[0]);
  const [ready, setReady] = useState(false);
  const canvas = useRef(null);
  const number = useRef(null);
  const dots = useRef(null);

  useEffect(() => {
    let gone = false;
    const { fontWeight, fontFamily } = getComputedStyle(number.current);
    document.fonts.load(`${fontWeight} 100px ${fontFamily}`, "0").finally(() => {
      if (gone) return;
      dots.current = start(canvas.current, number.current, matchMedia("(prefers-reduced-motion: reduce)").matches);
      dots.current.show(traffic[0]);
      setReady(true);
    });
    return () => {
      gone = true;
      dots.current?.stop();
    };
  }, []);

  const pick = (item) => {
    setPicked(item);
    dots.current?.show(item);
  };

  return (
    <section id="traffic" className={s.traffic} data-ready={ready || undefined}>
      <header>
        <h2>Traffic I have handled</h2>
        <p aria-live="polite">
          <span className={s.wide}>
            {picked.count.toLocaleString("en-US")} dots. Each one is {picked.one}.
          </span>
          <span className={s.narrow}>
            {(picked.count / 5).toLocaleString("en-US")} dots. Each one stands for {picked.five}.
          </span>
        </p>
      </header>
      <div className={s.field} aria-hidden="true">
        <span ref={number}>{picked.value}</span>
        <canvas ref={canvas} />
      </div>
      <ul>
        {traffic.map((item) => (
          <li key={item.value}>
            <button type="button" aria-pressed={item === picked} onClick={() => pick(item)}>
              <b>{item.value}</b> {item.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
