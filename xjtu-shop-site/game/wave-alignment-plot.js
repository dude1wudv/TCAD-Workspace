import { prepareCanvas } from './visual.js';
import {
  waveAlignedOffset,
  wavePlotBounds,
  wavePosition,
  waveReadingsAt,
  waveRecords,
  waveRecovery,
} from './wave-alignment.js';

function verticalLine(context, x, top, bottom) {
  context.beginPath();
  context.moveTo(x, top);
  context.lineTo(x, bottom);
  context.stroke();
}

export function drawWaveAlignment(canvas, { offset, probe, pins }) {
  const surface = prepareCanvas(canvas);
  if (!surface) return;
  const { context, width, height } = surface;
  const style = getComputedStyle(canvas);
  const token = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  const paper = token('--surface', '#fffaf2');
  const ink = token('--ink', '#241e18');
  const muted = token('--muted', '#63594d');
  const grid = token('--wave-grid-color', '#d6c7b6');
  const copper = token('--wave-sample-color', '#71401b');
  const accent = token('--accent', '#834519');
  const evidence = token('--evidence', '#3b5e4a');
  const mono = token('--mono', 'monospace');

  context.fillStyle = paper;
  context.fillRect(0, 0, width, height);
  const left = 29;
  const right = width - 15;
  const top = 9;
  const axis = height - 25;
  const laneHeight = (axis - top) / waveRecords.length;
  if (right <= left || laneHeight < 20) return;
  const { min, max } = wavePlotBounds;
  const x = (time) => left + (right - left) * (time - min) / (max - min);
  const aligned = offset === waveAlignedOffset;
  const probeX = x(probe);
  const probeReadings = aligned ? waveReadingsAt(offset, probe) : [];

  context.save();
  context.lineWidth = 1;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (let time = min; time <= max; time += 1) {
    context.strokeStyle = time === 0 ? muted : grid;
    verticalLine(context, x(time), top, axis + 4);
    context.fillStyle = time === 0 ? ink : muted;
    context.font = `${time === 0 ? 700 : 500} 12px ${mono}`;
    context.fillText(time < 0 ? `\u2212${-time}` : String(time), x(time), axis + 15);
  }
  context.strokeStyle = grid;
  context.beginPath();
  context.moveTo(left, axis);
  context.lineTo(right, axis);
  context.stroke();

  if (aligned) {
    context.strokeStyle = evidence;
    context.setLineDash([1, 3]);
    for (const pin of pins) verticalLine(context, x(pin), top, axis);
    context.setLineDash([]);
    context.strokeStyle = accent;
    context.lineWidth = 1.5;
    verticalLine(context, probeX, top, axis);
    context.fillStyle = accent;
    context.fillRect(probeX - 2.5, axis - 2.5, 5, 5);
  }

  for (const [index, record] of waveRecords.entries()) {
    const { hit, read } = wavePosition(record, offset);
    const laneTop = top + index * laneHeight;
    const high = laneTop + laneHeight * .31;
    const low = laneTop + laneHeight * .76;
    const hitX = x(hit);
    const recoveryX = x(hit + waveRecovery);
    const color = index === 0 ? copper : ink;

    // The hit guide stays inside its own lane when the recorded reads line up.
    context.strokeStyle = muted;
    context.lineWidth = 1;
    context.setLineDash([2, 3]);
    verticalLine(context, hitX, laneTop + 6, laneTop + laneHeight - 6);

    context.strokeStyle = color;
    context.lineWidth = 2;
    context.setLineDash(index === 0 ? [] : [5, 3]);
    context.beginPath();
    context.moveTo(left, high);
    context.lineTo(hitX, high);
    context.lineTo(hitX, low);
    context.lineTo(recoveryX, low);
    context.lineTo(recoveryX, high);
    context.lineTo(right, high);
    context.stroke();
    context.setLineDash([]);

    context.fillStyle = color;
    context.font = `700 13px ${mono}`;
    context.fillText(record.id.toUpperCase(), 13, high);
    context.beginPath();
    context.moveTo(hitX - 4, laneTop + 2);
    context.lineTo(hitX + 4, laneTop + 2);
    context.lineTo(hitX, laneTop + 8);
    context.closePath();
    context.fill();

    context.beginPath();
    context.arc(x(read), read >= hit + waveRecovery ? high : low, 4.5, 0, Math.PI * 2);
    context.fillStyle = paper;
    context.fill();
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.stroke();

    const probeBit = probeReadings[index];
    if (probeBit === 0 || probeBit === 1) {
      context.beginPath();
      context.arc(probeX, probeBit === 1 ? high : low, 2.5, 0, Math.PI * 2);
      context.fillStyle = accent;
      context.fill();
    }
  }

  if (aligned) {
    const betweenLanes = top + laneHeight;
    context.fillStyle = evidence;
    for (const pin of pins) {
      const pinX = x(pin);
      context.beginPath();
      context.moveTo(pinX, betweenLanes - 4);
      context.lineTo(pinX + 4, betweenLanes);
      context.lineTo(pinX, betweenLanes + 4);
      context.lineTo(pinX - 4, betweenLanes);
      context.closePath();
      context.fill();
    }
  }
  context.restore();
}
