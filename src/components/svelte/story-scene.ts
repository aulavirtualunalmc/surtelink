/**
 * La red de clientes, dibujada en canvas y controlada por el avance de la historia (0..1):
 *  1. Tres personas preguntan.  2. La red crece y tú no das abasto.
 *  3. Mandas un enlace y una onda lo ordena todo.  4. Llegan pedidos listos.
 */
import brand from "../../brand/brand.json";

export type Mood = 0 | 1;
type Shape = "circle" | "squircle" | "hexagon" | "diamond" | "pentagon" | "capsule" | "arch";

interface Node {
  x: number;
  y: number;
  radius: number;
  /** Punto del crecimiento (0..1) en el que aparece. */
  at: number;
  shape: Shape;
  color: number;
  logo: number;
  name: string;
  waiting: boolean;
  ordering: number;
  phase: number;
}

interface Edge {
  from: number;
  to: number;
  at: number;
}

interface Talk {
  node: number;
  start: number;
  ask: string;
  reply: string;
  mood: Mood;
  told: boolean;
}

export interface Message {
  id: number;
  name: string;
  logo: string;
  text: string;
  mood: Mood;
}

export interface Person {
  node: number;
  name: string;
  logo: string;
  color: string;
  ink: string;
  /** Posición de su conversación en `TALKS`, para contar siempre la misma historia. */
  story: number;
}

const SHAPES: Shape[] = ["circle", "squircle", "hexagon", "diamond", "pentagon", "capsule", "arch"];

const COLORS = [
  { fill: "#9dc1ff", ink: "#0a1633" },
  { fill: "#3d7bff", ink: "#ffffff" },
  { fill: "#2350c4", ink: "#ffffff" },
  { fill: "#5ccbff", ink: "#06243a" },
  { fill: "#34d3c6", ink: "#04302c" },
  { fill: "#7b72f5", ink: "#ffffff" },
  { fill: "#a98bff", ink: "#1a0f45" },
  { fill: "#e4ecff", ink: "#0a1633" },
] as const;

export const LOGOS = ["whatsapp", "google-drive", "instagram", "tiktok", "facebook", "google-maps"] as const;

const NAMES = [
  "Diego", "Valeria", "Mateo", "Camila", "Andrés", "Lucía", "Javier", "Daniela", "Marcos", "Elena",
  "Pablo", "Renata", "Hugo", "Paula", "Iván", "Sara", "Tomás", "Julia", "Bruno", "Carla",
];

/** Conversaciones: [lo que escribe la persona, lo que recibe]. */
export const TALKS: Record<Mood, [string, string][]> = {
  0: [
    ["¿Me pasas el catálogo?", "Ahora te lo mando"],
    ["Me pide permiso para abrirlo…", "Ya te doy acceso"],
    ["¿Precio? Respondan porfa", "Un momento, reviso"],
    ["¿Dónde están ubicados?", "Te envío la ubicación"],
    ["¿Todavía vale lo mismo?", "Déjame confirmar…"],
    ["¿Hay en talla M?", "Voy a revisar"],
    ["No me abre el PDF", "Te paso otro archivo"],
    ["¿Tienen más fotos?", "Déjame buscarlas"],
    ["¿Hacen envíos?", "Te escribo en un rato"],
    ["¿A qué hora cierran?", "Perdón la demora"],
    ["¿Sigue disponible?", "Creo que sí, miro"],
    ["Ese catálogo es el viejo", "Ya te mando el nuevo"],
  ],
  1: [
    ["Quiero el vestido en talla M.", "Pedido recibido ✓"],
    ["Ya vi todo el menú.", "¿Te lo preparo?"],
    ["Reservo a las 4:00.", "Cita confirmada ✓"],
    ["Voy en camino, vi el mapa.", "¡Te esperamos!"],
    ["Te mando mi pedido completo.", "¡Gracias! Ya lo preparo"],
    ["Vi el precio, me lo llevo.", "Listo, es tuyo"],
    ["Paso hoy a recogerlo.", "Anotado ✓"],
    ["Quiero 2 del negro.", "Apartados para ti"],
    ["Qué fácil es ver todo.", "¡Nos alegra!"],
    ["Pido la caja de 4.", "Sale en camino ✓"],
    ["Ya elegí en tu catálogo.", "Perfecto ✓"],
    ["Confirmo mi pedido.", "En preparación ✓"],
  ],
};

const WORLD = { x: 1500, y: 880 };
const SPACING = 128;
const HUB = 46;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const bounce = (value: number) => 1 + 2.4 * (value - 1) ** 3 + 1.4 * (value - 1) ** 2;

/** Traduce el avance de la historia a lo que pasa en pantalla. */
export function beats(progress: number) {
  const growth = smooth(clamp((progress - 0.12) / 0.32));
  const wave = smooth(clamp((progress - 0.53) / 0.17));
  const orders = clamp((progress - 0.74) / 0.22);
  const pending = 3 + 121 * growth;
  return {
    growth,
    wave,
    orders,
    chapter: progress < 0.17 ? 0 : progress < 0.5 ? 1 : progress < 0.74 ? 2 : 3,
    unread: Math.round(pending * (1 - wave)),
    ready: Math.round(36 * orders),
  };
}

function randomFrom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Reparte personas sin amontonarlas y une cada una con la más cercana al centro. */
function build(narrow: boolean) {
  const random = randomFrom(11);
  const story: [number, number, string, number, number, Shape][] = narrow
    ? [
        [-150, -145, "Ana", 0, 0, "squircle"],
        [160, -50, "Luis", 1, 1, "circle"],
        [-120, 140, "Sofía", 6, 2, "hexagon"],
      ]
    : [
        [-330, -50, "Ana", 0, 0, "squircle"],
        [300, -105, "Luis", 1, 1, "circle"],
        [255, 150, "Sofía", 6, 2, "hexagon"],
      ];
  const nodes: Node[] = [
    { x: 0, y: 0, radius: HUB, at: 0, shape: "squircle", color: 0, logo: -1, name: "", waiting: false, ordering: 2, phase: 0 },
    ...story.map(([x, y, name, color, logo, shape], index) => ({
      x, y, name, color, logo, shape, radius: 40, at: 0, waiting: false, ordering: 0.2 + index * 0.2, phase: index * 2,
    })),
  ];

  for (let attempt = 0; attempt < 9000 && nodes.length < 250; attempt += 1) {
    const x = (random() * 2 - 1) * WORLD.x;
    const y = (random() * 2 - 1) * WORLD.y;
    if ((x / WORLD.x) ** 2 + (y / WORLD.y) ** 2 > 1.12) continue;
    // Espacio libre alrededor del centro para su nombre y sus respuestas.
    if (Math.hypot(x, y * 1.15) < (narrow ? 185 : 215)) continue;
    const radius = random() < 0.07 ? 42 : 18 + random() * 13;
    if (nodes.some((node) => Math.hypot(node.x - x, node.y - y) < SPACING * 0.62 + node.radius + radius)) continue;
    nodes.push({
      x,
      y,
      radius,
      at: 0,
      shape: SHAPES[Math.floor(random() * SHAPES.length)]!,
      color: Math.floor(random() * COLORS.length),
      logo: Math.floor(random() * LOGOS.length),
      name: NAMES[Math.floor(random() * NAMES.length)]!,
      waiting: random() < 0.2,
      ordering: random() < 0.36 ? random() : 2,
      phase: random() * Math.PI * 2,
    });
  }

  const reach = Math.hypot(WORLD.x, WORLD.y);
  const order = nodes
    .map((_, index) => index)
    .sort((a, b) => Math.hypot(nodes[a]!.x, nodes[a]!.y) - Math.hypot(nodes[b]!.x, nodes[b]!.y));
  const placed = [0, 1, 2, 3];
  const edges: Edge[] = [1, 2, 3].map((to) => ({ from: 0, to, at: 0 }));
  const gap = (a: Node, b: Node) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const index of order) {
    if (index < 4) continue;
    const node = nodes[index]!;
    node.at = 0.02 + 0.84 * clamp(Math.hypot(node.x, node.y) / (reach * 0.82)) + random() * 0.06;
    const near = [...placed].sort((a, b) => gap(nodes[a]!, node) - gap(nodes[b]!, node));
    edges.push({ from: near[0]!, to: index, at: node.at - 0.02 });
    const second = near[1];
    if (second !== undefined && random() < 0.34 && gap(nodes[second]!, node) < SPACING * 2.2) {
      edges.push({ from: second, to: index, at: node.at + 0.02 });
    }
    placed.push(index);
  }
  return { nodes, edges };
}

function outline(ctx: CanvasRenderingContext2D, shape: Shape, r: number) {
  ctx.beginPath();
  const polygon = (sides: number, turn: number, size: number) => {
    const points = Array.from({ length: sides }, (_, i) => {
      const angle = turn + (i / sides) * Math.PI * 2;
      return [Math.cos(angle) * size, Math.sin(angle) * size] as const;
    });
    const last = points[sides - 1]!;
    ctx.moveTo((last[0] + points[0]![0]) / 2, (last[1] + points[0]![1]) / 2);
    points.forEach((point, i) => {
      const next = points[(i + 1) % sides]!;
      ctx.arcTo(point[0], point[1], next[0], next[1], size * 0.24);
    });
    ctx.closePath();
  };
  if (shape === "circle") ctx.arc(0, 0, r, 0, Math.PI * 2);
  else if (shape === "squircle") ctx.roundRect(-r * 0.92, -r * 0.92, r * 1.84, r * 1.84, r * 0.52);
  else if (shape === "capsule") ctx.roundRect(-r * 1.08, -r * 0.74, r * 2.16, r * 1.48, r * 0.74);
  else if (shape === "arch") ctx.roundRect(-r * 0.88, -r, r * 1.76, r * 1.92, [r * 0.88, r * 0.88, r * 0.3, r * 0.3]);
  else if (shape === "hexagon") polygon(6, 0, r * 1.08);
  else if (shape === "diamond") polygon(4, -Math.PI / 2, r * 1.2);
  else polygon(5, -Math.PI / 2, r * 1.12);
}

const SPRITE = 160;

/** Cara de una persona: 0 preocupada, 1 contenta. */
function faceSprite(shape: Shape, color: number, mood: Mood) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = SPRITE;
  const ctx = sheet.getContext("2d")!;
  const r = SPRITE * 0.36;
  const tone = COLORS[color]!;
  ctx.translate(SPRITE / 2, SPRITE / 2);
  outline(ctx, shape, r);
  ctx.fillStyle = tone.fill;
  ctx.fill();
  const shine = ctx.createLinearGradient(0, -r, 0, r);
  shine.addColorStop(0, "rgba(255,255,255,0.28)");
  shine.addColorStop(0.5, "rgba(255,255,255,0)");
  shine.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = shine;
  ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = tone.ink;
  ctx.lineCap = "round";
  ctx.lineWidth = r * 0.12;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * r * 0.29, -r * 0.12, r * 0.105, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  if (mood === 1) ctx.arc(0, r * 0.1, r * 0.29, 0.18 * Math.PI, 0.82 * Math.PI);
  else ctx.arc(0, r * 0.52, r * 0.22, 1.22 * Math.PI, 1.78 * Math.PI);
  ctx.stroke();
  return sheet;
}

const BADGE = 64;

/** Círculo oscuro con el logo del canal, dibujado una sola vez (dibujar SVG en cada cuadro es lento). */
function badgeSprite(logo: HTMLImageElement) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = BADGE;
  const ctx = sheet.getContext("2d")!;
  ctx.beginPath();
  ctx.arc(BADGE / 2, BADGE / 2, BADGE / 2 - 3, 0, Math.PI * 2);
  ctx.fillStyle = "#161c2b";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#0c0f16";
  ctx.stroke();
  const fit = (BADGE * 0.58) / Math.max(logo.naturalWidth, logo.naturalHeight);
  const w = logo.naturalWidth * fit;
  const h = logo.naturalHeight * fit;
  ctx.drawImage(logo, (BADGE - w) / 2, (BADGE - h) / 2, w, h);
  return sheet;
}

/** Zonas de la pantalla tapadas por textos y paneles: ahí no aparecen mensajes. */
export interface Layout {
  width: number;
  height: number;
  ratio: number;
  top: number;
  panel: { width: number; height: number };
}

export function createScene(canvas: HTMLCanvasElement, logos: HTMLImageElement[], still: boolean, domain: string, onMessage: (message: Message) => void) {
  const ctx = canvas.getContext("2d")!;
  const sprites = new Map<string, HTMLCanvasElement>();
  const badges: HTMLCanvasElement[] = [];
  const random = randomFrom(Date.now());
  let layout: Layout = { width: 1, height: 1, ratio: 1, top: 0, panel: { width: 0, height: 0 } };
  let narrow = false;
  let network = build(narrow);
  let talks: Talk[] = [];
  let nextTalk = 0;
  let born = -1;
  let progress = 0;
  let selected = -1;
  let messages = 0;
  const used: Record<Mood, number> = { 0: 0, 1: 0 };

  const face = (shape: Shape, color: number, mood: Mood) => {
    const key = `${shape}-${color}-${mood}`;
    let found = sprites.get(key);
    if (!found) sprites.set(key, (found = faceSprite(shape, color, mood)));
    return found;
  };

  const camera = () => {
    const { width, height, top, panel } = layout;
    const room = height - top - (narrow ? panel.height * 0.8 : 0);
    const close = Math.min(1.12, width / (narrow ? 490 : 900), room / (narrow ? 470 : 470));
    const far = clamp(Math.max(width / (WORLD.x * 1.75), room / (WORLD.y * 1.7)), narrow ? 0.44 : 0.48, 0.82);
    const scale = close + (Math.min(far, close) - close) * beats(progress).growth;
    const cy = top + room * 0.5;
    return {
      scale,
      cy,
      x: (value: number) => width / 2 + value * scale,
      y: (value: number) => cy + value * scale,
    };
  };

  const waveRadius = () => beats(progress).wave * (Math.hypot(WORLD.x, WORLD.y) + 200);
  /** 0 = como hoy, 1 = ya recibió tu enlace. */
  const happiness = (node: Node) => clamp((waveRadius() - Math.hypot(node.x, node.y)) / 130);

  /** Cuánto se ha asomado una persona (las tres primeras entran al empezar). */
  const presence = (node: Node, index: number, time: number) => {
    if (still) return node.at <= beats(progress).growth ? 1 : 0;
    if (index < 4) return born < 0 ? 0 : clamp((time - born - 0.15 - (index - 1) * 0.5) / 0.45);
    return clamp((beats(progress).growth - node.at) / 0.06);
  };

  const startTalk = (index: number, time: number, withReply: boolean) => {
    const node = network.nodes[index]!;
    const mood: Mood = happiness(node) > 0.5 ? 1 : 0;
    const list = TALKS[mood];
    // Las tres primeras personas tienen siempre su propia pregunta.
    const pick = index < 4 ? index - 1 : used[mood]++ + 3;
    const [ask, reply] = list[pick % list.length]!;
    talks.push({ node: index, start: time, ask, reply: withReply ? reply : "", mood, told: false });
  };

  const free = (x: number, y: number) => {
    const { width, height, top, panel } = layout;
    const margin = narrow ? 90 : 135;
    if (x < margin || x > width - margin || y < top + 46 || y > height - (narrow ? 40 : 150)) return false;
    if (!narrow && x < panel.width + 150 && y > height - panel.height - 20) return false;
    if (narrow && y > height - panel.height - 8) return false;
    const view = camera();
    if (Math.abs(x - view.x(0)) < 230 && y > view.cy - 175 && y < view.cy + 10) return false;
    return true;
  };

  const pickSpeaker = (time: number) => {
    const view = camera();
    const busy = talks.map((talk) => network.nodes[talk.node]!);
    const options: number[] = [];
    network.nodes.forEach((node, index) => {
      if (index === 0 || presence(node, index, time) < 1) return;
      const x = view.x(node.x);
      const y = view.y(node.y);
      if (!free(x, y) || Math.hypot(x - view.x(0), y - view.cy) < 110) return;
      if (busy.some((other) => Math.hypot(view.x(other.x) - x, (view.y(other.y) - y) * 2.4) < 260)) return;
      options.push(index);
    });
    return options[Math.floor(random() * options.length)];
  };

  const schedule = (time: number) => {
    const state = beats(progress);
    talks = talks.filter((talk) => {
      const node = network.nodes[talk.node]!;
      const mood: Mood = happiness(node) > 0.5 ? 1 : 0;
      return time - talk.start < 3.8 && mood === talk.mood && presence(node, talk.node, time) > 0.5;
    });
    for (const talk of talks) {
      if (talk.told || time < talk.start) continue;
      talk.told = true;
      const node = network.nodes[talk.node]!;
      onMessage({ id: ++messages, name: node.name, logo: LOGOS[node.logo]!, text: talk.ask, mood: talk.mood });
    }
    if (time < nextTalk) return;
    if (state.growth < 0.04) {
      // Capítulo 1: Ana, Luis y Sofía hablan por turnos.
      const turn = [1, 2, 3].find((index) => !talks.some((talk) => talk.node === index) && presence(network.nodes[index]!, index, time) >= 1);
      if (turn !== undefined && talks.length < (narrow ? 2 : 3)) startTalk(turn, time, false);
      nextTalk = time + 0.75;
      return;
    }
    if (state.wave > 0.02 && state.wave < 0.9) return;
    const chaos = state.wave < 0.5;
    const limit = chaos ? (narrow ? 2 : 5) : narrow ? 1 : 3;
    if (talks.length < limit) {
      const speaker = pickSpeaker(time);
      // Con la bandeja llena casi nadie recibe respuesta.
      if (speaker !== undefined) startTalk(speaker, time, chaos ? random() < 0.25 : true);
    }
    nextTalk = time + (chaos ? 0.5 : 1.05) + random() * 0.4;
  };

  const font = (weight: number, size: number) => `${weight} ${size}px "Inter Variable", system-ui, sans-serif`;

  const wrap = (text: string, max: number) => {
    const lines: string[] = [];
    for (const word of text.split(" ")) {
      const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && ctx.measureText(joined).width <= max) lines[lines.length - 1] = joined;
      else lines.push(word);
    }
    return lines;
  };

  const bubble = (text: string, x: number, y: number, age: number, life: number, own: boolean, mood: Mood) => {
    const enter = clamp(age / 0.32);
    const leave = clamp((life - age) / 0.25);
    if (enter <= 0 || leave <= 0) return;
    const size = narrow ? 12 : 13.5;
    ctx.font = font(500, size);
    const lines = wrap(text, narrow ? 150 : 230);
    const w = Math.max(...lines.map((line) => ctx.measureText(line).width)) + 28;
    const h = lines.length * (size + 5) + 15;
    const left = clamp(x - w / 2, 8, layout.width - w - 8);
    const top = Math.max(layout.top - 20, y - h);
    ctx.save();
    ctx.globalAlpha = Math.min(enter * 2, leave);
    ctx.translate(left + w / 2, top + h);
    const grow = 0.82 + 0.18 * bounce(enter);
    ctx.scale(grow, grow);
    ctx.translate(-(left + w / 2), -(top + h));
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, 14);
    ctx.fillStyle = own ? "#f3f6ff" : "#161c2b";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 1;
    ctx.strokeStyle = mood === 1 && !own ? "rgba(90,145,255,0.75)" : "rgba(190,210,255,0.18)";
    ctx.stroke();
    ctx.fillStyle = own ? "#0a1633" : "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    lines.forEach((line, i) => ctx.fillText(line, left + w / 2, top + 8 + (size + 5) * (i + 0.5)));
    ctx.restore();
  };

  const check = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "#f3f6ff";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.45, y + r * 0.02);
    ctx.lineTo(x - r * 0.1, y + r * 0.37);
    ctx.lineTo(x + r * 0.48, y - r * 0.32);
    ctx.strokeStyle = "#1d55d6";
    ctx.lineWidth = r * 0.28;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke();
  };

  /** Tu página en el centro: abrumada primero, luminosa después. */
  const hub = (view: ReturnType<typeof camera>, time: number) => {
    const state = beats(progress);
    const level = clamp(state.wave * 2.4);
    const side = HUB * 2 * Math.max(view.scale, narrow ? 0.72 : 0.9);
    const stress = still ? 0 : state.growth * (1 - level);
    const x = view.x(0) + Math.sin(time * 37) * 2.4 * stress;
    const y = view.cy + Math.cos(time * 29) * 1.4 * stress;

    // Anillos que se expanden desde tu página mientras compartes el enlace.
    if (state.wave > 0.01 && !still) {
      for (let ring = 0; ring < 3; ring += 1) {
        const t = (time * 0.55 + ring / 3) % 1;
        ctx.beginPath();
        ctx.arc(x, y, side * (0.65 + t * 1.5), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110,160,255,${0.38 * (1 - t) * level * (1 - state.orders * 0.7)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.translate(x - side / 2, y - side / 2);
    ctx.scale(side / 64, side / 64);
    ctx.shadowColor = `rgba(61,123,255,${0.9 * level})`;
    ctx.shadowBlur = 55 * level * layout.ratio;
    ctx.beginPath();
    ctx.roundRect(0, 0, 64, 64, 15);
    ctx.fillStyle = "#8d96ac";
    ctx.fill();
    ctx.globalAlpha = level;
    ctx.fillStyle = brand.colors.light;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowColor = "transparent";
    const hop = (delay: number) => {
      const phase = (time + delay) % 4.8;
      return !still && phase < 0.4 ? -Math.sin((phase / 0.4) * Math.PI) * 5 : 0;
    };
    for (const [part, fill, lift] of [
      [brand.mark.low, brand.colors.white, hop(0)],
      [brand.mark.tall, brand.colors.navy, hop(4.68)],
      [brand.mark.shelf, brand.colors.navy, 0],
    ] as const) {
      ctx.beginPath();
      ctx.roundRect(part.x, part.y + lift, part.width, part.height, part.rx);
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.restore();

    // Globo rojo de mensajes sin leer, como en el celular.
    if (state.unread > 0) {
      const text = state.unread > 99 ? "99+" : String(state.unread);
      ctx.font = font(700, 13);
      const w = Math.max(24, ctx.measureText(text).width + 14);
      const pop = 1 + 0.08 * stress * Math.max(0, Math.sin(time * 9));
      ctx.save();
      ctx.globalAlpha = 1 - level;
      ctx.translate(x + side / 2 - 4, y - side / 2 + 4);
      ctx.scale(pop, pop);
      ctx.beginPath();
      ctx.roundRect(-w / 2, -12, w, 24, 12);
      ctx.fillStyle = "#ff5a5f";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#0c0f16";
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 1);
      ctx.restore();
    }

    ctx.font = font(600, 13);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const label = level > 0.5 ? "Tu página" : "Tú, respondiendo";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0c0f16";
    ctx.strokeText(label, x, y + side / 2 + 9);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, x, y + side / 2 + 9);

    // La cápsula del enlace que compartes.
    const link = clamp((progress - 0.5) / 0.045) * (1 - clamp((progress - 0.75) / 0.04));
    if (link > 0) {
      const text = `${domain}/tu-marca`;
      ctx.font = font(600, narrow ? 13 : 16);
      const w = ctx.measureText(text).width + 56;
      const h = narrow ? 38 : 46;
      const top = y - side / 2 - h - 20;
      ctx.save();
      ctx.globalAlpha = link;
      ctx.translate(x, top + h / 2);
      const size = 0.7 + 0.3 * bounce(link);
      ctx.scale(size, size);
      ctx.shadowColor = "rgba(61,123,255,0.8)";
      ctx.shadowBlur = 34;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
      ctx.fillStyle = "#f3f6ff";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#1d55d6";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (const side2 of [-1, 1]) {
        ctx.beginPath();
        ctx.roundRect(-w / 2 + 20 + side2 * 4 - 6, -4.5 - side2 * 1.5, 12, 9, 4.5);
        ctx.stroke();
      }
      ctx.fillStyle = "#0a1633";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, -w / 2 + 38, 1);
      ctx.restore();
    }
    return { side, x, y };
  };

  return {
    resize(next: Layout) {
      const wasNarrow = narrow;
      layout = next;
      narrow = next.width < 700;
      canvas.width = Math.round(next.width * next.ratio);
      canvas.height = Math.round(next.height * next.ratio);
      if (wasNarrow !== narrow) {
        network = build(narrow);
        talks = [];
        selected = -1;
      }
    },

    select(index: number) {
      selected = index;
    },

    /** Persona bajo el cursor, con lo necesario para contar su historia. */
    hit(x: number, y: number, time: number): Person | undefined {
      const view = camera();
      const index = network.nodes.findIndex(
        (node, i) => i > 0 && presence(node, i, time) > 0.5 && Math.hypot(view.x(node.x) - x, view.y(node.y) - y) < node.radius * view.scale + 7,
      );
      const node = network.nodes[index];
      if (!node) return undefined;
      const tone = COLORS[node.color]!;
      return { node: index, name: node.name, logo: LOGOS[node.logo]!, color: tone.fill, ink: tone.ink, story: index < 4 ? index - 1 : index % 10 };
    },

    draw(time: number, value: number) {
      progress = value;
      if (born < 0) born = time;
      const state = beats(progress);
      if (still) {
        talks = [];
        const view = camera();
        const wanted = narrow ? 2 : 3;
        for (let index = 1; index < network.nodes.length && talks.length < wanted; index += 7) {
          const node = network.nodes[index]!;
          if (presence(node, index, time) && free(view.x(node.x), view.y(node.y))) startTalk(index, time - 1, false);
        }
        talks.forEach((talk) => {
          const node = network.nodes[talk.node]!;
          onMessage({ id: talk.node * 10 + talk.mood, name: node.name, logo: LOGOS[node.logo]!, text: talk.ask, mood: talk.mood });
        });
      } else schedule(time);

      const view = camera();
      const { width, height, ratio } = layout;
      const { nodes, edges } = network;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const gray = new Path2D();
      const blue = new Path2D();
      const spacing = 15 * view.scale;
      const dot = Math.max(1.1, 2.5 * view.scale);
      for (const edge of edges) {
        const b = nodes[edge.to]!;
        const a = nodes[edge.from]!;
        const grow = edge.to < 4 ? presence(b, edge.to, time) : clamp((state.growth - edge.at) / 0.05);
        if (grow <= 0) continue;
        const ax = view.x(a.x);
        const ay = view.y(a.y);
        const dx = view.x(b.x) - ax;
        const dy = view.y(b.y) - ay;
        const length = Math.hypot(dx, dy);
        const head = (edge.from === 0 ? Math.max(view.scale, 0.9) * HUB : a.radius * view.scale) + 8;
        const tail = b.radius * view.scale + 8;
        const path = happiness(b) > 0.5 ? blue : gray;
        for (let d = head; d <= head + (length - head - tail) * grow; d += spacing) {
          const px = ax + (dx * d) / length;
          const py = ay + (dy * d) / length;
          if (px < -4 || px > width + 4 || py < -4 || py > height + 4) continue;
          path.moveTo(px + dot, py);
          path.arc(px, py, dot, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle = "#2c354b";
      ctx.fill(gray);
      ctx.fillStyle = "#2f59ad";
      ctx.fill(blue);

      // Puntos de color que viajan: preguntas hacia ti, o pedidos que llegan.
      if (!still && state.growth > 0.2) {
        const count = state.orders > 0 ? Math.round(14 + 26 * state.orders) : 26;
        for (let i = 0; i < count; i += 1) {
          const step = time * 0.55 + i * 0.37;
          const cycle = step % 1;
          const edge = edges[(Math.floor(step) * 53 + i * 31) % edges.length]!;
          if (state.growth < edge.at + 0.05) continue;
          const a = nodes[edge.from]!;
          const b = nodes[edge.to]!;
          if (cycle < 0.14 || cycle > 0.86) continue;
          const along = 1 - cycle;
          const px = view.x(a.x + (b.x - a.x) * along);
          const py = view.y(a.y + (b.y - a.y) * along);
          if (state.orders > 0 && happiness(b) > 0.9 && i % 2 === 0) {
            check(px, py, Math.max(5, 9 * view.scale));
            continue;
          }
          ctx.fillStyle = COLORS[b.color]!.fill;
          for (let trail = 0; trail < 4; trail += 1) {
            const t = clamp(along + trail * 0.05, 0.1, 0.9);
            ctx.globalAlpha = 1 - trail * 0.24;
            ctx.beginPath();
            ctx.arc(view.x(a.x + (b.x - a.x) * t), view.y(a.y + (b.y - a.y) * t), dot * 1.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      if (state.wave > 0 && state.wave < 1) {
        ctx.beginPath();
        ctx.arc(view.x(0), view.cy, waveRadius() * view.scale, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110,160,255,${0.6 * (1 - state.wave)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      for (let index = 1; index < nodes.length; index += 1) {
        const node = nodes[index]!;
        const here = presence(node, index, time);
        if (here <= 0) continue;
        const x = view.x(node.x);
        const y = view.y(node.y) + (still ? 0 : Math.sin(time * 1.3 + node.phase) * 2.2 * view.scale);
        if (x < -70 || x > width + 70 || y < -70 || y > height + 70) continue;
        const speaking = index === selected || talks.some((talk) => talk.node === index && time >= talk.start);
        const radius = node.radius * view.scale * bounce(here) * (speaking ? 1.14 : 1);
        const box = (radius * SPRITE) / (SPRITE * 0.36);
        const happy = happiness(node);
        if (index === selected) {
          ctx.beginPath();
          ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
          ctx.strokeStyle = "#f3f6ff";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.drawImage(face(node.shape, node.color, happy > 0.5 ? 1 : 0), x - box / 2, y - box / 2, box, box);

        const logo = logos[node.logo];
        const badge = Math.max(7, radius * 0.4);
        if (logo?.complete && logo.naturalWidth && here > 0.5) {
          const art = (badges[node.logo] ??= badgeSprite(logo));
          ctx.drawImage(art, x + radius * 0.76 - badge, y - radius * 0.76 - badge, badge * 2, badge * 2);
        }
        if (state.orders > node.ordering) {
          check(x - radius * 0.82, y - radius * 0.76, badge * 0.9);
        } else if (node.waiting && state.growth > 0.5 && happy < 0.5 && !speaking) {
          const bx = x - radius * 0.9;
          const by = y - radius * 0.95;
          ctx.fillStyle = "#161c2b";
          ctx.beginPath();
          ctx.roundRect(bx - 12, by - 6, 24, 12, 6);
          ctx.fill();
          for (let i = 0; i < 3; i += 1) {
            ctx.globalAlpha = still ? 0.8 : 0.35 + 0.65 * Math.max(0, Math.sin(time * 5 - i * 0.9));
            ctx.fillStyle = "#d6dced";
            ctx.beginPath();
            ctx.arc(bx - 6 + i * 6, by, 1.7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        const label = index < 4 ? 1 - clamp(state.growth / 0.25) : 0;
        if (label > 0 && here > 0.6) {
          ctx.globalAlpha = label;
          ctx.font = font(600, 13);
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(node.name, x, y + radius + 9);
          ctx.globalAlpha = 1;
        }
      }

      const center = hub(view, time);

      for (const talk of talks) {
        const age = still ? 1 : time - talk.start;
        if (age < 0) continue;
        const node = nodes[talk.node]!;
        const x = view.x(node.x);
        const y = view.y(node.y);
        const radius = node.radius * view.scale;
        if (talk.reply && age > 0.45 && age < 1.15) {
          const travel = (age - 0.45) / 0.7;
          for (let i = 0; i < 5; i += 1) {
            const t = smooth(clamp(travel - i * 0.05));
            ctx.globalAlpha = 1 - i * 0.18;
            ctx.fillStyle = talk.mood === 1 ? "#9dc1ff" : "#e4ecff";
            ctx.beginPath();
            ctx.arc(x + (center.x - x) * t, y + (center.y - y) * t, 3.4 - i * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        bubble(talk.ask, x, y - radius * 1.2 - 8, age, 3.8, false, talk.mood);
      }
      // Una sola respuesta tuya a la vez (se oculta mientras el enlace ocupa ese lugar).
      const answer = [...talks].reverse().find((talk) => talk.reply && time - talk.start >= 1.15);
      if (answer && !(progress > 0.49 && progress < 0.78)) {
        bubble(answer.reply, center.x, center.y - center.side / 2 - 14, time - answer.start - 1.15, 2.65, true, answer.mood);
      }
    },
  };
}
