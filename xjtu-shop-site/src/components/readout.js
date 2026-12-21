import curves from '../data/readout-r2.json';

// B0-P0-r2 circuit.plt, D0 at 300 K. Each row is [ns, (V_BL − 0.6 V) in mV].
// Display samples only. The 31.9 ns readout is retained exactly in all four series.
const control = curves['zero-dual-aligned'];
const conditions = ['hi-s1-let25', 'hi-s1-let2', 'strong-dual-aligned'];
const x = time => 44 + (time - 30) * 240;
const y = mv => 184 - mv * 5.5;
const path = rows => rows.map(([t, v], i) => (i ? 'L' : 'M') + x(t).toFixed(2) + ' ' + y(v).toFixed(2)).join('');
const read = rows => rows.find(([t]) => t === 31.9)[1];
const format = value => (value < 0 ? '−' : '+') + Math.abs(value).toFixed(3);

export function mountReadout(root, lang, selected, change) {
  const zh = lang === 'zh';
  const labels = ['0.25 pC/µm', '0.02 pC/µm', zh ? '强源 ×30' : 'Strong ×30'];
  const names = [zh ? '零源' : 'Control', zh ? '受照' : 'Exposed'];
  const title = zh ? '首读裕量' : 'First-read margin';
  const buttonLabel = zh ? '选择源条件' : 'Select exposure';
  root.innerHTML = `
    <div class="wave-overview">
      <div class="wave-top"><h2>${title}</h2><span>300 K · 31.9 ns</span></div>
    <div class="wave-options" role="group" aria-label="${buttonLabel}">
      ${labels.map((label,i) => `<button type="button" aria-pressed="${selected === i}">${label}</button>`).join('')}
    </div>
    <div class="wave-values" aria-live="polite"></div>
    <p class="wave-note">${zh ? 'B0-P0-r2 历史诊断。读数为位线电压与 0.6 V 的差值。重离子源积分待核验。' : 'B0-P0-r2 diagnostics. Voltage relative to 0.6 V. Heavy-ion source integral pending verification.'}</p>
    </div>
    <svg class="wave-graph" viewBox="0 -15 580 256" role="img" aria-label="${zh ? '位线相对 0.6 V 的电压变化' : 'Bitline voltage relative to 0.6 V'}">
      <text x="4" y="-2">mV</text>
      ${[0,10,20,30].map(v => `<path class="wave-grid" d="M44 ${y(v)}H548"/><text x="31" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
      ${[30,30.5,31,31.5,32].map(t => `<text x="${x(t)}" y="230" text-anchor="middle">${t}</text>`).join('')}
      <text x="564" y="230" text-anchor="middle">ns</text>
      <path class="wave-guide" d="M${x(31.9)} 18V207"/>
      <path class="wave-ref" d="${path(control)}"/>
      <path class="wave-exposed"/>
      <circle class="wave-ref" cx="${x(31.9)}" cy="${y(read(control))}" r="5"/>
      <circle class="wave-exposed" cx="${x(31.9)}" r="5"/>
    </svg>`;
  const buttons = [...root.querySelectorAll('button')];
  function select(index) {
    const rows = curves[conditions[index]];
    const trace = root.querySelector('path.wave-exposed');
    trace.setAttribute('d', path(rows));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      trace.setAttribute('pathLength', '1');
      trace.animate([{strokeDasharray: '1', strokeDashoffset: '1'}, {strokeDasharray: '1', strokeDashoffset: '0'}],
        { duration: 480, easing: 'ease-out' });
    }
    root.querySelector('circle.wave-exposed').setAttribute('cy', y(read(rows)));
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(index === i)));
    root.querySelector('.wave-values').innerHTML = [control, rows].map((series,i) =>
      `<div><span>${names[i]}</span><strong>${format(read(series))} <small>mV</small></strong></div>`).join('');
    change(index);
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => select(i)));
  select(selected);
}
