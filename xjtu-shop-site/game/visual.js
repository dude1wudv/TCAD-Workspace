export const points = { near: [.55, .53], far: [.71, .35] };

const impactAnimations = new WeakMap();

export function prepareCanvas(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const context = canvas.getContext('2d');
  if (!context) return null;

  const dpr = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  if (!pixelWidth || !pixelHeight) return null;

  context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

function themeColor(style, name, fallback) {
  return style.getPropertyValue(name).trim() || fallback;
}

function ring(context, x, y, radius) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
}

export function showImpact(canvas, experiment, reducedMotion) {
  impactAnimations.get(canvas)?.();
  const surface = prepareCanvas(canvas);
  if (!surface || !experiment || experiment.impact === 'none') return;

  const [targetX, targetY] = points[experiment.impact];
  const high = experiment.power === 'high';
  const amber = themeColor(getComputedStyle(canvas), '--impact-color', '#d9943d');

  function paint({ context, width, height }, progress) {
    const x = targetX * width;
    const y = targetY * height;
    const startX = .28 * width;
    const startY = .12 * height;
    const bendX = .45 * width;
    const bendY = .16 * height;
    const travel = Math.min(progress / .53, 1);
    // Split the quadratic at the current progress so the trail follows one curve.
    const controlX = startX + (bendX - startX) * travel;
    const controlY = startY + (bendY - startY) * travel;
    const tailX = bendX + (x - bendX) * travel;
    const tailY = bendY + (y - bendY) * travel;

    context.save();
    context.strokeStyle = amber;
    context.lineCap = 'round';
    context.lineWidth = high ? 2.4 : 1.6;
    context.globalAlpha = .8 - .26 * progress;
    context.beginPath();
    context.moveTo(startX, startY);
    context.quadraticCurveTo(
      controlX,
      controlY,
      controlX + (tailX - controlX) * travel,
      controlY + (tailY - controlY) * travel,
    );
    context.stroke();

    if (travel === 1) {
      const fade = (progress - .53) / .47;
      const radius = high ? 7 : 5;
      context.lineWidth = 1.25;
      context.globalAlpha = .58;
      ring(context, x, y, radius);
      if (fade < 1) {
        context.globalAlpha = .42 * (1 - fade);
        ring(context, x, y, radius + 2 + (high ? 14 : 9) * fade);
      }
    }
    context.restore();
  }

  if (reducedMotion) {
    paint(surface, 1);
    return;
  }
  if (!canvas.isConnected) return;

  let frameId;
  let startTime;
  const cancel = () => {
    cancelAnimationFrame(frameId);
    impactAnimations.delete(canvas);
  };

  function frame(time) {
    if (!canvas.isConnected) {
      cancel();
      return;
    }
    startTime ??= time;
    const progress = Math.min((time - startTime) / 640, 1);
    const currentSurface = prepareCanvas(canvas);
    if (!currentSurface) {
      cancel();
      return;
    }
    paint(currentSurface, progress);
    if (progress < 1) frameId = requestAnimationFrame(frame);
    else impactAnimations.delete(canvas);
  }

  frameId = requestAnimationFrame(frame);
  impactAnimations.set(canvas, cancel);
}

function paintWave(canvas, experiment, records = [experiment], activeSample) {
  const surface = prepareCanvas(canvas);
  if (!surface || !experiment) return;

  const { context, width, height } = surface;
  const style = getComputedStyle(canvas);
  const waveColor = themeColor(style, '--wave-color', '#bf782a');
  const gridColor = themeColor(style, '--wave-grid-color', 'rgba(128, 106, 82, .28)');
  const sampleColor = themeColor(style, '--wave-sample-color', waveColor);
  const left = .07 * width;
  const right = .93 * width;
  const high = .27 * height;
  const low = .73 * height;
  const early = experiment.sample === 'early';
  const observed = experiment.reading === 1 ? high : low;
  const opposite = observed === high ? low : high;
  const recovering = experiment.wave === 'recover';
  const stable = experiment.wave === 'stable';
  // An early sample sees the transient level. A normal sample sees the recovered level.
  const transient = recovering && !early ? opposite : observed;
  const initial = stable || (recovering && !early) ? observed : opposite;
  const markers = records.map((record, index) => ({
    x: (record.sample === 'early' ? .58 : .82) * width,
    y: record.reading === 1 ? high : low,
    color: index === 0 ? sampleColor : themeColor(style, '--wave-secondary-color', '#358984'),
    active: record.sample === activeSample,
  }));

  context.save();
  context.strokeStyle = gridColor;
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(left, high);
  context.lineTo(right, high);
  context.moveTo(left, low);
  context.lineTo(right, low);
  context.stroke();

  for (const { x, color, active } of markers) {
    context.strokeStyle = color;
    context.globalAlpha = active ? 1 : .58;
    context.lineWidth = active ? 2 : 1;
    context.setLineDash(active ? [] : [3, 4]);
    context.beginPath();
    context.moveTo(x, .12 * height);
    context.lineTo(x, .88 * height);
    context.stroke();
  }

  context.setLineDash([]);
  context.globalAlpha = 1;
  context.strokeStyle = waveColor;
  context.lineWidth = 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(left, initial);
  if (!stable) {
    context.lineTo(.38 * width, initial);
    context.lineTo(.46 * width, transient);
  }
  if (recovering) {
    context.lineTo(.65 * width, transient);
    context.lineTo(.73 * width, initial);
  }
  context.lineTo(right, recovering ? initial : observed);
  context.stroke();

  for (const { x, y, color, active } of markers) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, active ? Math.min(5, height * .10) : Math.min(3.5, height * .07), 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawWave(canvas, experiment) {
  paintWave(canvas, experiment);
}

export function drawReadComparison(canvas, earlyRecord, normalRecord, activeSample) {
  paintWave(canvas, earlyRecord, [earlyRecord, normalRecord], activeSample);
}
