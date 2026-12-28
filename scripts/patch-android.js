const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.cwd();
const androidRes = path.join(root, 'android', 'app', 'src', 'main', 'res');
const iconSrc = path.join(root, 'resources', 'icon.png');
if (!fs.existsSync(androidRes) || !fs.existsSync(iconSrc)) process.exit(0);

let im = null;
for (const bin of ['magick', 'convert']) {
  try { execFileSync(bin, ['-version'], { stdio: 'ignore' }); im = bin; break; } catch {}
}
if (!im) { console.warn('ImageMagick not found.'); process.exit(0); }

const densities = [
  { dir: 'mipmap-mdpi', size: 48, fg: 108 },
  { dir: 'mipmap-hdpi', size: 72, fg: 162 },
  { dir: 'mipmap-xhdpi', size: 96, fg: 216 },
  { dir: 'mipmap-xxhdpi', size: 144, fg: 324 },
  { dir: 'mipmap-xxxhdpi', size: 192, fg: 432 }
];
for (const d of densities) {
  const out = path.join(androidRes, d.dir);
  fs.mkdirSync(out, { recursive: true });
  const leg = `${d.size}x${d.size}`, fg = `${d.fg}x${d.fg}`, fi = `${Math.round(d.fg * 0.66)}x${Math.round(d.fg * 0.66)}`;
  for (const f of ['ic_launcher.png', 'ic_launcher_round.png']) {
    execFileSync(im, [iconSrc, '-resize', leg, '-gravity', 'center', '-background', '#E4CBB0', '-extent', leg, path.join(out, f)]);
  }
  execFileSync(im, [iconSrc, '-resize', fi, '-gravity', 'center', '-background', 'none', '-extent', fg, path.join(out, 'ic_launcher_foreground.png')]);
}
const valDir = path.join(androidRes, 'values');
const anyDir = path.join(androidRes, 'mipmap-anydpi-v26');
fs.mkdirSync(valDir, { recursive: true });
fs.mkdirSync(anyDir, { recursive: true });
fs.writeFileSync(path.join(valDir, 'ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#E4CBB0</color>\n</resources>\n');
const xml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n';
fs.writeFileSync(path.join(anyDir, 'ic_launcher.xml'), xml);
fs.writeFileSync(path.join(anyDir, 'ic_launcher_round.xml'), xml);
console.log('Applied resources/icon.png.');
