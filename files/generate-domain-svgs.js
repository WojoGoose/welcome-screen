const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname);

const domains = [
  {
    name: 'Social Infrastructure',
    color: '#E85D75',
    filename: 'social-infrastructure-detail.svg',
    cards: [
      { name: 'Stadiums', desc: 'Flexible community hubs for sport, concerts, and civic gatherings.', cases: 2 },
      { name: 'Hospitals & Health Care', desc: 'AI-enabled care powered by 5G. Telehealth and remote monitoring.', cases: 2 },
      { name: 'Households', desc: 'Connected homes with fibre, 5G, smart security, and energy management.', cases: 1 },
      { name: 'Real Estate', desc: 'Tech-ready commercial buildings with carrier-grade fibre.', cases: 1 },
      { name: 'Schools', desc: 'Talent hubs partnering with industry on networking and AI skills.', cases: 1 },
      { name: 'Parks & Entertainment', desc: 'Vibrant destinations through connectivity and smart technology.', cases: 1 },
    ],
  },
  {
    name: 'Transport',
    color: '#50C878',
    filename: 'transport-detail.svg',
    cards: [
      { name: 'Airports', desc: 'Multi-modal gateways with AI scanners, biometrics, and clean energy.', cases: 2 },
      { name: 'Roads & Highways', desc: 'Connectivity corridors with sensing, predictive maintenance, smart signals.', cases: 2 },
      { name: 'Seaports', desc: 'Automated cargo handling and AI-powered command centres.', cases: 2 },
      { name: 'Trains & Railways', desc: 'Real-time dashboards, integrated ticketing, predictive maintenance.', cases: 2 },
    ],
  },
  {
    name: 'Energy',
    color: '#F5A623',
    filename: 'energy-detail.svg',
    cards: [
      { name: 'Energy Grid', desc: 'Smart generation with battery storage and IoT controls.', cases: 2 },
      { name: 'Gas & Water Utilities', desc: 'Monitored pipelines and smart storage. Sensors detect leaks.', cases: 2 },
      { name: 'Renewable Energy', desc: 'Offshore wind and distributed solar integrating into the urban grid.', cases: 2 },
    ],
  },
  {
    name: 'Water & Sanitation',
    color: '#45B7D1',
    filename: 'water-sanitation-detail.svg',
    cards: [
      { name: 'Waste Management', desc: 'Sensor-tracked circular economy with AI-optimised collection.', cases: 1 },
      { name: 'IoT Sensor Networks', desc: 'Real-time monitoring with predictive maintenance and adaptive capacity.', cases: 2 },
    ],
  },
  {
    name: 'Cities & Government',
    color: '#4A90D9',
    filename: 'cities-government-detail.svg',
    cards: [
      { name: 'Disaster Preparedness', desc: 'Emergency coordination with 24/7 nerve centre and mass alerts.', cases: 2 },
    ],
  },
];

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Estimate text width for Open Sans (rough approximation)
function estimateTextWidth(text, fontSize, fontWeight) {
  const isBold = fontWeight >= 600;
  const avgCharWidth = isBold ? fontSize * 0.58 : fontSize * 0.52;
  let width = 0;
  for (const ch of text) {
    if (ch === ' ') width += fontSize * 0.27;
    else if (ch === 'M' || ch === 'W') width += avgCharWidth * 1.3;
    else if (ch === 'i' || ch === 'l' || ch === '.' || ch === ',') width += avgCharWidth * 0.5;
    else if (ch === 'm' || ch === 'w') width += avgCharWidth * 1.2;
    else width += avgCharWidth;
  }
  return width;
}

// Wrap text to fit within maxWidth, return array of lines
function wrapText(text, fontSize, fontWeight, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? currentLine + ' ' + word : word;
    const testWidth = estimateTextWidth(testLine, fontSize, fontWeight);
    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      if (lines.length >= maxLines) break;
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  return lines;
}

function generateBookIcon(x, y) {
  return `<svg x="${x}" y="${y}" width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" stroke="#A0A0A0" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" stroke="#A0A0A0" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
}

let globalClipId = 0;

function generateCard(cardData, domainColor, x, y, cardWidth) {
  const paddingX = 24;
  const paddingY = 26;
  const accentWidth = 3;
  const textLeftOffset = accentWidth + 16;
  const textMaxWidth = cardWidth - paddingX - textLeftOffset - 10;

  const nameY = y + paddingY + 17;
  const descStartY = nameY + 8;

  const descLines = wrapText(cardData.desc, 15, 400, textMaxWidth, 2);
  const descLineHeight = 22;

  let currentY = descStartY;
  let descSvg = '';
  for (let i = 0; i < descLines.length; i++) {
    currentY += descLineHeight;
    descSvg += `    <text x="${x + paddingX + textLeftOffset}" y="${currentY}" font-family="'Open Sans', sans-serif" font-size="15" font-weight="400" fill="#727272">${escapeXml(descLines[i])}</text>\n`;
  }

  const caseGapY = currentY + 8;
  const caseBadgeY = caseGapY + 14;
  const caseText = cardData.cases === 1 ? '1 case study' : `${cardData.cases} case studies`;

  const cardInnerHeight = (caseBadgeY + 4) - y - paddingY;
  const cardHeight = paddingY + cardInnerHeight + paddingY;

  const clipId = `clip-card-${globalClipId++}`;

  let svg = '';
  // Card background
  svg += `  <rect x="${x}" y="${y}" width="${cardWidth}" height="${cardHeight}" rx="16" ry="16" fill="#F9F9F9" stroke="#EDEDED" stroke-width="1"/>\n`;
  // Left accent bar (clipped to card shape)
  svg += `  <rect x="${x}" y="${y}" width="${accentWidth}" height="${cardHeight}" fill="${domainColor}" clip-path="url(#${clipId})"/>\n`;
  // Card name
  svg += `  <text x="${x + paddingX + textLeftOffset}" y="${nameY}" font-family="'Open Sans', sans-serif" font-size="17" font-weight="600" fill="#1A1A1A">${escapeXml(cardData.name)}</text>\n`;
  // Description
  svg += descSvg;
  // Book icon + case badge
  svg += `  ${generateBookIcon(x + paddingX + textLeftOffset, caseBadgeY - 10)}\n`;
  svg += `  <text x="${x + paddingX + textLeftOffset + 18}" y="${caseBadgeY}" font-family="'Open Sans', sans-serif" font-size="12" font-weight="500" fill="#A0A0A0">${escapeXml(caseText)}</text>\n`;

  const clipDef = `    <clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${cardWidth}" height="${cardHeight}" rx="16" ry="16"/></clipPath>`;

  return { svg, height: cardHeight, clipDef };
}

function generateSvg(domain) {
  globalClipId = 0;
  const width = 1080;
  const height = 1920;
  const panelTop = 538;
  const padX = 52;
  const cardWidth = width - padX * 2; // 976px

  // Badge text measurement
  const badgeText = domain.name.toUpperCase();
  const badgeTextWidth = estimateTextWidth(badgeText, 12, 600);
  const badgePadX = 18;
  const badgePadY = 8;
  const badgeWidth = badgeTextWidth + badgePadX * 2;
  const badgeHeight = 12 + badgePadY * 2 + 4;
  const badgeRightEdge = 1028;
  const badgeX = badgeRightEdge - badgeWidth;

  // Back button center
  const backCx = padX + 28;
  const backCy = 602 + 28;

  let svgContent = '';

  // Background
  svgContent += `  <rect width="${width}" height="${height}" fill="#F5F5F7"/>\n`;

  // Overlay panel
  svgContent += `  <rect x="0" y="${panelTop}" width="${width}" height="${height - panelTop}" rx="32" ry="32" fill="#FEFEFE"/>\n`;
  svgContent += `  <rect x="0" y="${panelTop + 32}" width="${width}" height="${height - panelTop - 32}" fill="#FEFEFE"/>\n`;

  // Handle bar
  svgContent += `  <rect x="${(width - 44) / 2}" y="552" width="44" height="4" rx="2" ry="2" fill="#E6E6E6"/>\n`;

  // Back button circle
  svgContent += `  <circle cx="${backCx}" cy="${backCy}" r="28" fill="#F5F5F5" stroke="#F0F0F0" stroke-width="1"/>\n`;
  // Chevron
  svgContent += `  <polyline points="${backCx + 2},${backCy - 6} ${backCx - 6},${backCy} ${backCx + 2},${backCy + 6}" stroke="#8C8C8C" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n`;

  // Section badge
  svgContent += `  <rect x="${badgeX}" y="${backCy - badgeHeight / 2}" width="${badgeWidth}" height="${badgeHeight}" rx="24" ry="24" fill="#FAFAFA" stroke="#ECECEC" stroke-width="1"/>\n`;
  svgContent += `  <text x="${badgeX + badgeWidth / 2}" y="${backCy + 4}" text-anchor="middle" font-family="'Open Sans', sans-serif" font-size="12" font-weight="600" letter-spacing="0.1em" fill="#A0A0A0">${escapeXml(badgeText)}</text>\n`;

  // Headline
  const headlineY = 694 + 40;
  svgContent += `  <text x="${padX}" y="${headlineY}" font-family="'Open Sans', sans-serif" font-size="40" font-weight="700" letter-spacing="-0.02em" fill="#1A1A1A">${escapeXml(domain.name)}</text>\n`;

  // Cards
  const cardGap = 18;
  let cardY = headlineY + 28;

  let clipDefs = '';
  let cardsContent = '';

  for (let i = 0; i < domain.cards.length; i++) {
    const result = generateCard(domain.cards[i], domain.color, padX, cardY, cardWidth);
    cardsContent += result.svg;
    clipDefs += result.clipDef + '\n';
    cardY += result.height + cardGap;
  }

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&amp;display=swap');
    </style>
${clipDefs}  </defs>
${svgContent}${cardsContent}</svg>`;

  return svg;
}

// Generate all SVGs
for (const domain of domains) {
  const svg = generateSvg(domain);
  const outputPath = path.join(OUTPUT_DIR, domain.filename);
  fs.writeFileSync(outputPath, svg, 'utf8');
  console.log(`Generated: ${outputPath}`);
}

console.log('\nAll 5 SVG files generated successfully.');
