// Génère les icônes PWA à partir du logo SVG (provisoire en attendant les maquettes).
import { createRequire } from "node:module";
const require = createRequire(import.meta.resolve("next"));
const sharp = require("sharp");
const shield = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0b0f2a"/><g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 32})"><path d="M6 3h20a3 3 0 0 1 3 3v12.2c0 5.6-5.4 9.3-13 11.8C8.4 27.5 3 23.8 3 18.2V6a3 3 0 0 1 3-3Z" fill="#151b44" stroke="#6c8cff" stroke-width="1.6"/><rect x="8" y="9" width="12" height="2.4" rx="1.2" fill="#c4cbec"/><rect x="7" y="13.4" width="18" height="4.4" rx="1.4" fill="#ff2d6f"/><rect x="8" y="19.8" width="9" height="2.4" rx="1.2" fill="#c4cbec"/></g></svg>`;
await sharp(Buffer.from(shield(48))).resize(192).png().toFile("public/icons/icon-192.png");
await sharp(Buffer.from(shield(48))).png().toFile("public/icons/icon-512.png");
await sharp(Buffer.from(shield(110))).png().toFile("public/icons/icon-maskable-512.png");
await sharp(Buffer.from(shield(48))).resize(180).png().toFile("app/apple-icon.png");
console.log("icônes générées");
