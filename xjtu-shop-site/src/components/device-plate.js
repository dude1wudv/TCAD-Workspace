import './device-plate.css';

// Oblique projection of a planar 1T1C schematic. Coordinates are for layout only.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const project = (x, y, z) => [95 + x + y * .68, 281 + x * .34 - y * .43 - z];
const point = (...values) => project(...values).map(v => +v.toFixed(2)).join(',');
const line = (...pts) => 'M' + pts.map(p => point(...p)).join('L');

function block(x, y, z, w, d, h, material) {
  const a = [x,y,z], b = [x+w,y,z], c = [x+w,y+d,z], e = [x,y+d,z];
  const down = ([x,y,z]) => [x,y,z-h];
  return `<g class="part ${material}">
    <path d="${line(b,c,down(c),down(b))}Z" fill="var(--edge)"/>
    <path d="${line(a,b,down(b),down(a))}Z" fill="var(--face)"/>
    <path d="${line(a,b,c,e)}Z" fill="var(--plane)"/>
  </g>`;
}

function capacitor() {
  const [x,y] = project(328,104,68);
  return `<g transform="translate(${x} ${y})" class="capacitor">
    <path d="M-64 0v-134h128V0a64 25 0 0 1-128 0" fill="url(#outer-metal)"/>
    ${repeat(13, i => `<path d="M-64 ${-i*11}a64 25 0 0 0 128 0" class="cap-stripe"/>`)}
    <ellipse rx="64" ry="25" cy="-134" fill="var(--cap-rim)"/>
    <ellipse rx="52" ry="20" cy="-134" fill="var(--cap-inside)"/>
    <path d="M-37 -134v-15h74v15a37 14 0 0 1-74 0" fill="url(#inner-metal)"/>
    <ellipse rx="37" ry="14" cy="-149" fill="var(--cap-top)"/>
    <ellipse rx="29" ry="10" cy="-149" fill="none"/>
    <path d="M-47 -117V17 M-42 -115V19 M36 -113V20" class="etched"/>
  </g>`;
}

function drawing(zh) {
  const w = 404, d = 216;
  const layer = (z,h,mat) => block(0,0,z,w,d,h,mat);
  const tag = (x,y,label,points,end=false) => `<g class="device-label">
    <polyline points="${points}"/><circle cx="${points.split(',')[0]}" cy="${points.split(' ')[0].split(',')[1]}" r="3.3"/>
    <text x="${x}" y="${y}" text-anchor="${end?'end':'start'}">${label}</text>
  </g>`;
  return `<svg class="silicon" viewBox="0 0 740 580" xmlns="http://www.w3.org/2000/svg" role="img"
       aria-label="${zh ? '简化的存储单元，包括位线、栅极和存储电容。几何与入射动画仅作示意。' : 'Illustrative DRAM cell with a bit line, gate, and storage capacitor. Geometry and particle track are schematic.'}">
    <defs>
      <linearGradient id="outer-metal">
        ${['--cap-shadow','--cap-satin','--cap-rim','--cap-satin','--cap-shadow','--cap-side','--cap-satin'].map((v,i)=>`<stop offset="${[0,.18,.32,.51,.82,.96,1][i]}" stop-color="var(${v})"/>`).join('')}
      </linearGradient>
      <linearGradient id="inner-metal">
        <stop stop-color="var(--cu-edge)"/><stop offset=".34" stop-color="var(--cu-light)"/><stop offset="1" stop-color="var(--cu-edge)"/>
      </linearGradient>
      <linearGradient id="silicon-front" x2="0" y2="1">
        <stop stop-color="var(--si-surface)"/><stop offset="1" stop-color="var(--si-bottom)"/>
      </linearGradient>
      <radialGradient id="field">
        <stop stop-color="var(--track)"/><stop offset=".21" stop-color="var(--cu-light)" stop-opacity=".83"/>
        <stop offset=".59" stop-color="var(--ice)" stop-opacity=".55"/><stop offset="1" stop-color="var(--ice)" stop-opacity="0"/>
      </radialGradient>
      <pattern width="24" height="14" patternUnits="userSpaceOnUse" id="elements" color="var(--net)">
        <path d="M0 0H24L12 14Z" fill="none" stroke="var(--net)" stroke-width=".88"/>
      </pattern>
      <pattern width="13" height="9" patternUnits="userSpaceOnUse" id="dense-elements" color="var(--net)">
        <path d="M0 0H13L6.5 9Z" fill="none" stroke="var(--net)" stroke-width=".8"/>
      </pattern>
    </defs>
    <g class="device-axes" fill="none">
      <path d="M25 345l485 165 195-124 M34 225 318 45l372 127" stroke-dasharray="4 7"/>
      ${repeat(22,i=>`<path d="M${50+i*23} ${354+i*7.82}l${i%5===0?'-10 7':'-5 3'}"/>`)}
      <path d="M35 422v42l40 14m-40-14 35-22"/>
      <text x="29" y="414">z</text><text x="82" y="487">x</text><text x="77" y="442">y</text>
    </g>
    <g class="device-volume">
      ${layer(-94,14,'base')}${layer(-84,10,'oxide')}${layer(0,84,'substrate')}
      <g class="surface-net">
        <path d="${line([0,0,0],[w,0,0],[w,d,0],[0,d,0])}Z" fill="url(#elements)"/>
        <rect width="404" height="84" transform="matrix(1 .34 0 1 95 281)" fill="url(#elements)"/>
        <rect width="216" height="84" transform="matrix(.68 -.43 0 1 499 418.36)" fill="url(#elements)"/>
      </g>
      <g transform="matrix(1 .34 0 1 95 281)"><g class="field-plate">
        <ellipse cx="272" cy="22" rx="130" ry="56" fill="url(#field)"/>
        ${repeat(8, i=>`<ellipse cx="272" cy="22" rx="${14+i*13}" ry="${5+i*3.9}" fill="none"/>`)}
      </g></g>
      ${block(26,0,1,128,216,23,'junction')}${block(241,0,1,136,216,23,'junction')}
      <path class="junction-net" d="${line([0,0,0],[404,0,0],[404,0,-23],[0,0,-23])}Z" fill="url(#dense-elements)"/>
      ${block(142,0,7,112,216,7,'oxide')}${block(151,0,47,94,216,40,'gate')}
      ${block(151,0,55,94,216,8,'oxide')}
      ${block(175,-16,63,46,248,8,'copper')}
      ${block(57,77,107,48,48,106,'metal')}${block(0,63,136,135,77,30,'gate')}
      ${block(0,63,142,135,77,6,'oxide')}${block(9,78,149,117,47,7,'copper')}
      ${block(305,80,64,46,48,63,'metal')}${block(279,55,70,98,98,9,'oxide')}${capacitor()}
      <g class="net-detail">
        ${repeat(16,i=>`<path d="${line([151+6*i,0,55],[151+6*i,216,55])}"/>`)}
        ${repeat(13,i=>`<path d="${line([151,i*18,55],[245,i*18,55])}"/>`)}
      </g>
    </g>
    <g class="particle-track">
      <path class="trace-halo" d="M266 29 367 395"/><path class="trace-line" d="M266 29 367 395" pathLength="1"/>
      <path class="trace-dash" d="M367 395 405 533"/>
      <ellipse class="strike-glow" cx="367" cy="395" rx="57" ry="44" fill="url(#field)"/>
      ${repeat(42,i=>{
        const a=i*2.4, r=8+Math.sqrt(i)*7;
        return `<circle class="carrier" cx="${(367+Math.cos(a)*r).toFixed(1)}" cy="${(395+Math.sin(a)*r*.67).toFixed(1)}" r="${[1.6,2.5,1.1][i%3]}" style="--delay:${i%8*41}ms"/>`;
      })}
      <circle class="projectile" cx="367" cy="395" r="5.5"/>
    </g>
    ${tag(134,95,zh?'位线 BL':'Bit line', '213,136 168,90 145,90',true)}
    ${tag(481,40,zh?'字线 WL':'Word line', '418,202 418,60 449,34 471,34')}
    ${tag(716,119,zh?'存储电容':'Capacitor', '536,178 586,114 609,114',true)}
    ${tag(705,500,zh?'硅衬底':'Silicon', '554,429 602,494 615,494',true)}
    <text class="track-caption" x="247" y="43" text-anchor="end">${zh?'粒子入射':'Particle'}</text>
  </svg>`;
}

export function mountDevice(root, lang) {
  const zh = lang === 'zh';
  const views = zh ? ['结构', '网格', '入射'] : ['Structure', 'Mesh', 'Strike'];
  const descriptions = zh
    ? ['字线控制晶体管，位线负责读写，电容储存电荷。', '三角网格将硅区分成小单元，方便逐点求解。', '粒子在硅中沉积能量，产生电子和空穴。']
    : ['The word line controls the transistor. The capacitor stores charge.', 'A triangular mesh divides silicon into small elements for the solver.', 'A particle deposits energy in silicon, creating electron–hole pairs.'];
  root.innerHTML = `${drawing(zh)}
    <figcaption>
      <div class="device-controls liquid-control" role="group" aria-label="${zh?'切换示意图':'Diagram view'}">
        ${views.map(v=>`<button type="button">${v}</button>`).join('')}
      </div>
      <span>${zh?'1T1C 示意图':'1T1C schematic'}</span>
    </figcaption>
    <p class="device-note" aria-live="polite"></p>`;
  const buttons = [...root.querySelectorAll('button')];
  function show(i) {
    const replay = i === 2 && root.dataset.view === 'strike';
    root.dataset.view = ['structure', 'mesh', 'strike'][i];
    buttons.forEach((btn,j) => btn.setAttribute('aria-pressed', String(i === j)));
    root.querySelector('.device-note').textContent = descriptions[i];
    if (replay && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.querySelectorAll('.particle-track *').forEach(el => el.getAnimations().forEach(a => {
        a.currentTime = 0;
        a.play();
      }));
    }
  }
  buttons.forEach((btn,i) => btn.addEventListener('click', () => show(i)));
  show(2);
}
