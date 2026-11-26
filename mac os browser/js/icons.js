/* ============================================================
   macOS Web — icon library (inline SVG)
   ============================================================ */
(function () {
  const APP = {};

  APP.finder = `
  <defs>
    <linearGradient id="finderBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3ba9ff"/><stop offset="1" stop-color="#0a6fe0"/>
    </linearGradient>
    <linearGradient id="finderLight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f2faff"/><stop offset="1" stop-color="#bfe3ff"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#finderBg)"/>
  <path d="M2 16c0-7.7 6.3-14 14-14h16v60H16C8.3 62 2 55.7 2 48Z" fill="url(#finderLight)"/>
  <rect x="22.5" y="24" width="4" height="9" rx="2" fill="#0d4c8c"/>
  <rect x="38.5" y="24" width="4" height="9" rx="2" fill="#0a4580"/>
  <path d="M21.5 43.5c3.2 4.6 7 7 10.5 7s7.3-2.4 10.5-7" fill="none" stroke="#0a4580" stroke-width="3.2" stroke-linecap="round"/>
  `;

  APP.safari = `
  <defs>
    <linearGradient id="safariBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#63c7ff"/><stop offset="1" stop-color="#0a63d6"/>
    </linearGradient>
    <linearGradient id="safariRing" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7eaff"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#safariBg)"/>
  <circle cx="32" cy="32" r="25" fill="none" stroke="url(#safariRing)" stroke-width="2.4" opacity=".9"/>
  <circle cx="32" cy="32" r="21.5" fill="#ffffff" opacity=".1"/>
  <g transform="rotate(-45 32 32)">
    <path d="M32 11 39 32H25Z" fill="#ff3b30"/>
    <path d="M32 53 39 32H25Z" fill="#ffffff"/>
  </g>
  <circle cx="32" cy="32" r="2.8" fill="#eef6ff"/>
  <circle cx="32" cy="32" r="1.2" fill="#7fa8d8"/>
  `;

  APP.mail = `
  <defs>
    <linearGradient id="mailBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#45c8ff"/><stop offset="1" stop-color="#0a6cff"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#mailBg)"/>
  <rect x="10.5" y="19" width="43" height="27" rx="4" fill="#ffffff"/>
  <path d="M11.5 21.5 32 36 52.5 21.5" fill="none" stroke="#0a84ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  `;

  APP.notes = `
  <defs>
    <linearGradient id="notesPaper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f3f3f6"/>
    </linearGradient>
    <linearGradient id="notesTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffdf3d"/><stop offset="1" stop-color="#ffc400"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#notesPaper)"/>
  <path d="M2 16c0-7.7 6.3-14 14-14h32c7.7 0 14 6.3 14 14v6H2Z" fill="url(#notesTop)"/>
  <rect x="12" y="31" width="40" height="3" rx="1.5" fill="#c9c9ce"/>
  <rect x="12" y="39" width="40" height="3" rx="1.5" fill="#c9c9ce"/>
  <rect x="12" y="47" width="25" height="3" rx="1.5" fill="#c9c9ce"/>
  `;

  APP.calculator = `
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#1f1f22"/>
  <rect x="8.5" y="8" width="47" height="9.5" rx="2.6" fill="#34343a"/>
  <g fill="#4c4c52">
    <rect x="8.5" y="21" width="10" height="8.5" rx="2.2"/>
    <rect x="20.8" y="21" width="10" height="8.5" rx="2.2"/>
    <rect x="33.1" y="21" width="10" height="8.5" rx="2.2"/>
    <rect x="8.5" y="31.5" width="10" height="8.5" rx="2.2"/>
    <rect x="20.8" y="31.5" width="10" height="8.5" rx="2.2"/>
    <rect x="33.1" y="31.5" width="10" height="8.5" rx="2.2"/>
    <rect x="8.5" y="42" width="10" height="8.5" rx="2.2"/>
    <rect x="20.8" y="42" width="10" height="8.5" rx="2.2"/>
    <rect x="33.1" y="42" width="10" height="8.5" rx="2.2"/>
    <rect x="8.5" y="52.5" width="21.5" height="8.5" rx="2.2"/>
    <rect x="33.1" y="52.5" width="10" height="8.5" rx="2.2"/>
  </g>
  <g fill="#ff9f0a">
    <rect x="45.4" y="21" width="10" height="8.5" rx="2.2"/>
    <rect x="45.4" y="31.5" width="10" height="8.5" rx="2.2"/>
    <rect x="45.4" y="42" width="10" height="8.5" rx="2.2"/>
    <rect x="45.4" y="52.5" width="10" height="8.5" rx="2.2"/>
  </g>
  `;

  APP.settings = `
  <defs>
    <linearGradient id="setBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e9e9ee"/><stop offset="1" stop-color="#a3a3aa"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#setBg)"/>
  <g fill="#fbfbfd">
    <rect x="29" y="4" width="6" height="10" rx="3"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(45 32 32)"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(90 32 32)"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(135 32 32)"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(180 32 32)"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(225 32 32)"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(270 32 32)"/>
    <rect x="29" y="4" width="6" height="10" rx="3" transform="rotate(315 32 32)"/>
  </g>
  <circle cx="32" cy="32" r="17" fill="#fbfbfd"/>
  <circle cx="32" cy="32" r="11" fill="#a3a3aa"/>
  <circle cx="32" cy="32" r="5.5" fill="#5f5f66"/>
  `;

  APP.photos = `
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#ffffff"/>
  <g opacity=".92">
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#ff3b30"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#ff9500" transform="rotate(45 32 32)"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#ffcc00" transform="rotate(90 32 32)"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#34c759" transform="rotate(135 32 32)"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#00c7be" transform="rotate(180 32 32)"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#0a84ff" transform="rotate(225 32 32)"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#5e5ce6" transform="rotate(270 32 32)"/>
    <ellipse cx="32" cy="18" rx="5.2" ry="10" fill="#ff2d55" transform="rotate(315 32 32)"/>
  </g>
  <circle cx="32" cy="32" r="3.6" fill="#ffffff" opacity=".95"/>
  `;

  APP.music = `
  <defs>
    <linearGradient id="musicBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff6b81"/><stop offset="1" stop-color="#fa114f"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#musicBg)"/>
  <path d="M26 25.5 49 21.5v6.2L26 31.7Z" fill="#fff"/>
  <rect x="24.5" y="25" width="3" height="19.5" rx="1.5" fill="#fff"/>
  <rect x="47.5" y="21" width="3" height="19.5" rx="1.5" fill="#fff"/>
  <ellipse cx="22" cy="45" rx="4.8" ry="4.2" fill="#fff"/>
  <ellipse cx="45" cy="41" rx="4.8" ry="4.2" fill="#fff"/>
  `;

  APP.terminal = `
  <defs>
    <linearGradient id="termBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4b4b50"/><stop offset="1" stop-color="#1a1a1d"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#termBg)"/>
  <rect x="2" y="2" width="60" height="15" rx="14" fill="#ffffff" opacity=".07"/>
  <circle cx="12" cy="9.5" r="2.1" fill="#ff5f57"/>
  <circle cx="19" cy="9.5" r="2.1" fill="#febc2e"/>
  <circle cx="26" cy="9.5" r="2.1" fill="#28c840"/>
  <text x="13" y="42" font-family="Menlo, Consolas, monospace" font-size="17" fill="#e9e9ec">&gt;_</text>
  `;

  APP.textedit = `
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#ffffff"/>
  <rect x="2.5" y="2.5" width="59" height="59" rx="13.5" fill="none" stroke="#e2e2e7"/>
  <rect x="13" y="16" width="26" height="3" rx="1.5" fill="#0a84ff"/>
  <rect x="13" y="25" width="38" height="2.4" rx="1.2" fill="#c7c7cc"/>
  <rect x="13" y="32" width="38" height="2.4" rx="1.2" fill="#c7c7cc"/>
  <rect x="13" y="39" width="30" height="2.4" rx="1.2" fill="#c7c7cc"/>
  <g transform="rotate(42 44 45)">
    <rect x="41" y="30" width="6.5" height="22" rx="2.2" fill="#ff9f0a"/>
    <path d="M41 52h6.5l-3.25 7Z" fill="#ffcf70"/>
    <rect x="41" y="27" width="6.5" height="4" rx="1.6" fill="#e88900"/>
  </g>
  `;

  APP.preview = `
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#ffffff"/>
  <rect x="8" y="12" width="48" height="40" rx="5" fill="#d9ecff"/>
  <circle cx="22" cy="25" r="4.4" fill="#ffcc00"/>
  <path d="M8 46 24 31l10 10 8-6 14 12v2a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3Z" fill="#34c759" opacity=".85"/>
  `;

  /* Desktop / file icons */
  const FILE = {};

  FILE.folder = `
  <defs>
    <linearGradient id="folderG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#2f8df0"/>
    </linearGradient>
  </defs>
  <path d="M4 17c0-3.3 2.7-6 6-6h13l6 7h21c3.3 0 6 2.7 6 6v23c0 3.3-2.7 6-6 6H10c-3.3 0-6-2.7-6-6Z" fill="url(#folderG)"/>
  <path d="M4 26h56v7H4Z" fill="#ffffff" opacity=".16"/>
  `;

  FILE.drive = `
  <defs>
    <linearGradient id="driveG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e6e6ec"/><stop offset="1" stop-color="#9b9ba4"/>
    </linearGradient>
  </defs>
  <rect x="5" y="12" width="54" height="40" rx="8" fill="url(#driveG)"/>
  <rect x="5" y="12" width="54" height="40" rx="8" fill="none" stroke="#ffffff" stroke-opacity=".55"/>
  <rect x="12" y="19" width="40" height="16" rx="3" fill="#3a3a40"/>
  <rect x="14" y="21.5" width="36" height="11" rx="2" fill="#5e5e66" opacity=".55"/>
  <rect x="13" y="42" width="28" height="4" rx="2" fill="#7d7d86"/>
  <circle cx="49" cy="44" r="3" fill="#34c759"/>
  `;

  FILE.doc = `
  <defs>
    <linearGradient id="docG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef0f4"/>
    </linearGradient>
  </defs>
  <path d="M13 6h26l14 14v36a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" fill="url(#docG)" stroke="#d5d7de"/>
  <path d="M39 6v12a4 4 0 0 0 4 4h12" fill="#e3e6ec"/>
  <rect x="17" y="27" width="28" height="2.6" rx="1.3" fill="#b9bcc5"/>
  <rect x="17" y="34" width="28" height="2.6" rx="1.3" fill="#b9bcc5"/>
  <rect x="17" y="41" width="20" height="2.6" rx="1.3" fill="#b9bcc5"/>
  `;

  FILE.image = `
  <rect x="7" y="10" width="50" height="44" rx="5" fill="#ffffff" stroke="#d9d9df"/>
  <rect x="11" y="14" width="42" height="36" rx="3" fill="#cfe8ff"/>
  <circle cx="23" cy="26" r="4.2" fill="#ffcc00"/>
  <path d="M11 44 25 31l9 9 7-5 12 10v2a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3Z" fill="#34c759" opacity=".8"/>
  `;

  FILE.trash = `
  <defs>
    <linearGradient id="trashG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e5e5ea"/><stop offset=".5" stop-color="#b6b6bf"/><stop offset="1" stop-color="#e0e0e6"/>
    </linearGradient>
  </defs>
  <path d="M18 20h28l-2.6 33.5a5 5 0 0 1-5 4.5H25.6a5 5 0 0 1-5-4.5Z" fill="url(#trashG)"/>
  <ellipse cx="32" cy="19" rx="15" ry="4.4" fill="#d3d3da"/>
  <rect x="25" y="12" width="14" height="6" rx="3" fill="#b7b7c0"/>
  <path d="M26 26v25M32 26v25M38 26v25" stroke="#8f8f99" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
  `;

  FILE.generic = FILE.doc;

  window.ICONS = Object.assign({}, APP, FILE);

  function calendarIcon() {
    const d = new Date();
    const day = d.getDate();
    const mon = d.toLocaleString("en-US", { month: "short" }).toUpperCase();
    return `
    <rect x="2" y="2" width="60" height="60" rx="14" fill="#ffffff"/>
    <path d="M2 16c0-7.7 6.3-14 14-14h32c7.7 0 14 6.3 14 14v7H2Z" fill="#ff3b30"/>
    <text x="32" y="18" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-size="7.6" font-weight="700" fill="#ffffff" letter-spacing="1">${mon}</text>
    <text x="32" y="49" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-size="30" font-weight="300" fill="#1d1d1f">${day}</text>
    `;
  }

  window.appIcon = function (name, size) {
    const inner = name === "calendar" ? calendarIcon() : window.ICONS[name] || FILE.doc;
    const s = size ? ` width="${size}" height="${size}"` : "";
    return `<svg viewBox="0 0 64 64"${s} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  };

  /* ---------- small UI glyphs (24x24, stroked) ---------- */
  const UI = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>',
    left: '<path d="M15 4.5 7.5 12l7.5 7.5"/>',
    right: '<path d="M9 4.5 16.5 12 9 19.5"/>',
    up: '<path d="M4.5 15 12 7.5 19.5 15"/>',
    down: '<path d="M4.5 9 12 16.5 19.5 9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    refresh: '<path d="M20 11.5A8 8 0 1 0 18.4 17"/><path d="M20 4.5v7h-7"/>',
    home: '<path d="M3.5 11 12 3.5 20.5 11"/><path d="M6 9.5V20h12V9.5"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    play: '<path d="M7 4.5v15l13-7.5Z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="7" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    next: '<path d="M6 5.5 15 12 6 18.5Z" fill="currentColor" stroke="none"/><rect x="16.5" y="5.5" width="2.4" height="13" rx="1.2" fill="currentColor" stroke="none"/>',
    prev: '<path d="M18 5.5 9 12l9 6.5Z" fill="currentColor" stroke="none"/><rect x="5.2" y="5.5" width="2.4" height="13" rx="1.2" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4Z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path d="M17.8 6.6a8 8 0 0 1 0 10.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4 5.2 18.8"/>',
    moon: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.5 8.5 0 1 0 20 14.2Z"/>',
    wifi: '<path d="M2.6 8.6a15 15 0 0 1 18.8 0"/><path d="M5.6 12.2a10.5 10.5 0 0 1 12.8 0"/><path d="M8.6 15.6a6 6 0 0 1 6.8 0"/><circle cx="12" cy="18.8" r="1.2" fill="currentColor" stroke="none"/>',
    bluetooth: '<path d="M8 7.5 16 16.5 12 20V4l4 3.5L8 16.5"/>',
    airdrop: '<path d="M12 15.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M7 17a7 7 0 1 1 10 0"/><path d="M4 20a10.5 10.5 0 1 1 16 0"/>',
    focus: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.5 8.5 0 1 0 20 14.2Z"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M2.8 12h2.4M18.8 12h2.4M19.4 4.6l-1.7 1.7M6.3 17.7l-1.7 1.7"/><circle cx="12" cy="12" r="7.2"/>',
    chevdown: '<path d="m6 9.5 6 6 6-6"/>',
    folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4.2l1.8 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2Z"/>',
    trash: '<path d="M4.5 7h15M9.5 7V5.2a1.7 1.7 0 0 1 1.7-1.7h1.6a1.7 1.7 0 0 1 1.7 1.7V7"/><path d="M6.5 7 7.5 19a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8L17.5 7"/><path d="M10 11v6M14 11v6"/>',
    doc: '<path d="M6 3.5h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 4Z"/><path d="M13 3.5V9h5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4.5 17 5-5 4 4 3-2.5 3.5 3.5"/>',
    drive: '<rect x="3.5" y="6" width="17" height="12" rx="3"/><path d="M3.5 13h17"/><circle cx="7" cy="15.5" r=".9" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 18.5h15"/>',
    apple: '<path fill="currentColor" stroke="none" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>'
  };

  window.uiIcon = function (name, cls) {
    const p = UI[name];
    if (!p) return "";
    return `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  };
})();
