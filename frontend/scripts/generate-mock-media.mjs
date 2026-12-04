import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const storage = join(root, "public", "storage");
const force = process.argv.includes("--force");

const beatTitles = [
  "Midnight Drive",
  "Golden Hour",
  "Concrete Jungle",
  "Neon Lights",
  "Slow Burn",
  "After Hours",
  "First Light",
  "Cloud Nine",
  "Paper Planes",
  "Velvet Room",
  "North Star",
  "Echo Park",
];

const kitTitles = [
  "Trap Essentials",
  "Afrobeat Collection",
  "Drill Kit Vol. 1",
  "R&B Smooth",
  "Lo-Fi Dreams",
  "House Foundations",
  "Trap Essentials Vol. 2",
  "Afrobeat Collection Vol. 2",
  "Drill Kit Vol. 2",
  "Studio Starter",
  "Free Trap Sampler",
  "Free Afrobeat Sampler",
  "Free Drill Sampler",
  "Free Lo-Fi Sampler",
];

let written = 0;
let skipped = 0;

function write(relativePath, content) {
  const target = join(storage, relativePath);
  mkdirSync(dirname(target), { recursive: true });

  if (!force && existsSync(target)) {
    skipped += 1;
    return;
  }

  writeFileSync(target, content);
  written += 1;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

function cover({ hue, width = 800, height = 800 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${hue}, 70%, 22%)"/>
      <stop offset="55%" stop-color="hsl(${(hue + 28) % 360}, 65%, 12%)"/>
      <stop offset="100%" stop-color="hsl(${(hue + 60) % 360}, 80%, 8%)"/>
    </linearGradient>
    <radialGradient id="glow" cx="20%" cy="15%" r="75%">
      <stop offset="0%" stop-color="hsl(${(hue + 40) % 360}, 90%, 60%)" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="hsl(${(hue + 40) % 360}, 90%, 60%)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="blob" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="hsl(${(hue + 90) % 360}, 90%, 55%)" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="hsl(${(hue + 90) % 360}, 90%, 55%)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <circle cx="${width * 0.82}" cy="${height * 0.2}" r="${width * 0.22}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="2"/>
  <circle cx="${width * 0.82}" cy="${height * 0.2}" r="${width * 0.14}" fill="none" stroke="#ffffff" stroke-opacity="0.1" stroke-width="2"/>
  <circle cx="${width * 0.15}" cy="${height * 0.82}" r="${width * 0.3}" fill="url(#blob)"/>
  <g stroke="#ffffff" stroke-opacity="0.08" stroke-width="2" fill="none">
    <path d="M0 ${height * 0.62} Q ${width * 0.25} ${height * 0.5}, ${width * 0.5} ${height * 0.64} T ${width} ${height * 0.58}"/>
    <path d="M0 ${height * 0.7} Q ${width * 0.25} ${height * 0.58}, ${width * 0.5} ${height * 0.72} T ${width} ${height * 0.66}"/>
    <path d="M0 ${height * 0.78} Q ${width * 0.25} ${height * 0.66}, ${width * 0.5} ${height * 0.8} T ${width} ${height * 0.74}"/>
  </g>
</svg>
`;
}

function logo({ admin = false } = {}) {
  const label = admin ? "ADMIN CONTROL" : "BEATS / DRUMKITS";
  const sub = admin ? "CONTENT MANAGER" : "PRODUCER / BEATMAKER";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="120" viewBox="0 0 420 120">
  <rect width="420" height="120" rx="16" fill="#111111"/>
  <text x="26" y="60" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="900" letter-spacing="2">MUSICLIST</text>
  <rect x="26" y="72" width="46" height="4" fill="#ff4500"/>
  <text x="82" y="81" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" letter-spacing="2">${escapeXml(label)}</text>
  <text x="26" y="101" fill="#ff4500" font-family="Arial, Helvetica, sans-serif" font-size="10" letter-spacing="2">${escapeXml(sub)}</text>
</svg>
`;
}

function wav(frequency, seconds = 1.2, sampleRate = 44100) {
  const frames = Math.floor(seconds * sampleRate);
  const dataSize = frames * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  const fadeIn = Math.floor(sampleRate * 0.02);
  const fadeOut = Math.floor(sampleRate * 0.12);

  for (let index = 0; index < frames; index += 1) {
    const t = index / sampleRate;
    let envelope = 1;

    if (index < fadeIn) envelope = index / fadeIn;
    if (index > frames - fadeOut) envelope = (frames - index) / fadeOut;

    const wave
      = Math.sin(2 * Math.PI * frequency * t) * 0.22
        + Math.sin(2 * Math.PI * frequency * 2 * t) * 0.06
        + Math.sin(2 * Math.PI * frequency * 0.5 * t) * 0.04;

    const sample = Math.max(-1, Math.min(1, wave * envelope));
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + index * 2);
  }

  return buffer;
}

write("site-img/logo.svg", logo());
write("site-img/adminlogo.svg", logo({ admin: true }));

beatTitles.forEach((_, index) => {
  const id = index + 1;
  const file = String(id).padStart(2, "0");
  write(
    `beats/covers/beat-${file}.svg`,
    cover({ hue: (index * 29 + 8) % 360 }),
  );
  write(
    `beats/samples/beat-${file}.wav`,
    wav(110 * 2 ** ((index % 12) / 12)),
  );
});

kitTitles.forEach((_, index) => {
  const id = index + 1;
  const file = String(id).padStart(2, "0");
  write(
    `drumkits/covers/kit-${file}.svg`,
    cover({ hue: (index * 37 + 190) % 360, width: 1000, height: 1500 }),
  );
  write(
    `drumkits/samples/kit-${file}.wav`,
    wav(82.41 * 2 ** ((index % 12) / 12)),
  );
});

for (let id = 1; id <= 12; id += 1) {
  const file = String(id).padStart(2, "0");
  write(
    `blogs/blog-${file}.svg`,
    cover({
      hue: (id * 31 + 90) % 360,
      width: 1200,
      height: 800,
    }),
  );
  write(
    `gallery/GALLERY_${file}.svg`,
    cover({ hue: (id * 47 + 20) % 360 }),
  );
}

console.log(
  `Mock media: ${written} written, ${skipped} skipped${force ? " (force)" : ""}.`,
);
