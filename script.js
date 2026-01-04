const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const text = { value: 'HOVER!' };
const palette = [
  'ffad70',
  'f7d297',
  'edb9a1',
  'e697ac',
  'b38dca',
  '9c76db',
  '705cb5',
  '43428e',
  '2c2142'
];
const pointer = { x: 0, y: 0 };
const particles = [];

let raf = null;

const rand = (max = 1, min = 0, dec = 0) =>
  +(min + Math.random() * (max - min)).toFixed(dec);

class Particle {
  constructor(x, y, rgb) {
    this.ox = x;
    this.oy = y;
    this.x = x;
    this.y = y;
    this.r0 = rand(1, 5);
    this.r = this.r0;
    this.f = rand(95, 65);
    this.rgb = rgb.map(v => Math.max(0, v + rand(-13, 13)));
  }

  step() {
    const dxp = this.x - pointer.x;
    const dyp = this.y - pointer.y;
    const dp = Math.hypot(dxp, dyp) || 1;
    const ap = Math.atan2(dyp, dxp);

    const dxo = this.ox - this.x;
    const dyo = this.oy - this.y;
    const dox = Math.hypot(dxo, dyo) || 1;
    const ao = Math.atan2(dyo, dxo);

    const vp = this.f * Math.max(1, 1 / dp);
    const vo = this.f * Math.max(1, 1 / dox);

    this.x += Math.round(vp * Math.cos(ap) + vo * Math.cos(ao));
    this.y += Math.round(vp * Math.sin(ap) + vo * Math.sin(ao));

    ctx.fillStyle = `rgb(${this.rgb})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

const dottify = () => {
  const { x, y, w, h } = text;
  const data = ctx.getImageData(x, y, w, h).data;
  const dots = [];

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]) {
      const px = (i / 4) % w;
      const py = ~~(i / 4 / w);
      if (!(px % 4) && !(py % 4)) {
        dots.push({ x: px, y: py, rgb: data.slice(i, i + 3) });
      }
    }
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.length = dots.length;

  dots.forEach((d, i) => {
    particles[i] = new Particle(x + d.x, y + d.y, d.rgb);
  });
};

const write = () => {
  ctx.font = `900 ${text.h}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  text.w = Math.round(ctx.measureText(text.value).width);
  text.x = (canvas.width - text.w) / 2;
  text.y = (canvas.height - text.h) / 2;

  const g = ctx.createLinearGradient(
    text.x,
    text.y,
    text.x + text.w,
    text.y + text.h
  );
  palette.forEach((c, i) => g.addColorStop(i / (palette.length - 1), `#${c}`));
  ctx.fillStyle = g;

  ctx.fillText(text.value, canvas.width / 2, canvas.height / 2);
  dottify();
};

const animate = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => p.step());
  raf = requestAnimationFrame(animate);
};

const resize = () => {
  if (raf) cancelAnimationFrame(raf);
  raf = null;
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  text.h = ~~(canvas.width / text.value.length);
  write();
};

addEventListener('resize', resize);
addEventListener('pointermove', e => {
  pointer.x = e.x;
  pointer.y = e.y;
  if (!raf) animate();
});

resize();
