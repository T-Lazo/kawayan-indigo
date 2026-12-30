const FLICK = 250; // px per second

/**
 * Moves the Lookbook row: dragging and flicking with a mouse, stepping with the arrows, and one
 * gentle nudge when it first comes into view. Everything starts from where the row is and how fast
 * it is going, so it can be caught or sent on at any moment. Touch and trackpad scrolling stay native.
 */
export function moveRow(row: HTMLElement) {
  const photos = [...row.querySelectorAll<HTMLElement>(".lookbook-photo")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController();
  const listen = { passive: true, signal: off.signal } as const;

  let x = 0; // where the row is, and past either end while it is being pulled there
  let velocity = 0;
  let target: number | null = null; // set while the row glides
  let end = 0;
  let stops: number[] = [];
  let frame = 0;
  let loose = false; // the browser's own snapping is off while the row is moved from here
  let touching = false;
  let idle = 0;
  let grab: { id: number; pointer: number; from: number; moved: boolean; trail: [number, number][] } | null = null;

  const loosen = () => {
    if (loose) return;
    loose = true;
    row.style.scrollSnapType = "none";
    end = row.scrollWidth - row.clientWidth;
    const lefts = [...row.children].map((child) => child.getBoundingClientRect().left);
    stops = [...new Set(lefts.map((left) => Math.min(left - lefts[0], end)))];
  };

  const rest = () => {
    target = null;
    velocity = 0;
    loose = false;
    row.style.scrollSnapType = "";
  };

  /** Past either end the row gives less and less, like cloth pulled tight. */
  const place = () => {
    const over = x < 0 ? x : Math.max(0, x - end);
    const width = row.clientWidth;
    const give = (over * width * 0.55) / (width + 0.55 * Math.abs(over));
    photos.forEach((photo) => (photo.style.translate = give ? `${-give}px` : ""));
    row.scrollLeft = x;
  };

  /** Springs to a photo from the current position and speed. Damping below 1 lets a flick overshoot a touch. */
  const glide = (to: number, stiffness: number, damping: number) => {
    window.cancelAnimationFrame(frame);
    target = to;
    if (reduced.matches) {
      x = to;
      place();
      rest();
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      for (let left = Math.min((now - last) / 1000, 1 / 30); left > 0; left -= 1 / 480) {
        const time = Math.min(left, 1 / 480);
        velocity += (stiffness * stiffness * (to - x) - 2 * damping * stiffness * velocity) * time;
        x += velocity * time;
      }
      last = now;
      const there = Math.abs(to - x) < 0.3 && Math.abs(velocity) < 6;
      if (there) x = to;
      place();
      if (there) rest();
      else frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
  };

  const nearest = (point: number) => stops.reduce((a, b) => (Math.abs(b - point) < Math.abs(a - point) ? b : a));

  /** Lets go: the row carries on to the photo the throw was heading for. */
  const release = () => {
    let to = nearest(x + velocity * 0.25);
    if (Math.abs(velocity) < FLICK) return glide(to, 10, 1);
    const ahead = velocity > 0 ? stops.find((stop) => stop > x + 1) : stops.findLast((stop) => stop < x - 1);
    if (ahead !== undefined && (to - x) * velocity <= 0) to = ahead;
    glide(to, Math.min(12, Math.max(6.5, Math.abs(velocity / (to - x || 1)))), 0.85);
  };

  // The nudge: once the row is in view and the page has come to rest, it drifts left and settles back
  // to show there is more to see. The whole row moves as one.
  let moves: Animation[] = [];
  let pause = 0;
  let inView = false;
  let nudged = reduced.matches;

  const nudge = async () => {
    // Photos still arriving would make it stutter, so wait for the ones on screen.
    const visible = photos.filter((photo) => photo.getBoundingClientRect().left < window.innerWidth + 100);
    await Promise.all(
      visible.map((photo) =>
        photo
          .querySelector("img")
          ?.decode()
          .catch(() => {}),
      ),
    );
    if (nudged || !inView) return;
    nudged = true;
    seen.disconnect();
    if (row.scrollLeft > 2 || row.scrollWidth <= row.clientWidth) return;
    moves = photos.map((photo) =>
      photo.animate(
        [
          { transform: "translateX(0)", easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
          { transform: "translateX(-70px)", offset: 0.42, easing: "cubic-bezier(0.45, 0, 0.15, 1)" },
          { transform: "translateX(0)" },
        ],
        { duration: 2600 },
      ),
    );
  };
  const settle = () => {
    window.clearTimeout(pause);
    if (inView && !nudged) pause = window.setTimeout(nudge, 220);
  };
  /** Ends the nudge and says how far along it was. */
  const endNudge = () => {
    nudged = true;
    const running = moves.some((move) => move.playState === "running");
    const shift = running ? new DOMMatrix(getComputedStyle(photos[0]).transform).m41 : 0;
    moves.forEach((move) => move.cancel());
    moves = [];
    return shift;
  };
  /** A swipe scrolls natively, so the nudge just eases home underneath it. */
  const easeHome = () => {
    const shift = endNudge();
    if (!shift) return;
    photos.forEach((photo) =>
      photo.animate([{ transform: `translateX(${shift}px)` }, { transform: "none" }], {
        duration: 260,
        easing: "ease-out",
      }),
    );
  };
  const seen = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      settle();
    },
    { threshold: 0.6 },
  );
  if (!nudged) seen.observe(row);
  window.addEventListener("scroll", settle, listen);

  /** Takes over from wherever the row is, mid-nudge included. Returns whether it was moving. */
  const take = () => {
    if (target !== null) return true;
    const shift = endNudge();
    x = row.scrollLeft - shift;
    velocity = 0;
    if (!shift) return false;
    loosen();
    place();
    return true;
  };

  const step = (direction: 1 | -1) => {
    take();
    loosen();
    // Quick presses add up, because each one counts from where the row is heading.
    const from = target ?? x;
    const next = direction === 1 ? stops.find((stop) => stop > from + 4) : stops.findLast((stop) => stop < from - 4);
    if (next !== undefined) glide(next, 11, 1);
    else if (target === null) release();
  };

  row.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse") return easeHome();
      if (event.button !== 0) return;
      const moving = take();
      window.cancelAnimationFrame(frame);
      target = null;
      velocity = 0;
      row.setPointerCapture(event.pointerId);
      grab = { id: event.pointerId, pointer: event.clientX, from: x, moved: moving, trail: [] };
    },
    listen,
  );
  row.addEventListener(
    "pointermove",
    (event) => {
      if (!grab || event.pointerId !== grab.id) return;
      if (!grab.moved) {
        if (Math.abs(event.clientX - grab.pointer) < 4) return;
        grab.moved = true;
        grab.pointer = event.clientX;
      }
      loosen();
      grab.trail = [...grab.trail.slice(-12), [event.timeStamp, event.clientX]];
      x = grab.from + grab.pointer - event.clientX;
      place();
    },
    listen,
  );
  const drop = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const { moved, trail } = grab;
    grab = null;
    if (!moved) return;
    const recent = trail.filter(([time]) => event.timeStamp - time < 90);
    const [first, last] = [recent[0], recent[recent.length - 1]];
    velocity = first && last[0] > first[0] ? ((first[1] - last[1]) / (last[0] - first[0])) * 1000 : 0;
    release();
  };
  row.addEventListener("pointerup", drop, listen);
  row.addEventListener("pointercancel", drop, listen);

  row.addEventListener(
    "keydown",
    (event) => {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!direction || event.metaKey || event.ctrlKey || event.altKey) return easeHome();
      event.preventDefault();
      step(direction);
    },
    { signal: off.signal },
  );

  // A swipe or trackpad scroll takes over mid-glide. Once it stops, the row settles on the nearest photo.
  const settleSoon = () => {
    window.clearTimeout(idle);
    if (!loose || target !== null || grab) return;
    idle = window.setTimeout(() => {
      if (!loose || target !== null || grab || touching) return;
      x = row.scrollLeft;
      glide(nearest(x), 10, 1);
    }, 160);
  };
  const interrupt = () => {
    if (target === null || x < 0 || x > end) return;
    window.cancelAnimationFrame(frame);
    target = null;
    velocity = 0;
    settleSoon();
  };
  const touch = (event: TouchEvent) => {
    touching = event.touches.length > 0;
    if (event.type === "touchstart") {
      easeHome();
      interrupt();
    } else settleSoon();
  };
  row.addEventListener("touchstart", touch, listen);
  row.addEventListener("touchend", touch, listen);
  row.addEventListener("touchcancel", touch, listen);
  row.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) interrupt();
    },
    listen,
  );
  row.addEventListener(
    "scroll",
    () => {
      if (moves.length) easeHome();
      settleSoon();
    },
    listen,
  );

  const stop = () => {
    off.abort();
    seen.disconnect();
    window.clearTimeout(pause);
    window.clearTimeout(idle);
    window.cancelAnimationFrame(frame);
    endNudge();
    rest();
  };

  return { step, stop };
}
