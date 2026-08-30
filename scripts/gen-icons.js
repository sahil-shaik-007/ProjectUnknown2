const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const BG = '#0B0D10';
const ASSETS = path.join(__dirname, '..', 'assets');
const BRAND = path.join(ASSETS, 'brand');
const markSvg = fs.readFileSync(path.join(BRAND, 'mark.svg'));
const markMonoSvg = fs.readFileSync(path.join(BRAND, 'mark-mono.svg'));

async function markBuffer(svgBuf, size) {
  return sharp(svgBuf).resize(size, size).png().toBuffer();
}

async function solid(size, hex) {
  return sharp({
    create: { width: size, height: size, channels: 4, background: hex },
  })
    .png()
    .toBuffer();
}

async function iconOnBg({ size, markSize, bg, out, mono = false }) {
  const mark = await markBuffer(mono ? markMonoSvg : markSvg, markSize);
  const base = bg
    ? sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    : sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
  await base
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toFile(out);
  console.log('wrote', out);
}

async function main() {
  // Primary app icon (opaque, dark bg)
  await iconOnBg({ size: 1024, markSize: 620, bg: BG, out: path.join(ASSETS, 'icon.png') });

  // Android adaptive icon: transparent foreground mark within safe zone
  await iconOnBg({
    size: 1024,
    markSize: 460,
    bg: null,
    out: path.join(ASSETS, 'android-icon-foreground.png'),
  });
  const bgBuf = await solid(1024, BG);
  fs.writeFileSync(path.join(ASSETS, 'android-icon-background.png'), bgBuf);

  await iconOnBg({
    size: 1024,
    markSize: 460,
    bg: null,
    out: path.join(ASSETS, 'android-icon-monochrome.png'),
    mono: true,
  });

  // Favicon (web)
  await iconOnBg({ size: 256, markSize: 156, bg: BG, out: path.join(ASSETS, 'favicon.png') });

  // Splash icon: transparent mark, composited by expo-splash-screen over a dark bg
  await iconOnBg({
    size: 512,
    markSize: 300,
    bg: null,
    out: path.join(ASSETS, 'splash-icon.png'),
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
