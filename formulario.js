/* ===== AYUDANTES ===== */
const T = (cab, filas) =>
  `<div class="tabla-wrap"><table class="tabla-mate"><thead><tr>${cab.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
  <tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

export const M = (m, nombre = "", aum = false) =>
  `<span class="mx-linea">${nombre ? `<b>${nombre}</b>` : ""}<span class="mx" style="grid-template-columns:repeat(${m[0].length},auto)">${m
    .map((f) => f.map((v, j) => `<i class="${aum && j === f.length - 1 ? "sep" : ""}">${v}</i>`).join(""))
    .join("")}</span></span>`;

const S = (titulo, cuerpo) => `<details class="f-card" open><summary>${titulo}</summary>${cuerpo}</details>`;
const P = (pasos) => `<ol class="f-pasos">${pasos.map((p) => `<li>${p}</li>`).join("")}</ol>`;
const F = (t) => `<div class="f-formula">${t}</div>`;
const E = (t) => `<h4 class="f-ejemplo">${t}</h4>`;
const n4 = (v) => Number(v.toFixed(4));

/* Marcas de ejes en números redondos para que cada punto caiga en su valor exacto */
function pasoBonito(rango, objetivo = 8) {
  const crudo = rango / objetivo;
  const mag = Math.pow(10, Math.floor(Math.log10(crudo)));
  const f = crudo / mag;
  const m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return m * mag;
}
function marcasBonitas(min, max, objetivo = 8) {
  const paso = pasoBonito(max - min, objetivo);
  const marcas = [];
  for (let i = Math.ceil(min / paso - 1e-9); i * paso <= max + 1e-9; i++) marcas.push(Number((i * paso).toFixed(8)));
  return marcas;
}

/* Gráfica en SVG */
let idGrafica = 0;
function G({ x, y, curvas = [], rectas = [], region = null, puntos = [] }) {
  const W = 560, H = 320, m = 40;
  const px = (v) => m + ((v - x[0]) / (x[1] - x[0])) * (W - 2 * m);
  const py = (v) => H - m - ((v - y[0]) / (y[1] - y[0])) * (H - 2 * m);
  const id = `clip${idGrafica++}`;
  let s = `<svg class="f-grafica" viewBox="0 0 ${W} ${H}"><defs><clipPath id="${id}"><rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}"/></clipPath></defs>`;

  for (const vx of marcasBonitas(x[0], x[1], 8)) {
    s += `<path d="M${px(vx)} ${m}V${H - m}" stroke="#e5d5c5" fill="none"/>
      <path d="M${px(vx)} ${H - m}v5" stroke="#2d1b5a" fill="none"/>
      <text x="${px(vx)}" y="${H - m + 18}" text-anchor="middle">${vx}</text>`;
  }
  for (const vy of marcasBonitas(y[0], y[1], 6)) {
    s += `<path d="M${m} ${py(vy)}H${W - m}" stroke="#e5d5c5" fill="none"/>
      <path d="M${m - 5} ${py(vy)}h5" stroke="#2d1b5a" fill="none"/>
      <text x="${m - 8}" y="${py(vy) + 4}" text-anchor="end">${vy}</text>`;
  }
  s += `<path d="M${m} ${m}V${H - m}H${W - m}" stroke="#2d1b5a" stroke-width="1.5" fill="none"/>`;
  if (y[0] <= 0 && y[1] >= 0) s += `<path d="M${m} ${py(0)}H${W - m}" stroke="#2d1b5a" stroke-width="2"/>`;
  if (x[0] <= 0 && x[1] >= 0) s += `<path d="M${px(0)} ${m}V${H - m}" stroke="#2d1b5a" stroke-width="2"/>`;
  s += `<text x="${W - m + 4}" y="${H - m + 4}" font-weight="bold">x</text><text x="${m - 4}" y="${m - 10}" font-weight="bold" text-anchor="end">y</text>`;

  if (region) s += `<polygon points="${region.map((p) => `${px(p[0])},${py(p[1])}`).join(" ")}" fill="#ffe066" opacity=".7"/>`;
  const colores = ["#e0218a", "#16a34a", "#6d28d9", "#ea580c"];
  curvas.forEach((f, i) => {
    let d = "";
    for (let k = 0; k <= 160; k++) {
      const v = x[0] + (k * (x[1] - x[0])) / 160;
      d += `${k ? "L" : "M"}${px(v)} ${py(f(v))}`;
    }
    s += `<path clip-path="url(#${id})" d="${d}" stroke="${colores[i % 4]}" stroke-width="3" fill="none"/>`;
  });
  rectas.forEach(([a, b], i) => {
    s += `<path clip-path="url(#${id})" d="M${px(a[0])} ${py(a[1])}L${px(b[0])} ${py(b[1])}" stroke="${colores[(i + 1) % 4]}" stroke-width="3"/>`;
  });
  puntos.forEach(([a, b, t]) => {
    s += `<circle cx="${px(a)}" cy="${py(b)}" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/><text x="${px(a) + 8}" y="${py(b) - 8}" font-weight="bold">${t}</text>`;
  });
  return s + "</svg>";
}

const COMO_TABULAR = S("Cómo hacer una tabulación y su gráfica",
  P([
    "Elige el intervalo de x, por ejemplo de -2 a 2.",
    "Elige el paso, por ejemplo de 1 en 1.",
    "Sustituye cada x en la función y anota el resultado.",
    "Dibuja los ejes y elige una escala que cubra todos los valores.",
    "Marca cada par (x, y) y une los puntos con una curva suave.",
    "Donde la curva cruza el eje X hay una raíz. Un cambio de signo en la tabla la delata.",
  ]) +
  E("Ejemplo con f(x) = x³ - x - 2") +
  T(["x", "Operación", "f(x)"], [-2, -1, 0, 1, 2].map((v) => [v, `(${v})³ - (${v}) - 2`, v ** 3 - v - 2])) +
  `<p>El signo cambia entre x = 1 y x = 2, así que ahí está la raíz.</p>` +
  G({ x: [-2, 2], y: [-8, 4], curvas: [(v) => v ** 3 - v - 2], puntos: [[1.5214, 0, "raíz ≈ 1.5214"]] }));

/* ===== MAPA 1 ===== */
const f1 = (v) => v ** 3 - v - 2;
function tablaBiseccion() {
  let a = 1, b = 2, ant = null;
  const filas = [];
  for (let i = 0; i < 6; i++) {
    const r = (a + b) / 2, fr = f1(r);
    filas.push([i, n4(a), n4(b), n4(r), n4(fr), ant === null ? "----" : n4(Math.abs((r - ant) / r) * 100)]);
    if (f1(a) * fr < 0) b = r; else a = r;
    ant = r;
  }
  return T(["n", "Vl", "Vs", "xr", "f(xr)", "Ea%"], filas);
}
function tablaIterativa(g, x0, n) {
  let x = x0;
  const filas = [];
  for (let i = 0; i < n; i++) {
    const s = g(x);
    filas.push([i, n4(x), n4(s), n4(Math.abs((s - x) / s) * 100)]);
    x = s;
  }
  return T(["n", "xₙ", "xₙ₊₁", "Ea%"], filas);
}

const m1 =
  S("Teoría de errores",
    F("Ea = |x - x̃|<br>Er = Ea / |x|<br>Erp = Er × 100%") +
    P(["Identifica el valor real x y el aproximado x̃.", "Resta y toma el valor absoluto.", "Divide entre el valor real.", "Multiplica por 100."]) +
    E("Ejemplo con x = 12.5 y x̃ = 12.2") +
    T(["Ea", "Er", "Erp"], [["|12.5 - 12.2| = 0.3", "0.3 / 12.5 = 0.024", "2.4%"]])) +
  COMO_TABULAR +
  S("Método de bisección",
    F("xr = (Vl + Vs) / 2<br>Ea% = |(xr nuevo - xr anterior) / xr nuevo| × 100") +
    P(["Verifica que f(Vl)·f(Vs) sea menor que 0.", "Calcula el punto medio xr.", "Si f(Vl)·f(xr) es negativo, haz Vs = xr. Si es positivo, haz Vl = xr.", "Repite hasta que Ea% sea menor o igual a la tolerancia."]) +
    E("Ejemplo con f(x) = x³ - x - 2 en [1, 2]") +
    `<p>f(1) = -2 y f(2) = 4, hay cambio de signo.</p>` + tablaBiseccion()) +
  S("Método de Newton-Raphson",
    F("xₙ₊₁ = xₙ - f(xₙ) / f'(xₙ)") +
    P(["Deriva f(x).", "Elige x₀ cercano a la raíz.", "Sustituye en la fórmula.", "Repite con el nuevo valor. La derivada no puede ser 0."]) +
    E("Ejemplo con f(x) = x² - 4, f'(x) = 2x y x₀ = 3") +
    tablaIterativa((v) => v - (v * v - 4) / (2 * v), 3, 4) +
    G({ x: [0, 4], y: [-4, 12], curvas: [(v) => v * v - 4, (v) => 6 * v - 13], puntos: [[3, 5, "x₀"], [13 / 6, 0, "x₁"]] })) +
  S("Método de punto fijo",
    F("xₙ₊₁ = g(xₙ), converge si |g'(x)| es menor que 1") +
    P(["Despeja una x de f(x) = 0 para formar x = g(x).", "Comprueba la condición de convergencia.", "Evalúa g con x₀.", "Usa cada resultado como la siguiente entrada."]) +
    E("Ejemplo con g(x) = (x + 2)^(1/3) y x₀ = 1.5") +
    tablaIterativa((v) => Math.cbrt(v + 2), 1.5, 5) +
    G({ x: [0, 3], y: [0, 3], curvas: [(v) => Math.cbrt(v + 2), (v) => v], puntos: [[1.5214, 1.5214, "punto fijo"]] }));

/* ===== MAPA 2 ===== */
const A3 = [[2, 6, 1, 7], [1, 2, -1, -1], [5, 7, -4, 9]];
const paso = (texto, m) => `<div class="f-paso-matriz"><span>${texto}</span>${M(m, "", true)}</div>`;

function jacobi() {
  let x = 0, y = 0;
  const filas = [[0, 0, 0]], xs = [[0, 0]], ys = [[0, 0]];
  for (let k = 1; k <= 5; k++) {
    [x, y] = [(9 - y) / 4, (7 - x) / 3];
    filas.push([k, n4(x), n4(y)]);
    xs.push([k, x]); ys.push([k, y]);
  }
  const tramos = [];
  for (let i = 0; i < 5; i++) tramos.push([xs[i], xs[i + 1]], [ys[i], ys[i + 1]]);
  return T(["k", "x", "y"], filas) + `<p>Gráfica de cómo x e y se estabilizan.</p>` +
    G({ x: [0, 5], y: [0, 3], rectas: tramos, puntos: [[5, x, "x"], [5, y, "y"]] });
}

const m2 =
  S("Tipos de matrices",
    M([[1, 2], [3, 4]], "Cuadrada") + M([[5, 0], [0, 3]], "Diagonal") + M([[1, 0], [0, 1]], "Identidad") +
    M([[2, 7], [7, 4]], "Simétrica") + M([[1, 4], [0, 2]], "Triangular superior") + M([[1, 0], [4, 2]], "Triangular inferior") + M([[0, 0], [0, 0]], "Nula")) +
  S("Operaciones con matrices",
    E("Suma y resta, elemento por elemento") + M([[1, 2], [3, 4]]) + " + " + M([[5, 6], [7, 8]]) + " = " + M([[6, 8], [10, 12]]) +
    E("Multiplicación por escalar") + "1/2 · " + M([[2, 4], [6, 8]]) + " = " + M([[1, 2], [3, 4]]) +
    E("Producto, fila por columna") + M([[1, 2], [3, 4]]) + " · " + M([[5, 6], [7, 8]]) + " = " + M([["1·5+2·7", "1·6+2·8"], ["3·5+4·7", "3·6+4·8"]]) + " = " + M([[19, 22], [43, 50]]) +
    E("Transpuesta, las filas pasan a columnas") + M([[1, 2, 3], [4, 5, 6]], "A =") + M([[1, 4], [2, 5], [3, 6]], "Aᵀ =")) +
  S("Determinantes",
    F("2×2: det = ad - bc") + M([[4, 1], [1, 3]]) + " → 4·3 - 1·1 = 11" +
    E("3×3 por la regla de Sarrus") +
    P(["Repite las dos primeras columnas a la derecha.", "Suma los productos de las tres diagonales que bajan.", "Resta los productos de las tres diagonales que suben."]) +
    M([[2, 6, 1, 2, 6], [1, 2, -1, 1, 2], [5, 7, -4, 5, 7]]) +
    F("Bajan: -16 - 30 + 7 = -39<br>Suben: 10 - 14 - 24 = -28<br>det = -39 - (-28) = -11")) +
  S("Eliminación de Gauss",
    P(["Escribe la matriz aumentada.", "Haz ceros debajo de cada pivote.", "Resuelve de abajo hacia arriba."]) +
    E("Sistema 2x+6y+z=7, x+2y-z=-1, 5x+7y-4z=9") +
    paso("Matriz inicial", A3) +
    paso("F1 ↔ F2", [[1, 2, -1, -1], [2, 6, 1, 7], [5, 7, -4, 9]]) +
    paso("F2 - 2F1 y F3 - 5F1", [[1, 2, -1, -1], [0, 2, 3, 9], [0, -3, 1, 14]]) +
    paso("F3 + 3/2 F2", [[1, 2, -1, -1], [0, 2, 3, 9], [0, 0, "11/2", "55/2"]]) +
    F("z = 5<br>2y + 15 = 9 → y = -3<br>x - 6 - 5 = -1 → x = 10")) +
  S("Gauss-Jordan",
    P(["Continúa desde Gauss.", "Convierte cada pivote en 1.", "Haz ceros arriba de cada pivote hasta obtener la identidad."]) +
    paso("F3 · 2/11 y F2 · 1/2", [[1, 2, -1, -1], [0, 1, "3/2", "9/2"], [0, 0, 1, 5]]) +
    paso("F2 - 3/2 F3 y F1 + F3", [[1, 2, 0, 4], [0, 1, 0, -3], [0, 0, 1, 5]]) +
    paso("F1 - 2F2", [[1, 0, 0, 10], [0, 1, 0, -3], [0, 0, 1, 5]])) +
  S("Matriz inversa",
    F("2×2: A⁻¹ = 1/det · matriz adjunta") +
    P(["Calcula el determinante, debe ser distinto de 0.", "Intercambia la diagonal principal.", "Cambia el signo de la otra diagonal.", "Divide todo entre el determinante."]) +
    M([[4, 1], [1, 3]], "A =") + M([["3/11", "-1/11"], ["-1/11", "4/11"]], "A⁻¹ =") +
    `<p>Para tamaños mayores se transforma [A | I] en [I | A⁻¹] con Gauss-Jordan.</p>`) +
  S("Regla de Cramer",
    F("x = Δx / Δ, y = Δy / Δ") +
    E("Sistema 4x+y=9, x+3y=7") +
    M([[4, 1], [1, 3]], "Δ = 11") + M([[9, 1], [7, 3]], "Δx = 20") + M([[4, 9], [1, 7]], "Δy = 19") + F("x = 20/11, y = 19/11")) +
  S("Descomposición LU",
    P(["Reduce A para obtener U.", "Guarda en L los factores usados, con unos en la diagonal.", "Resuelve L·y = b.", "Resuelve U·x = y."]) +
    M([[2, 1], [4, 5]], "A =") + M([[1, 0], [2, 1]], "L =") + M([[2, 1], [0, 3]], "U =") +
    F("b = (4, 14) → y = (4, 6) → x = (1, 2)")) +
  S("Método de Jacobi",
    F("xᵢ nuevo = (bᵢ - suma de los otros términos) / aᵢᵢ") +
    P(["Revisa que la diagonal sea dominante.", "Despeja cada variable.", "Empieza en ceros.", "Usa solo valores de la iteración anterior."]) +
    E("Sistema 4x+y=9, x+3y=7") + jacobi());

/* ===== MAPA 3 ===== */
const p3 = (v) => -v * v - v + 4;
const m3 =
  S("Interpolación lineal",
    F("m = (y₁ - y₀) / (x₁ - x₀)<br>P(x) = y₀ + m(x - x₀)") +
    P(["Toma dos puntos.", "Calcula la pendiente.", "Arma la recta.", "Sustituye la x que buscas."]) +
    E("Ejemplo con (1, 2) y (3, 6), buscando x = 2") + F("m = 4/2 = 2<br>P(2) = 2 + 2(1) = 4") +
    G({ x: [0, 4], y: [0, 8], curvas: [(v) => 2 * v], puntos: [[1, 2, "P0"], [2, 4, "buscado"], [3, 6, "P1"]] })) +
  S("Interpolación de Newton",
    F("P(x) = a₀ + a₁(x - x₀) + a₂(x - x₀)(x - x₁)") +
    P(["Anota x y f(x) en una tabla.", "Orden 1: resta valores consecutivos de f y divide entre la resta de sus x.", "Orden 2: resta valores de orden 1 y divide entre la x final menos la x inicial.", "Los coeficientes son la primera fila.", "Arma y desarrolla el polinomio."]) +
    E("Puntos (1, 2), (0, 4) y (-3, -2)") +
    T(["xᵢ", "f(xᵢ)", "Orden 1", "Orden 2"], [[1, 2, "(4-2)/(0-1) = -2", "(2-(-2))/(-3-1) = -1"], [0, 4, "(-2-4)/(-3-0) = 2", "-"], [-3, -2, "-", "-"]]) +
    F("P(x) = 2 - 2(x - 1) - 1(x - 1)(x)<br>P(x) = -x² - x + 4")) +
  S("Interpolación de Lagrange",
    F("Lᵢ(x) = producto de (x - xⱼ)/(xᵢ - xⱼ)<br>P(x) = Σ yᵢ·Lᵢ(x)") +
    P(["Para cada punto, usa en el numerador las x de los otros puntos.", "En el denominador cambia x por xᵢ.", "Multiplica cada Lᵢ por su yᵢ.", "Suma todo."]) +
    T(["i", "Lᵢ(x)", "yᵢ"], [[0, "x(x+3) / 4", 2], [1, "-(x-1)(x+3) / 3", 4], [2, "x(x-1) / 12", -2]]) +
    F("P(x) = -x² - x + 4")) +
  S("Tabulación y gráfica del polinomio",
    P(["Sustituye cada x del intervalo en P(x).", "Comprueba que los puntos originales coincidan.", "Marca los puntos y une la curva."]) +
    T(["x", "P(x)"], [-3, -2, -1, 0, 1, 2].map((v) => [v, p3(v)])) +
    G({ x: [-3.5, 2.5], y: [-4, 6], curvas: [p3], puntos: [[-3, -2, "P2"], [0, 4, "P1"], [1, 2, "P0"]] }));

/* ===== MAPA 4 ===== */
const m4 =
  S("Modelo algebraico",
    P(["Define las variables de decisión.", "Escribe la función objetivo.", "Escribe cada restricción.", "Agrega X₁, X₂ ≥ 0."]) +
    E("Wyndor Glass: X₁ puertas y X₂ ventanas") +
    F("MÁX Z = 300X₁ + 500X₂<br>R₁: X₁ ≤ 4<br>R₂: 2X₂ ≤ 12<br>R₃: 3X₁ + 2X₂ ≤ 18")) +
  S("Puntos de corte y tabulación de rectas",
    P(["Cambia la desigualdad por igualdad.", "Haz X₁ = 0 y despeja X₂.", "Haz X₂ = 0 y despeja X₁."]) +
    T(["Recta", "Si X₁ = 0", "Si X₂ = 0"], [["X₁ = 4", "no corta", "(4, 0)"], ["2X₂ = 12", "(0, 6)", "no corta"], ["3X₁ + 2X₂ = 18", "(0, 9)", "(6, 0)"]])) +
  S("Método gráfico",
    P(["Dibuja cada recta con sus puntos de corte.", "Prueba el punto (0, 0) para saber qué lado cumple.", "Sombrea la zona que cumple todo.", "Calcula las intersecciones, que son los vértices."]) +
    G({ x: [0, 8], y: [0, 10], region: [[0, 0], [4, 0], [4, 3], [2, 6], [0, 6]], rectas: [[[4, 0], [4, 10]], [[0, 6], [8, 6]], [[0, 9], [6, 0]]], puntos: [[0, 0, "V1"], [0, 6, "V2"], [2, 6, "V3 óptimo"], [4, 3, "V4"], [4, 0, "V5"]] }) +
    E("Intersección de R₂ y R₃") + F("X₂ = 6 → 3X₁ + 12 = 18 → X₁ = 2")) +
  S("Evaluación de vértices",
    T(["Vértice", "(X₁, X₂)", "Z"], [["V1", "(0, 0)", 0], ["V2", "(0, 6)", 3000], ["V3", "(2, 6)", "<b>3600 máximo</b>"], ["V4", "(4, 3)", 2700], ["V5", "(4, 0)", 1200]])) +
  S("Ejemplo de minimización",
    F("MÍN Z = 2X₁ + 3X₂<br>X₁ + X₂ ≥ 4<br>X₁ + 3X₂ ≥ 6") +
    G({ x: [0, 8], y: [0, 8], region: [[0, 8], [0, 4], [3, 1], [6, 0], [8, 0], [8, 8]], rectas: [[[0, 4], [4, 0]], [[0, 2], [6, 0]]], puntos: [[0, 4, "A"], [3, 1, "B"], [6, 0, "C"]] }) +
    T(["Vértice", "Z"], [["A (0, 4)", 12], ["B (3, 1)", "<b>9 mínimo</b>"], ["C (6, 0)", 12]]));

export const FORMULARIOS = {
  1: { etiqueta: "MAPA 1", titulo: "Errores y ecuaciones no lineales", html: m1 },
  2: { etiqueta: "MAPA 2", titulo: "Matrices", html: m2 },
  3: { etiqueta: "MAPA 3", titulo: "Interpolación", html: m3 },
  4: { etiqueta: "MAPA 4", titulo: "Programación lineal", html: m4 },
};