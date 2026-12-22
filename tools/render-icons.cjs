// Rebuilds the PNG icons and the watercolour texture from tools/icon.svg.  node tools/render-icons.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..'), svg = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
  const b = await chromium.launch();
  const shot = async (size, html, file, clear) => { const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${html}`);
    await p.screenshot({ path: path.join(root, 'icons', file), omitBackground: !!clear }); await p.close(); };
  for (const s of [180, 192, 512]) await shot(s, svg, `icon-${s}.png`);
  await shot(256, `<svg viewBox="0 0 256 256"><filter id="f" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="8" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .08  0 0 0 0 .12  1.5 0 0 0 -.58"/></filter><rect width="256" height="256" filter="url(#f)"/></svg>`, 'texture.png', true);
  await b.close();
})();
