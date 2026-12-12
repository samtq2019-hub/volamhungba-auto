'use strict';
// Chép mã auto dùng chung (shared/) sang pc/gen/ để đóng gói. Bản Android dùng cùng các file này.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'shared');
const out = path.join(__dirname, 'gen');
fs.mkdirSync(out, { recursive: true });
const meta = JSON.parse(fs.readFileSync(path.join(src, 'meta.json'), 'utf8'));
for (const f of ['bootstrap.js', 'login.js']) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const f of ['render.js', 'tool-mode.js', 'tool-black.js', 'tool-sell.js']) fs.copyFileSync(path.join(src, f), path.join(out, f));
let appVer = '';
try { appVer = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).version; } catch (e) {}
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ ver: meta.ver, appVer }));
console.log('[extract] OK ver=' + meta.ver);
