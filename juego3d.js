import * as THREE from "three";
import { FORMULARIOS, M } from "./formulario.js";

const TAM = 4;
const ESCALA_PIXEL = 2; // 2 = más detalle, 3 = más rápido y más pixelado
const CAP_MOCHILA = 24;
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const elegir = (l) => l[R(0, l.length - 1)];

/* ===== OBJETOS ===== */
const OBJETOS = {
  casco:     { nombre: "Casco", ranura: "casco", armadura: 2, icono: "casco", desc: "+2 armadura" },
  casco2:    { nombre: "Casco de acero", ranura: "casco", armadura: 4, icono: "casco", color: "#94a3b8", desc: "+4 armadura" },
  chaleco:   { nombre: "Chaleco ligero", ranura: "chaleco", armadura: 3, icono: "chaleco", desc: "+3 armadura" },
  tactico:   { nombre: "Chaleco táctico", ranura: "chaleco", armadura: 6, icono: "tactico", desc: "+6 armadura" },
  pantalon:  { nombre: "Pantalón reforzado", ranura: "pantalon", armadura: 2, icono: "pantalon", desc: "+2 armadura" },
  pantalon2: { nombre: "Pantalón blindado", ranura: "pantalon", armadura: 4, icono: "pantalon", color: "#64748b", desc: "+4 armadura" },
  botas:     { nombre: "Botas de cuero", ranura: "botas", armadura: 1, icono: "botas", desc: "+1 armadura" },
  botas2:    { nombre: "Botas de acero", ranura: "botas", armadura: 3, icono: "botas", color: "#94a3b8", desc: "+3 armadura" },
  salto:     { nombre: "Botas de salto", ranura: "poder", icono: "bota", desc: "Saltas más" },
  veloz:     { nombre: "Zapatillas veloces", ranura: "poder", icono: "rayo", desc: "Corres más" },
  vida:      { nombre: "Amuleto de vida", ranura: "poder", icono: "corazon", desc: "+3 corazones" },
  fuerza:    { nombre: "Guantes de fuerza", ranura: "poder", icono: "fuerza", desc: "+25% de daño" },
  recarga:   { nombre: "Cargador rápido", ranura: "poder", icono: "recarga", desc: "Disparas 25% más rápido" },
  regen:     { nombre: "Anillo de vida", ranura: "poder", icono: "regen", desc: "Recuperas vida poco a poco" },
  escudo:    { nombre: "Escudo de energía", ranura: "poder", icono: "escudo", desc: "-15% de daño recibido" },
  botiquin:  { nombre: "Botiquín", ranura: "uso", icono: "botiquin", desc: "Úsalo para curarte" },
};
const SLOTS_ARMADURA = ["casco", "chaleco", "pantalon", "botas"];
const SLOTS_PODER = ["poder1", "poder2", "poder3", "poder4"];
const NOMBRE_SLOT = { casco: "Casco", chaleco: "Chaleco", pantalon: "Pantalón", botas: "Botas", poder1: "Poder 1", poder2: "Poder 2", poder3: "Poder 3", poder4: "Poder 4" };
const EQ_VACIO = { casco: null, chaleco: null, pantalon: null, botas: null, poder1: null, poder2: null, poder3: null, poder4: null };
const BOTIN_ARMADURA = [["casco", 0], ["chaleco", 0], ["pantalon", 0], ["botas", 0], ["casco2", 6], ["tactico", 6], ["pantalon2", 8], ["botas2", 8]];
const BOTIN_PODER = ["salto", "veloz", "vida", "fuerza", "recarga", "regen", "escudo"];

/* ===== ARMAS ===== */
const ARMAS = {
  pistola:       { nombre: "Pistola", dano: 18, espera: 0.35, balas: Infinity, perdigones: 1, abre: 0.005, largo: 0.5, traza: 0xffe9a8, minimo: 0 },
  escopeta:      { nombre: "Escopeta", dano: 14, espera: 0.8, balas: 30, perdigones: 7, abre: 0.07, largo: 0.85, traza: 0xffd27a, minimo: 1 },
  metralleta:    { nombre: "Metralleta", dano: 11, espera: 0.1, balas: 150, perdigones: 1, abre: 0.025, largo: 0.75, auto: true, traza: 0xffe9a8, minimo: 3 },
  francotirador: { nombre: "Francotirador", dano: 150, espera: 1.5, balas: 15, perdigones: 1, abre: 0, largo: 1.2, zoom: true, traza: 0xffffff, minimo: 6 },
  plasma:        { nombre: "Cañón de plasma", dano: 70, espera: 0.9, balas: 20, proyectil: true, vel: 25, tam: 0.35, color: 0x22d3ee, splash: 3, largo: 0.95, minimo: 8 },
  laser:         { nombre: "Fusil láser", dano: 7, espera: 0.06, balas: 250, perdigones: 1, abre: 0.01, largo: 0.85, auto: true, traza: 0xff3df2, minimo: 11 },
  cohete:        { nombre: "Lanzacohetes", dano: 100, espera: 1.3, balas: 10, proyectil: true, vel: 16, tam: 0.5, color: 0xfb923c, splash: 5.5, largo: 1.0, minimo: 14 },
};

/* ===== TIPOS DE ENEMIGO ===== */
const TIPOS = {
  normal:    { escala: 1, vida: 1, vel: 1, dano: 1 },
  rapido:    { escala: 0.75, vida: 0.7, vel: 1.6, dano: 1 },
  tanque:    { escala: 1.35, vida: 2.4, vel: 0.7, dano: 1.5 },
  tirador:   { escala: 0.95, vida: 0.9, vel: 0.9, dano: 1 },
  explosivo: { escala: 0.9, vida: 0.6, vel: 2.0, dano: 1 },
  saltarin:  { escala: 0.9, vida: 0.9, vel: 1.1, dano: 1 },
  curandero: { escala: 0.9, vida: 0.8, vel: 1.0, dano: 0.7 },
};

/* ===== ICONOS PIXEL (con memoria para no redibujar) ===== */
const DIBUJOS = {
  corazon:  ["........", ".11..11.", "11111111", "11111111", ".111111.", "..1111..", "...11...", "........"],
  casco:    ["........", "..1111..", ".111111.", "11111111", "11....11", "11....11", "........", "........"],
  chaleco:  ["11....11", "111..111", "11111111", ".111111.", ".111111.", ".111111.", ".111111.", "........"],
  tactico:  ["11....11", "111..111", "11111111", ".1.11.1.", ".111111.", ".1.11.1.", ".111111.", "........"],
  pantalon: ["11111111", "11111111", "111..111", "111..111", "111..111", "111..111", "111..111", "........"],
  botas:    ["........", "..11.11.", "..11.11.", "..11.11.", "..11.11.", ".111.111", ".111.111", "........"],
  bota:     ["..111...", "..111...", "..111...", "..111...", "..11111.", "..111111", "..111111", "........"],
  rayo:     ["....111.", "...111..", "..111...", ".111111.", "...111..", "..111...", ".11.....", "........"],
  fuerza:   ["........", ".11.11..", "11111111", "11111111", "11111111", ".111111.", "..1111..", "........"],
  recarga:  ["..1111..", ".1....1.", "1......1", "1...11.1", "1...11.1", ".1....1.", "..1111..", "........"],
  regen:    ["...11...", "...11...", "...11...", "11111111", "11111111", "...11...", "...11...", "...11..."],
  escudo:   ["11111111", "11111111", "11111111", "11111111", ".111111.", "..1111..", "...11...", "........"],
  botiquin: ["........", "11111111", "111..111", "1......1", "111..111", "11111111", "11111111", "........"],
  municion: ["...11...", "..1111..", "..1111..", "..1111..", ".111111.", ".111111.", ".111111.", "........"],
  pistola:  ["........", "11111111", "11111111", ".111....", ".11.....", ".11.....", "........", "........"],
  escopeta: ["........", "........", "11111111", "..111111", "11......", "1.......", "........", "........"],
  metralleta: ["........", ".111111.", "11111111", ".1.11...", "11.11...", "...11...", "........", "........"],
  francotirador: ["........", "1.......", "11111111", "11111111", "..11.1..", "..1.....", "........", "........"],
  plasma:   ["........", "..11111.", "11111111", "11111111", "..11111.", "..11....", "..11....", "........"],
  laser:    ["........", "..1.....", ".111111.", "11111111", ".111111.", "..1.1...", "..1.1...", "........"],
  cohete:   ["........", "..11111.", "11111111", "11111111", "11111111", "..11111.", "...1.1..", "........"],
  mochila:  ["..1111..", ".1....1.", "11111111", "11111111", "11....11", "11111111", "11111111", "........"],
};
const COLORES = {
  corazon: "#ef4444", casco: "#cbd5e1", chaleco: "#a16207", tactico: "#4d7c0f", pantalon: "#3b82f6", botas: "#a16207",
  bota: "#38bdf8", rayo: "#facc15", fuerza: "#f97316", recarga: "#a78bfa", regen: "#4ade80", escudo: "#60a5fa",
  botiquin: "#f43f5e", municion: "#fde047", pistola: "#e2e8f0", escopeta: "#d97706", metralleta: "#94a3b8",
  francotirador: "#86efac", plasma: "#22d3ee", laser: "#f0abfc", cohete: "#fb923c", mochila: "#f59e0b",
};
const memoIconos = new Map();
function icono(nombre, color = COLORES[nombre]) {
  const clave = nombre + color;
  if (memoIconos.has(clave)) return memoIconos.get(clave);
  const c = document.createElement("canvas");
  c.width = c.height = 8;
  const x = c.getContext("2d");
  x.fillStyle = color;
  DIBUJOS[nombre].forEach((f, j) => [...f].forEach((v, i) => v === "1" && x.fillRect(i, j, 1, 1)));
  const html = `<img class="j-icono" src="${c.toDataURL()}" alt="${nombre}">`;
  memoIconos.set(clave, html);
  return html;
}
const iconoObj = (id) => icono(OBJETOS[id].icono, OBJETOS[id].color);

/* ===== TEMAS: cada mapa más sombrío ===== */
const TEMAS = {
  1: { cielo: 0x7dd3fc, muro: "#c2703d", piso: "#3fbf3f", luz: 1.5, niebla: 0.012, enemigo: 0xff5fa2, jefe: 0x22c55e },
  2: { cielo: 0x4c3a6e, muro: "#52607a", piso: "#4a4458", luz: 1.0, niebla: 0.03, enemigo: 0x7c3aed, jefe: 0x6d28d9 },
  3: { cielo: 0x1f1233, muro: "#4b2d63", piso: "#2c2540", luz: 0.8, niebla: 0.042, enemigo: 0x0d9488, jefe: 0x0f766e },
  4: { cielo: 0x140508, muro: "#4a1d1d", piso: "#24191b", luz: 0.65, niebla: 0.052, enemigo: 0xb91c1c, jefe: 0x7f1d1d },
};

function texturaPixel(base, tipo = "ruido") {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d");
  x.fillStyle = base;
  x.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 280; i++) {
    x.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.2)";
    x.fillRect(R(0, 31), R(0, 31), R(1, 3), 1);
  }
  if (tipo === "ladrillo") {
    for (let y = 0; y < 32; y += 8) {
      x.fillStyle = "rgba(0,0,0,.5)";
      x.fillRect(0, y, 32, 1);
      x.fillStyle = "rgba(255,255,255,.2)";
      x.fillRect(0, y + 1, 32, 1);
      for (let i = (y / 8) % 2 ? 8 : 0; i < 32; i += 16) {
        x.fillStyle = "rgba(0,0,0,.5)";
        x.fillRect(i, y, 1, 8);
      }
    }
  } else if (tipo === "baldosa") {
    x.fillStyle = "rgba(0,0,0,.4)";
    [0, 16].forEach((v) => { x.fillRect(0, v, 32, 1); x.fillRect(v, 0, 1, 32); });
    x.fillStyle = "rgba(255,255,255,.15)";
    [1, 17].forEach((v) => { x.fillRect(1, v, 31, 1); x.fillRect(v, 1, 1, 31); });
  } else if (tipo === "tablones") {
    for (let v = 0; v < 32; v += 8) {
      x.fillStyle = "rgba(0,0,0,.45)";
      x.fillRect(v, 0, 1, 32);
      x.fillStyle = "rgba(255,255,255,.15)";
      x.fillRect(v + 1, 0, 1, 32);
    }
    x.fillStyle = "rgba(0,0,0,.3)";
    for (let i = 0; i < 4; i++) x.fillRect(R(0, 28), R(2, 30), 3, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ===== PROBLEMAS MATEMÁTICOS ===== */
function generarProblema(mapa, d) {
  const p = (tema, texto, r) => ({ tema, texto, r });
  const alt = Math.random() > 0.5;
  if (mapa === 1) {
    if (d === 1) {
      if (alt) { const x = R(10, 50), e = R(1, 9) / 10; return p("Error absoluto", `x = ${x} y x̃ = ${(x - e).toFixed(1)}. Calcula Ea.`, e); }
      const a = R(0, 6), b = a + R(1, 4) * 2;
      return p("Bisección", `Calcula xr en el intervalo [${a}, ${b}].`, (a + b) / 2);
    }
    if (d === 2) {
      if (alt) { const x = elegir([20, 25, 40, 50]), e = R(1, 4); return p("Error porcentual", `x = ${x} y x̃ = ${x - e}. Calcula Erp en %.`, (e / x) * 100); }
      const a = R(1, 5), c = a * a + R(1, 2 * a), m = a + 0.5;
      return p("Bisección", `f(x) = x² - ${c} en [${a}, ${a + 1}]. ¿Cuál es xr en la segunda iteración?`, m * m > c ? a + 0.25 : a + 0.75);
    }
    if (d === 3) {
      const c = R(2, 20), x = R(2, 5);
      if (alt) return p("Newton-Raphson", `f(x) = x² - ${c}, x₀ = ${x}. Calcula x₁.`, x - (x * x - c) / (2 * x));
      return p("Punto fijo", `g(x) = √(x + ${c}), x₀ = ${x}. Calcula x₁.`, Math.sqrt(x + c));
    }
    if (d === 4) {
      const c = R(2, 5);
      let a = 1, b = 2, r = 0;
      const f = (v) => v ** 3 - v - c;
      for (let i = 0; i < 3; i++) { r = (a + b) / 2; if (f(a) * f(r) < 0) b = r; else a = r; }
      return p("Bisección", `f(x) = x³ - x - ${c} en [1, 2]. ¿Cuál es xr en la tercera iteración?`, r);
    }
    const c = R(5, 20), g = (v) => v - (v ** 3 - c) / (3 * v * v);
    return p("Newton-Raphson", `f(x) = x³ - ${c}, x₀ = 2. Calcula x₂.`, g(g(2)));
  }
  if (mapa === 2) {
    const a = R(2, 6), b = R(1, 5), c = R(1, 5), e = R(2, 6);
    if (d === 1) {
      if (alt) return p("Suma de matrices", `${M([[a, b], [c, e]])} + ${M([[e, c], [b, a]])}<br>¿Elemento de fila 1, columna 2?`, b + c);
      return p("Escalar", `${c} · ${M([[a, b], [c, e]])}<br>¿Elemento de fila 2, columna 2?`, c * e);
    }
    if (d === 2) {
      if (alt) return p("Determinante", `Calcula el determinante de ${M([[a, b], [c, e]])}`, a * e - b * c);
      return p("Producto", `${M([[a, b], [c, e]])} · ${M([[b, a], [e, c]])}<br>¿Elemento de fila 1, columna 1?`, a * b + b * e);
    }
    if (d === 3) {
      const x = R(-4, 5), y = R(-4, 5), a1 = R(4, 7), d1 = R(4, 7);
      return p("Regla de Cramer", `${a1}x + ${b}y = ${a1 * x + b * y}<br>${c % 3}x + ${d1}y = ${(c % 3) * x + d1 * y}<br>Halla x.`, x);
    }
    if (d === 4) {
      if (alt) {
        const f = R(1, 3), g = R(1, 3);
        return p("Determinante 3×3", `Calcula el determinante de ${M([[a, 0, f], [b, c, 0], [0, g, e]])}`, a * c * e + f * b * g);
      }
      const y1 = e / 4, x2 = (a * 2 - y1) / 5;
      return p("Jacobi", `5x + y = ${a * 2}<br>x + 4y = ${e}<br>Desde (0, 0), ¿valor de x en la iteración 2? Usa 3 decimales.`, x2);
    }
    const x = R(-3, 4), y = R(-3, 4), z = R(-3, 4);
    return p("Gauss", `x + y + z = ${x + y + z}<br>x + 2y + 3z = ${x + 2 * y + 3 * z}<br>x + 3y + 6z = ${x + 3 * y + 6 * z}<br>Halla z.`, z);
  }
  if (mapa === 3) {
    const m = R(2, 6), b = R(-4, 6), x0 = R(0, 3), x1 = x0 + R(2, 4), y = (v) => m * v + b;
    if (d === 1) {
      if (alt) return p("Pendiente", `P0 = (${x0}, ${y(x0)}) y P1 = (${x1}, ${y(x1)}). Calcula m.`, m);
      return p("Tabulación", `P(x) = ${m}x + (${b}). Calcula P(${x1}).`, y(x1));
    }
    if (d === 2) return p("Interpolación lineal", `Con (${x0}, ${y(x0)}) y (${x1}, ${y(x1)}), estima y en x = ${x0 + 1}.`, y(x0 + 1));
    const a = R(1, 4), q = (v) => a * v * v + b * v + m;
    const pts = `(0, ${q(0)}), (1, ${q(1)}), (3, ${q(3)})`;
    if (d === 3) return p("Newton", `Puntos ${pts}. Calcula el coeficiente a₂.`, a);
    if (d === 4) {
      const x = R(4, 7);
      return p("Lagrange", `Nodos x₀ = 0, x₁ = 1, x₂ = 3. Calcula L₀(${x}).`, ((x - 1) * (x - 3)) / 3);
    }
    return p("Polinomio interpolante", `Puntos ${pts}. Calcula P(2).`, q(2));
  }
  const c1 = R(2, 9), c2 = R(2, 9);
  if (d === 1) {
    const x = R(1, 8), y = R(1, 8);
    if (alt) return p("Función objetivo", `Z = ${c1}X₁ + ${c2}X₂. Evalúa en (${x}, ${y}).`, c1 * x + c2 * y);
    return p("Punto de corte", `${c1}X₁ + ${c2}X₂ = ${c1 * c2 * x}. Si X₂ = 0, ¿cuánto vale X₁?`, c2 * x);
  }
  if (d === 2) {
    const x = R(1, 6), y = R(1, 6), k = R(2, 4);
    return p("Intersección", `X₁ + X₂ = ${x + y}<br>${k}X₁ + X₂ = ${k * x + y}<br>Halla X₁.`, x);
  }
  if (d === 3) {
    const v = [[0, R(5, 9)], [R(2, 4), R(3, 6)], [R(5, 8), 0]];
    return p("Vértices", `MÁX Z = ${c1}X₁ + ${c2}X₂. Vértices: ${v.map((q) => `(${q})`).join(", ")}. ¿Z máximo?`, Math.max(...v.map(([x, y]) => c1 * x + c2 * y)));
  }
  const k = R(3, 6), s = k + R(2, 5);
  if (d === 4) return p("Programación lineal", `MÁX Z = ${c1}X₁ + ${c2}X₂<br>X₁ + X₂ ≤ ${s}<br>X₁ ≤ ${k}<br>X₁, X₂ ≥ 0. ¿Z máximo?`, Math.max(c1 * k + c2 * (s - k), c2 * s));
  const v = [[4, 0], [4, 3], [2, 6], [0, 6]];
  return p("Programación lineal", `MÁX Z = ${c1}X₁ + ${c2}X₂<br>X₁ ≤ 4<br>2X₂ ≤ 12<br>3X₁ + 2X₂ ≤ 18<br>¿Z máximo?`, Math.max(...v.map(([x, y]) => c1 * x + c2 * y)));
}

/* ===== LABERINTO FIJO POR MAPA Y NIVEL ===== */
function azar(semilla) {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function crearLaberinto(n, rnd) {
  const g = Array.from({ length: 2 * n + 1 }, () => Array(2 * n + 1).fill(1));
  const pila = [[1, 1]];
  g[1][1] = 0;
  while (pila.length) {
    const [x, z] = pila[pila.length - 1];
    const op = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dz]) => g[z + dz]?.[x + dx] === 1 && x + dx > 0 && z + dz > 0);
    if (!op.length) { pila.pop(); continue; }
    const [dx, dz] = op[Math.floor(rnd() * op.length)];
    g[z + dz / 2][x + dx / 2] = 0;
    g[z + dz][x + dx] = 0;
    pila.push([x + dx, z + dz]);
  }
  return g;
}

export class JuegoMapa13D {
  constructor(op) {
    this.mapa = op.mapaId;
    this.nivel = op.nivelInicial;
    this.onProgreso = op.onProgreso;
    this.onSalir = op.onSalir;
    this.claveInv = `boommath-inv-${op.usuarioId || "local"}`;
    this.inv = { bolsa: ["chaleco", "botiquin"], eq: { ...EQ_VACIO }, armas: { pistola: Infinity } };
    try {
      const g = JSON.parse(localStorage.getItem(this.claveInv));
      if (g) {
        this.inv.bolsa = (g.bolsa || []).filter((id) => OBJETOS[id]);
        for (const r of Object.keys(EQ_VACIO)) this.inv.eq[r] = OBJETOS[g.eq?.[r]] ? g.eq[r] : null;
        this.inv.armas = {};
        for (const id of Object.keys(ARMAS)) if (g.armas && g.armas[id] !== undefined) this.inv.armas[id] = g.armas[id];
      }
    } catch {}
    this.inv.armas.pistola = Infinity;
    this.armaActual = "pistola";
    this.teclas = {};
    this.limpiezas = [];
    this.reloj = 0;
    this.tiempo = 0;
    this.particulas = [];
    this.trazas = [];
    this.balas = [];
    this.ambiente = [];
    this.antorchas = [];
    this.enemigos = [];
    this.cofres = [];
    this.retroceso = 0;
    this.caminando = false;
    this.tFogonazo = 0;
    this.golpeOp = 0;
    this.regenT = 0;
    this.esfera = new THREE.Sphere();
    this.crearInterfaz();
    this.crearMotor();
    this.eventos();
    this.cargarNivel(this.nivel);
    this.anterior = performance.now();
    this.loop();
  }

  guardar() {
    try { localStorage.setItem(this.claveInv, JSON.stringify(this.inv)); } catch {}
  }

  /* ---------- Interfaz ---------- */
  crearInterfaz() {
    const raiz = document.getElementById("vista-juego3d");
    raiz.innerHTML = `
      <div class="j-lienzo"></div>
      <div class="j-top"><span class="j-titulo"></span><span class="j-objetivo"></span></div>
      <div class="j-botones"><button data-a="form">Formulario [H]</button><button data-a="salir">Salir</button></div>
      <button class="j-mochila" data-a="inv">${icono("mochila")}<span>F</span></button>
      <div class="j-mira">+</div>
      <div class="j-jefe oculto"><b>JEFE FINAL</b><div><i></i></div></div>
      <div class="j-msg"></div>
      <div class="j-abajo">
        <div class="j-equipo"></div>
        <div class="j-centro"><div class="j-armadura"></div><div class="j-vida"></div><div class="j-barra"></div></div>
      </div>
      <div class="j-golpe"></div>
      <div class="j-pausa">
        <b>Haz clic para jugar</b>
        <ul class="j-controles">
          <li><kbd>W A S D</kbd><span>Mover</span></li>
          <li><kbd>Espacio</kbd><span>Saltar</span></li>
          <li><kbd>E</kbd><span>Abrir cofres y puertas</span></li>
          <li><kbd>Clic izquierdo</kbd><span>Disparar</span></li>
          <li><kbd>Clic derecho</kbd><span>Cubrirse</span></li>
          <li><kbd>Rueda del ratón</kbd><span>Cambiar de arma</span></li>
          <li><kbd>1 - 7</kbd><span>Elegir arma</span></li>
          <li><kbd>F</kbd><span>Inventario</span></li>
          <li><kbd>H</kbd><span>Formulario</span></li>
          <li><kbd>Esc</kbd><span>Pausa</span></li>
        </ul>
      </div>
      <div class="j-modal oculto"><div class="j-caja"></div></div>`;
    this.raiz = raiz;
    this.$ = (s) => raiz.querySelector(s);
    this.elPausa = this.$(".j-pausa");
    this.elGolpe = this.$(".j-golpe");
    this.elMsg = this.$(".j-msg");
    this.elVida = this.$(".j-vida");
    this.elArmadura = this.$(".j-armadura");
    this.elEquipo = this.$(".j-equipo");
    this.elBarra = this.$(".j-barra");
    this.elJefe = this.$(".j-jefe");
    this.elJefeBarra = this.$(".j-jefe i");
  }

  crearMotor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: false });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.className = "j-canvas";
    this.$(".j-lienzo").appendChild(this.renderer.domElement);
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.1, 260);
    this.camera.rotation.order = "YXZ";
    this.destello = new THREE.PointLight(0xffc266, 0, 14);
    this.destello.position.set(0.3, -0.1, -1);
    this.ajustar();
  }

  ajustar() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(Math.ceil(w / ESCALA_PIXEL), Math.ceil(h / ESCALA_PIXEL), false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  mensaje(t) {
    this.elMsg.textContent = t;
    this.tMsg = 3;
  }

  setHtml(el, html) {
    if (el._h !== html) {
      el.innerHTML = html;
      el._h = html;
    }
  }

  /* ---------- Construcción del nivel ---------- */
  caja(w, h, d, color, x = 0, y = 0, z = 0, padre = this.scene, extra = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...extra }));
    m.position.set(x, y, z);
    padre.add(m);
    return m;
  }

  liberarEscena() {
    this.scene?.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
    });
    this.matCache?.forEach((m) => m.dispose());
  }

  /* Piezas reutilizables: evita crear y destruir materiales al disparar */
  matDe(color) {
    let m = this.matCache.get(color);
    if (!m) { m = new THREE.MeshBasicMaterial({ color }); this.matCache.set(color, m); }
    return m;
  }
  prepararPool() {
    this.geoUnidad = new THREE.BoxGeometry(1, 1, 1);
    this.matCache = new Map();
    this.libres = [];
    for (let i = 0; i < 260; i++) {
      const m = new THREE.Mesh(this.geoUnidad, this.matDe(0xffffff));
      m.visible = false;
      m.userData.sinSombra = true;
      this.scene.add(m);
      this.libres.push(m);
    }
  }
  tomar(color) {
    const m = this.libres.pop();
    if (!m) return null;
    m.material = this.matDe(color);
    m.visible = true;
    return m;
  }
  soltar(m) {
    m.visible = false;
    m.rotation.set(0, 0, 0);
    this.libres.push(m);
  }

  cargarNivel(nivel) {
    this.liberarEscena();
    this.nivel = nivel;
    const tema = TEMAS[this.mapa];
    const rnd = azar(this.mapa * 1000 + nivel * 77 + 5);
    this.esJefe = nivel === 5;
    this.particulas = [];
    this.trazas = [];
    this.balas = [];
    this.ambiente = [];
    this.antorchas = [];
    this.enemigos = [];
    this.cofres = [];
    this.cofreActivo = null;
    this.sombrasListas = false;
    this.regenT = 0;
    this.scene = new THREE.Scene();
    const cielo = new THREE.Color(tema.cielo).offsetHSL(nivel * 0.025, 0, 0);
    this.scene.background = cielo;
    this.scene.fog = new THREE.FogExp2(cielo, tema.niebla);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x554466, tema.luz * 1.0));

    this.sol = new THREE.DirectionalLight(0xfff1d6, tema.luz * 0.75);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024);
    const sc = this.sol.shadow.camera;
    sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 1; sc.far = 90;
    sc.updateProjectionMatrix();
    this.sol.shadow.bias = -0.0008;
    this.sol.shadow.normalBias = 0.03;
    this.scene.add(this.sol, this.sol.target);

    this.linterna = new THREE.PointLight(0xffe9b0, 18, 18);
    this.scene.add(this.linterna);
    this.scene.add(this.camera);
    this.camera.clear();
    this.camera.add(this.destello);
    this.destello.intensity = 0;

    let g;
    if (this.esJefe) {
      g = Array.from({ length: 13 }, (_, z) => Array.from({ length: 13 }, (_, x) =>
        x === 0 || z === 0 || x === 12 || z === 12 || ((x === 3 || x === 9) && (z === 4 || z === 8)) ? 1 : 0));
    } else g = crearLaberinto(4 + nivel, rnd);
    this.g = g;

    const libres = [];
    g.forEach((f, z) => f.forEach((v, x) => v === 0 && libres.push([x, z])));
    const k = (x, z) => `${x},${z}`;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const vecinos = (x, z) => dirs.map(([a, b]) => [x + a, z + b]).filter(([a, b]) => g[b]?.[a] === 0);

    const inicio = this.esJefe ? [6, 11] : [1, 1];
    const padre = new Map([[k(...inicio), null]]);
    const cola = [inicio];
    for (let i = 0; i < cola.length; i++)
      for (const v of vecinos(...cola[i]))
        if (!padre.has(k(...v))) { padre.set(k(...v), cola[i]); cola.push(v); }
    const fin = cola[cola.length - 1];
    const camino = [];
    for (let c = fin; c; c = padre.get(k(...c))) camino.unshift(c);

    this.puertas = new Map();
    this.peligros = new Map();
    const usados = new Set([k(...inicio), k(...fin)]);

    const texMuro = texturaPixel(tema.muro, "ladrillo"), texPiso = texturaPixel(tema.piso, "baldosa");
    const matMuro = new THREE.MeshLambertMaterial({ map: texMuro, color: new THREE.Color(0xffffff).offsetHSL(0, 0, -(nivel - 1) * 0.04) });
    const matPiso = new THREE.MeshLambertMaterial({ map: texPiso });
    const geoMuro = new THREE.BoxGeometry(TAM, 4.5, TAM);
    const geoRelleno = new THREE.BoxGeometry(TAM, 3, TAM);

    if (!this.esJefe) {
      const nPuertas = nivel >= 3 ? 2 : 1;
      for (let i = 1; i <= nPuertas; i++) {
        const c = camino[Math.floor((camino.length * i) / (nPuertas + 1))];
        const m = this.caja(TAM, 4.5, TAM, 0x8b5a2b, c[0] * TAM, 2.25, c[1] * TAM, this.scene, { map: texturaPixel("#a8672f", "tablones") });
        this.caja(TAM + 0.1, 0.5, TAM + 0.1, 0xfacc15, 0, 0, 0, m);
        this.puertas.set(k(...c), { mesh: m, x: c[0], z: c[1] });
        usados.add(k(...c));
      }
      let puestos = 0;
      for (let i = 3; i < camino.length - 2 && puestos < nivel + 1; i++) {
        const [x, z] = camino[i];
        const ejeX = g[z][x - 1] === 0 && g[z][x + 1] === 0 && g[z - 1][x] === 1 && g[z + 1][x] === 1;
        const ejeZ = g[z - 1][x] === 0 && g[z + 1][x] === 0 && g[z][x - 1] === 1 && g[z][x + 1] === 1;
        if ((!ejeX && !ejeZ) || usados.has(k(x, z)) || usados.has(k(...camino[i - 1])) || usados.has(k(...camino[i + 1]))) continue;
        const tipo = puestos % 2 === 0 ? "lava" : "plataforma";
        const ancho = tipo === "lava" ? 1.9 + this.mapa * 0.2 : 1.6;
        this.peligros.set(k(x, z), { tipo, ejeX, ancho, x, z });
        usados.add(k(x, z));
        puestos++;
      }
    }

    /* Relleno bajo los muros que rodean la lava: elimina el hueco por donde se veía el cielo */
    const rellenos = new Set();
    for (const p of this.peligros.values()) {
      if (p.tipo !== "lava") continue;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          if ((a || b) && g[p.z + b]?.[p.x + a] === 1) rellenos.add(k(p.x + a, p.z + b));
    }
    for (const clave of rellenos) {
      const [rx, rz] = clave.split(",").map(Number);
      const m = new THREE.Mesh(geoRelleno, matMuro);
      m.position.set(rx * TAM, -1.5, rz * TAM);
      m.updateMatrix();
      m.matrixAutoUpdate = false;
      this.scene.add(m);
    }

    for (let z = 0; z < g.length; z++)
      for (let x = 0; x < g.length; x++) {
        const wx = x * TAM, wz = z * TAM;
        if (g[z][x] === 1) {
          const m = new THREE.Mesh(geoMuro, matMuro);
          m.position.set(wx, 2.25, wz);
          m.updateMatrix();
          m.matrixAutoUpdate = false;
          this.scene.add(m);
          if (rnd() < 0.14) this.decorar(wx, wz);
          continue;
        }
        const pel = this.peligros.get(k(x, z));
        const losa = (w, d, ox, oz) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 4, d), matPiso);
          m.position.set(wx + ox, -2, wz + oz);
          m.updateMatrix();
          m.matrixAutoUpdate = false;
          this.scene.add(m);
        };
        if (pel?.tipo === "lava") {
          const borde = (TAM - pel.ancho) / 2, o = pel.ancho / 2 + borde / 2;
          for (const s of [-o, o]) pel.ejeX ? losa(borde, TAM, s, 0) : losa(TAM, borde, 0, s);
          this.caja(TAM, 0.2, TAM, 0xff5a00, wx, -1, wz, this.scene, { emissive: 0xc2410c });
        } else {
          losa(TAM, TAM, 0, 0);
          if (pel) this.caja(pel.ejeX ? pel.ancho : TAM, 1, pel.ejeX ? TAM : pel.ancho, 0xfbbf24, wx, 0.5, wz, this.scene, { map: texturaPixel("#d99a2b", "tablones") });
        }
      }

    /* Puerta de inicio, bandera y personajes */
    const [ix, iz] = [inicio[0] * TAM, inicio[1] * TAM];
    this.pos = new THREE.Vector3(ix, 0, iz);
    this.seguro = this.pos.clone();
    const sal = this.esJefe ? [6, 10] : camino[1];
    this.yaw = Math.atan2(-(sal[0] - inicio[0]), -(sal[1] - inicio[1]));
    this.pitch = 0;
    this.velY = 0;
    const puertaIni = new THREE.Group();
    this.caja(1.8, 2.8, 0.2, 0x6b3f1d, 0, 1.4, 0, puertaIni);
    this.caja(0.2, 0.2, 0.3, 0xfacc15, 0.55, 1.3, 0, puertaIni);
    this.caja(2.4, 0.4, 0.4, 0xd6a65c, 0, 3, 0, puertaIni);
    puertaIni.position.set(ix + Math.sin(this.yaw) * 1.8, 0, iz + Math.cos(this.yaw) * 1.8);
    puertaIni.rotation.y = this.yaw;
    this.scene.add(puertaIni);

    this.meta = null;
    this.jefe = null;
    if (!this.esJefe) {
      this.meta = new THREE.Group();
      this.caja(0.18, 5, 0.18, 0xe2e8f0, 0, 2.5, 0, this.meta);
      this.caja(1.5, 0.9, 0.08, 0x1e90ff, 0.8, 4.4, 0, this.meta, { emissive: 0x0b4a8f });
      this.caja(0.4, 0.4, 0.4, 0xfacc15, 0, 5.1, 0, this.meta, { emissive: 0xa16207 });
      this.caja(1.2, 0.4, 1.2, 0x64748b, 0, 0.2, 0, this.meta);
      this.meta.position.set(fin[0] * TAM, 0, fin[1] * TAM);
      this.scene.add(this.meta);
    }

    const mezclar = (l) => l.map((v) => [rnd(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    const disponibles = mezclar(libres.filter(([x, z]) => !usados.has(k(x, z))));
    disponibles.sort((a, b) => vecinos(...a).length - vecinos(...b).length);
    const sitios = this.esJefe ? [[1, 11], [11, 11], [1, 1]] : disponibles.slice(0, 3 + Math.floor(nivel / 2));

    /* Cofres: el frente mira al pasillo y la espalda queda contra la pared */
    for (const [x, z] of sitios) {
      usados.add(k(x, z));
      let dx, dz;
      if (this.esJefe) {
        const ex = 6 - x, ez = 6 - z;
        if (Math.abs(ex) > Math.abs(ez)) { dx = Math.sign(ex); dz = 0; } else { dx = 0; dz = Math.sign(ez); }
      } else {
        const [vx, vz] = vecinos(x, z)[0] || [x, z + 1];
        dx = vx - x; dz = vz - z;
      }
      const cofre = this.crearCofre();
      const atras = this.esJefe ? 0 : 1.25;
      cofre.grupo.position.set(x * TAM - dx * atras, 0, z * TAM - dz * atras);
      cofre.grupo.rotation.y = Math.atan2(dx, dz);
      this.scene.add(cofre.grupo);
      this.cofres.push(cofre);
    }

    /* Antorchas con luz que parpadea en los mapas oscuros */
    if (this.mapa >= 2) {
      const cand = mezclar(libres.filter(([x, z]) => !usados.has(k(x, z)) && dirs.some(([a, b]) => g[z + b]?.[x + a] === 1)));
      cand.slice(0, 3 + this.mapa).forEach(([x, z], i) => {
        usados.add(k(x, z));
        const [a, b] = dirs.find(([a, b]) => g[z + b]?.[x + a] === 1);
        const t = new THREE.Group();
        this.caja(0.3, 1.6, 0.3, 0x3f2a1d, 0, 0.8, 0, t);
        this.caja(0.55, 0.2, 0.55, 0x1c1917, 0, 1.65, 0, t);
        const llama = this.caja(0.3, 0.5, 0.3, 0xff9a1f, 0, 2, 0, t, { emissive: 0xff6a00 });
        this.caja(0.16, 0.3, 0.16, 0xffe08a, 0, 2.15, 0, llama, { emissive: 0xffd060 });
        const luz = new THREE.PointLight(0xff8a3c, 16, 14);
        luz.position.set(0, 2.3, 0);
        t.add(luz);
        t.position.set(x * TAM + a * 1.5, 0, z * TAM + b * 1.5);
        this.scene.add(t);
        this.antorchas.push({ luz, llama, base: 14 + this.mapa * 2, fase: i * 1.7 });
      });
    }

    if (this.esJefe) this.crearJefe(6 * TAM, 2 * TAM);
    else {
      const lejos = mezclar(libres.filter(([x, z]) => !usados.has(k(x, z)) && Math.abs(x - 1) + Math.abs(z - 1) > 4));
      const grupo = ["normal", "normal", "rapido"];
      if (nivel >= 2) grupo.push("tirador");
      if (nivel >= 3) grupo.push("tanque", "explosivo");
      if (nivel >= 2 && this.mapa >= 2) grupo.push("saltarin", "tirador");
      if (this.mapa >= 3 || nivel >= 4) grupo.push("curandero");
      lejos.slice(0, 3 + nivel + this.mapa).forEach(([x, z]) => this.crearEnemigo(x * TAM, z * TAM, grupo[Math.floor(rnd() * grupo.length)]));
    }

    /* Sombras para todo lo construido hasta aquí */
    this.scene.traverse((o) => {
      if (o.isMesh && !o.userData.sinSombra) { o.castShadow = true; o.receiveShadow = true; }
    });
    this.sombrasListas = true;
    this.prepararPool();
    this.crearAmbiente(rnd);

    this.vida = this.vidaMax();
    this.armaVista = null;
    this.crearArmaVista();
    this.espera = 0;
    this.disparando = this.cubriendo = false;
    this.terminado = false;
    this.cerrarModal();
    this.$(".j-titulo").textContent = `MAPA ${this.mapa} · NIVEL ${nivel}${this.esJefe ? " · JEFE" : ""}`;
    this.$(".j-objetivo").textContent = this.esJefe ? "Derrota al jefe" : "Llega a la bandera";
    this.elJefe.classList.toggle("oculto", !this.esJefe);
    this.actualizarJefeHud();
    this.actualizarHud();
    this.mensaje("Abre cofres y puertas con E");

    /* Precompila todos los shaders (incluso los de objetos ocultos) para que no haya tirones en combate */
    const ocultos = [];
    this.scene.traverse((o) => { if (!o.visible) { ocultos.push(o); o.visible = true; } });
    this.renderer.compile(this.scene, this.camera);
    ocultos.forEach((o) => (o.visible = false));
  }

  /* Cielo y escenario lejano distintos en cada mapa */
  crearAmbiente(rnd) {
    const centro = (this.g.length * TAM) / 2;
    const m = this.mapa;
    const basica = (w, h, d, color, x, y, z, padre) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color, fog: false }));
      o.position.set(x, y, z);
      (padre || this.scene).add(o);
      return o;
    };
    const pal = {
      1: { nube: [0xffffff, 0xdbeafe], monte: [0x2f9e44, 0x40c057], cima: 0xffffff, isla: [0x51cf66, 0x8b5a2b] },
      2: { nube: [0xf0abfc, 0xa78bfa], monte: [0x5b4b8a, 0x4a3d75], cima: 0xfbcfe8, isla: [0x7c6bb0, 0x3f3563] },
      3: { nube: [0x3b6a78, 0x234652], monte: [0x1f4d5a, 0x173b46], cima: 0x5eead4, isla: [0x2dd4bf, 0x134e4a] },
      4: { nube: [0x4a1d1d, 0x2a0d0d], monte: [0x2b1313, 0x3a1a1a], cima: 0xff4500, isla: [0x57534e, 0x1c1917] },
    }[m];

    /* Nubes */
    for (let i = 0; i < [16, 12, 9, 12][m - 1]; i++) {
      const n = new THREE.Group();
      const w = 6 + rnd() * 8;
      basica(w, 1.6, w * 0.6, pal.nube[0], 0, 0.5, 0, n);
      basica(w * 0.7, 1.4, w * 0.5, pal.nube[0], w * 0.2, 1.5, 0, n);
      basica(w * 0.9, 1, w * 0.7, pal.nube[1], 0, -0.3, 0, n);
      n.position.set(-60 + rnd() * (centro * 2 + 120), 18 + rnd() * 28, -60 + rnd() * (centro * 2 + 120));
      this.scene.add(n);
      const vel = 0.6 + rnd();
      this.ambiente.push((dt) => { n.position.x += dt * vel; if (n.position.x > centro * 2 + 70) n.position.x = -70; });
    }

    /* Montañas lejanas */
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2 + rnd() * 0.2;
      const radio = centro + 95 + rnd() * 30;
      const alto = 40 + rnd() * 40, ancho = 36 + rnd() * 30;
      const gr = new THREE.Group();
      for (let p = 0; p < 5; p++) {
        const w = ancho * (1 - p * 0.19), h = alto / 5;
        basica(w, h, w, p % 2 ? pal.monte[0] : pal.monte[1], 0, -12 + h * p + h / 2, 0, gr);
      }
      basica(ancho * 0.22, alto * 0.1, ancho * 0.22, pal.cima, 0, -12 + alto * 0.98, 0, gr);
      gr.position.set(centro + Math.cos(ang) * radio, 0, centro + Math.sin(ang) * radio);
      gr.rotation.y = rnd() * Math.PI;
      this.scene.add(gr);
    }

    /* Sol, luna y planetas */
    const cuerpo = (cx, cy, cz, capas) => {
      const gr = new THREE.Group();
      capas.forEach(([t, c]) => basica(t, t, 2, c, 0, 0, 0, gr));
      gr.position.set(cx, cy, cz);
      gr.lookAt(centro, 1.7, centro);
      this.scene.add(gr);
      return gr;
    };
    if (m === 1) cuerpo(centro - 40, 80, centro - 150, [[24, 0xfff176], [17, 0xffd43b]]);
    if (m === 2) cuerpo(centro + 20, 70, centro - 150, [[36, 0xff9f43], [26, 0xffc078]]);
    if (m === 3) {
      cuerpo(centro + 45, 85, centro - 140, [[24, 0xe9e4ff], [16, 0xcfc6ff]]);
      const planeta = cuerpo(centro - 70, 70, centro - 135, [[20, 0x7c3aed], [14, 0xa78bfa]]);
      basica(40, 2, 1.5, 0xddd6fe, 0, 0, 1.2, planeta).rotation.z = 0.4;
    }
    if (m === 4) {
      cuerpo(centro + 60, 85, centro - 140, [[30, 0xb91c1c], [22, 0x7f1d1d]]);
      cuerpo(centro - 50, 60, centro - 120, [[12, 0x450a0a]]);
    }

    /* Estrellas */
    if (m >= 3) {
      const n = 320;
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const th = rnd() * Math.PI * 2, ph = rnd() * 0.5 * Math.PI;
        pos[i * 3] = centro + 140 * Math.cos(th) * Math.cos(ph);
        pos[i * 3 + 1] = 140 * Math.sin(ph) + 6;
        pos[i * 3 + 2] = centro + 140 * Math.sin(th) * Math.cos(ph);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: m === 3 ? 0xffffff : 0xffb3b3, size: 2, sizeAttenuation: false, fog: false })));
    }

    /* Islas flotantes */
    for (let i = 0; i < 6; i++) {
      const gr = new THREE.Group();
      basica(10, 1.6, 10, pal.isla[0], 0, 0, 0, gr);
      [[8, 0xffffff], [5.5, 0xffffff], [3, 0xffffff]].forEach(([w], j) => basica(w, 2, w, pal.isla[1], 0, -1.8 - j * 2, 0, gr));
      if (m === 1) { basica(0.8, 3, 0.8, 0x7c4a1d, 1.5, 2.3, 0, gr); basica(4, 3, 4, 0x2b8a3e, 1.5, 4.8, 0, gr); }
      if (m === 2) { basica(1, 4, 1, 0x9ca3af, -2, 2.8, 1, gr); basica(1, 3, 1, 0x9ca3af, 2, 2.3, -1, gr); }
      if (m === 3) { basica(1.2, 3.5, 1.2, 0x5eead4, 0, 2.6, 0, gr); basica(0.8, 2, 0.8, 0xf0abfc, 2, 1.8, 1, gr); }
      if (m === 4) { basica(1.6, 3, 1.6, 0x1c1917, -1, 2.3, 0, gr); basica(2, 0.3, 2, 0xff4500, 2, 0.95, 1, gr); }
      const ang = rnd() * Math.PI * 2, r = centro + 25 + rnd() * 55, y0 = 22 + rnd() * 18, f = rnd() * 6;
      gr.position.set(centro + Math.cos(ang) * r, y0, centro + Math.sin(ang) * r);
      this.scene.add(gr);
      this.ambiente.push(() => { gr.position.y = y0 + Math.sin(this.reloj * 0.6 + f) * 0.8; });
    }

    /* Pájaros y murciélagos */
    if (m <= 2) {
      for (let i = 0; i < 7; i++) {
        const ave = new THREE.Group();
        const c = m === 1 ? 0xffffff : 0x1f1b2e;
        basica(0.5, 0.3, 0.9, c, 0, 0, 0, ave);
        const ala1 = new THREE.Group(), ala2 = new THREE.Group();
        basica(1.2, 0.08, 0.5, c, 0.6, 0, 0, ala1);
        basica(1.2, 0.08, 0.5, c, -0.6, 0, 0, ala2);
        ave.add(ala1, ala2);
        if (m === 2) { basica(0.1, 0.1, 0.1, 0xff3b3b, 0.12, 0.1, 0.45, ave); basica(0.1, 0.1, 0.1, 0xff3b3b, -0.12, 0.1, 0.45, ave); }
        ave.scale.setScalar(m === 1 ? 1.4 : 1.8);
        this.scene.add(ave);
        let ang = rnd() * 6.28;
        const r = 20 + rnd() * 70, y = 10 + rnd() * 18, v = 0.12 + rnd() * 0.15, f = rnd() * 6;
        this.ambiente.push((dt) => {
          ang += dt * v;
          ave.position.set(centro + Math.cos(ang) * r, y + Math.sin(this.reloj + f) * 0.8, centro + Math.sin(ang) * r);
          ave.rotation.y = -ang;
          const a = Math.sin(this.reloj * 9 + f) * 0.6;
          ala1.rotation.z = a;
          ala2.rotation.z = -a;
        });
      }
    }

    /* Cristales flotantes y luciérnagas */
    if (m === 3) {
      for (let i = 0; i < 12; i++) {
        const c = basica(1.2, 3, 1.2, i % 2 ? 0x5eead4 : 0xf0abfc, centro - 80 + rnd() * 160, 10 + rnd() * 30, centro - 80 + rnd() * 160);
        const f = rnd() * 6;
        this.ambiente.push((dt) => { c.rotation.y += dt * 0.8; c.position.y += Math.sin(this.reloj + f) * dt * 0.8; });
      }
      for (let i = 0; i < 30; i++) {
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xd9f99d }));
        const bx = rnd() * centro * 2, bz = rnd() * centro * 2, f = rnd() * 6;
        this.scene.add(l);
        this.ambiente.push(() => l.position.set(bx + Math.sin(this.reloj * 0.7 + f) * 1.2, 1 + Math.sin(this.reloj + f) * 0.6 + 1, bz + Math.cos(this.reloj * 0.6 + f) * 1.2));
      }
    }

    /* Brasas */
    if (m === 4) {
      const brasas = [];
      for (let i = 0; i < 60; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: 0xff6a00 }));
        b.position.set(rnd() * centro * 2, rnd() * 12, rnd() * centro * 2);
        this.scene.add(b);
        brasas.push({ b, v: 0.7 + rnd() * 1.4, f: rnd() * 6 });
      }
      this.ambiente.push((dt) => {
        for (const e of brasas) {
          e.b.position.y += e.v * dt;
          e.b.position.x += Math.sin(this.reloj + e.f) * dt * 0.6;
          if (e.b.position.y > 14) e.b.position.y = 0;
        }
      });
    }
  }

  decorar(x, z) {
    const y = 4.5;
    if (this.mapa === 1) {
      this.caja(0.2, 0.8, 0.2, 0x15803d, x, y + 0.4, z);
      this.caja(0.9, 0.7, 0.3, elegir([0xfacc15, 0xff6ec7, 0xffffff]), x, y + 1, z);
    } else if (this.mapa === 2) {
      this.caja(0.25, 0.7, 0.25, 0x57534e, x, y + 0.35, z);
      this.caja(0.5, 0.5, 0.5, 0xfb923c, x, y + 0.95, z, this.scene, { emissive: 0xea580c });
    } else if (this.mapa === 3) {
      this.caja(0.6, 1.6, 0.6, 0x22d3ee, x, y + 0.6, z, this.scene, { emissive: 0x0e7490 }).rotation.z = 0.35;
    } else {
      this.caja(0.8, 0.7, 0.8, 0xd6d3d1, x, y + 0.35, z);
      this.caja(0.2, 0.2, 0.85, 0xdc2626, x - 0.2, y + 0.45, z, this.scene, { emissive: 0xdc2626 });
      this.caja(0.2, 0.2, 0.85, 0xdc2626, x + 0.2, y + 0.45, z, this.scene, { emissive: 0xdc2626 });
    }
  }

  /* Cofre con frente en +z (se gira al colocarlo) */
  crearCofre() {
    const c = new THREE.Group();
    this.caja(1.5, 0.85, 1, 0x92400e, 0, 0.43, 0, c);
    this.caja(1.56, 0.12, 1.06, 0x5b2c0c, 0, 0.08, 0, c);
    for (const s of [-1, 1]) this.caja(0.14, 0.9, 1.08, 0x44403c, s * 0.55, 0.45, 0, c);
    const tapa = new THREE.Group();
    tapa.position.set(0, 0.85, -0.5);
    this.caja(1.5, 0.3, 1, 0xb45309, 0, 0.15, 0.5, tapa);
    this.caja(1.35, 0.18, 0.9, 0xc2670f, 0, 0.36, 0.5, tapa);
    for (const s of [-1, 1]) this.caja(0.14, 0.5, 1.08, 0x44403c, s * 0.55, 0.22, 0.5, tapa);
    c.add(tapa);
    this.caja(0.36, 0.4, 0.1, 0xfacc15, 0, 0.78, 0.53, c, { emissive: 0x854d0e });
    this.caja(0.08, 0.16, 0.12, 0x1f2937, 0, 0.76, 0.57, c);
    for (const s of [-1, 1]) this.caja(0.1, 0.1, 0.1, 0xd6a65c, s * 0.7, 0.8, 0.5, c);
    return { grupo: c, tapa, abierto: false, contenido: null };
  }

  prepararMats(e) {
    e.mats = [];
    e.g.traverse((o) => {
      if (o.isMesh) { o.material.userData.base = o.material.emissive.getHex(); e.mats.push(o.material); }
    });
  }

  crearBarraVida(e) {
    const fondo = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
    const relleno = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0xef4444, fog: false }));
    fondo.userData.sinSombra = relleno.userData.sinSombra = true;
    const barra = new THREE.Group();
    barra.add(fondo, relleno);
    barra.visible = false;
    this.scene.add(barra);
    e.barra = barra;
    e.relleno = relleno;
  }

  actualizarBarra(e) {
    if (!e.barra) return;
    const r = Math.max(0, e.vida / e.vidaMax);
    e.barra.visible = r > 0 && r < 1;
    e.relleno.scale.x = Math.max(0.001, r);
    e.relleno.position.x = -(1.1 * (1 - r)) / 2;
  }

  crearEnemigo(x, z, tipo = "normal") {
    const T = TIPOS[tipo];
    const g = new THREE.Group();
    let color = new THREE.Color(TEMAS[this.mapa].enemigo).offsetHSL((this.nivel - 1) * 0.04, 0, 0);
    if (tipo === "explosivo") color = new THREE.Color(0xdc2626);
    if (tipo === "saltarin") color = new THREE.Color(0x84cc16);
    if (tipo === "curandero") color = new THREE.Color(0xe2f5e9);
    if (tipo === "tirador") color = color.offsetHSL(0.12, 0, -0.05);
    const oscuro = color.clone().offsetHSL(0, 0, -0.15), claro = color.clone().offsetHSL(0, 0, 0.14);
    const ojoC = [0xffffff, 0xfde047, 0x67e8f9, 0xff3b3b][this.mapa - 1];
    const ojoE = this.mapa >= 3 ? ojoC : this.mapa === 2 ? 0x713f12 : 0x000000;
    const manoC = this.mapa === 4 ? 0x7f1d1d : 0xfcd9b6;

    const cuerpo = new THREE.Group();
    cuerpo.position.y = 1.2;
    g.add(cuerpo);
    this.caja(1.1, 1.1, 0.9, color, 0, 0, 0, cuerpo);
    this.caja(1.14, 0.14, 0.94, oscuro, 0, -0.3, 0, cuerpo);
    this.caja(1.14, 0.12, 0.94, oscuro, 0, 0.5, 0, cuerpo);
    this.caja(0.7, 0.5, 0.06, claro, 0, -0.05, 0.48, cuerpo);
    for (const s of [-1, 1]) {
      this.caja(0.3, 0.3, 0.06, ojoC, s * 0.26, 0.22, 0.48, cuerpo, { emissive: ojoE });
      this.caja(0.13, 0.17, 0.06, 0x000000, s * 0.26, 0.22, 0.52, cuerpo);
      this.caja(0.05, 0.05, 0.06, 0xffffff, s * 0.26 + 0.03, 0.27, 0.55, cuerpo);
      this.caja(0.4, 0.09, 0.07, 0x111111, s * 0.27, 0.46, 0.5, cuerpo).rotation.z = s * 0.45;
    }
    this.caja(0.56, 0.2, 0.06, 0x111111, 0, -0.12, 0.53, cuerpo);
    for (const dx of [-0.2, -0.07, 0.07, 0.2]) this.caja(0.1, 0.08, 0.05, 0xffffff, dx, -0.04, 0.57, cuerpo);
    for (const dx of [-0.13, 0.13]) this.caja(0.1, 0.07, 0.05, 0xffffff, dx, -0.2, 0.57, cuerpo);

    const brazos = [], piernas = [];
    for (const s of [-1, 1]) {
      const b = new THREE.Group();
      b.position.set(s * 0.72, 1.6, 0.1);
      g.add(b);
      this.caja(0.26, 0.8, 0.26, color, 0, -0.4, 0, b);
      this.caja(0.34, 0.3, 0.34, manoC, 0, -0.9, 0.04, b);
      for (const cx of [-0.1, 0, 0.1]) this.caja(0.06, 0.14, 0.1, 0x1f1f1f, cx, -1.08, 0.14, b);
      brazos.push(b);
      const p = new THREE.Group();
      p.position.set(s * 0.3, 0.7, 0);
      g.add(p);
      this.caja(0.3, 0.6, 0.3, 0x1f2937, 0, -0.3, 0, p);
      this.caja(0.4, 0.18, 0.55, 0x0f172a, 0, -0.66, 0.1, p);
      piernas.push(p);
    }

    let mecha = null;
    if (tipo === "normal" || tipo === "rapido" || tipo === "tanque") {
      if (this.mapa === 1) {
        this.caja(0.08, 0.4, 0.08, 0x16a34a, 0, 0.75, 0, cuerpo);
        for (const s of [-1, 1]) this.caja(0.32, 0.08, 0.18, 0x4ade80, s * 0.18, 0.98, 0, cuerpo).rotation.z = s * 0.4;
        this.caja(0.16, 0.16, 0.16, 0xfacc15, 0, 1.0, 0, cuerpo, { emissive: 0xa16207 });
      } else if (this.mapa === 2) {
        for (const s of [-1, 1]) {
          this.caja(0.16, 0.5, 0.16, 0xf5f5f4, s * 0.4, 0.8, 0, cuerpo).rotation.z = -s * 0.4;
          this.caja(0.09, 0.22, 0.09, 0xe7e5e4, s * 0.55, 1.08, 0, cuerpo).rotation.z = -s * 0.4;
        }
      } else if (this.mapa === 3) {
        this.caja(0.3, 0.6, 0.3, 0x2dd4bf, 0, 0.95, 0, cuerpo, { emissive: 0x0f766e }).rotation.z = 0.35;
        this.caja(0.2, 0.4, 0.2, 0x5eead4, -0.3, 0.85, 0, cuerpo, { emissive: 0x0f766e }).rotation.z = -0.4;
      } else {
        for (const dx of [-0.3, 0, 0.3]) this.caja(0.14, 0.5, 0.14, 0x111111, dx, 0.8, -0.1, cuerpo);
        for (const s of [-1, 1]) this.caja(0.16, 0.45, 0.16, 0x450a0a, s * 0.42, 0.78, 0.05, cuerpo).rotation.z = -s * 0.5;
        this.caja(0.5, 0.05, 0.06, 0xff4500, 0, 0.2, 0.53, cuerpo, { emissive: 0xff4500 });
      }
    } else if (tipo === "tirador") {
      this.caja(0.9, 0.18, 0.9, 0x1f2937, 0, 0.62, 0, cuerpo);
      this.caja(0.6, 0.3, 0.6, 0x374151, 0, 0.8, 0, cuerpo);
      this.caja(0.9, 0.06, 0.3, 0x111827, 0, 0.58, 0.55, cuerpo);
      this.caja(0.14, 0.18, 0.7, 0x111111, 0, -0.95, 0.5, brazos[1]);
      this.caja(0.1, 0.1, 0.35, 0x4b5563, 0, -0.92, 0.95, brazos[1]);
    } else if (tipo === "explosivo") {
      for (const dx of [-0.25, 0, 0.25]) {
        this.caja(0.16, 0.7, 0.16, 0xdc2626, dx, 0.05, -0.55, cuerpo);
        this.caja(0.18, 0.1, 0.18, 0xfde047, dx, 0.42, -0.55, cuerpo);
      }
      this.caja(0.9, 0.08, 0.18, 0x1f2937, 0, 0.1, -0.55, cuerpo);
      mecha = this.caja(0.12, 0.12, 0.12, 0xffa500, 0, 0.58, -0.55, cuerpo, { emissive: 0xff6600 });
    } else if (tipo === "saltarin") {
      for (const p of piernas) for (let i = 0; i < 3; i++) this.caja(0.4, 0.06, 0.4, 0xd1d5db, 0, -0.18 - i * 0.14, 0, p);
      this.caja(0.08, 0.4, 0.08, 0x65a30d, 0, 0.75, 0, cuerpo);
      this.caja(0.22, 0.22, 0.22, 0xfacc15, 0, 1.0, 0, cuerpo, { emissive: 0xa16207 });
    } else if (tipo === "curandero") {
      this.caja(0.12, 0.4, 0.05, 0x22c55e, 0, -0.05, 0.55, cuerpo, { emissive: 0x15803d });
      this.caja(0.4, 0.12, 0.05, 0x22c55e, 0, -0.05, 0.55, cuerpo, { emissive: 0x15803d });
      for (const [w, d, px, pz] of [[0.7, 0.08, 0, 0.3], [0.7, 0.08, 0, -0.3], [0.08, 0.7, 0.3, 0], [0.08, 0.7, -0.3, 0]])
        this.caja(w, 0.06, d, 0xfde68a, px, 0.95, pz, cuerpo, { emissive: 0xfacc15 });
      this.caja(0.08, 1.4, 0.08, 0x92400e, 0, -0.6, 0.3, brazos[1]);
      this.caja(0.22, 0.22, 0.22, 0x4ade80, 0, 0.15, 0.3, brazos[1], { emissive: 0x16a34a });
    }

    g.scale.setScalar(T.escala);
    g.position.set(x, 0, z);
    this.scene.add(g);
    const vidaBase = (45 + this.mapa * 18 + this.nivel * 10) * T.vida;
    const e = {
      g, cuerpo, brazos, piernas, tipo, mecha, baseY: 1.2, espera: 0.6 + Math.random() * 0.8, radio: 0.7 * T.escala, altura: 2.6 * T.escala,
      vida: vidaBase, vidaMax: vidaBase, color: color.getHex(), fase: Math.random() * 6, golpeAnim: 0, flash: 0, moviendo: false,
      vel: (1.9 + this.mapa * 0.2 + this.nivel * 0.1) * T.vel,
      dano: (1.5 + this.mapa * 0.5) * T.dano,
      curaT: 2, saltoCd: 1.5, saltoT: 0, mechaT: 0,
    };
    if (this.sombrasListas) g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.prepararMats(e);
    this.crearBarraVida(e);
    this.enemigos.push(e);
    return e;
  }

  crearJefe(x, z) {
    const g = new THREE.Group();
    const c = new THREE.Color(TEMAS[this.mapa].jefe);
    const osc = c.clone().offsetHSL(0, 0, -0.15), cla = c.clone().offsetHSL(0, 0, 0.12);
    const ojoC = [0xfef08a, 0xfde047, 0x67e8f9, 0xff3b3b][this.mapa - 1];
    const nucleo = [0x86efac, 0xfb923c, 0x2dd4bf, 0xff4500][this.mapa - 1];
    const cuerpo = new THREE.Group();
    g.add(cuerpo);

    this.caja(3.4, 3, 2.4, c, 0, 3, 0, cuerpo);
    this.caja(3.5, 0.4, 2.5, osc, 0, 1.7, 0, cuerpo);
    this.caja(2.2, 1.7, 0.1, cla, 0, 2.9, 1.22, cuerpo);
    this.caja(0.9, 0.9, 0.12, nucleo, 0, 3.2, 1.3, cuerpo, { emissive: nucleo });
    this.caja(2.2, 1.7, 2, c, 0, 5.3, 0, cuerpo);
    for (const s of [-1, 1]) {
      this.caja(0.6, 0.5, 0.15, ojoC, s * 0.6, 5.65, 1.03, cuerpo, { emissive: ojoC });
      this.caja(0.18, 0.4, 0.15, 0x000000, s * 0.6, 5.65, 1.12, cuerpo);
      this.caja(1, 0.22, 0.2, 0x111111, s * 0.6, 6.05, 1.05, cuerpo).rotation.z = s * 0.4;
      this.caja(0.5, 1.4, 0.5, 0xf5f5f4, s * 0.8, 6.8, 0, cuerpo).rotation.z = -s * 0.35;
      this.caja(0.3, 0.6, 0.3, 0xe5e5e5, s * 1.15, 7.6, 0, cuerpo).rotation.z = -s * 0.35;
      this.caja(1.5, 0.7, 1.5, osc, s * 2.3, 4.7, 0.2, cuerpo);
      this.caja(0.25, 0.8, 0.25, 0xe7e5e4, s * 2.3, 5.4, 0.2, cuerpo);
      this.caja(0.25, 0.6, 0.25, 0xe7e5e4, s * 2.8, 5.1, 0.2, cuerpo).rotation.z = -s * 0.5;
    }
    this.caja(1.8, 0.5, 0.2, 0x111111, 0, 4.85, 1.02, cuerpo);
    for (let i = -3; i <= 3; i++) {
      this.caja(0.2, 0.26, 0.1, 0xffffff, i * 0.23, 5.08, 1.1, cuerpo);
      if (Math.abs(i) < 3) this.caja(0.2, 0.22, 0.1, 0xffffff, i * 0.23, 4.62, 1.1, cuerpo);
    }
    for (const dx of [-0.9, 0, 0.9]) this.caja(0.3, 0.9, 0.3, osc, dx, 4.4, -1.3, cuerpo);

    if (this.mapa === 2) for (const s of [-1, 1]) this.caja(0.8, 0.8, 0.8, 0xfb923c, s * 2.3, 5.9, 0.2, cuerpo, { emissive: 0x9a3412 });
    if (this.mapa === 3) for (const s of [-1, 1]) for (let i = 1; i <= 3; i++) this.caja(2.2, 0.3, 0.3, 0x2dd4bf, s * 2.6, 1.8 + i * 1.1, -1.2, cuerpo, { emissive: 0x0f766e }).rotation.z = s * 0.4;
    if (this.mapa === 4) for (const s of [-1, 1]) this.caja(3.5, 2.4, 0.2, 0x450a0a, s * 3.3, 4.8, -1.3, cuerpo, { emissive: 0x3b0707 }).rotation.z = s * 0.35;

    const brazos = [], piernas = [];
    for (const s of [-1, 1]) {
      const b = new THREE.Group();
      b.position.set(s * 2.3, 4.2, 0.2);
      g.add(b);
      this.caja(1, 2.6, 1, c, 0, -1.3, 0, b);
      this.caja(1.4, 1.1, 1.4, 0x1c1917, 0, -3, 0.2, b);
      for (const cx of [-0.4, 0, 0.4]) this.caja(0.22, 0.6, 0.22, 0xf5f5f4, cx, -3.7, 0.7, b);
      brazos.push(b);
      const p = new THREE.Group();
      p.position.set(s * 0.9, 1.5, 0);
      g.add(p);
      this.caja(1.1, 1.5, 1.2, 0x292524, 0, -0.75, 0, p);
      this.caja(1.4, 0.4, 1.8, 0x1c1917, 0, -1.3, 0.3, p);
      piernas.push(p);
    }

    const anillo = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.2, 28, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.7, side: THREE.DoubleSide, fog: false })
    );
    anillo.visible = false;
    anillo.userData.sinSombra = true;
    this.scene.add(anillo);

    g.position.set(x, 0, z);
    this.scene.add(g);
    const vida = 700 + this.mapa * 400;
    this.jefe = {
      g, cuerpo, brazos, piernas, anillo, tipo: "jefe", baseY: 0, vida, vidaMax: vida, espera: 2, golpe: 1, radio: 2.2, altura: 8.5, esJefe: true,
      color: c.getHex(), fase: 0, golpeAnim: 0, flash: 0, moviendo: false, carga: 0, aviso: 0, inv1: false, inv2: false,
    };
    this.prepararMats(this.jefe);
    this.enemigos.push(this.jefe);
  }

  crearArmaVista() {
    if (this.armaVista) this.camera.remove(this.armaVista);
    const id = this.armaActual, a = ARMAS[id], g = new THREE.Group();
    const c = (w, h, d, col, x, y, z, ex = {}) => this.caja(w, h, d, col, x, y, z, g, { fog: false, ...ex });
    c(0.16, 0.16, 0.25, 0xfcd9b6, 0, -0.2, 0.05);
    if (id === "pistola") {
      c(0.12, 0.14, 0.46, 0x9ca3af, 0, 0.02, -0.25);
      for (let i = 0; i < 4; i++) c(0.125, 0.03, 0.02, 0x4b5563, 0, 0.09, -0.15 - i * 0.06);
      c(0.1, 0.1, 0.5, 0x374151, 0, -0.07, -0.25);
      c(0.07, 0.07, 0.1, 0x111111, 0, 0.02, -0.52);
      c(0.1, 0.28, 0.12, 0x78350f, 0, -0.24, -0.05);
      c(0.03, 0.06, 0.03, 0x111111, 0, 0.11, -0.45);
      c(0.04, 0.12, 0.04, 0x1f2937, 0, -0.14, -0.12);
    } else if (id === "escopeta") {
      for (const s of [-1, 1]) c(0.07, 0.07, 0.8, 0x374151, s * 0.04, 0.02, -0.45);
      c(0.03, 0.03, 0.8, 0x9ca3af, 0, 0.07, -0.45);
      c(0.14, 0.1, 0.28, 0x92400e, 0, -0.06, -0.4);
      c(0.14, 0.16, 0.3, 0x4b5563, 0, -0.01, -0.05);
      c(0.1, 0.16, 0.35, 0x78350f, 0, -0.08, 0.2);
      c(0.03, 0.06, 0.03, 0xfacc15, 0, 0.1, -0.82);
    } else if (id === "metralleta") {
      c(0.13, 0.16, 0.55, 0x1f2937, 0, 0, -0.2);
      c(0.05, 0.05, 0.35, 0x111111, 0, 0.02, -0.58);
      c(0.09, 0.09, 0.08, 0x374151, 0, 0.02, -0.76);
      c(0.08, 0.32, 0.1, 0x111111, 0, -0.24, -0.18);
      c(0.08, 0.1, 0.1, 0x111111, 0, -0.42, -0.14);
      c(0.06, 0.04, 0.4, 0x9ca3af, 0, 0.1, -0.2);
      c(0.03, 0.08, 0.03, 0x111111, 0, 0.15, -0.35);
      c(0.08, 0.12, 0.3, 0x1f2937, 0, -0.02, 0.2);
      c(0.08, 0.2, 0.1, 0x111111, 0, -0.2, 0);
    } else if (id === "francotirador") {
      c(0.05, 0.05, 1.0, 0x1f2937, 0, 0.03, -0.7);
      c(0.08, 0.08, 0.12, 0x111111, 0, 0.03, -1.25);
      c(0.11, 0.14, 0.5, 0x14532d, 0, 0, -0.1);
      c(0.09, 0.09, 0.4, 0x111111, 0, 0.14, -0.2);
      c(0.1, 0.1, 0.03, 0x60a5fa, 0, 0.14, -0.42, { emissive: 0x1d4ed8 });
      c(0.11, 0.11, 0.04, 0x4b5563, 0, 0.14, -0.1);
      c(0.11, 0.11, 0.04, 0x4b5563, 0, 0.14, -0.3);
      for (const s of [-1, 1]) c(0.02, 0.14, 0.02, 0x374151, s * 0.05, -0.1, -0.7);
      c(0.09, 0.16, 0.4, 0x14532d, 0, -0.04, 0.25);
    } else if (id === "plasma") {
      c(0.22, 0.22, 0.5, 0x155e75, 0, 0, -0.2);
      c(0.08, 0.05, 0.4, 0x67e8f9, 0, 0.12, -0.25, { emissive: 0x22d3ee });
      for (let i = 0; i < 4; i++) {
        c(0.26, 0.26, 0.05, 0x0e7490, 0, 0, -0.45 - i * 0.1);
        c(0.27, 0.27, 0.02, 0x22d3ee, 0, 0, -0.49 - i * 0.1, { emissive: 0x22d3ee });
      }
      c(0.2, 0.2, 0.2, 0x22d3ee, 0, 0, -0.95, { emissive: 0x0891b2 });
      for (const s of [-1, 1]) c(0.02, 0.18, 0.3, 0x0e7490, s * 0.13, 0.12, -0.1);
      c(0.08, 0.2, 0.1, 0x0f172a, 0, -0.2, 0);
    } else if (id === "laser") {
      c(0.1, 0.12, 0.6, 0xf1f5f9, 0, 0, -0.25);
      c(0.08, 0.08, 0.3, 0xff3df2, 0, 0.08, -0.3, { emissive: 0xff3df2 });
      c(0.05, 0.05, 0.4, 0x94a3b8, 0, 0, -0.7);
      c(0.09, 0.09, 0.06, 0xff3df2, 0, 0, -0.9, { emissive: 0xff3df2 });
      c(0.18, 0.03, 0.2, 0xcbd5e1, 0, -0.06, -0.4);
      c(0.07, 0.2, 0.1, 0x334155, 0, -0.18, 0);
    } else if (id === "cohete") {
      c(0.28, 0.28, 0.95, 0x4d7c0f, 0, 0.02, -0.35);
      c(0.3, 0.3, 0.06, 0xfacc15, 0, 0.02, -0.1);
      c(0.3, 0.3, 0.06, 0xfacc15, 0, 0.02, -0.5);
      c(0.2, 0.2, 0.2, 0xdc2626, 0, 0.02, -0.88);
      c(0.1, 0.1, 0.15, 0x7f1d1d, 0, 0.02, -1.0);
      c(0.04, 0.14, 0.04, 0x111111, 0, 0.2, -0.3);
      c(0.1, 0.03, 0.1, 0x111111, 0, 0.27, -0.3);
      c(0.08, 0.2, 0.1, 0x111111, 0, -0.2, -0.1);
      c(0.3, 0.3, 0.1, 0x374151, 0, 0.02, 0.18);
    }
    this.fogonazo = c(0.28, 0.28, 0.1, 0xfff2a8, 0, 0, -a.largo - 0.1, { emissive: 0xfff2a8 });
    this.fogonazo.visible = false;
    this.escudo = this.caja(0.8, 0.7, 0.05, 0x60a5fa, -0.35, 0.15, -0.2, g, { transparent: true, opacity: 0.55 });
    this.escudo.visible = false;
    g.position.set(0.35, -0.3, -0.5);
    this.camera.add(g);
    this.armaVista = g;
  }

  /* ---------- Estadísticas y HUD ---------- */
  tiene(id) { return SLOTS_PODER.some((s) => this.inv.eq[s] === id); }
  vidaMax() { return this.tiene("vida") ? 26 : 20; }
  armadura() { return SLOTS_ARMADURA.reduce((s, r) => s + (OBJETOS[this.inv.eq[r]]?.armadura || 0), 0); }

  actualizarHud() {
    const cor = (v, max, nombre, color) => Array.from({ length: Math.ceil(max / 2) }, (_, i) =>
      icono(nombre, v >= i * 2 + 2 ? color : v > i * 2 ? "#fda4af" : "#374151")).join("");
    this.setHtml(this.elVida, cor(this.vida, this.vidaMax(), "corazon", "#ef4444"));
    const ar = this.armadura();
    this.setHtml(this.elArmadura, Array.from({ length: Math.ceil(ar / 2) }, (_, i) => icono("chaleco", ar >= i * 2 + 2 ? "#e2e8f0" : "#94a3b8")).join(""));
    this.setHtml(this.elEquipo, [...SLOTS_ARMADURA, ...SLOTS_PODER].map((r) => {
      const id = this.inv.eq[r];
      return `<div class="j-slot">${id ? iconoObj(id) : ""}</div>`;
    }).join(""));
    this.setHtml(this.elBarra, Object.keys(ARMAS).map((id, i) => this.inv.armas[id] === undefined
      ? `<div class="j-slot"><b class="j-num">${i + 1}</b></div>`
      : `<div class="j-slot ${id === this.armaActual ? "activo" : ""}"><b class="j-num">${i + 1}</b>${icono(id)}<small data-m="${id}"></small></div>`).join(""));
    this.actualizarMunicion();
  }

  actualizarMunicion() {
    this.elBarra.querySelectorAll("small[data-m]").forEach((s) => {
      const id = s.dataset.m;
      s.textContent = id === "pistola" ? "∞" : this.inv.armas[id];
    });
  }

  actualizarJefeHud() {
    if (this.jefe) this.elJefeBarra.style.width = `${Math.max(0, (this.jefe.vida / this.jefe.vidaMax) * 100)}%`;
  }

  /* ---------- Ventanas ---------- */
  abrirModal(html, tipo) {
    this.modal = tipo;
    this.teclas = {};
    this.disparando = this.cubriendo = false;
    this.$(".j-caja").innerHTML = html;
    this.$(".j-caja").className = `j-caja j-${tipo}`;
    this.$(".j-modal").classList.remove("oculto");
    if (document.pointerLockElement) document.exitPointerLock();
  }

  cerrarModal(volver = false) {
    this.modal = null;
    this.$(".j-modal").classList.add("oculto");
    if (volver) this.capturarRaton();
  }

  capturarRaton() {
    try { this.renderer.domElement.requestPointerLock()?.catch?.(() => {}); } catch {}
  }

  abrirFormulario() {
    this.abrirModal(`<button data-a="cerrar">Cerrar</button><h2>Formulario · ${FORMULARIOS[this.mapa].titulo}</h2>${FORMULARIOS[this.mapa].html}`, "formulario");
  }

  abrirInventario() {
    const slot = (id, accion, extra = "") => {
      const o = OBJETOS[id];
      return `<button class="j-slot" ${o ? `data-a="${accion}" data-v="${extra}" title="${o.nombre}: ${o.desc}"` : ""}>${o ? `${iconoObj(id)}<small>${o.nombre}</small>` : ""}</button>`;
    };
    const eq = (lista) => lista.map((r) => `<div class="j-hueco"><span>${NOMBRE_SLOT[r]}</span>${slot(this.inv.eq[r], "quitar", r)}</div>`).join("");
    const bolsa = Array.from({ length: CAP_MOCHILA }, (_, i) => slot(this.inv.bolsa[i], "equipar", i)).join("");
    const armas = Object.keys(ARMAS).filter((id) => this.inv.armas[id] !== undefined).map((id) =>
      `<button class="j-slot ${id === this.armaActual ? "activo" : ""}" data-a="arma" data-v="${id}" title="${ARMAS[id].nombre}">${icono(id)}<small>${ARMAS[id].nombre}</small></button>`).join("");
    this.abrirModal(`
      <h2>Inventario</h2><p>Armadura total: <b>${this.armadura()}</b> · Clic en un objeto para equiparlo o quitarlo</p>
      <h3>Armaduras</h3><div class="j-fila">${eq(SLOTS_ARMADURA)}</div>
      <h3>Power ups</h3><div class="j-fila">${eq(SLOTS_PODER)}</div>
      <h3>Mochila</h3><div class="j-rejilla">${bolsa}</div>
      <h3>Armas</h3><div class="j-fila">${armas}</div>
      <button data-a="cerrar">Cerrar [F]</button>`, "inventario");
  }

  equipar(i) {
    const id = this.inv.bolsa[i], o = OBJETOS[id];
    if (!o) return;
    this.inv.bolsa.splice(i, 1);
    if (o.ranura === "uso") this.vida = Math.min(this.vidaMax(), this.vida + 10);
    else {
      const r = o.ranura === "poder" ? SLOTS_PODER.find((s) => !this.inv.eq[s]) || "poder1" : o.ranura;
      if (this.inv.eq[r]) this.inv.bolsa.push(this.inv.eq[r]);
      this.inv.eq[r] = id;
    }
  }

  /* ---------- Cofres ---------- */
  generarContenido() {
    const score = (this.mapa - 1) * 5 + this.nivel;
    const poseidos = new Set([...this.inv.bolsa, ...Object.values(this.inv.eq).filter(Boolean)]);
    const mezc = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    const items = [];
    const add = (t, id) => items.push({ t, id });
    mezc(BOTIN_ARMADURA.filter(([id, min]) => min <= score && !poseidos.has(id)).map(([id]) => id)).slice(0, 2).forEach((id) => add("obj", id));
    mezc(BOTIN_PODER.filter((id) => !poseidos.has(id))).slice(0, 2).forEach((id) => add("obj", id));
    add("obj", "botiquin");
    if (Math.random() < 0.5) add("obj", "botiquin");
    const disp = Object.keys(ARMAS).filter((id) => id !== "pistola" && ARMAS[id].minimo <= score);
    const nuevas = disp.filter((id) => this.inv.armas[id] === undefined);
    if (nuevas.length && Math.random() < 0.8) add("arma", elegir(nuevas));
    else if (disp.length) add("arma", elegir(disp));
    add("mun", "mun");
    return items;
  }

  infoItem(it) {
    if (it.t === "obj") { const o = OBJETOS[it.id]; return { nombre: o.nombre, desc: o.desc, icono: iconoObj(it.id) }; }
    if (it.t === "arma") {
      const a = ARMAS[it.id], tiene = this.inv.armas[it.id] !== undefined;
      return { nombre: tiene ? `Munición: ${a.nombre}` : a.nombre, desc: `Daño ${a.dano}${a.perdigones > 1 ? " x" + a.perdigones : ""} · ${a.balas} balas`, icono: icono(it.id) };
    }
    return { nombre: "Munición", desc: "Recarga todas tus armas", icono: icono("municion") };
  }

  abrirCofre(cofre, nuevo = false) {
    if (nuevo) {
      cofre.abierto = true;
      cofre.contenido = this.generarContenido();
      const p = cofre.grupo.position;
      this.chispas(new THREE.Vector3(p.x, 1.2, p.z), 0xfacc15, 14, 5);
    }
    this.cofreActivo = cofre;
    this.renderCofre();
  }

  renderCofre(aviso = "") {
    const c = this.cofreActivo;
    if (!c || !c.contenido.length) {
      this.cofreActivo = null;
      this.cerrarModal(true);
      this.mensaje("El cofre quedó vacío");
      return;
    }
    const cartas = c.contenido.map((it, i) => {
      const f = this.infoItem(it);
      return `<button class="j-carta" data-a="tomar" data-v="${i}">${f.icono}<b>${f.nombre}</b><small>${f.desc}</small></button>`;
    }).join("");
    this.abrirModal(`
      <h2>Cofre</h2><p>Elige qué llevarte. Lo que dejes queda en el cofre.</p>
      <div class="j-botin">${cartas}</div>
      <p class="j-aviso">${aviso}</p>
      <button data-a="tomartodo">Tomar todo</button> <button data-a="cerrar">Cerrar</button>`, "cofre");
  }

  aplicarItem(it) {
    if (it.t === "obj") {
      if (this.inv.bolsa.length >= CAP_MOCHILA) return false;
      this.inv.bolsa.push(it.id);
    } else if (it.t === "arma") {
      const a = ARMAS[it.id];
      const nueva = this.inv.armas[it.id] === undefined;
      this.inv.armas[it.id] = (this.inv.armas[it.id] ?? 0) + a.balas;
      if (nueva) { this.armaActual = it.id; this.crearArmaVista(); }
    } else {
      for (const id of Object.keys(this.inv.armas)) if (id !== "pistola") this.inv.armas[id] += Math.ceil(ARMAS[id].balas / 3);
    }
    return true;
  }

  tomar(i) {
    const c = this.cofreActivo;
    const it = c?.contenido[i];
    if (!it) return;
    if (!this.aplicarItem(it)) return this.renderCofre("Tu mochila está llena");
    c.contenido.splice(i, 1);
    this.guardar();
    this.actualizarHud();
    this.renderCofre();
  }

  tomarTodo() {
    const c = this.cofreActivo;
    if (!c) return;
    let lleno = false;
    for (let i = 0; i < c.contenido.length;) {
      if (this.aplicarItem(c.contenido[i])) c.contenido.splice(i, 1);
      else { lleno = true; i++; }
    }
    this.guardar();
    this.actualizarHud();
    this.renderCofre(lleno ? "Tu mochila está llena: algunos objetos se quedaron" : "");
  }

  /* Cofres y puertas: cada apertura genera una pregunta nueva */
  abrirProblema(destino, aviso = "") {
    const q = generarProblema(this.mapa, this.nivel);
    this.problema = { ...q, destino };
    this.abrirModal(`
      <span class="etiqueta">${destino.puerta ? "PUERTA SELLADA" : "COFRE"} · ${q.tema}</span>
      <p class="j-enunciado">${q.texto}</p>
      <form><input autocomplete="off" placeholder="Decimal o fracción"><button>Responder</button></form>
      <p class="j-aviso">${aviso}</p>
      <button data-a="verform">Consultar formulario</button> <button data-a="cerrar">Salir</button>`, "problema");
    setTimeout(() => this.$(".j-caja input")?.focus(), 30);
  }

  responder(texto) {
    const [a, b] = texto.trim().replace(/,/g, ".").split("/");
    const v = b === undefined ? Number(a) : Number(a) / Number(b);
    if (!a || !Number.isFinite(v)) return;
    const { r, destino } = this.problema;
    if (Math.abs(v - r) > 0.006) return this.abrirProblema(destino, "Incorrecto. Aquí tienes otro problema.");
    if (destino.puerta) {
      this.cerrarModal(true);
      this.scene.remove(destino.puerta.mesh);
      this.puertas.delete(`${destino.puerta.x},${destino.puerta.z}`);
      this.mensaje("Puerta abierta");
    } else {
      this.cerrarModal(false);
      this.abrirCofre(destino.cofre, true);
    }
  }

  interactuar() {
    const frente = (x, z, dist) => {
      const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz);
      return d < dist && (-Math.sin(this.yaw) * dx - Math.cos(this.yaw) * dz) / d > 0.4;
    };
    const cofre = this.cofres.find((c) => frente(c.grupo.position.x, c.grupo.position.z, 3));
    if (cofre) {
      if (!cofre.abierto) return this.abrirProblema({ cofre });
      if (cofre.contenido.length) return this.abrirCofre(cofre);
      return this.mensaje("Este cofre está vacío");
    }
    for (const puerta of this.puertas.values())
      if (frente(puerta.x * TAM, puerta.z * TAM, 3.8)) return this.abrirProblema({ puerta });
    this.mensaje("No hay nada que abrir aquí");
  }

  /* ---------- Física ---------- */
  celda(x, z) { return `${Math.round(x / TAM)},${Math.round(z / TAM)}`; }

  solido(x, z) {
    return this.g[Math.round(z / TAM)]?.[Math.round(x / TAM)] !== 0 || this.puertas.has(this.celda(x, z));
  }

  suelo(x, z) {
    const p = this.peligros.get(this.celda(x, z));
    if (!p) return 0;
    const d = Math.abs(p.ejeX ? x - p.x * TAM : z - p.z * TAM);
    if (d > p.ancho / 2) return 0;
    return p.tipo === "lava" ? -2 : 1;
  }

  libre(x, z, radio) {
    for (const a of [-radio, radio]) for (const b of [-radio, radio]) if (this.solido(x + a, z + b)) return false;
    return true;
  }

  ve(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    for (let t = 1; t < d; t += 0.8) if (this.solido(a.x + ((b.x - a.x) * t) / d, a.z + ((b.z - a.z) * t) / d)) return false;
    return true;
  }

  distanciaLibre(o, d, max) {
    for (let t = 0.5; t < max; t += 0.5) if (this.solido(o.x + d.x * t, o.z + d.z * t)) return t;
    return max;
  }

  mover(dt) {
    const t = this.teclas;
    const av = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0);
    const lat = (t.KeyD ? 1 : 0) - (t.KeyA ? 1 : 0);
    this.caminando = !!(av || lat);
    this.yaw += ((t.ArrowLeft ? 1 : 0) - (t.ArrowRight ? 1 : 0)) * 2.5 * dt;
    const vel = (this.tiene("veloz") ? 7.8 : 6) * (this.cubriendo ? 0.5 : 1) * dt / (Math.hypot(av, lat) || 1);
    const dx = (-Math.sin(this.yaw) * av + Math.cos(this.yaw) * lat) * vel;
    const dz = (-Math.cos(this.yaw) * av - Math.sin(this.yaw) * lat) * vel;
    const puede = (x, z) => this.libre(x, z, 0.45) && this.suelo(x, z) <= this.pos.y + 0.2 &&
      !this.cofres.some((c) => Math.hypot(x - c.grupo.position.x, z - c.grupo.position.z) < 1.1);
    if (puede(this.pos.x + dx, this.pos.z)) this.pos.x += dx;
    if (puede(this.pos.x, this.pos.z + dz)) this.pos.z += dz;

    const piso = this.suelo(this.pos.x, this.pos.z);
    if (t.Space && this.pos.y <= piso + 0.01) this.velY = this.tiene("salto") ? 9.6 : 8;
    this.velY -= 22 * dt;
    this.pos.y += this.velY * dt;
    if (this.pos.y <= piso) {
      this.pos.y = piso;
      this.velY = 0;
    }
    if (this.pos.y < -1.2) {
      this.pos.copy(this.seguro);
      this.velY = 0;
      this.herir(3, true);
      this.mensaje("Caíste en la lava");
    } else if (this.pos.y === 0 && !this.peligros.has(this.celda(this.pos.x, this.pos.z))) this.seguro.copy(this.pos);
  }

  /* ---------- Combate y efectos ---------- */
  chispas(pos, color, n = 6, vel = 4) {
    for (let i = 0; i < n; i++) {
      if (this.particulas.length > 150) return;
      const m = this.tomar(color);
      if (!m) return;
      m.position.copy(pos);
      m.scale.setScalar(0.16);
      this.particulas.push({
        m,
        v: new THREE.Vector3((Math.random() - 0.5) * vel, Math.random() * vel * 0.8 + 1, (Math.random() - 0.5) * vel),
        vida: 0.5 + Math.random() * 0.3,
      });
    }
  }

  actualizarParticulas(dt) {
    for (let i = this.particulas.length - 1; i >= 0; i--) {
      const p = this.particulas[i];
      p.vida -= dt;
      p.v.y -= 12 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.scale.setScalar(Math.max(0.01, p.vida * 0.3));
      if (p.vida <= 0 || p.m.position.y < 0) {
        this.soltar(p.m);
        this.particulas.splice(i, 1);
      }
    }
    for (let i = this.trazas.length - 1; i >= 0; i--) {
      const t = this.trazas[i];
      t.vida -= dt;
      if (t.vida <= 0) {
        this.soltar(t.m);
        this.trazas.splice(i, 1);
      }
    }
  }

  trazador(desde, hasta, color) {
    const m = this.tomar(color);
    if (!m) return;
    const largo = desde.distanceTo(hasta);
    m.position.copy(desde).lerp(hasta, 0.5);
    m.scale.set(0.04, 0.04, largo);
    m.lookAt(hasta);
    this.trazas.push({ m, vida: 0.07 });
  }

  herir(dano, directo = false) {
    if (this.terminado) return;
    if (!directo) {
      dano *= 1 - Math.min(0.65, this.armadura() * 0.035);
      if (this.tiene("escudo")) dano *= 0.85;
      if (this.cubriendo) dano *= 0.3;
    }
    this.vida = Math.max(0, this.vida - Math.max(0.5, Math.round(dano * 2) / 2));
    this.golpeOp = 0.6;
    this.actualizarHud();
    if (this.vida <= 0) {
      this.terminado = true;
      this.abrirModal(`<h2>Has caído</h2><button data-a="reintentar">Reintentar</button> <button data-a="salir">Niveles</button>`, "fin");
    }
  }

  danar(e, dano) {
    if (e.vida <= 0) return;
    e.vida -= dano;
    e.alerta = true;
    e.flash = 0.1;
    const p = e.g.position;
    this.chispas(new THREE.Vector3(p.x, p.y + (e.esJefe ? 3.5 : 1.4), p.z), e.color, e.esJefe ? 6 : 4);
    this.actualizarBarra(e);
    if (e.esJefe) this.actualizarJefeHud();
    if (e.vida <= 0) this.eliminar(e);
  }

  eliminar(e) {
    const p = e.g.position;
    this.chispas(new THREE.Vector3(p.x, p.y + (e.esJefe ? 3.5 : 1.2), p.z), e.color, e.esJefe ? 24 : 12, e.esJefe ? 9 : 6);
    this.scene.remove(e.g);
    e.g.traverse((o) => o.geometry?.dispose());
    if (e.barra) this.scene.remove(e.barra);
    if (e.anillo) this.scene.remove(e.anillo);
    this.enemigos = this.enemigos.filter((o) => o !== e);
    if (e.esJefe) {
      this.actualizarJefeHud();
      this.completar();
    }
  }

  lanzar(origen, dir, vel, color, tam, dano, enemigo, splash = 0, cohete = false) {
    const m = this.tomar(color);
    if (!m) return;
    m.position.copy(origen);
    m.scale.setScalar(tam);
    this.balas.push({ m, v: dir.clone().multiplyScalar(vel), dano, enemigo, vida: 3, splash, cohete, color });
  }

  disparar() {
    const id = this.armaActual, a = ARMAS[id];
    if (this.espera > 0 || this.cubriendo) return;
    if (id !== "pistola") {
      if (this.inv.armas[id] <= 0) { this.espera = 0.3; return this.mensaje("Sin munición, cambia de arma"); }
      this.inv.armas[id]--;
      this.actualizarMunicion();
    }
    this.espera = a.espera * (this.tiene("recarga") ? 0.75 : 1);
    const mul = this.tiene("fuerza") ? 1.25 : 1;
    this.armaVista.position.z = -0.4;
    this.destello.intensity = 30;
    this.fogonazo.visible = true;
    this.tFogonazo = 0.05;
    this.retroceso = Math.min(0.08, 0.012 + a.dano * 0.0008);
    const dir = this.camera.getWorldDirection(new THREE.Vector3());
    const origen = this.camera.position.clone();
    const derecha = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const boca = origen.clone().addScaledVector(dir, 0.9).addScaledVector(derecha, 0.28).add(new THREE.Vector3(0, -0.22, 0));

    if (a.proyectil) {
      this.lanzar(origen.clone().addScaledVector(dir, 1), dir, a.vel, a.color, a.tam, a.dano * mul, false, a.splash, id === "cohete");
      return;
    }
    for (let i = 0; i < a.perdigones; i++) {
      const d = dir.clone().add(new THREE.Vector3((Math.random() - 0.5) * a.abre * 2, (Math.random() - 0.5) * a.abre * 2, (Math.random() - 0.5) * a.abre * 2)).normalize();
      const rayo = new THREE.Raycaster(origen, d, 0, 45);
      const lim = this.distanciaLibre(origen, d, 45);
      let mejor = null, dist = Infinity;
      for (const e of this.enemigos) {
        this.esfera.center.set(e.g.position.x, e.g.position.y + e.altura / 2, e.g.position.z);
        this.esfera.radius = e.altura * 0.6 + e.radio;
        if (!rayo.ray.intersectsSphere(this.esfera)) continue;
        const h = rayo.intersectObject(e.g, true)[0];
        if (h && h.distance < dist) { mejor = e; dist = h.distance; }
      }
      const impacto = mejor && dist < lim;
      if (impacto) this.danar(mejor, a.dano * mul);
      if (i < 3) this.trazador(boca, origen.clone().addScaledVector(d, impacto ? dist : lim), a.traza);
      if (!impacto && lim < 45) this.chispas(origen.clone().addScaledVector(d, lim - 0.2), 0xd6d3d1, 2, 2);
    }
  }

  animarEnemigo(e, dt) {
    const t = this.reloj + e.fase;
    const ritmo = e.esJefe ? 5 : 9;
    const mov = e.moviendo ? Math.sin(t * ritmo) : 0;
    e.piernas[0].rotation.x = mov * 0.8;
    e.piernas[1].rotation.x = -mov * 0.8;
    if (e.golpeAnim > 0) {
      e.golpeAnim -= dt;
      const k = Math.max(0, e.golpeAnim / 0.35);
      e.brazos.forEach((b) => (b.rotation.x = -2.2 * k));
    } else {
      e.brazos[0].rotation.x = -mov * 0.7;
      e.brazos[1].rotation.x = mov * 0.7;
    }
    e.cuerpo.position.y = e.baseY + (e.moviendo ? Math.abs(Math.sin(t * ritmo)) * (e.esJefe ? 0.15 : 0.1) : Math.sin(t * 2) * 0.03);
    if (e.mecha) e.mecha.scale.setScalar(e.mechaT > 0 ? 1.3 + Math.sin(this.reloj * 40) * 0.6 : 1);
    if (e.flash > 0) e.flash -= dt;
    const flasheando = e.flash > 0;
    if (flasheando !== !!e.flasheando) {
      e.flasheando = flasheando;
      e.mats.forEach((m) => m.emissive.setHex(flasheando ? 0x888888 : m.userData.base));
    }
    if (e.barra?.visible) {
      e.barra.position.set(e.g.position.x, e.altura + 0.5, e.g.position.z);
      e.barra.lookAt(this.camera.position);
    }
  }

  paso(e, ux, uz, v) {
    const p = e.g.position;
    const nx = p.x + ux * v, nz = p.z + uz * v;
    const ok = (x, z) => this.libre(x, z, 0.5) && !this.peligros.has(this.celda(x, z));
    if (ok(nx, p.z)) p.x = nx;
    if (ok(p.x, nz)) p.z = nz;
    e.moviendo = true;
  }

  saltar(e, dt) {
    const p = e.g.position;
    e.saltoT -= dt;
    const nx = p.x + e.vx * dt, nz = p.z + e.vz * dt;
    if (this.libre(nx, nz, 0.5)) { p.x = nx; p.z = nz; }
    const k = 1 - Math.max(0, e.saltoT) / 0.75;
    p.y = Math.sin(k * Math.PI) * 2.6;
    if (e.saltoT <= 0) {
      p.y = 0;
      if (Math.hypot(this.pos.x - p.x, this.pos.z - p.z) < 2.2 && this.pos.y < 1.8) this.herir(e.dano * 1.6);
      this.chispas(new THREE.Vector3(p.x, 0.3, p.z), 0xd6d3d1, 6, 3);
    }
  }

  explotar(e) {
    const p = e.g.position;
    e.vida = 0;
    this.chispas(new THREE.Vector3(p.x, 1, p.z), 0xff6a00, 22, 9);
    this.chispas(new THREE.Vector3(p.x, 1, p.z), 0xfde047, 10, 7);
    if (Math.hypot(this.pos.x - p.x, this.pos.z - p.z) < 4.5) this.herir(e.dano * 3);
    this.retroceso = 0.06;
    this.eliminar(e);
  }

  invocar(e, n) {
    const p = e.g.position;
    let hechos = 0, intentos = 0;
    while (hechos < n && intentos < 40) {
      intentos++;
      const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 3;
      const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (!this.libre(x, z, 0.8)) continue;
      const s = this.crearEnemigo(x, z, elegir(["normal", "rapido", this.mapa >= 2 ? "tirador" : "normal"]));
      s.alerta = true;
      this.chispas(new THREE.Vector3(x, 1, z), e.color, 8);
      hechos++;
    }
    this.mensaje("¡El jefe invoca refuerzos!");
  }

  iaJefe(e, dt, dx, dz, d) {
    const p = e.g.position;
    const ratio = e.vida / e.vidaMax;
    const furia = ratio < 0.5;
    const ux = dx / d, uz = dz / d;
    e.golpe -= dt;
    if (!e.inv1 && ratio < 0.66) { e.inv1 = true; this.invocar(e, 2); }
    if (!e.inv2 && ratio < 0.33) { e.inv2 = true; this.invocar(e, 3); }

    if (e.carga > 0) {
      e.carga -= dt;
      const v = 15 * dt;
      const nx = p.x + e.cx * v, nz = p.z + e.cz * v;
      if (this.libre(nx, p.z, 1.8)) p.x = nx; else e.carga = 0;
      if (this.libre(p.x, nz, 1.8)) p.z = nz; else e.carga = 0;
      e.moviendo = true;
      if (d < 3.8 && !e.golpeoCarga) { e.golpeoCarga = true; this.herir(4 + this.mapa); e.golpeAnim = 0.35; }
      if (e.carga <= 0) e.espera = 1.2;
      return;
    }
    if (e.aviso > 0) {
      e.aviso -= dt;
      const k = 1 - Math.max(0, e.aviso) / 0.9;
      e.anillo.visible = true;
      e.anillo.position.set(p.x, 0.15, p.z);
      e.anillo.scale.set(1 + k * 9, 1, 1 + k * 9);
      e.anillo.material.opacity = 0.75 - k * 0.4;
      if (e.aviso <= 0) {
        e.anillo.visible = false;
        this.chispas(new THREE.Vector3(p.x, 0.5, p.z), 0xffd166, 18, 9);
        if (d < 10 && this.pos.y < 1.2) this.herir(3 + this.mapa);
        this.retroceso = 0.07;
        e.espera = furia ? 1.3 : 2;
      }
      return;
    }

    if (d > 4) {
      const v = (furia ? 3.0 : 2.0) * dt;
      const nx = p.x + ux * v, nz = p.z + uz * v;
      if (this.libre(nx, p.z, 1.8)) p.x = nx;
      if (this.libre(p.x, nz, 1.8)) p.z = nz;
      e.moviendo = true;
    } else if (e.golpe <= 0) {
      this.herir(3 + this.mapa * 1.2);
      e.golpe = 1.4;
      e.golpeAnim = 0.35;
    }

    if (e.espera <= 0) {
      if (d < 6) {
        e.aviso = 0.9;
        e.golpeAnim = 0.5;
      } else if (Math.random() < 0.45 && this.ve(p, this.pos)) {
        e.carga = 0.9;
        e.cx = ux;
        e.cz = uz;
        e.golpeoCarga = false;
      } else {
        e.espera = furia ? 1.4 : 2.3;
        e.golpeAnim = 0.35;
        const origen = new THREE.Vector3(p.x, 3, p.z);
        const base = new THREE.Vector3(this.pos.x, this.pos.y + 1.2, this.pos.z).sub(origen).normalize();
        const angulos = furia ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.18, 0, 0.18];
        for (const giro of angulos)
          this.lanzar(origen, base.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), giro), 10 + this.mapa, 0xff6a00, 0.8, 2 + this.mapa * 0.7, true);
      }
    }
  }

  actualizarEnemigos(dt) {
    for (const e of [...this.enemigos]) {
      if (e.vida <= 0) continue;
      this.animarEnemigo(e, dt);
      e.moviendo = false;
      const p = e.g.position;
      const dx = this.pos.x - p.x, dz = this.pos.z - p.z, d = Math.hypot(dx, dz) || 1;
      if (!e.alerta && d < 16 && this.ve(p, this.pos)) e.alerta = true;
      if (!e.alerta) continue;
      if (e.saltoT > 0) { this.saltar(e, dt); continue; }
      e.g.rotation.y = Math.atan2(dx, dz);
      e.espera -= dt;
      if (e.esJefe) { this.iaJefe(e, dt, dx, dz, d); continue; }
      const ux = dx / d, uz = dz / d;
      const melee = () => {
        if (d <= 1.6 && e.espera <= 0 && this.pos.y < 1.8) {
          this.herir(e.dano);
          e.espera = 1.2;
          e.golpeAnim = 0.35;
        }
      };
      switch (e.tipo) {
        case "tirador": {
          const ve = this.ve(p, this.pos);
          if (d > 10 || !ve) this.paso(e, ux, uz, e.vel * dt);
          else if (d < 6) this.paso(e, -ux, -uz, e.vel * dt);
          if (e.espera <= 0 && d < 18 && ve) {
            e.espera = 1.8 + Math.random() * 0.6;
            e.golpeAnim = 0.35;
            const o = new THREE.Vector3(p.x, 1.6, p.z);
            const dir = new THREE.Vector3(this.pos.x - p.x, this.pos.y + 1.2 - 1.6, this.pos.z - p.z).normalize();
            this.lanzar(o, dir, 13, 0xfde047, 0.3, e.dano, true);
          }
          break;
        }
        case "explosivo": {
          if (e.mechaT > 0) {
            e.mechaT -= dt;
            e.flash = Math.sin(this.reloj * 35) > 0 ? 0.05 : 0;
            if (e.mechaT <= 0) this.explotar(e);
          } else if (d > 2.2) this.paso(e, ux, uz, e.vel * dt);
          else e.mechaT = 0.7;
          break;
        }
        case "curandero": {
          if (d < 7) this.paso(e, -ux, -uz, e.vel * dt);
          else if (d > 12) this.paso(e, ux, uz, e.vel * dt);
          e.curaT -= dt;
          if (e.curaT <= 0) {
            e.curaT = 3.5;
            let curo = false;
            for (const o of this.enemigos) {
              if (o === e || o.esJefe || o.vida >= o.vidaMax || Math.hypot(o.g.position.x - p.x, o.g.position.z - p.z) > 10) continue;
              o.vida = Math.min(o.vidaMax, o.vida + o.vidaMax * 0.3);
              this.actualizarBarra(o);
              this.chispas(new THREE.Vector3(o.g.position.x, 1.8, o.g.position.z), 0x4ade80, 5, 2);
              curo = true;
            }
            if (curo) e.golpeAnim = 0.35;
          }
          melee();
          break;
        }
        case "saltarin": {
          e.saltoCd -= dt;
          if (d > 1.6) this.paso(e, ux, uz, e.vel * dt);
          if (e.saltoCd <= 0 && d > 3.5 && d < 11 && this.ve(p, this.pos)) {
            e.saltoCd = 3 + Math.random() * 1.5;
            e.saltoT = 0.75;
            const f = Math.min(1, (d - 1.2) / d);
            e.vx = (dx / 0.75) * f;
            e.vz = (dz / 0.75) * f;
            e.golpeAnim = 0.5;
          } else melee();
          break;
        }
        default: {
          if (d > 1.6) this.paso(e, ux, uz, e.vel * dt);
          else melee();
        }
      }
    }

    for (let i = this.balas.length - 1; i >= 0; i--) {
      const b = this.balas[i];
      b.m.position.addScaledVector(b.v, dt);
      b.vida -= dt;
      const p = b.m.position;
      if (b.cohete && Math.random() < 0.6) this.chispas(p, 0xfdba74, 1, 1);
      let fin = b.vida <= 0 || p.y < 0 || (p.y < 4.5 && this.solido(p.x, p.z));
      if (b.enemigo) {
        if (Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 0.9 && Math.abs(p.y - this.pos.y - 1.2) < 1.2) { this.herir(b.dano); fin = true; }
      } else if (this.enemigos.some((e) => Math.hypot(p.x - e.g.position.x, p.z - e.g.position.z) < e.radio + 0.3 && p.y < e.altura + e.g.position.y)) {
        fin = true;
      }
      if (fin) {
        this.chispas(p.clone(), b.enemigo ? 0xff6a00 : b.color, b.splash > 3 ? 16 : 6, b.splash > 3 ? 8 : 3);
        this.soltar(b.m);
        this.balas.splice(i, 1);
        if (!b.enemigo && b.splash) {
          if (b.splash > 3) this.retroceso = 0.05;
          for (const e of [...this.enemigos]) {
            const dist = Math.hypot(p.x - e.g.position.x, p.z - e.g.position.z);
            if (dist < e.radio + b.splash) this.danar(e, b.dano * (1 - (dist / (e.radio + b.splash)) * 0.5));
          }
        }
      }
    }
  }

  async completar() {
    if (this.terminado) return;
    this.terminado = true;
    this.guardar();
    const botones = this.nivel < 5 ? `<button data-a="siguiente">Siguiente nivel</button> ` : "";
    this.abrirModal(`<h2>${this.nivel < 5 ? "Nivel completado" : "Mapa completado"}</h2><p class="j-aviso">Guardando...</p>${botones}<button data-a="salir">Niveles</button>`, "fin");
    let texto = "Progreso guardado";
    try { await this.onProgreso({ mapaId: this.mapa, nivelCompletado: this.nivel }); }
    catch { texto = "No se pudo guardar en la nube"; }
    const aviso = this.$(".j-aviso");
    if (aviso) aviso.textContent = texto;
  }

  cambiarArma(paso) {
    const lista = Object.keys(ARMAS).filter((a) => this.inv.armas[a] !== undefined);
    this.armaActual = lista[(lista.indexOf(this.armaActual) + paso + lista.length) % lista.length];
    this.crearArmaVista();
    this.actualizarHud();
  }

  /* ---------- Controles ---------- */
  escuchar(objetivo, tipo, fn, opciones) {
    objetivo.addEventListener(tipo, fn, opciones);
    this.limpiezas.push(() => objetivo.removeEventListener(tipo, fn, opciones));
  }

  eventos() {
    const lienzo = this.renderer.domElement;
    this.escuchar(window, "resize", () => this.ajustar());
    this.escuchar(window, "keydown", (e) => {
      const escribiendo = e.target.tagName === "INPUT";
      if (this.modal) {
        if (!escribiendo && ((e.code === "KeyF" && this.modal === "inventario") || (e.code === "KeyH" && this.modal === "formulario"))) {
          if (this.volverA) { const d = this.volverA; this.volverA = null; this.abrirProblema(d); }
          else this.cerrarModal(true);
        }
        return;
      }
      if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
      this.teclas[e.code] = true;
      if (e.repeat) return;
      if (e.code === "KeyE") { e.preventDefault(); this.interactuar(); }
      if (e.code === "KeyF") this.abrirInventario();
      if (e.code === "KeyH") this.abrirFormulario();
      if (/^Digit[1-7]$/.test(e.code)) {
        const id = Object.keys(ARMAS)[Number(e.code.slice(5)) - 1];
        if (this.inv.armas[id] !== undefined && id !== this.armaActual) {
          this.armaActual = id;
          this.crearArmaVista();
          this.actualizarHud();
        }
      }
    });
    this.escuchar(window, "keyup", (e) => (this.teclas[e.code] = false));
    this.escuchar(window, "mousemove", (e) => {
      if (document.pointerLockElement !== lienzo) return;
      this.yaw -= e.movementX * 0.0025;
      this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch - e.movementY * 0.0025));
    });
    this.escuchar(lienzo, "mousedown", (e) => {
      if (document.pointerLockElement !== lienzo) return this.capturarRaton();
      if (e.button === 0) { this.disparando = true; this.disparar(); }
      if (e.button === 2) this.cubriendo = true;
    });
    this.escuchar(window, "mouseup", (e) => {
      if (e.button === 0) this.disparando = false;
      if (e.button === 2) this.cubriendo = false;
    });
    this.escuchar(this.raiz, "contextmenu", (e) => e.preventDefault());
    this.escuchar(lienzo, "wheel", (e) => { e.preventDefault(); this.cambiarArma(Math.sign(e.deltaY)); }, { passive: false });
    this.escuchar(this.raiz, "submit", (e) => {
      e.preventDefault();
      this.responder(e.target.querySelector("input").value);
    });
    this.escuchar(this.raiz, "click", (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      b.blur();
      const { a, v } = b.dataset;
      if (a === "salir") return this.onSalir();
      if (a === "cerrar") {
        if (this.volverA) { const d = this.volverA; this.volverA = null; return this.abrirProblema(d); }
        this.cofreActivo = null;
        return this.cerrarModal(true);
      }
      if (a === "reintentar") return this.cargarNivel(this.nivel);
      if (a === "siguiente") return this.cargarNivel(this.nivel + 1);
      if (this.terminado) return;
      if (a === "form") return this.abrirFormulario();
      if (a === "verform") { this.volverA = this.problema.destino; return this.abrirFormulario(); }
      if (a === "inv") return this.abrirInventario();
      if (a === "tomar") return this.tomar(Number(v));
      if (a === "tomartodo") return this.tomarTodo();
      if (a === "equipar") this.equipar(Number(v));
      if (a === "quitar" && this.inv.bolsa.length < CAP_MOCHILA) {
        this.inv.bolsa.push(this.inv.eq[v]);
        this.inv.eq[v] = null;
      }
      if (a === "arma") { this.armaActual = v; this.crearArmaVista(); }
      this.vida = Math.min(this.vida, this.vidaMax());
      this.guardar();
      this.actualizarHud();
      this.abrirInventario();
    });
  }

  loop() {
    if (this.destruido) return;
    this.cuadro = requestAnimationFrame(() => this.loop());
    const ahora = performance.now();
    const dt = Math.min(0.04, (ahora - this.anterior) / 1000);
    this.anterior = ahora;
    this.reloj += dt;
    const bloqueado = document.pointerLockElement === this.renderer.domElement;
    const ocultaPausa = bloqueado || !!this.modal;
    if (ocultaPausa !== this._pausaOculta) {
      this._pausaOculta = ocultaPausa;
      this.elPausa.classList.toggle("oculto", ocultaPausa);
    }

    if (bloqueado && !this.modal && !this.terminado) {
      this.tiempo += dt;
      this.espera -= dt;
      if (this.tMsg > 0 && (this.tMsg -= dt) <= 0) this.elMsg.textContent = "";
      this.mover(dt);
      if (this.disparando && ARMAS[this.armaActual].auto) this.disparar();
      this.actualizarEnemigos(dt);
      if (this.tiene("regen") && this.vida < this.vidaMax()) {
        this.regenT += dt;
        if (this.regenT >= 4) { this.regenT = 0; this.vida = Math.min(this.vidaMax(), this.vida + 1); this.actualizarHud(); }
      }
      if (this.meta && Math.hypot(this.pos.x - this.meta.position.x, this.pos.z - this.meta.position.z) < 1.4) this.completar();
    } else this.caminando = false;

    /* Efectos que siguen animándose siempre */
    for (const f of this.ambiente) f(dt);
    this.actualizarParticulas(dt);
    for (const a of this.antorchas) {
      a.luz.intensity = a.base * (0.78 + 0.22 * Math.sin(this.reloj * 11 + a.fase) + 0.1 * Math.sin(this.reloj * 23 + a.fase * 2));
      a.llama.scale.y = 0.9 + 0.25 * Math.sin(this.reloj * 14 + a.fase);
    }
    for (const c of this.cofres) {
      if (c.abierto) c.tapa.rotation.x += (-1.25 - c.tapa.rotation.x) * Math.min(1, dt * 9);
    }
    if (this.meta) this.meta.rotation.y = Math.sin(this.reloj * 1.5) * 0.15;

    /* Cámara, arma y luces */
    this.retroceso *= Math.max(0, 1 - dt * 12);
    this.camera.position.set(this.pos.x, this.pos.y + 1.7 + (this.caminando ? Math.sin(this.reloj * 10) * 0.03 : 0), this.pos.z);
    this.camera.rotation.set(this.pitch + this.retroceso, this.yaw, 0);
    const fovObj = ARMAS[this.armaActual].zoom ? 50 : 72;
    if (Math.abs(this.camera.fov - fovObj) > 0.05) {
      this.camera.fov += (fovObj - this.camera.fov) * Math.min(1, dt * 10);
      this.camera.updateProjectionMatrix();
    }
    this.linterna.position.copy(this.camera.position);
    this.sol.position.set(this.pos.x + 10, 30, this.pos.z + 7);
    this.sol.target.position.set(this.pos.x, 0, this.pos.z);
    this.escudo.visible = this.cubriendo;
    this.armaVista.position.z += (-0.5 - this.armaVista.position.z) * 0.2;
    this.armaVista.position.y = -0.3 + (this.caminando ? Math.sin(this.reloj * 10) * 0.015 : 0);
    this.destello.intensity *= Math.max(0, 1 - dt * 25);
    if (this.tFogonazo > 0 && (this.tFogonazo -= dt) <= 0) this.fogonazo.visible = false;
    if (this.golpeOp > 0) {
      this.golpeOp = Math.max(0, this.golpeOp - dt * 1.5);
      this.elGolpe.style.opacity = this.golpeOp;
    }
    this.renderer.render(this.scene, this.camera);
  }

  destruir() {
    this.destruido = true;
    cancelAnimationFrame(this.cuadro);
    this.limpiezas.forEach((f) => f());
    if (document.pointerLockElement) document.exitPointerLock();
    this.liberarEscena();
    this.renderer.dispose();
    this.raiz.innerHTML = "";
  }
}