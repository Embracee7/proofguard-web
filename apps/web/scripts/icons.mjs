// Génère les icônes PWA à partir du logo SVG (provisoire en attendant les maquettes).
import { createRequire } from "node:module";
const require = createRequire(import.meta.resolve("next"));
const sharp = require("sharp");
const shield = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0b0f2a"/><g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 32})"><path d="M16 2.5 4.5 6.8v8.4c0 7.2 4.9 12.4 11.5 14.3 6.6-1.9 11.5-7.1 11.5-14.3V6.8L16 2.5Z" fill="#ff2d6f"/><path d="m10.4 16.2 3.9 3.9 7.4-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
await sharp(Buffer.from(shield(48))).resize(192).png().toFile("public/icons/icon-192.png");
await sharp(Buffer.from(shield(48))).png().toFile("public/icons/icon-512.png");
await sharp(Buffer.from(shield(110))).png().toFile("public/icons/icon-maskable-512.png");
await sharp(Buffer.from(shield(48))).resize(180).png().toFile("app/apple-icon.png");
console.log("icônes générées");
