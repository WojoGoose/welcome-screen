# MWC 2026 — Info Point Touchscreen Application
## Complete Build Specification for Claude Code

**Project:** Deloitte MWC 2026 Stand — Interactive Info Point
**Date:** 26 February 2026
**Deadline:** On device by 27 February 2026
**Author:** Beek Digital Studios

---

## 1. What This Is

A single-screen interactive kiosk application that sits next to the HarmoniCity interactive table at the Deloitte stand at Mobile World Congress 2026 in Barcelona. Visitors touch the screen to explore what's in the stand — what the installations are, what solutions are being demonstrated, who to talk to, and what's happening in the theatre.

The default state is a map of the stand with pulsing hotspots. Tap a hotspot and an overlay slides up from the bottom with content about that area. Some sections go one level deeper (domain → assets, or hub → solutions). Back button or tap the blurred map to dismiss.

There is no login, no API, no network dependency at runtime. It's a static app served locally on a touchscreen device in portrait orientation.

---

## 2. Technical Requirements

### Screen
- Resolution: 1080 × 1920 pixels
- Orientation: Portrait (9:16)
- Input: Touch only (capacitive touchscreen)
- Position: Standing height, arm's length

### Stack
- Single HTML file (no build step — must open directly in Chrome)
- React 18 via CDN (UMD build)
- Babel standalone for JSX transform
- All CSS inline in the HTML file (no external stylesheets)
- All content data embedded as JavaScript objects
- Google Fonts loaded via CDN (DM Sans)
- No npm, no bundler, no node — just one HTML file + one map image

### Why single file
The device is managed by event AV. We need to hand them a folder with `index.html` and `map.png`, they open it in Chrome fullscreen. That's it. No server, no build, no dependencies beyond what's loaded from CDN on initial load.

### Performance targets
- First paint: < 500ms
- All animations: 60fps
- Touch response: < 100ms
- Idle detection: event-listener based (no polling)

---

## 3. Design Direction

**Apple-level minimalism with Deloitte accent colour.** Dark UI. Clean typography. Generous whitespace. No decoration. The map is the interface — everything else serves it.

### Design Tokens

```json
{
  "color": {
    "brand": {
      "green": "#86BC25",
      "greenDim": "rgba(134,188,37,0.15)"
    },
    "surface": {
      "map": "#000000",
      "overlay": "rgba(10,10,10,0.97)",
      "card": "rgba(255,255,255,0.04)",
      "cardHover": "rgba(255,255,255,0.07)",
      "cardBorder": "rgba(255,255,255,0.06)"
    },
    "text": {
      "primary": "#FFFFFF",
      "secondary": "rgba(255,255,255,0.6)",
      "tertiary": "rgba(255,255,255,0.35)",
      "accent": "#86BC25"
    },
    "status": {
      "live": "#FF3B30",
      "liveBg": "rgba(255,59,48,0.06)",
      "upcoming": "#86BC25",
      "upcomingBg": "rgba(134,188,37,0.15)",
      "completed": "rgba(255,255,255,0.25)"
    },
    "domain": {
      "communications": "#7B61FF",
      "socialInfra": "#E85D75",
      "transport": "#50C878",
      "energy": "#F5A623",
      "waterSanitation": "#45B7D1",
      "citiesGov": "#4A90D9"
    }
  },
  "typography": {
    "fontFamily": "'DM Sans', -apple-system, sans-serif",
    "headline": { "size": "38px", "weight": 700, "lineHeight": 1.1, "letterSpacing": "-0.02em" },
    "subtitle": { "size": "18px", "weight": 400, "lineHeight": 1.5 },
    "body": { "size": "17px", "weight": 400, "lineHeight": 1.7 },
    "cardTitle": { "size": "17px", "weight": 600, "lineHeight": 1.3 },
    "cardDesc": { "size": "15px", "weight": 400, "lineHeight": 1.5 },
    "label": { "size": "13px", "weight": 600, "letterSpacing": "0.08em", "textTransform": "uppercase" },
    "badge": { "size": "11px", "weight": 700, "letterSpacing": "0.1em", "textTransform": "uppercase" }
  },
  "spacing": {
    "overlayPaddingX": "44px",
    "overlayPaddingTop": "32px",
    "cardPadding": "22px 20px",
    "cardGridGap": "14px"
  },
  "radius": {
    "overlay": "28px",
    "card": "12px",
    "badge": "6px",
    "backButton": "50%",
    "pill": "20px"
  },
  "motion": {
    "mapZoom": { "duration": "0.6s", "easing": "cubic-bezier(0.25,0.1,0.25,1)" },
    "mapBlur": { "duration": "0.5s", "target": "20px" },
    "overlayEnter": { "duration": "0.5s", "easing": "cubic-bezier(0.16,1,0.3,1)", "from": "translateY(100%)" },
    "overlayExit": { "duration": "0.3s", "easing": "ease-out" },
    "detailSlide": { "duration": "0.4s", "easing": "cubic-bezier(0.16,1,0.3,1)", "from": "translateX(100%)" },
    "hotspotPulse": { "duration": "2.8s", "scale": 1.8 }
  },
  "layout": {
    "overlayHeight": "72%",
    "mapScale": 1.25,
    "touchTargetMin": "64px",
    "backButtonSize": "52px",
    "hotspotDotSize": "22px"
  }
}
```

---

## 4. Application States

### State 0 — Idle
- Triggers after 90 seconds of no touch
- Map at default position, hotspots pulsing
- Subtle "Touch to explore" text fading in/out at bottom centre
- Any touch → State 1

### State 1 — Map (Default)
- Full-screen map image (`map.png`) filling 1080 × 1920
- Five pulsing green hotspots positioned over the map
- Each hotspot: dot (22px, brand green, glowing) + label below (uppercase, small)
- No other chrome. Map IS the interface.

### State 2 — Overlay
Triggered by tapping any hotspot. Two simultaneous animations:

**Map:** scales to 1.25× centred on map centre, blurs to 20px, darkens to 50% brightness. All hotspot pulses fade out.

**Overlay:** slides up from bottom, covers lower 72% of screen. Top 28% shows blurred map for spatial context. Overlay has 28px top border radius and subtle shadow.

**Overlay structure:**
- Header bar: back button (left, 52px circle) + section badge (right, pill shape with section name)
- Scrollable content area below header
- Content varies per section (see Section 5)

**Dismiss:** tap back button OR tap blurred map area above overlay. Both return to State 1.

### State 3 — Detail
Only available in HarmoniCity and Solution Hubs. Triggered by tapping a card within the overlay.

**Transition:** Detail panel slides in from the right (translateX(100%) → 0), covering the overlay content. Back button in detail header returns to overlay (State 2), not the map.

**Maximum depth: 3 levels.** Map → Overlay → Detail. Never deeper.

**Navigation breadcrumb:**
```
Map → HarmoniCity → Communications (detail)
       ← back        ← back

Map → Solutions → AI (detail)
       ← back     ← back
```

---

## 5. Content Sections

### 5.1 HarmoniCity

**Navigation depth:** Map → Overlay (domain grid) → Detail (asset list)

**Overlay content:**
- Headline: "HarmoniCity"
- Subtitle: "Infrastructure made interactive.\nDecisions made tangible."
- Body: "Place your card on the city and explore how connected decisions shape smarter cities. Each tile represents real infrastructure — hospitals, energy grids, transport networks, data centres.\n\nMove them, connect them, discover how one decision ripples across an entire ecosystem."
- CTA (green text): "Pick up your card from a host to begin."
- Divider
- 2-column grid of domain cards

**Domain cards** (6 total, 2-column grid):
Each card has a left colour accent bar (3px), domain name, and asset count.

| Domain | Colour | Assets |
|--------|--------|--------|
| Communications | #7B61FF | 9 |
| Social Infrastructure | #E85D75 | 6 |
| Transport | #50C878 | 4 |
| Energy | #F5A623 | 3 |
| Water & Sanitation | #45B7D1 | 2 |
| Cities & Government | #4A90D9 | 1 |

**Detail view** (tap a domain card):
- Domain name as headline
- Single-column list of asset cards
- Each asset card: colour accent bar + name + description (max 2 lines, ellipsis) + case study count badge

**Complete asset data:**

```javascript
const HARMONICITY_DOMAINS = [
  {
    id: "comms",
    name: "Communications",
    color: "#7B61FF",
    assets: [
      { name: "Communications Infrastructure", desc: "Fibre, 5G/6G, and satellite connectivity reaching every premise.", cases: 2 },
      { name: "Cyber Infrastructure", desc: "Security-by-design protecting the city's digital backbone.", cases: 2 },
      { name: "Data Centres", desc: "Clean-powered facilities anchoring cloud, AI, and internet services.", cases: 2 },
      { name: "AI Infrastructure", desc: "Purpose-built compute for training and inference at scale.", cases: 2 },
      { name: "Storefronts & Offices", desc: "Connected commercial spaces with fibre, 5G, and edge computing.", cases: 2 },
      { name: "Business & Ops Support", desc: "Redundant fibre routes keeping connectivity stable during surges.", cases: 2 },
      { name: "Network Ops & Urban Command", desc: "The nerve centre unifying real-time data across the city.", cases: 2 },
      { name: "Satellite Connectivity", desc: "Extending coverage where fibre and 5G cannot reach.", cases: 2 },
      { name: "AI Planning & Digital Twin", desc: "Test scenarios before building. AI guiding transport, housing, and power.", cases: 2 }
    ]
  },
  {
    id: "social",
    name: "Social Infrastructure",
    color: "#E85D75",
    assets: [
      { name: "Stadiums", desc: "Flexible community hubs for sport, concerts, and civic gatherings.", cases: 2 },
      { name: "Hospitals & Health Care", desc: "AI-enabled care powered by 5G. Telehealth and remote monitoring.", cases: 2 },
      { name: "Households", desc: "Connected homes with fibre, 5G, smart security, and energy management.", cases: 1 },
      { name: "Real Estate", desc: "Tech-ready commercial buildings with carrier-grade fibre.", cases: 1 },
      { name: "Schools", desc: "Talent hubs partnering with industry on networking and AI skills.", cases: 1 },
      { name: "Parks & Entertainment", desc: "Vibrant destinations through connectivity and smart technology.", cases: 1 }
    ]
  },
  {
    id: "transport",
    name: "Transport",
    color: "#50C878",
    assets: [
      { name: "Airports", desc: "Multi-modal gateways with AI scanners, biometrics, and clean energy.", cases: 2 },
      { name: "Roads & Highways", desc: "Connectivity corridors with sensing, predictive maintenance, smart signals.", cases: 2 },
      { name: "Seaports", desc: "Automated cargo handling and AI-powered command centres.", cases: 2 },
      { name: "Trains & Railways", desc: "Real-time dashboards, integrated ticketing, predictive maintenance.", cases: 2 }
    ]
  },
  {
    id: "energy",
    name: "Energy",
    color: "#F5A623",
    assets: [
      { name: "Energy Grid", desc: "Smart generation with battery storage and IoT controls.", cases: 2 },
      { name: "Gas & Water Utilities", desc: "Monitored pipelines and smart storage. Sensors detect leaks.", cases: 2 },
      { name: "Renewable Energy", desc: "Offshore wind and distributed solar integrating into the urban grid.", cases: 2 }
    ]
  },
  {
    id: "water",
    name: "Water & Sanitation",
    color: "#45B7D1",
    assets: [
      { name: "Waste Management", desc: "Sensor-tracked circular economy with AI-optimised collection.", cases: 1 },
      { name: "IoT Sensor Networks", desc: "Real-time monitoring with predictive maintenance and adaptive capacity.", cases: 2 }
    ]
  },
  {
    id: "cities",
    name: "Cities & Government",
    color: "#4A90D9",
    assets: [
      { name: "Disaster Preparedness", desc: "Emergency coordination with 24/7 nerve centre and mass alerts.", cases: 2 }
    ]
  }
];
```

### 5.2 Shifted (the orb installation)

**Navigation depth:** Map → Overlay only (no detail level)

**Overlay content:**
- Headline: "Shifted"
- Body (pre-line whitespace):
  "You'll see yourself in this orb — but not clearly. Not yet.\n\nThe image is yours, scattered into points of light behind refracting glass. To bring it into focus, you have to move.\n\nThe walk is short. The shift is sudden. And when it arrives, it's unmistakable: the world didn't change. You did."
- CTA (green text, pre-line): "Walk around the orb.\nFind the moment it crystallises."
- Technical note (small, tertiary text): "3D sensors capture your presence and project it as a dynamic point-cloud reflection."

### 5.3 The Theatre

**Navigation depth:** Map → Overlay only (scrollable list)

**Overlay content:**
- Headline: "The Theatre"
- Subtitle: "Today's Programme"
- Scrollable list of session cards in chronological order

**Session card anatomy:**
- Time (large, semibold): "09:30"
- Duration badge (pill): "20 min"
- Status badge (conditional): "LIVE NOW" (red, pulsing) or "UP NEXT" (green) — only on first upcoming session
- Title (semibold)
- Speaker · Role (secondary text)
- Description (tertiary text)

**Session statuses:**
- `completed`: entire card at 35% opacity
- `live`: card has red-tinted background, red time colour, "LIVE NOW" badge with pulse animation, full padding extending to overlay edges
- `upcoming`: normal styling, first upcoming gets "UP NEXT" badge

**Placeholder sessions (Day 1 — replace with real schedule):**

```javascript
const THEATRE_SESSIONS = [
  { time: "09:30", dur: "20 min", title: "Opening: The Connected City", speaker: "Doug Sutherland", role: "Global TMT Lead", desc: "Setting the vision for HarmoniCity and the week ahead.", status: "completed" },
  { time: "10:15", dur: "25 min", title: "Agentic AI in Telecoms", speaker: "Elisabete Pereira", role: "AI & Data Lead", desc: "How agentic blueprints are reshaping operator workflows.", status: "live" },
  { time: "11:00", dur: "20 min", title: "Subscriber Intelligence at Scale", speaker: "Parker Hondel", role: "Converge Lead", desc: "From micro-segments to real-time activation.", status: "upcoming" },
  { time: "11:45", dur: "30 min", title: "Cyber Resilience for Critical Infrastructure", speaker: "Javier Arlanzon", role: "Cyber Lead", desc: "Protecting the systems cities depend on.", status: "upcoming" },
  { time: "13:00", dur: "20 min", title: "Digital Twins for Urban Planning", speaker: "Emma van der Molen", role: "Smart Cities", desc: "Test before you build. Simulate before you commit.", status: "upcoming" },
  { time: "14:00", dur: "25 min", title: "Network of the Future", speaker: "Pedro Miranda", role: "Network Advisory", desc: "From NOC automation to autonomous operations.", status: "upcoming" },
  { time: "15:00", dur: "20 min", title: "IBM x Deloitte: Governing AI at Scale", speaker: "TBC", role: "IBM Alliance", desc: "Deloitte Sense and agentic orchestration in practice.", status: "upcoming" },
  { time: "16:00", dur: "30 min", title: "Panel: Building Cities That Think", speaker: "Multiple", role: "Cross-practice", desc: "Infrastructure leaders debate the connected city.", status: "upcoming" }
];
```

**Daily update workflow:** To change the schedule for each day of MWC, edit the sessions array in the DATA object. Change `status` values to reflect current state. No rebuild needed — just edit and refresh.

### 5.4 Solution Hubs

**Navigation depth:** Map → Overlay (hub list) → Detail (solutions per hub)

**Overlay content:**
- Headline: "Solutions"
- Subtitle: "Live demonstrations and conversations with Deloitte practitioners."
- Single-column list of hub cards, each with name, one-line description, solution count, and a chevron-right icon

**Hub cards → Detail view:**

```javascript
const SOLUTION_HUBS = [
  {
    id: "ai",
    name: "AI",
    desc: "Agentic AI, subscriber intelligence, and enterprise-scale transformation.",
    count: 4,
    solutions: [
      { name: "Agentic AI Blueprint", desc: "Move from AI vision to practical execution across the eTOM framework.", people: "Elisabete Pereira, Pedro Miranda" },
      { name: "Subscriber Activate", desc: "Micro-segments, simulated offers, predicted ROI, real-time budget reallocation.", people: "Parker Hondel, Victor Martin, Javier Echaniz" },
      { name: "Zora AI™", desc: "Ready-to-deploy agentic digital workers with deep industry knowledge.", people: "Alvaro Ortin, Mireia Luengo, Carmen Carrion" },
      { name: "AI Navigator", desc: "From fragmented pilots to end-to-end transformation in one platform.", people: "Carys Petrie, Matthew Witt, Todd Beilis, +4" }
    ]
  },
  {
    id: "operate",
    name: "Operate",
    desc: "Managed services across identity, cyber, and operations.",
    count: 4,
    solutions: [
      { name: "Digital Identity", desc: "Fully managed identity security across the entire lifecycle.", people: "Javier Arlanzon, Armando Machuca, Jaime Romero" },
      { name: "MXDR", desc: "24/7 cyber threat detection combining AI automation with continuous monitoring.", people: "Javier Arlanzon, Armando Machuca, Jaime Romero" },
      { name: "Cyber Operate", desc: "EMEA Cybersphere Centre and SOAR+ automation platform.", people: "Javier Arlanzon, Armando Machuca, Jaime Romero" },
      { name: "Olympic & Paralympic Games", desc: "Operational technology and cyber resilience for major global events.", people: "Javier Arlanzon, Armando Machuca, Jaime Romero" }
    ]
  },
  {
    id: "ibm",
    name: "IBM Alliance",
    desc: "IBM platforms combined with Deloitte industry expertise.",
    count: 2,
    solutions: [
      { name: "Deloitte Sense", desc: "AI governance and model monitoring powered by IBM OpenPages and watsonx.", people: "" },
      { name: "Agentic Orchestration", desc: "Secure enterprise agentic AI with centralised governance on watsonx Orchestrate.", people: "" }
    ]
  },
  {
    id: "other",
    name: "Partner Solutions",
    desc: "Relationship intelligence, network performance, and regulation.",
    count: 2,
    solutions: [
      { name: "DOTi — Relationship 360", desc: "AI agent connecting relationship, client, and sales intelligence in real time.", people: "Emily X Le" },
      { name: "Ookla Speedtest Certified", desc: "Data-driven venue connectivity evaluation and network analysis.", people: "Pedro Sanguinho" }
    ]
  }
];
```

**Detail view (per hub):**
- Hub name as headline
- Hub description as subtitle
- Single-column list of solution cards
- Each solution card: name (semibold), description (secondary), practitioner names (green accent text, max 1 line)
- Solutions with empty `people` field: don't render the practitioner line

### 5.5 About This Space

**Navigation depth:** Map → Overlay only (text only, no cards)

**Overlay content:**
- Headline: "About This Space"
- Body (pre-line whitespace):
  "What if a space could change how you think before anyone speaks to you?\n\nThis environment is built on a simple principle: the most valuable conversations happen when people feel permission to explore.\n\nEvery curve, every material, every sightline is designed to slow you down, shift your attention, and create moments of unexpected connection.\n\nThere are no prescribed routes. No screens competing for your attention. The architecture does the storytelling — Mediterranean forms that feel familiar, minimal branding that signals confidence, and a luminous sphere that anchors everything around a single, unmissable point of focus.\n\nThis is what \"Together Makes Progress\" looks like when you build it rather than say it."

---

## 6. Hotspot Positions

Positions are percentages of the 1080 × 1920 screen. The map image is the annotated stand render (isometric view, looking from front-left).

```javascript
const HOTSPOTS = [
  { id: "harmonicity", label: "HarmoniCity", x: 50, y: 48 },
  { id: "shifted",     label: "Shifted",     x: 82, y: 58 },
  { id: "theatre",     label: "Theatre",     x: 18, y: 52 },
  { id: "hubs",        label: "Solutions",   x: 65, y: 30 },
  { id: "about",       label: "About This Space", x: 35, y: 78 }
];
```

These are approximate. When the final map render is dropped in, positions may need adjusting. Keep them as simple percentage values so they're easy to tweak.

---

## 7. Component Architecture

```
App
├── MapView
│   ├── <img> (map.png, fills screen)
│   └── HotspotLayer
│       └── Hotspot × 5 (dot + pulse rings + label)
│
├── IdlePrompt ("Touch to explore")
│
└── OverlayBackdrop
    ├── TapZone (top 28%, dismisses overlay)
    └── OverlayPanel (bottom 72%)
        ├── OverlayHeader (back button + section badge)
        ├── OverlayContent (scrollable)
        │   ├── HarmoniCityOverlay (headline + domain grid)
        │   ├── ShiftedOverlay (headline + body + CTA)
        │   ├── TheatreOverlay (headline + session list)
        │   ├── HubsOverlay (headline + hub list)
        │   └── AboutOverlay (headline + body)
        │
        └── DetailSlide (slides from right)
            ├── OverlayHeader (back to overlay)
            └── DetailContent (scrollable)
                ├── HarmoniCityDetail (domain → asset list)
                └── HubDetail (hub → solution list)
```

---

## 8. State Management

Use React useState. Three state variables:

```javascript
const [activeSection, setActiveSection] = useState(null);
// null | "harmonicity" | "shifted" | "theatre" | "hubs" | "about"

const [detail, setDetail] = useState(null);
// null | { type: "domain", data: domainObject } | { type: "hub", data: hubObject }

const [idle, setIdle] = useState(true);
// true when no touch for 90 seconds
```

**Navigation logic:**
- Tap hotspot → `setActiveSection(id)`, `setDetail(null)`
- Tap domain/hub card → `setDetail({ type, data })`
- Back button → if detail exists, `setDetail(null)`, else `setActiveSection(null)`
- Tap blurred map → `setActiveSection(null)`, `setDetail(null)`

**Idle timer:** useRef for timeout. Reset on any touchstart/mousedown. After 90s, reset both states and set idle true.

---

## 9. CSS Architecture

All CSS in a single `<style>` block in the HTML head. Use CSS custom properties (`:root` variables) for the design tokens. Key classes:

- `.map-container` / `.map-container.zoomed` — transform + filter transitions
- `.hotspots` / `.hotspots.hidden` — opacity transition for hotspot layer
- `.hotspot` — absolute positioning, transform translate(-50%, -50%)
- `.hotspot-dot` — with ::before and ::after for pulse rings (CSS animation)
- `.overlay-backdrop` / `.overlay-backdrop.active` — pointer-events + opacity
- `.overlay-panel` — translateY transition for slide-up
- `.detail-slide` / `.detail-slide.active` — translateX transition for slide-right
- `.card` — flexbox column, subtle border, hover state
- `.card.has-accent` — with `.card-accent` absolute-positioned left bar
- `.session` / `.session.live` / `.session.completed` — status-specific styling

**Scrollbar:** hidden (scrollbar-width: none + webkit scrollbar display none). Content scrolls but no visible scrollbar — kiosk convention.

**Touch:** `-webkit-tap-highlight-color: transparent` on everything. `touch-action: manipulation` on html.

---

## 10. What to Deliver

A folder containing exactly two files:

```
info-point/
├── index.html    (the complete application)
└── map.png       (the stand map image — will be replaced with final render)
```

The `index.html` must be completely self-contained. When opened in Chrome at 1080×1920 (or with the viewport meta tag forcing that size), it should render the full application with all interactions working.

---

## 11. Quality Checklist

Before delivery, verify:

- [ ] Map fills entire 1080 × 1920 viewport
- [ ] All 5 hotspots visible and tappable with pulsing animation
- [ ] Tapping each hotspot opens correct section overlay
- [ ] Overlay slides up smoothly (no jank)
- [ ] Map zooms and blurs behind overlay
- [ ] Back button returns to previous state (detail → overlay → map)
- [ ] Tapping blurred map dismisses overlay
- [ ] HarmoniCity: 6 domain cards visible, each tappable → shows correct asset list
- [ ] All 25 assets render with descriptions and case study counts
- [ ] Solution Hubs: 4 hub cards → each drills into solution list with practitioner names
- [ ] Theatre: 8 sessions render with correct status styling (completed/live/upcoming)
- [ ] Live session has red background and pulsing badge
- [ ] First upcoming session has "UP NEXT" badge
- [ ] Shifted: body text and CTA render correctly
- [ ] About: full text renders, scrollable if needed
- [ ] Idle reset after 90 seconds returns to map with prompt
- [ ] All text readable at arm's length (minimum 14px for smallest text)
- [ ] Touch targets minimum 64px
- [ ] No horizontal scroll anywhere
- [ ] No visible scrollbars
- [ ] Smooth 60fps animations throughout

---

## 12. Known Issues in Current Prototype

The attached `index.html` is a working V1 prototype. Known areas to improve:

1. **Hotspot positions** are approximate — will need final tuning when map image is replaced
2. **Theatre sessions** are placeholder — Day 1 schedule TBC
3. **Overlay scroll** could benefit from momentum/overscroll handling
4. **Detail slide transition** — ensure scroll position resets to top when entering a new detail view
5. **Font loading** — consider preloading DM Sans to avoid FOUT (flash of unstyled text)
6. **Touch feedback** — card active states could be more responsive (currently CSS :active, could be JS-driven for faster response)
7. **Map image** — current image has annotation labels visible. Final map will be clean render.

---

## 13. Future Considerations (Not in V1 Scope)

These are documented for context but NOT required for the 27 Feb deadline:

- Auto-calculating theatre session status from system clock
- Loading theatre schedule from an external JSON file (hot-reload without page refresh)
- Alliance filter badges on HarmoniCity domain/asset cards (AWS, Google, Salesforce)
- Case study detail drill-down from asset cards
- Analytics/telemetry on which hotspots get tapped most
- Multi-language support
- Accessibility improvements for vision-impaired users (not typically needed for standing kiosk)

---

## Appendix A: Map Image

The map image (`map.png`) is a 3D isometric render of the Deloitte stand at MWC 2026. The current image is a temporary annotated version — it will be replaced with a clean render. The stand layout from front to back:

- Front-left: Theatre (large screen + seating)
- Front-centre: Concierge desk with "Deloitte" branding
- Centre: HarmoniCity interactive table (the main installation)
- Centre-right: Info Point (TWO portrait screens — this is one of them)
- Right: Orb installation ("Shifted")
- Back wall: Solution hub screens (SGO Hubs)
- Back-left: Meeting rooms (behind the green curved wall)
- Back-right: Breakout space

The green curved wall and luminous sphere (orb) are the two most visually distinctive elements of the stand.

---

## Appendix B: Existing Prototype

The existing `index.html` prototype is attached alongside this document. It contains all the working interaction logic, content data, and styling. Use it as the reference implementation — improve quality, fix known issues, but preserve the interaction model and content exactly as specified.
