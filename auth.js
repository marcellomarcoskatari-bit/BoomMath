import { auth, db } from "./firebase-config.js";
import { JuegoMapa13D } from "./juego3d.js";
import { FORMULARIOS } from "./formulario.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

/* ==================== ARITMÉTICA EXACTA EN FRACCIONES ==================== */
function mcdBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function crearFraccion(num, den = 1) {
  let n = BigInt(num);
  let d = BigInt(den);
  if (d === 0n) throw new Error("División por cero en fracción");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = mcdBig(n, d);
  return { n: n / g, d: d / g };
}

function parseFraccion(val) {
  if (typeof val === "object" && val !== null && "n" in val && "d" in val) {
    return crearFraccion(val.n, val.d);
  }
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return crearFraccion(0, 1);
    return parseFraccion(val.toString());
  }
  const s = String(val || "").trim().replace(",", ".");
  if (!s) return crearFraccion(0, 1);
  if (s.includes("/")) {
    const partes = s.split("/");
    if (partes.length !== 2) throw new Error("Fracción inválida");
    const fn = parseFraccion(partes[0]);
    const fd = parseFraccion(partes[1]);
    return divFracc(fn, fd);
  }
  if (s.includes(".")) {
    const [ent, dec] = s.split(".");
    const signo = ent.startsWith("-") ? -1n : 1n;
    const absStr = `${ent.replace("-", "")}${dec}`;
    const escala = 10n ** BigInt(dec.length);
    return crearFraccion(signo * BigInt(absStr), escala);
  }
  return crearFraccion(BigInt(s), 1n);
}

function esCeroFracc(f) {
  return f.n === 0n;
}

function absFracc(f) {
  return { n: f.n < 0n ? -f.n : f.n, d: f.d };
}

function sumFracc(a, b) {
  return crearFraccion(a.n * b.d + b.n * a.d, a.d * b.d);
}

function resFracc(a, b) {
  return crearFraccion(a.n * b.d - b.n * a.d, a.d * b.d);
}

function mulFracc(a, b) {
  return crearFraccion(a.n * b.n, a.d * b.d);
}

function divFracc(a, b) {
  if (b.n === 0n) throw new Error("División por cero");
  return crearFraccion(a.n * b.d, a.d * b.n);
}

function fraccToFloat(f) {
  return Number(f.n) / Number(f.d);
}

function fmtFracc(f) {
  const r = crearFraccion(f.n, f.d);
  if (r.d === 1n) return r.n.toString();
  return `${r.n.toString()}/${r.d.toString()}`;
}

function renderMatrizFraccHtml(matriz, etiqueta = "", esAumentada = false) {
  if (!Array.isArray(matriz) || matriz.length === 0) return "";
  const cols = Array.isArray(matriz[0]) && matriz[0].length > 0 ? matriz[0].length : 1;
  const celdasHtml = matriz
    .map((fila) =>
      fila
        .map((v, idxCol) => {
          const fr = parseFraccion(v);
          const estiloSep = esAumentada && idxCol === cols - 1 ? "border-left:1px dashed #64748b;padding-left:8px;" : "";
          return `<span style="${estiloSep}">${fmtFracc(fr)}</span>`;
        })
        .join("")
    )
    .join("");

  const etiquetaHtml = etiqueta
    ? `<span style="align-self:center;margin-right:6px;font-weight:700;">${etiqueta}</span>`
    : "";

  return `
    <div class="matriz-parentesis-wrap">
      ${etiquetaHtml}
      <div class="paren-izq"></div>
      <div class="matriz-contenido" style="grid-template-columns: repeat(${cols}, minmax(54px, auto));">
        ${celdasHtml}
      </div>
      <div class="paren-der"></div>
    </div>
  `;
}

/* ==================== TUTORIALES COMPLETOS ESTILO FORMULARIO Y EJEMPLOS ==================== */
const TUTORIALES_MAPAS = {
  1: {
    etiqueta: "MAPA 1 · FORMULARIO Y EJEMPLOS RESUELTOS",
    titulo: "Formulario Completo — Mapa 1: Errores y Ecuaciones No Lineales",
    subtitulo: "Fórmulas clave, tablas de iteración y ejemplos resueltos paso a paso para cada método del Mapa 1.",
    html: `
      <div class="tutorial-seccion-card">
        <h3>1. Teoría de Errores (Ea, Er, Erp)</h3>
        <table class="tabla-mate">
          <thead><tr><th>Concepto</th><th>Fórmula</th><th>Significado</th></tr></thead>
          <tbody>
            <tr><td>Error Absoluto</td><td>Eₐ = |x - x̃|</td><td>Diferencia entre valor real x y aproximado x̃</td></tr>
            <tr><td>Error Relativo</td><td>Eᵣ = |x - x̃| / |x|</td><td>Error proporcional al valor real</td></tr>
            <tr><td>Error Relativo Porcentual</td><td>Eᵣₚ = Eᵣ × 100%</td><td>Error expresado en porcentaje</td></tr>
          </tbody>
        </table>
        <pre>Ejemplo: x = 12.5, x̃ = 12.2 → Eₐ = |12.5 - 12.2| = 0.3 · Eᵣ = 0.3 / 12.5 = 0.024 · Eᵣₚ = 2.4%</pre>
      </div>

      <div class="tutorial-seccion-card">
        <h3>2. Método de Bisección</h3>
        <table class="tabla-mate">
          <thead><tr><th>Paso / Fórmula</th><th>Expresión</th><th>Condición</th></tr></thead>
          <tbody>
            <tr><td>Raíz media</td><td>xᵣ = (Vₗ + Vₛ) / 2</td><td>Requiere f(Vₗ)·f(Vₛ) &lt; 0</td></tr>
            <tr><td>Actualización de intervalo</td><td>Si f(Vₗ)·f(xᵣ) &lt; 0 → Vₛ = xᵣ; si &gt; 0 → Vₗ = xᵣ</td><td>Reduce el intervalo a la mitad</td></tr>
            <tr><td>Error aproximado</td><td>Eₐ% = |(xᵣ_nuevo - xᵣ_ant) / xᵣ_nuevo| × 100%</td><td>Detiene al cumplir Eₐ% ≤ tol</td></tr>
          </tbody>
        </table>
        <pre>Ejemplo: f(x) = x³ - x - 2 en [1, 2] → Iter 0: xᵣ = 1.5, f(1.5) = -0.125; Iter 1: xᵣ = 1.75, f(1.75) = 2.609375 → xᵣ = 1.625.</pre>
      </div>

      <div class="tutorial-seccion-card">
        <h3>3. Método de Newton-Raphson</h3>
        <table class="tabla-mate">
          <thead><tr><th>Elemento</th><th>Fórmula</th><th>Nota práctica</th></tr></thead>
          <tbody>
            <tr><td>Fórmula iterativa</td><td>xₙ₊₁ = xₙ - f(xₙ) / f'(xₙ)</td><td>Usa la recta tangente en xₙ</td></tr>
            <tr><td>Criterio de paro</td><td>Eₐ% = |(xₙ₊₁ - xₙ) / xₙ₊₁| × 100%</td><td>Evitar f'(xₙ) ≈ 0</td></tr>
          </tbody>
        </table>
        <pre>Ejemplo: f(x) = x² - 4, f'(x) = 2x, x₀ = 3 → x₁ = 3 - 5/6 = 2.166667 → x₂ = 2.166667 - 0.694444/4.333333 = 2.006410.</pre>
      </div>

      <div class="tutorial-seccion-card">
        <h3>4. Método de Punto Fijo</h3>
        <table class="tabla-mate">
          <thead><tr><th>Elemento</th><th>Fórmula</th><th>Condición</th></tr></thead>
          <tbody>
            <tr><td>Despeje iterativo</td><td>xₙ₊₁ = g(xₙ)</td><td>Se reescribe f(x) = 0 como x = g(x)</td></tr>
            <tr><td>Convergencia local</td><td>|g'(x)| &lt; 1 cerca de la raíz</td><td>Garantiza acercamiento al punto fijo</td></tr>
          </tbody>
        </table>
        <pre>Ejemplo: x³ - x - 2 = 0 → g(x) = (x + 2)^(1/3), x₀ = 1.5 → x₁ = (3.5)^(1/3) = 1.518294.</pre>
      </div>
    `
  },
  2: {
    etiqueta: "MAPA 2 · FORMULARIO Y EJEMPLOS EN FRACCIONES",
    titulo: "Formulario Completo — Mapa 2: Matrices (En Fracciones)",
    subtitulo: "Todos los apartados del Mapa 2 trabajados en fracciones exactas, con matrices y ejemplos resueltos.",
    html: `
      <div class="tutorial-seccion-card">
        <h3>1. Tipos de Matrices y 2. Operaciones</h3>
        <table class="tabla-mate">
          <thead><tr><th>Tipo / Operación</th><th>Definición / Regla</th><th>Ejemplo en Fracciones</th></tr></thead>
          <tbody>
            <tr><td>Diagonal / Simétrica / Triangular</td><td>Diagonal: aᵢⱼ = 0 (i≠j) · Simétrica: A = Aᵀ</td><td>A = (1/2, 0; 0, 3/2) es diagonal</td></tr>
            <tr><td>Suma / Resta / Escalar</td><td>Elemento a elemento: (A ± B)ᵢⱼ, (kA)ᵢⱼ</td><td>(1/2) · (2, 4; 6, 8) = (1, 2; 3, 4)</td></tr>
            <tr><td>Multiplicación / Transpuesta</td><td>(AB)ᵢⱼ = Σ Aᵢₖ Bₖⱼ · (Aᵀ)ᵢⱼ = Aⱼᵢ</td><td>A (m×n) · B (n×p) → C (m×p)</td></tr>
          </tbody>
        </table>
        ${renderMatrizFraccHtml([[crearFraccion(1, 2), crearFraccion(3, 4)], [crearFraccion(0, 1), crearFraccion(5, 2)]], "Ejemplo A =")}
      </div>

      <div class="tutorial-seccion-card">
        <h3>3. Eliminación de Gauss y 4. Gauss-Jordan</h3>
        <pre>Sistema:
  2x + 6y + z = 7
  x + 2y - z = -1
  5x + 7y - 4z = 9

Gauss lleva [A|b] a triangular superior por sustitución regresiva; Gauss-Jordan lleva [A|b] a [I|x] (forma escalonada reducida).</pre>
        ${renderMatrizFraccHtml([[2, 6, 1, 7], [1, 2, -1, -1], [5, 7, -4, 9]], "[A|b] =", true)}
      </div>

      <div class="tutorial-seccion-card">
        <h3>5. Matriz Inversa (A⁻¹) y 6. Regla de Cramer</h3>
        <table class="tabla-mate">
          <thead><tr><th>Método</th><th>Fórmula</th><th>Condición</th></tr></thead>
          <tbody>
            <tr><td>Matriz Inversa</td><td>[A | I] → [I | A⁻¹] · x = A⁻¹b</td><td>det(A) ≠ 0</td></tr>
            <tr><td>Regla de Cramer</td><td>xᵢ = Δᵢ / Δ</td><td>Δ = det(A) ≠ 0; Δᵢ reemplaza columna i por b</td></tr>
          </tbody>
        </table>
        <pre>Ejemplo 2×2: A = (4, 1; 1, 3) → det(A) = 12 - 1 = 11 → A⁻¹ = (3/11, -1/11; -1/11, 4/11).</pre>
      </div>

      <div class="tutorial-seccion-card">
        <h3>7. Descomposición LU y 8. Método de Jacobi</h3>
        <table class="tabla-mate">
          <thead><tr><th>Método</th><th>Ecuaciones</th><th>Procedimiento</th></tr></thead>
          <tbody>
            <tr><td>Factorización LU</td><td>A = L·U → L·y = b, U·x = y</td><td>L triangular inferior (1s en diagonal), U triangular superior</td></tr>
            <tr><td>Método de Jacobi</td><td>xᵢ^(k+1) = [bᵢ - Σⱼ≠ᵢ aᵢⱼ xⱼ^(k)] / aᵢᵢ</td><td>Actualiza cada incógnita usando la iteración anterior</td></tr>
          </tbody>
        </table>
        <pre>Ejemplo Jacobi (4x + y = 9, x + 3y = 7) desde (0, 0): Iter 1 → x₁ = 9/4, y₁ = 7/3.</pre>
      </div>
    `
  },
  3: {
    etiqueta: "MAPA 3 · FORMULARIO Y EJEMPLOS",
    titulo: "Formulario Completo — Mapa 3: Interpolación",
    subtitulo: "Interpolación Lineal, Newton (coeficientes a₀, a₁, a₂…) y Lagrange (Lᵢ(x)) con ejemplos resueltos.",
    html: `
      <div class="tutorial-seccion-card">
        <h3>1. Interpolación Lineal</h3>
        <p class="subtitulo">Con dos puntos (x₀, y₀) y (x₁, y₁) se construye una recta de grado 1.</p>
        <pre>Pendiente: m = (y₁ - y₀) / (x₁ - x₀)
Polinomio: P(x) = y₀ + m(x - x₀)</pre>
      </div>

      <div class="tutorial-seccion-card">
        <h3>2. Interpolación de Newton (Diferencias Divididas)</h3>
        <table class="tabla-mate">
          <thead><tr><th>Orden</th><th>Fórmula de Diferencia Dividida</th><th>Coeficiente</th></tr></thead>
          <tbody>
            <tr><td>Orden 0</td><td>f[xᵢ] = yᵢ</td><td>a₀ = f[x₀]</td></tr>
            <tr><td>Orden 1</td><td>f[xᵢ, xᵢ₊₁] = (f[xᵢ₊₁] - f[xᵢ]) / (xᵢ₊₁ - xᵢ)</td><td>a₁ = f[x₀, x₁]</td></tr>
            <tr><td>Orden 2</td><td>f[xᵢ, xᵢ₊₁, xᵢ₊₂] = (f[xᵢ₊₁, xᵢ₊₂] - f[xᵢ, xᵢ₊₁]) / (xᵢ₊₂ - xᵢ)</td><td>a₂ = f[x₀, x₁, x₂]</td></tr>
          </tbody>
        </table>
        <pre>Polinomio: P₂(x) = a₀ + a₁(x - x₀) + a₂(x - x₀)(x - x₁)
Ejemplo con P₀=(1,2), P₁=(0,4), P₂=(-3,-2): a₀ = 2, a₁ = (4-2)/(0-1) = -2, a₂ = (-2 - (-2))/(-3 - 1) = 0 → P(x) = 4 - 2x.</pre>
      </div>

      <div class="tutorial-seccion-card">
        <h3>3. Interpolación de Lagrange</h3>
        <pre>Base de Lagrange: Lᵢ(x) = Π_{j≠i} (x - xⱼ) / (xᵢ - xⱼ)
Polinomio interpolante: P(x) = Σᵢ yᵢ · Lᵢ(x) (grado ≤ n - 1)</pre>
      </div>
    `
  },
  4: {
    etiqueta: "MAPA 4 · FORMULARIO Y EJEMPLO (WYNDOR GLASS)",
    titulo: "Formulario Completo — Mapa 4: Programación Lineal",
    subtitulo: "Modelo algebraico, puntos de corte, región factible, evaluación de vértices y ejemplo práctico.",
    html: `
      <div class="tutorial-seccion-card">
        <h3>1. Estructura del Modelo Algebraico</h3>
        <table class="tabla-mate">
          <thead><tr><th>Componente</th><th>Notación</th><th>Ejemplo del PDF (Wyndor Glass Co.)</th></tr></thead>
          <tbody>
            <tr><td>Variables de decisión</td><td>X₁, X₂</td><td>X₁ = Puertas/sem · X₂ = Ventanas/sem</td></tr>
            <tr><td>Función objetivo</td><td>MÁX o MÍN Z = c₁X₁ + c₂X₂</td><td>MÁX Z = 300X₁ + 500X₂</td></tr>
            <tr><td>Restricciones</td><td>Rᵢ: aᵢX₁ + bᵢX₂ (≤ o ≥) rᵢ</td><td>R₁: X₁ ≤ 4 · R₂: 2X₂ ≤ 12 · R₃: 3X₁ + 2X₂ ≤ 18</td></tr>
            <tr><td>No negatividad</td><td>X₁, X₂ ≥ 0</td><td>Región en el primer cuadrante</td></tr>
          </tbody>
        </table>
      </div>

      <div class="tutorial-seccion-card">
        <h3>2. Procedimiento del Método Gráfico y Tabla de Vértices</h3>
        <table class="tabla-mate">
          <thead><tr><th>Vértice</th><th>Coordenadas (X₁, X₂)</th><th>Z = 300X₁ + 500X₂</th><th>Resultado</th></tr></thead>
          <tbody>
            <tr><td>V₁</td><td>(0, 0)</td><td>300(0) + 500(0) = 0</td><td>—</td></tr>
            <tr><td>V₂</td><td>(0, 6)</td><td>300(0) + 500(6) = 3,000</td><td>—</td></tr>
            <tr><td>V₃</td><td>(2, 6)</td><td>300(2) + 500(6) = 3,600</td><td><strong>ÓPTIMO MÁXIMO</strong></td></tr>
            <tr><td>V₄</td><td>(4, 3)</td><td>300(4) + 500(3) = 2,700</td><td>—</td></tr>
            <tr><td>V₅</td><td>(4, 0)</td><td>300(4) + 500(0) = 1,200</td><td>—</td></tr>
          </tbody>
        </table>
        <pre>Pasos:
1) Hallar cortes con ejes (Si X₁ = 0 y Si X₂ = 0) para R₁, R₂, R₃.
2) Encontrar intersecciones entre rectas y filtrar los vértices que cumplen todas las desigualdades.
3) Evaluar Z en cada vértice factible y elegir el mayor (MÁX) o menor (MÍN).</pre>
      </div>
    `
  }
};

const contenedorPrincipal = document.querySelector(".contenedor-principal");

const vistaAuth = document.getElementById("vista-auth");
const vistaJugar = document.getElementById("vista-jugar");
const vistaMapas = document.getElementById("vista-mapas");
const vistaTutorial = document.getElementById("vista-tutorial");
const vistaNivelesMapa = document.getElementById("vista-niveles-mapa");
const vistaHerramienta = document.getElementById("vista-herramienta");
const vistaJuego3D = document.getElementById("vista-juego3d");

const tabLogin = document.getElementById("tab-login");
const tabRegistro = document.getElementById("tab-registro");
const formAuth = document.getElementById("form-auth");
const grupoNombre = document.getElementById("grupo-nombre");
const inputNombre = document.getElementById("nombre");
const inputCorreo = document.getElementById("correo");
const inputPassword = document.getElementById("password");
const btnSubmit = document.getElementById("btn-submit");
const mensajeEstado = document.getElementById("mensaje-estado");

const hudNombreMapas = document.getElementById("hud-nombre-mapas");
const hudTituloMapaNiveles = document.getElementById("hud-titulo-mapa-niveles");
const hudNivelMax = document.getElementById("hud-nivel-max");
const avisoMapas = document.getElementById("aviso-mapas");
const avisoNiveles = document.getElementById("aviso-niveles");
const gridBotonesNiveles = document.getElementById("grid-botones-niveles");

const tutorialEtiqueta = document.getElementById("tutorial-etiqueta");
const tutorialTitulo = document.getElementById("tutorial-titulo");
const tutorialSubtitulo = document.getElementById("tutorial-subtitulo");
const tutorialContenido = document.getElementById("tutorial-contenido");

const btnJugarGrande = document.getElementById("btn-jugar-grande");
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
const btnCerrarSesionMapas = document.getElementById("btn-cerrar-sesion-mapas");
const btnCerrarSesionNiveles = document.getElementById("btn-cerrar-sesion-niveles");

const btnHerramientaJugar = document.getElementById("btn-herramienta-jugar");
const btnHerramientaMapas = document.getElementById("btn-herramienta-mapas");
const btnHerramientaTutorial = document.getElementById("btn-herramienta-tutorial");
const btnHerramientaNiveles = document.getElementById("btn-herramienta-niveles");
const btnCerrarHerramienta = document.getElementById("btn-cerrar-herramienta");

const btnSelMapa1 = document.getElementById("btn-sel-mapa1");
const btnSelMapa2 = document.getElementById("btn-sel-mapa2");
const btnSelMapa3 = document.getElementById("btn-sel-mapa3");
const btnSelMapa4 = document.getElementById("btn-sel-mapa4");

const btnCerrarTutorial = document.getElementById("btn-cerrar-tutorial");
const btnCerrarTutorialAbajo = document.getElementById("btn-cerrar-tutorial-abajo");
const btnVerTutorialOtraVez = document.getElementById("btn-ver-tutorial-otra-vez");
const btnVolverMapas = document.getElementById("btn-volver-mapas");
const btnSalirJuego = document.getElementById("btn-salir-juego");

let modoActual = "login";
let usuarioActual = null;
let mapaSeleccionado = 1;
let vistaAnteriorHerramienta = vistaJugar;
let instanciaJuego3D = null;

let datosJugador = {
  nombre: "Jugador",
  correo: "",
  mapaActual: 1,
  nivelActual: 1,
  nivelesCompletados: []
};

const todasLasVistas = [
  vistaAuth,
  vistaJugar,
  vistaMapas,
  vistaTutorial,
  vistaNivelesMapa,
  vistaHerramienta,
  vistaJuego3D
];

function mostrarVista(vistaActiva) {
  for (const v of todasLasVistas) {
    v.classList.add("oculto");
  }
  vistaActiva.classList.remove("oculto");

  const usaAncho = vistaActiva !== vistaAuth;
  contenedorPrincipal.classList.toggle("modo-ancho", usaAncho);

  if (vistaActiva === vistaJugar) dibujarEscenaJugar();
  if (vistaActiva === vistaMapas) dibujarEscenaMapas();
  if (vistaActiva === vistaTutorial) renderizarTutorialMapa(mapaSeleccionado);
  if (vistaActiva === vistaNivelesMapa) {
    dibujarEscenaNiveles();
    renderizarBotonesNiveles();
  }
    actualizarCandadosHerramienta();
  if (vistaActiva === vistaHerramienta) {
    activarPestanaHerramientaMapa(pestanaHerramientaInicial());
  }
}

/* --- PARSER DE EXPRESIONES Y NÚMEROS --- */
function parseNum(v) {
  return Number(String(v || "").trim().replace(",", "."));
}

function evalExpr(expr, x) {
  const limpia = String(expr || "")
    .trim()
    .replace(/,/g, ".")
    .replace(/\^/g, "**")
    .replace(/\bsqrt\b/gi, "Math.sqrt")
    .replace(/\babs\b/gi, "Math.abs")
    .replace(/\bsin\b/gi, "Math.sin")
    .replace(/\bcos\b/gi, "Math.cos")
    .replace(/\btan\b/gi, "Math.tan")
    .replace(/\blog\b/gi, "Math.log10")
    .replace(/\bln\b/gi, "Math.log")
    .replace(/\bexp\b/gi, "Math.exp");
  const fn = new Function("x", `return (${limpia});`);
  const val = Number(fn(x));
  if (!Number.isFinite(val)) throw new Error("Valor no finito");
  return val;
}

/* --- GRÁFICOS CON FONDO BLANCO, EJES Y COORDENADAS --- */
function prepararCanvasBlanco(canvasId) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  return { canvas, ctx, w, h };
}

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

function dibujarEjesConCoordenadas(ctx, w, h, xMin, xMax, yMin, yMax, toPx, toPy, _pasosX, _pasosY, labelX = "X", labelY = "Y") {
  ctx.save();
  ctx.font = "11px 'Trebuchet MS', sans-serif";

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const valX of marcasBonitas(xMin, xMax, 8)) {
    const px = toPx(valX);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, 24);
    ctx.lineTo(px, h - 28);
    ctx.stroke();
    ctx.strokeStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(px, h - 28);
    ctx.lineTo(px, h - 23);
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.fillText(`${valX}`, px, h - 22);
  }

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const valY of marcasBonitas(yMin, yMax, 6)) {
    const py = toPy(valY);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, py);
    ctx.lineTo(w - 18, py);
    ctx.stroke();
    ctx.strokeStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(43, py);
    ctx.lineTo(48, py);
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.fillText(`${valY}`, 40, py);
  }

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.6;
  if (yMin <= 0 && yMax >= 0) {
    const py0 = toPy(0);
    ctx.beginPath();
    ctx.moveTo(48, py0);
    ctx.lineTo(w - 18, py0);
    ctx.stroke();
  }
  if (xMin <= 0 && xMax >= 0) {
    const px0 = toPx(0);
    ctx.beginPath();
    ctx.moveTo(px0, 24);
    ctx.lineTo(px0, h - 28);
    ctx.stroke();
  }

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 12px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(labelY, 52, 12);
  ctx.textAlign = "right";
  ctx.fillText(labelX, w - 16, h - 10);
  ctx.restore();
}

function dibujarEtiquetaPunto(ctx, px, py, texto, colorPunto = "#dc2626", offsetY = -12) {
  ctx.save();
  ctx.fillStyle = colorPunto;
  ctx.beginPath();
  ctx.arc(px, py, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = "bold 11px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  const textW = ctx.measureText(texto).width + 8;
  const boxX = Math.min(Math.max(px - textW / 2, 50), ctx.canvas.width - textW - 8);
  const boxY = Math.min(Math.max(py + offsetY, 16), ctx.canvas.height - 26);

  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.fillRect(boxX, boxY - 13, textW, 15);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.strokeRect(boxX, boxY - 13, textW, 15);

  ctx.fillStyle = "#0f172a";
  ctx.fillText(texto, boxX + textW / 2, boxY);
  ctx.restore();
}

function generarTablaPuntosGraficarHtml(puntos, etiquetaY = "f(x)") {
  const filas = puntos
    .map(
      (p, idx) =>
        `<tr><td>${idx + 1}</td><td>${Number(p.x.toFixed(4))}</td><td>${Number(p.y.toFixed(4))}</td></tr>`
    )
    .join("");
  return `
    <h5>Tabla de puntos</h5>
    <table class="tabla-mate">
      <thead><tr><th>#</th><th>x</th><th>${etiquetaY}</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
  `;
}

function graficarCurvaConTabla(canvasId, fn, xMin, xMax, puntoDestacado = null, etiquetaY = "f(x)") {
  const { ctx, w, h } = prepararCanvasBlanco(canvasId);
  const muestra = [];
  const pasos = 12;
  const dx = (xMax - xMin) / pasos;

  let yMin = Infinity;
  let yMax = -Infinity;

  for (let i = 0; i <= pasos; i++) {
    const xv = xMin + i * dx;
    let yv = 0;
    try {
      yv = fn(xv);
    } catch {
      yv = NaN;
    }
    if (Number.isFinite(yv) && Math.abs(yv) < 1e5) {
      muestra.push({ x: xv, y: yv });
      if (yv < yMin) yMin = yv;
      if (yv > yMax) yMax = yv;
    }
  }

  if (!Number.isFinite(yMin) || !Number.isFinite(yMax) || yMin === yMax) {
    yMin = -5;
    yMax = 5;
  } else {
    const pad = (yMax - yMin) * 0.15 || 1;
    yMin -= pad;
    yMax += pad;
  }

  const toPx = (x) => 48 + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * (w - 66);
  const toPy = (y) => 24 + (1 - (y - yMin) / Math.max(1e-6, yMax - yMin)) * (h - 52);

  dibujarEjesConCoordenadas(ctx, w, h, xMin, xMax, yMin, yMax, toPx, toPy, 6, 5);

  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  let primero = true;
  for (let px = 48; px <= w - 18; px += 2) {
    const xv = xMin + ((px - 48) / (w - 66)) * (xMax - xMin);
    let yv;
    try {
      yv = fn(xv);
    } catch {
      primero = true;
      continue;
    }
    if (!Number.isFinite(yv) || yv < yMin - (yMax - yMin) || yv > yMax + (yMax - yMin)) {
      primero = true;
      continue;
    }
    const py = toPy(yv);
    if (primero) {
      ctx.moveTo(px, py);
      primero = false;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();

  if (puntoDestacado && Number.isFinite(puntoDestacado.x) && Number.isFinite(puntoDestacado.y)) {
    dibujarEtiquetaPunto(
      ctx,
      toPx(puntoDestacado.x),
      toPy(puntoDestacado.y),
      `(${Number(puntoDestacado.x.toFixed(3))}, ${Number(puntoDestacado.y.toFixed(3))})`,
      "#dc2626",
      -12
    );
  }

  return generarTablaPuntosGraficarHtml(muestra, etiquetaY);
}

/* --- PESTAÑAS DE HERRAMIENTA --- */
function activarPestanaHerramientaMapa(num) {
  for (let i = 1; i <= 4; i++) {
    document.getElementById(`tab-hm-${i}`).classList.toggle("activa", i === num);
    document.getElementById(`hm-panel-${i}`).classList.toggle("oculto", i !== num);
  }
}

for (let i = 1; i <= 4; i++) {
  document.getElementById(`tab-hm-${i}`).addEventListener("click", () => activarPestanaHerramientaMapa(i));
}

const subtabsM1 = [
  { btn: "subtab-m1-errores", box: "m1-box-errores" },
  { btn: "subtab-m1-biseccion", box: "m1-box-biseccion" },
  { btn: "subtab-m1-newton", box: "m1-box-newton" },
  { btn: "subtab-m1-puntofijo", box: "m1-box-puntofijo" }
];

subtabsM1.forEach((item) => {
  document.getElementById(item.btn).addEventListener("click", () => {
    subtabsM1.forEach((other) => {
      document.getElementById(other.btn).classList.toggle("activa", other.btn === item.btn);
      document.getElementById(other.box).classList.toggle("oculto", other.box !== item.box);
    });
  });
});

function abrirHerramientaDesde(vistaOrigen) {
  vistaAnteriorHerramienta = vistaOrigen;
  mostrarVista(vistaHerramienta);
}

btnHerramientaJugar.addEventListener("click", () => abrirHerramientaDesde(vistaJugar));
btnHerramientaMapas.addEventListener("click", () => abrirHerramientaDesde(vistaMapas));
btnHerramientaTutorial.addEventListener("click", () => abrirHerramientaDesde(vistaTutorial));
btnHerramientaNiveles.addEventListener("click", () => abrirHerramientaDesde(vistaNivelesMapa));
btnCerrarHerramienta.addEventListener("click", () => mostrarVista(vistaAnteriorHerramienta));

/* ==================== MAPA 1: CÁLCULOS ==================== */
document.getElementById("btn-calc-errores").addEventListener("click", () => {
  const x = parseNum(document.getElementById("err-x").value);
  const xtil = parseNum(document.getElementById("err-xtil").value);
  const proc = document.getElementById("m1-proc-errores");
  const tabla = document.getElementById("m1-tabla-errores");

  if ([x, xtil].some(Number.isNaN)) {
    proc.innerHTML = `<p class="mensaje error">Ingresa valores numéricos válidos.</p>`;
    return;
  }

  const ea = Math.abs(x - xtil);
  const er = x !== 0 ? ea / Math.abs(x) : 0;
  const erp = er * 100;

  proc.innerHTML = `
    <pre>1. Ea = |${x} - ${xtil}| = ${ea.toFixed(6)}
2. Er = ${ea.toFixed(6)} / ${Math.abs(x).toFixed(6)} = ${er.toFixed(6)}
3. Erp = ${er.toFixed(6)} × 100% = ${erp.toFixed(4)}%</pre>
  `;

  tabla.innerHTML = `
    <table class="tabla-mate">
      <thead><tr><th>x</th><th>x̃</th><th>Ea</th><th>Er</th><th>Erp (%)</th></tr></thead>
      <tbody><tr><td>${x}</td><td>${xtil}</td><td>${ea.toFixed(6)}</td><td>${er.toFixed(6)}</td><td>${erp.toFixed(4)}%</td></tr></tbody>
    </table>
  `;
});

document.getElementById("btn-calc-biseccion").addEventListener("click", () => {
  const funcion = document.getElementById("bis-fx").value.trim();
  let vl = parseNum(document.getElementById("bis-vl").value);
  let vs = parseNum(document.getElementById("bis-vs").value);
  const tol = parseNum(document.getElementById("bis-tol").value);
  const maxIter = Math.min(Math.max(parseInt(document.getElementById("bis-max").value, 10) || 12, 1), 50);

  const proc = document.getElementById("m1-proc-biseccion");
  const tabla = document.getElementById("m1-tabla-biseccion");
  const tablaGraf = document.getElementById("m1-tabla-graf-biseccion");

  if ([vl, vs, tol].some(Number.isNaN) || !funcion) {
    proc.innerHTML = `<p class="mensaje error">Completa f(x), Vl, Vs y Ea%.</p>`;
    return;
  }

  let fVl, fVs;
  try {
    fVl = evalExpr(funcion, vl);
    fVs = evalExpr(funcion, vs);
  } catch {
    proc.innerHTML = `<p class="mensaje error">Error al evaluar f(x).</p>`;
    return;
  }

  if (fVl * fVs >= 0) {
    proc.innerHTML = `<p class="mensaje error">No hay cambio de signo en [${vl}, ${vs}].</p>`;
    tabla.innerHTML = "";
    return;
  }

  let n = 0;
  let xrActual = 0;
  let errorActual = 100;
  let filas = "";
  let pasosTexto = "";

  while (errorActual > tol && n <= maxIter) {
    const xrNuevo = (vl + vs) / 2;
    const fXr = evalExpr(funcion, xrNuevo);
    if (n > 0 && xrNuevo !== 0) {
      errorActual = Math.abs((xrNuevo - xrActual) / xrNuevo) * 100;
    }
    filas += `<tr>
      <td>${n}</td>
      <td>${vl.toFixed(6)}</td>
      <td>${vs.toFixed(6)}</td>
      <td>${xrNuevo.toFixed(6)}</td>
      <td>${fXr.toFixed(6)}</td>
      <td>${n === 0 ? "----" : errorActual.toFixed(6)}</td>
    </tr>`;
    pasosTexto += `Iter ${n}: xr = (${vl.toFixed(4)} + ${vs.toFixed(4)}) / 2 = ${xrNuevo.toFixed(6)} | f(xr) = ${fXr.toFixed(6)}\n`;

    const fVlAct = evalExpr(funcion, vl);
    if (fVlAct * fXr < 0) vs = xrNuevo;
    else if (fVlAct * fXr > 0) vl = xrNuevo;
    else errorActual = 0;

    xrActual = xrNuevo;
    n++;
  }

  proc.innerHTML = `<pre>${pasosTexto}\nRaíz = ${xrActual.toFixed(6)} | Ea% = ${errorActual.toFixed(6)}%</pre>`;
  tabla.innerHTML = `
    <table class="tabla-mate">
      <thead><tr><th>n</th><th>Vl</th><th>Vs</th><th>x_r</th><th>f(x_r)</th><th>Ea%</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
  `;
  tablaGraf.innerHTML = graficarCurvaConTabla(
    "canvas-graf-biseccion",
    (val) => evalExpr(funcion, val),
    Math.min(vl, vs) - 1,
    Math.max(vl, vs) + 1,
    { x: xrActual, y: evalExpr(funcion, xrActual) },
    "f(x)"
  );
});

document.getElementById("btn-calc-newton").addEventListener("click", () => {
  const funcion = document.getElementById("nr-fx").value.trim();
  let xAct = parseNum(document.getElementById("nr-x0").value);
  const tol = parseNum(document.getElementById("nr-tol").value);
  const maxIter = Math.min(Math.max(parseInt(document.getElementById("nr-max").value, 10) || 15, 1), 80);

  const proc = document.getElementById("m1-proc-newton");
  const tabla = document.getElementById("m1-tabla-newton");
  const tablaGraf = document.getElementById("m1-tabla-graf-newton");

  if ([xAct, tol].some(Number.isNaN) || !funcion) {
    proc.innerHTML = `<p class="mensaje error">Completa f(x), x₀ y Ea%.</p>`;
    return;
  }

  try {
    evalExpr(funcion, xAct);
  } catch {
    proc.innerHTML = `<p class="mensaje error">Revisa la sintaxis de f(x).</p>`;
    return;
  }

  const h = 1e-6;
  let n = 0;
  let errorAct = 100;
  let filas = "";
  let pasosTexto = "";

  while (errorAct > tol && n < maxIter) {
    const fx = evalExpr(funcion, xAct);
    const dfx = (evalExpr(funcion, xAct + h) - evalExpr(funcion, xAct - h)) / (2 * h);
    if (Math.abs(dfx) < 1e-12) break;

    filas += `<tr>
      <td>${n}</td>
      <td>${xAct.toFixed(6)}</td>
      <td>${fx.toFixed(6)}</td>
      <td>${dfx.toFixed(6)}</td>
      <td>${n === 0 ? "----" : errorAct.toFixed(6)}</td>
    </tr>`;

    const xSig = xAct - fx / dfx;
    if (xSig !== 0) {
      errorAct = Math.abs((xSig - xAct) / xSig) * 100;
    }
    pasosTexto += `Iter ${n}: x_${n + 1} = ${xAct.toFixed(5)} - (${fx.toFixed(5)} / ${dfx.toFixed(5)}) = ${xSig.toFixed(6)}\n`;
    xAct = xSig;
    n++;
  }

  const fxFinal = evalExpr(funcion, xAct);
  const dfxFinal = (evalExpr(funcion, xAct + h) - evalExpr(funcion, xAct - h)) / (2 * h);
  filas += `<tr>
    <td>${n}</td>
    <td>${xAct.toFixed(6)}</td>
    <td>${fxFinal.toFixed(6)}</td>
    <td>${dfxFinal.toFixed(6)}</td>
    <td>${errorAct.toFixed(6)}</td>
  </tr>`;

  proc.innerHTML = `<pre>${pasosTexto}\nRaíz = ${xAct.toFixed(6)} | Ea% = ${errorAct.toFixed(6)}%</pre>`;
  tabla.innerHTML = `
    <table class="tabla-mate">
      <thead><tr><th>n</th><th>x_n</th><th>f(x_n)</th><th>f'(x_n)</th><th>Ea%</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
  `;
  tablaGraf.innerHTML = graficarCurvaConTabla(
    "canvas-graf-newton",
    (val) => evalExpr(funcion, val),
    xAct - 4,
    xAct + 4,
    { x: xAct, y: fxFinal },
    "f(x)"
  );
});

document.getElementById("btn-calc-puntofijo").addEventListener("click", () => {
  const gx = document.getElementById("pf-gx").value.trim();
  let xAct = parseNum(document.getElementById("pf-x0").value);
  const tol = parseNum(document.getElementById("pf-tol").value);
  const maxIter = Math.min(Math.max(parseInt(document.getElementById("pf-max").value, 10) || 12, 1), 60);

  const proc = document.getElementById("m1-proc-puntofijo");
  const tabla = document.getElementById("m1-tabla-puntofijo");
  const tablaGraf = document.getElementById("m1-tabla-graf-puntofijo");

  if ([xAct, tol].some(Number.isNaN) || !gx) {
    proc.innerHTML = `<p class="mensaje error">Completa g(x), x₀ y Ea%.</p>`;
    return;
  }

  try {
    evalExpr(gx, xAct);
  } catch {
    proc.innerHTML = `<p class="mensaje error">Revisa la sintaxis de g(x).</p>`;
    return;
  }

  let n = 0;
  let errorAct = 100;
  let filas = "";
  let pasosTexto = "";

  while (errorAct > tol && n < maxIter) {
    const xSig = evalExpr(gx, xAct);
    if (n > 0 && xSig !== 0) {
      errorAct = Math.abs((xSig - xAct) / xSig) * 100;
    }
    filas += `<tr>
      <td>${n}</td>
      <td>${xAct.toFixed(6)}</td>
      <td>${xSig.toFixed(6)}</td>
      <td>${n === 0 ? "----" : errorAct.toFixed(6)}</td>
    </tr>`;
    pasosTexto += `Iter ${n}: x_${n + 1} = g(${xAct.toFixed(5)}) = ${xSig.toFixed(6)}\n`;
    xAct = xSig;
    n++;
  }

  proc.innerHTML = `<pre>${pasosTexto}\nRaíz = ${xAct.toFixed(6)} | Ea% = ${errorAct.toFixed(6)}%</pre>`;
  tabla.innerHTML = `
    <table class="tabla-mate">
      <thead><tr><th>n</th><th>x_n</th><th>g(x_n)</th><th>Ea%</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
  `;
  tablaGraf.innerHTML = graficarCurvaConTabla(
    "canvas-graf-puntofijo",
    (val) => evalExpr(gx, val),
    xAct - 4,
    xAct + 4,
    { x: xAct, y: evalExpr(gx, xAct) },
    "g(x)"
  );
});

/* ==================== MAPA 2: MATRICES 100% EN FRACCIONES ==================== */
const gridMatA = document.getElementById("grid-matriz-a");
const gridMatB = document.getElementById("grid-matriz-b");
const gridVecRhs = document.getElementById("grid-vector-rhs");
const selectTamMat = document.getElementById("mat-tam");
const selectMetodoMat = document.getElementById("mat-metodo");
const selectOpTipo = document.getElementById("mat-op-tipo");
const subOperaciones = document.getElementById("m2-sub-operaciones");
const subJacobi = document.getElementById("m2-sub-jacobi");
const campoEscalar = document.getElementById("m2-campo-escalar");
const bloqueMatB = document.getElementById("bloque-matriz-b");
const bloqueVecRhs = document.getElementById("bloque-vector-rhs");
const sistemaPreview = document.getElementById("m2-sistema-preview");

function limpiarSalidasMapa2() {
  document.getElementById("m2-proc").innerHTML = "";
  document.getElementById("m2-tabla").innerHTML = "";
  document.getElementById("canvas-graf-mat").classList.add("oculto");
}

function construirCeldasMatrices(tam, valoresA = null, valoresB = null, valoresRhs = null) {
  gridMatA.style.gridTemplateColumns = `repeat(${tam}, 74px)`;
  gridMatB.style.gridTemplateColumns = `repeat(${tam}, 74px)`;
  gridMatA.innerHTML = "";
  gridMatB.innerHTML = "";
  gridVecRhs.innerHTML = "";

  for (let i = 0; i < tam; i++) {
    for (let j = 0; j < tam; j++) {
      const inpA = document.createElement("input");
      inpA.type = "text";
      inpA.className = "celda-num mat-a-cell";
      inpA.dataset.i = i;
      inpA.dataset.j = j;
      inpA.value = valoresA?.[i]?.[j] ?? (i === j ? "2" : "1");
      inpA.addEventListener("input", actualizarVistaSistemaLineal);
      gridMatA.appendChild(inpA);

      const inpB = document.createElement("input");
      inpB.type = "text";
      inpB.className = "celda-num mat-b-cell";
      inpB.dataset.i = i;
      inpB.dataset.j = j;
      inpB.value = valoresB?.[i]?.[j] ?? (i === j ? "1" : "0");
      gridMatB.appendChild(inpB);
    }

    const inpRhs = document.createElement("input");
    inpRhs.type = "text";
    inpRhs.className = "celda-num vec-rhs-cell";
    inpRhs.dataset.i = i;
    inpRhs.value = valoresRhs?.[i] ?? `${i + 4}`;
    inpRhs.addEventListener("input", actualizarVistaSistemaLineal);
    gridVecRhs.appendChild(inpRhs);
  }
  actualizarVistaSistemaLineal();
}

function leerMatrizFraccDesdeCeldas(selectorClase, tam) {
  const celdas = document.querySelectorAll(selectorClase);
  const mat = Array.from({ length: tam }, () => Array.from({ length: tam }, () => crearFraccion(0, 1)));
  celdas.forEach((c) => {
    const i = Number(c.dataset.i);
    const j = Number(c.dataset.j);
    mat[i][j] = parseFraccion(c.value);
  });
  return mat;
}

function leerVectorFraccDesdeCeldas(tam) {
  const celdas = document.querySelectorAll(".vec-rhs-cell");
  const vec = Array.from({ length: tam }, () => crearFraccion(0, 1));
  celdas.forEach((c) => {
    vec[Number(c.dataset.i)] = parseFraccion(c.value);
  });
  return vec;
}

function actualizarVistaSistemaLineal() {
  const tam = Number(selectTamMat.value);
  const metodo = selectMetodoMat.value;
  const usaSistema = ["gauss", "gaussjordan", "cramer", "lu", "jacobi"].includes(metodo);

  if (!usaSistema) {
    sistemaPreview.classList.add("oculto");
    return;
  }

  let A, rhs;
  try {
    A = leerMatrizFraccDesdeCeldas(".mat-a-cell", tam);
    rhs = leerVectorFraccDesdeCeldas(tam);
  } catch {
    return;
  }

  const vars = ["x", "y", "z", "w"];
  const ecuacionesHtml = A.map((fila, i) => {
    const terminos = fila.map((coef, j) => {
      const neg = coef.n < 0n;
      const absStr = fmtFracc(absFracc(coef));
      const signo = j === 0 ? (neg ? "-" : "") : neg ? " - " : " + ";
      return `${signo}${absStr}${vars[j]}`;
    });
    return `<div>${terminos.join("")} = ${fmtFracc(rhs[i])}</div>`;
  }).join("");

  sistemaPreview.classList.remove("oculto");
  sistemaPreview.innerHTML = `
    <div class="llave-sistema-wrap">
      <span class="llave-izq">{</span>
      <div class="ecuaciones-lista">${ecuacionesHtml}</div>
    </div>
  `;
}

function configurarControlesPorMetodoMatriz() {
  limpiarSalidasMapa2();
  const metodo = selectMetodoMat.value;
  const opTipo = selectOpTipo.value;

  subOperaciones.classList.toggle("oculto", metodo !== "operaciones");
  subJacobi.classList.toggle("oculto", metodo !== "jacobi");
  campoEscalar.classList.toggle("oculto", metodo !== "operaciones" || opTipo !== "escalar");

  const necesitaB = metodo === "operaciones" && ["suma", "resta", "multiplicacion"].includes(opTipo);
  const necesitaRhs = ["gauss", "gaussjordan", "cramer", "lu", "jacobi"].includes(metodo);

  bloqueMatB.classList.toggle("oculto", !necesitaB);
  bloqueVecRhs.classList.toggle("oculto", !necesitaRhs);

  actualizarVistaSistemaLineal();
}

function resolverSistemaGaussFracc(matA, vecB, completoJordan = false) {
  const n = matA.length;
  const M = matA.map((fila, i) => [...fila, vecB[i]]);
  const estados = [{ label: "Inicial:", mat: M.map((r) => [...r]) }];

  for (let col = 0; col < n; col++) {
    let pivoteFila = col;
    for (let f = col + 1; f < n; f++) {
      if (fraccToFloat(absFracc(M[f][col])) > fraccToFloat(absFracc(M[pivoteFila][col]))) {
        pivoteFila = f;
      }
    }
    if (esCeroFracc(M[pivoteFila][col])) {
      return { error: "Sistema sin solución única (pivote = 0)." };
    }
    if (pivoteFila !== col) {
      [M[col], M[pivoteFila]] = [M[pivoteFila], M[col]];
      estados.push({ label: `F${col + 1} ↔ F${pivoteFila + 1}:`, mat: M.map((r) => [...r]) });
    }

    if (completoJordan) {
      const piv = M[col][col];
      if (!(piv.n === 1n && piv.d === 1n)) {
        for (let c = col; c <= n; c++) M[col][c] = divFracc(M[col][c], piv);
        estados.push({ label: `F${col + 1} / (${fmtFracc(piv)}):`, mat: M.map((r) => [...r]) });
      }
      for (let f = 0; f < n; f++) {
        if (f !== col && !esCeroFracc(M[f][col])) {
          const factor = M[f][col];
          for (let c = col; c <= n; c++) {
            M[f][c] = resFracc(M[f][c], mulFracc(factor, M[col][c]));
          }
          estados.push({ label: `F${f + 1} - (${fmtFracc(factor)})F${col + 1}:`, mat: M.map((r) => [...r]) });
        }
      }
    } else {
      for (let f = col + 1; f < n; f++) {
        if (!esCeroFracc(M[f][col])) {
          const factor = divFracc(M[f][col], M[col][col]);
          for (let c = col; c <= n; c++) {
            M[f][c] = resFracc(M[f][c], mulFracc(factor, M[col][c]));
          }
          estados.push({ label: `F${f + 1} - (${fmtFracc(factor)})F${col + 1}:`, mat: M.map((r) => [...r]) });
        }
      }
    }
  }

  const x = Array.from({ length: n }, () => crearFraccion(0, 1));
  for (let i = n - 1; i >= 0; i--) {
    let suma = M[i][n];
    for (let j = i + 1; j < n; j++) {
      suma = resFracc(suma, mulFracc(M[i][j], x[j]));
    }
    x[i] = divFracc(suma, M[i][i]);
  }

  return { x, estados };
}

function verificarSistemaFracc(A, rhs, sol) {
  return A.map((fila, i) => {
    let evalIzq = crearFraccion(0, 1);
    for (let j = 0; j < fila.length; j++) {
      evalIzq = sumFracc(evalIzq, mulFracc(fila[j], sol[j]));
    }
    return `Ec.${i + 1}: ${fmtFracc(evalIzq)} = ${fmtFracc(rhs[i])}`;
  });
}

function determinanteFracc(mat) {
  const n = mat.length;
  if (n === 1) return mat[0][0];
  if (n === 2) return resFracc(mulFracc(mat[0][0], mat[1][1]), mulFracc(mat[0][1], mat[1][0]));
  let det = crearFraccion(0, 1);
  for (let c = 0; c < n; c++) {
    const sub = mat.slice(1).map((fila) => fila.filter((_, idx) => idx !== c));
    const prod = mulFracc(mat[0][c], determinanteFracc(sub));
    det = c % 2 === 0 ? sumFracc(det, prod) : resFracc(det, prod);
  }
  return det;
}

function inversaFracc(mat) {
  const n = mat.length;
  const aug = mat.map((fila, i) => [
    ...fila,
    ...Array.from({ length: n }, (_, j) => (i === j ? crearFraccion(1, 1) : crearFraccion(0, 1)))
  ]);

  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let f = col + 1; f < n; f++) {
      if (fraccToFloat(absFracc(aug[f][col])) > fraccToFloat(absFracc(aug[piv][col]))) piv = f;
    }
    if (esCeroFracc(aug[piv][col])) return null;
    if (piv !== col) [aug[col], aug[piv]] = [aug[piv], aug[col]];

    const div = aug[col][col];
    for (let c = 0; c < 2 * n; c++) aug[col][c] = divFracc(aug[col][c], div);

    for (let f = 0; f < n; f++) {
      if (f !== col && !esCeroFracc(aug[f][col])) {
        const fac = aug[f][col];
        for (let c = 0; c < 2 * n; c++) {
          aug[f][c] = resFracc(aug[f][c], mulFracc(fac, aug[col][c]));
        }
      }
    }
  }
  return aug.map((fila) => fila.slice(n));
}

construirCeldasMatrices(3, [["2", "6", "1"], ["1", "2", "-1"], ["5", "7", "-4"]], [["1", "2", "0"], ["0", "3", "1"], ["2", "0", "1"]], ["7", "-1", "9"]);
configurarControlesPorMetodoMatriz();

selectTamMat.addEventListener("change", () => {
  construirCeldasMatrices(Number(selectTamMat.value));
  configurarControlesPorMetodoMatriz();
});
selectMetodoMat.addEventListener("change", configurarControlesPorMetodoMatriz);
selectOpTipo.addEventListener("change", configurarControlesPorMetodoMatriz);

document.getElementById("btn-limpiar-mat").addEventListener("click", () => {
  const tam = Number(selectTamMat.value);
  construirCeldasMatrices(
    tam,
    Array.from({ length: tam }, () => Array(tam).fill("0")),
    Array.from({ length: tam }, () => Array(tam).fill("0")),
    Array(tam).fill("0")
  );
  limpiarSalidasMapa2();
});

document.getElementById("btn-llenar-ejemplo-mat").addEventListener("click", () => {
  const tam = Number(selectTamMat.value);
  if (tam === 2) {
    construirCeldasMatrices(2, [["4", "1"], ["1", "3"]], [["2", "1"], ["0", "5"]], ["9", "7"]);
  } else if (tam === 3) {
    construirCeldasMatrices(
      3,
      [["2", "6", "1"], ["1", "2", "-1"], ["5", "7", "-4"]],
      [["1", "2", "0"], ["0", "3", "1"], ["2", "0", "1"]],
      ["7", "-1", "9"]
    );
  } else {
    construirCeldasMatrices(
      4,
      [["5", "1", "0", "0"], ["1", "6", "1", "0"], ["0", "1", "6", "1"], ["0", "0", "1", "5"]],
      [["1", "0", "0", "0"], ["0", "1", "0", "0"], ["0", "0", "1", "0"], ["0", "0", "0", "1"]],
      ["6", "8", "8", "6"]
    );
  }
  limpiarSalidasMapa2();
});

document.getElementById("btn-calc-mat").addEventListener("click", () => {
  const tam = Number(selectTamMat.value);
  const metodo = selectMetodoMat.value;
  const opTipo = selectOpTipo.value;
  const iterJacobi = Math.min(Math.max(parseInt(document.getElementById("mat-iter-jacobi").value, 10) || 5, 1), 20);

  const proc = document.getElementById("m2-proc");
  const tabla = document.getElementById("m2-tabla");
  const canvasMat = document.getElementById("canvas-graf-mat");
  canvasMat.classList.add("oculto");
  tabla.innerHTML = "";

  let A, B, rhs, escalar;
  try {
    A = leerMatrizFraccDesdeCeldas(".mat-a-cell", tam);
    B = leerMatrizFraccDesdeCeldas(".mat-b-cell", tam);
    rhs = leerVectorFraccDesdeCeldas(tam);
    escalar = parseFraccion(document.getElementById("mat-escalar").value);
  } catch {
    proc.innerHTML = `<p class="mensaje error">Ingresa números enteros o fracciones válidas (ej. 3, -1/2, 4/5).</p>`;
    return;
  }

  if (metodo === "tipos") {
    const diagonal = A.every((r, i) => r.every((v, j) => i === j || esCeroFracc(v)));
    const simetrica = A.every((r, i) => r.every((v, j) => v.n === A[j][i].n && v.d === A[j][i].d));
    const triangularSup = A.every((r, i) => r.every((v, j) => i <= j || esCeroFracc(v)));
    const triangularInf = A.every((r, i) => r.every((v, j) => i >= j || esCeroFracc(v)));
    const nula = A.every((r) => r.every(esCeroFracc));
    const det = determinanteFracc(A);

    const tipos = [
      `Cuadrada (${tam}×${tam})`,
      nula ? "Nula" : "No nula",
      diagonal ? "Diagonal" : "No diagonal",
      triangularSup ? "Triangular superior" : "",
      triangularInf ? "Triangular inferior" : "",
      simetrica ? "Simétrica" : "No simétrica",
      !esCeroFracc(det) ? `Invertible (det = ${fmtFracc(det)})` : "Singular (det = 0)"
    ].filter(Boolean);

    proc.innerHTML =
      renderMatrizFraccHtml(A, "A =") +
      `<pre>Clasificación: ${tipos.join(" · ")}</pre>`;
  } else if (metodo === "operaciones") {
    if (opTipo === "suma") {
      const res = A.map((r, i) => r.map((v, j) => sumFracc(v, B[i][j])));
      proc.innerHTML =
        renderMatrizFraccHtml(A, "A =") +
        renderMatrizFraccHtml(B, "B =") +
        renderMatrizFraccHtml(res, "A + B =");
    } else if (opTipo === "resta") {
      const res = A.map((r, i) => r.map((v, j) => resFracc(v, B[i][j])));
      proc.innerHTML =
        renderMatrizFraccHtml(A, "A =") +
        renderMatrizFraccHtml(B, "B =") +
        renderMatrizFraccHtml(res, "A - B =");
    } else if (opTipo === "multiplicacion") {
      const res = Array.from({ length: tam }, (_, i) =>
        Array.from({ length: tam }, (__, j) => {
          let acc = crearFraccion(0, 1);
          for (let k = 0; k < tam; k++) acc = sumFracc(acc, mulFracc(A[i][k], B[k][j]));
          return acc;
        })
      );
      proc.innerHTML =
        renderMatrizFraccHtml(A, "A =") +
        renderMatrizFraccHtml(B, "B =") +
        renderMatrizFraccHtml(res, "A · B =");
    } else if (opTipo === "escalar") {
      const res = A.map((r) => r.map((v) => mulFracc(escalar, v)));
      proc.innerHTML =
        renderMatrizFraccHtml(A, "A =") +
        renderMatrizFraccHtml(res, `(${fmtFracc(escalar)}) · A =`);
    } else if (opTipo === "transpuesta") {
      const res = A[0].map((_, j) => A.map((r) => r[j]));
      proc.innerHTML =
        renderMatrizFraccHtml(A, "A =") +
        renderMatrizFraccHtml(res, "Aᵀ =");
    }
  } else if (metodo === "gauss" || metodo === "gaussjordan") {
    const res = resolverSistemaGaussFracc(A, rhs, metodo === "gaussjordan");
    if (res.error) {
      proc.innerHTML = `<p class="mensaje error">${res.error}</p>`;
      return;
    }
    const verif = verificarSistemaFracc(A, rhs, res.x);
    const matricesPasos = res.estados
      .map((st) => renderMatrizFraccHtml(st.mat, st.label, true))
      .join("");

    proc.innerHTML =
      matricesPasos +
      `<pre>Solución: ${res.x.map((v, idx) => `x${idx + 1} = ${fmtFracc(v)}`).join(" | ")}\nVerificación:\n${verif.join("\n")}</pre>`;

    tabla.innerHTML = `
      <table class="tabla-mate">
        <thead><tr>${res.x.map((_, idx) => `<th>x_${idx + 1}</th>`).join("")}</tr></thead>
        <tbody><tr>${res.x.map((v) => `<td>${fmtFracc(v)}</td>`).join("")}</tr></tbody>
      </table>
    `;
  } else if (metodo === "inversa") {
    const det = determinanteFracc(A);
    const inv = inversaFracc(A);
    if (!inv || esCeroFracc(det)) {
      proc.innerHTML = `<p class="mensaje error">det(A) = 0, no existe A⁻¹.</p>`;
      return;
    }
    const prodVerif = Array.from({ length: tam }, (_, i) =>
      Array.from({ length: tam }, (__, j) => {
        let acc = crearFraccion(0, 1);
        for (let k = 0; k < tam; k++) acc = sumFracc(acc, mulFracc(A[i][k], inv[k][j]));
        return acc;
      })
    );
    proc.innerHTML =
      renderMatrizFraccHtml(A, "A =") +
      renderMatrizFraccHtml(inv, "A⁻¹ =") +
      renderMatrizFraccHtml(prodVerif, "Verif. A·A⁻¹ =") +
      `<pre>det(A) = ${fmtFracc(det)}</pre>`;
  } else if (metodo === "cramer") {
    const detA = determinanteFracc(A);
    if (esCeroFracc(detA)) {
      proc.innerHTML = `<p class="mensaje error">Δ = det(A) = 0; Cramer no aplicable.</p>`;
      return;
    }
    const sols = [];
    const filasTabla = [];
    let matricesCramer = renderMatrizFraccHtml(A, `Δ = ${fmtFracc(detA)} | A =`);

    for (let col = 0; col < tam; col++) {
      const Ai = A.map((fila, i) => fila.map((val, j) => (j === col ? rhs[i] : val)));
      const detAi = determinanteFracc(Ai);
      const xi = divFracc(detAi, detA);
      sols.push(xi);
      matricesCramer += renderMatrizFraccHtml(Ai, `Δ${col + 1} = ${fmtFracc(detAi)} | A${col + 1} =`);
      filasTabla.push(`<tr><td>x_${col + 1}</td><td>${fmtFracc(detAi)}</td><td>${fmtFracc(detA)}</td><td>${fmtFracc(xi)}</td></tr>`);
    }
    const verif = verificarSistemaFracc(A, rhs, sols);
    proc.innerHTML = matricesCramer + `<pre>Verificación:\n${verif.join("\n")}</pre>`;
    tabla.innerHTML = `
      <table class="tabla-mate">
        <thead><tr><th>Variable</th><th>Δᵢ</th><th>Δ</th><th>xᵢ = Δᵢ/Δ</th></tr></thead>
        <tbody>${filasTabla.join("")}</tbody>
      </table>
    `;
  } else if (metodo === "lu") {
    const L = Array.from({ length: tam }, (_, i) =>
      Array.from({ length: tam }, (__, j) => (i === j ? crearFraccion(1, 1) : crearFraccion(0, 1)))
    );
    const U = A.map((r) => [...r]);

    for (let k = 0; k < tam; k++) {
      if (esCeroFracc(U[k][k])) {
        proc.innerHTML = `<p class="mensaje error">Pivote cero en LU sin pivoteo.</p>`;
        return;
      }
      for (let i = k + 1; i < tam; i++) {
        L[i][k] = divFracc(U[i][k], U[k][k]);
        for (let j = k; j < tam; j++) {
          U[i][j] = resFracc(U[i][j], mulFracc(L[i][k], U[k][j]));
        }
      }
    }

    const y = Array.from({ length: tam }, () => crearFraccion(0, 1));
    for (let i = 0; i < tam; i++) {
      let sum = rhs[i];
      for (let j = 0; j < i; j++) sum = resFracc(sum, mulFracc(L[i][j], y[j]));
      y[i] = divFracc(sum, L[i][i]);
    }
    const x = Array.from({ length: tam }, () => crearFraccion(0, 1));
    for (let i = tam - 1; i >= 0; i--) {
      let sum = y[i];
      for (let j = i + 1; j < tam; j++) sum = resFracc(sum, mulFracc(U[i][j], x[j]));
      x[i] = divFracc(sum, U[i][i]);
    }

    const verif = verificarSistemaFracc(A, rhs, x);
    proc.innerHTML =
      renderMatrizFraccHtml(A, "A =") +
      renderMatrizFraccHtml(L, "L =") +
      renderMatrizFraccHtml(U, "U =") +
      `<pre>L·y = b → y = [${y.map(fmtFracc).join(", ")}]\nU·x = y → x = [${x.map(fmtFracc).join(", ")}]\nVerificación:\n${verif.join("\n")}</pre>`;
  } else if (metodo === "jacobi") {
    for (let i = 0; i < tam; i++) {
      if (esCeroFracc(A[i][i])) {
        proc.innerHTML = `<p class="mensaje error">Diagonal principal con cero.</p>`;
        return;
      }
    }

    let xAct = Array.from({ length: tam }, () => crearFraccion(0, 1));
    const historial = [xAct.map(fraccToFloat)];
    let filas = "";
    let texto = "";

    for (let k = 1; k <= iterJacobi; k++) {
      const xSig = Array.from({ length: tam }, () => crearFraccion(0, 1));
      for (let i = 0; i < tam; i++) {
        let suma = crearFraccion(0, 1);
        for (let j = 0; j < tam; j++) {
          if (j !== i) suma = sumFracc(suma, mulFracc(A[i][j], xAct[j]));
        }
        xSig[i] = divFracc(resFracc(rhs[i], suma), A[i][i]);
      }
      historial.push(xSig.map(fraccToFloat));
      filas += `<tr><td>${k}</td>${xSig.map((v) => `<td>${fmtFracc(v)}</td>`).join("")}</tr>`;
      texto += `Iter ${k}: [${xSig.map(fmtFracc).join(", ")}]\n`;
      xAct = xSig;
    }

    const verif = verificarSistemaFracc(A, rhs, xAct);
    proc.innerHTML =
      renderMatrizFraccHtml(A, "A =") +
      `<pre>${texto}\nVerificación:\n${verif.join("\n")}</pre>`;
    tabla.innerHTML = `
      <table class="tabla-mate">
        <thead><tr><th>k</th>${Array.from({ length: tam }, (_, i) => `<th>x_${i + 1}</th>`).join("")}</tr></thead>
        <tbody>${filas}</tbody>
      </table>
    `;

    canvasMat.classList.remove("oculto");
    const { ctx, w, h } = prepararCanvasBlanco("canvas-graf-mat");
    const allVals = historial.flat().map(Math.abs);
    const maxY = Math.max(1, ...allVals) * 1.2;
    const toPx = (k) => 48 + (k / Math.max(1, historial.length - 1)) * (w - 66);
    const toPy = (v) => 24 + (1 - (v + maxY) / (2 * maxY)) * (h - 52);

    dibujarEjesConCoordenadas(ctx, w, h, 0, historial.length - 1, -maxY, maxY, toPx, toPy, historial.length - 1, 5);
    const colores = ["#2563eb", "#16a34a", "#dc2626", "#9333ea"];

    for (let idxVar = 0; idxVar < tam; idxVar++) {
      ctx.strokeStyle = colores[idxVar % colores.length];
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      historial.forEach((vec, k) => {
        const px = toPx(k);
        const py = toPy(vec[idxVar]);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }
  }
});

/* ==================== MAPA 3: INTERPOLACIÓN ==================== */
const listaPuntosUx = document.getElementById("lista-puntos-ux");
let puntosInterp = [
  { x: "1", y: "2" },
  { x: "0", y: "4" },
  { x: "-3", y: "-2" }
];

function renderizarPuntosInterp() {
  listaPuntosUx.innerHTML = "";
  puntosInterp.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "tarjeta-punto-ux";
    card.innerHTML = `
      <strong>P${idx}:</strong>
      <span>x${idx}=</span><input type="text" class="pt-x-inp" data-idx="${idx}" value="${p.x}" />
      <span>y${idx}=</span><input type="text" class="pt-y-inp" data-idx="${idx}" value="${p.y}" />
    `;
    listaPuntosUx.appendChild(card);
  });

  document.querySelectorAll(".pt-x-inp").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      puntosInterp[Number(e.target.dataset.idx)].x = e.target.value;
    });
  });
  document.querySelectorAll(".pt-y-inp").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      puntosInterp[Number(e.target.dataset.idx)].y = e.target.value;
    });
  });
}

renderizarPuntosInterp();

document.getElementById("btn-agregar-punto").addEventListener("click", () => {
  const ultimoX = parseNum(puntosInterp[puntosInterp.length - 1]?.x) || 0;
  puntosInterp.push({ x: String(ultimoX + 1), y: "0" });
  renderizarPuntosInterp();
});

document.getElementById("btn-quitar-punto").addEventListener("click", () => {
  if (puntosInterp.length > 2) {
    puntosInterp.pop();
    renderizarPuntosInterp();
  }
});

function multiplicarPolinomiosNum(p1, p2) {
  const res = Array(p1.length + p2.length - 1).fill(0);
  for (let i = 0; i < p1.length; i++) {
    for (let j = 0; j < p2.length; j++) {
      res[i + j] += p1[i] * p2[j];
    }
  }
  return res;
}

function sumarPolinomiosNum(p1, p2) {
  const maxLen = Math.max(p1.length, p2.length);
  const res = Array(maxLen).fill(0);
  for (let i = 0; i < p1.length; i++) res[i] += p1[i];
  for (let i = 0; i < p2.length; i++) res[i] += p2[i];
  return res;
}

function formatearPolinomioNum(coeffs) {
  const partes = [];
  for (let g = coeffs.length - 1; g >= 0; g--) {
    const c = coeffs[g];
    if (Math.abs(c) < 1e-10) continue;
    const absC = Math.abs(c);
    const numStr = Number(absC.toFixed(4)).toString();
    let term = g === 0 ? numStr : g === 1 ? (absC === 1 ? "x" : `${numStr}*x`) : (absC === 1 ? `x^${g}` : `${numStr}*x^${g}`);
    if (!partes.length) {
      partes.push(c < 0 ? `-${term}` : term);
    } else {
      partes.push(`${c < 0 ? " - " : " + "}${term}`);
    }
  }
  return partes.length ? partes.join("") : "0";
}

document.getElementById("btn-calc-int").addEventListener("click", () => {
  const metodo = document.getElementById("int-metodo").value;
  const tabIni = parseNum(document.getElementById("int-tab-ini").value);
  const tabFin = parseNum(document.getElementById("int-tab-fin").value);

  const pts = puntosInterp.map((p) => ({ x: parseNum(p.x), y: parseNum(p.y) }));
  const proc = document.getElementById("m3-proc");
  const tabla = document.getElementById("m3-tabla");
  const tablaTab = document.getElementById("m3-tabla-tabulacion");

  if (pts.some((p) => Number.isNaN(p.x) || Number.isNaN(p.y)) || [tabIni, tabFin].some(Number.isNaN)) {
    proc.innerHTML = `<p class="mensaje error">Ingresa números válidos en los puntos y en el rango de tabulación.</p>`;
    return;
  }

  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (Math.abs(pts[i].x - pts[j].x) < 1e-11) {
        proc.innerHTML = `<p class="mensaje error">No puede haber dos puntos con la misma abscisa x.</p>`;
        return;
      }
    }
  }

  const n = pts.length;
  let poliCoeffs = [0];
  let textoPasos = "";

  if (metodo === "lineal") {
    const p0 = pts[0];
    const p1 = pts[1];
    const m = (p1.y - p0.y) / (p1.x - p0.x);
    const b = p0.y - m * p0.x;
    poliCoeffs = [b, m];
    textoPasos =
      `--- COEFICIENTES ---\n` +
      `a_0 = ${b.toFixed(4)}\n` +
      `a_1 (pendiente m) = (${p1.y} - ${p0.y}) / (${p1.x} - ${p0.x}) = ${m.toFixed(4)}\n\n` +
      `--- POLINOMIO RESULTANTE ---\n` +
      `Grado del polinomio: 1\n` +
      `P(x) = ${formatearPolinomioNum(poliCoeffs)}`;

    tabla.innerHTML = `
      <table class="tabla-mate">
        <thead><tr><th>x₀</th><th>y₀</th><th>x₁</th><th>y₁</th><th>m</th></tr></thead>
        <tbody><tr><td>${p0.x}</td><td>${p0.y}</td><td>${p1.x}</td><td>${p1.y}</td><td>${m.toFixed(6)}</td></tr></tbody>
      </table>
    `;
  } else if (metodo === "newton") {
    const dd = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) dd[i][0] = pts[i].y;
    for (let j = 1; j < n; j++) {
      for (let i = 0; i < n - j; i++) {
        dd[i][j] = (dd[i + 1][j - 1] - dd[i][j - 1]) / (pts[i + j].x - pts[i].x);
      }
    }

    const coefsA = Array.from({ length: n }, (_, j) => dd[0][j]);
    const listaCoefsA = coefsA.map((c, idx) => `a_${idx} = ${Number(c.toFixed(6))}`).join("\n");

    let prodAct = [1];
    poliCoeffs = [coefsA[0]];
    let formaNewton = `${Number(coefsA[0].toFixed(4))}`;
    const pasosIter = [`Iteración 0: T_0(x) = a_0 = ${Number(coefsA[0].toFixed(4))}`];

    for (let i = 1; i < n; i++) {
      prodAct = multiplicarPolinomiosNum(prodAct, [-pts[i - 1].x, 1]);
      const aporte = prodAct.map((c) => c * coefsA[i]);
      poliCoeffs = sumarPolinomiosNum(poliCoeffs, aporte);

      const signo = coefsA[i] >= 0 ? " + " : " - ";
      const factores = Array.from({ length: i }, (_, k) =>
        pts[k].x >= 0 ? `(x - ${pts[k].x})` : `(x + ${Math.abs(pts[k].x)})`
      ).join("");
      formaNewton += `${signo}${Number(Math.abs(coefsA[i]).toFixed(4))}${factores}`;
      pasosIter.push(
        `Iteración ${i}: a_${i}${factores} = ${formatearPolinomioNum(aporte)}  →  P_${i}(x) = ${formatearPolinomioNum(poliCoeffs)}`
      );
    }

    textoPasos =
      `--- VALORES DE COEFICIENTES a_i ---\n${listaCoefsA}\n\n` +
      `--- ITERACIONES PASO A PASO ---\n${pasosIter.join("\n")}\n\n` +
      `--- POLINOMIO RESULTANTE ---\n` +
      `Grado del polinomio (n - 1): ${n - 1}\n` +
      `Forma Newton: P(x) = ${formaNewton}\n` +
      `Polinomio desarrollado: P(x) = ${formatearPolinomioNum(poliCoeffs)}`;

    const headers = ["j", "xⱼ", "f(xⱼ)", ...Array.from({ length: n - 1 }, (_, k) => `Orden ${k + 1}`)];
    const filas = pts
      .map((p, i) => {
        const cols = Array.from({ length: n - 1 }, (_, k) =>
          i < n - 1 - k ? `<td>${dd[i][k + 1].toFixed(4)}</td>` : `<td>-</td>`
        ).join("");
        return `<tr><td>${i}</td><td>${p.x}</td><td>${p.y.toFixed(4)}</td>${cols}</tr>`;
      })
      .join("");
    tabla.innerHTML = `<table class="tabla-mate"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${filas}</tbody></table>`;
  } else {
    poliCoeffs = Array(n).fill(0);
    const iteracionesLi = [];

    for (let i = 0; i < n; i++) {
      let polyNum = [1];
      let denom = 1;
      let numStr = "";
      let denStr = "";

      for (let j = 0; j < n; j++) {
        if (i !== j) {
          polyNum = multiplicarPolinomiosNum(polyNum, [-pts[j].x, 1]);
          denom *= pts[i].x - pts[j].x;
          numStr += `(x - ${pts[j].x})`;
          denStr += `(${pts[i].x} - ${pts[j].x})`;
        }
      }

      const factor = pts[i].y / denom;
      const aporte = polyNum.map((c) => c * factor);
      poliCoeffs = sumarPolinomiosNum(poliCoeffs, aporte);

      iteracionesLi.push(
        `Iteración ${i + 1} (i = ${i}):\n` +
          `  Fórmula: L_${i}(x) = ${numStr} / ${denStr}\n` +
          `  Desarrollado: L_${i}(x) = (${formatearPolinomioNum(polyNum)}) / (${Number(denom.toFixed(4))})\n` +
          `  Aporte y_${i}·L_${i}(x) = ${formatearPolinomioNum(aporte)}`
      );
    }

    textoPasos =
      `--- ITERACIONES DE L_i(x) ---\n${iteracionesLi.join("\n")}\n\n` +
      `--- POLINOMIO RESULTANTE ---\n` +
      `Grado del polinomio (n - 1): ${n - 1}\n` +
      `P(x) = ${formatearPolinomioNum(poliCoeffs)}`;

    tabla.innerHTML = `
      <table class="tabla-mate">
        <thead><tr><th>i</th><th>xᵢ</th><th>yᵢ</th></tr></thead>
        <tbody>${pts.map((p, idx) => `<tr><td>${idx}</td><td>${p.x}</td><td>${p.y}</td></tr>`).join("")}</tbody>
      </table>
    `;
  }

  const evalPoli = (xVal) => poliCoeffs.reduce((acc, c, g) => acc + c * Math.pow(xVal, g), 0);

  let todosCoinciden = true;
  const comprobacionLineas = pts.map((p) => {
    const yCalc = evalPoli(p.x);
    const ok = Math.abs(yCalc - p.y) < 1e-4;
    if (!ok) todosCoinciden = false;
    return `Punto (${p.x}, ${p.y}) -> P(${p.x}) = ${Number(yCalc.toFixed(6))} | Coincide: ${ok}`;
  });

  proc.innerHTML = `
    <pre>${textoPasos}\n\n--- COMPROBACIÓN CON COORDENADAS ORIGINALES ---\n${comprobacionLineas.join("\n")}\n${todosCoinciden ? "El polinomio interpola correctamente todas las coordenadas." : "El polinomio NO coincide en todas las coordenadas."}</pre>
  `;

  const desde = Math.round(Math.min(tabIni, tabFin));
  const hasta = Math.round(Math.max(tabIni, tabFin));
  const filasTab = [];
  const puntosGraf = [];

  for (let xv = desde; xv <= hasta; xv++) {
    const yv = evalPoli(xv);
    puntosGraf.push({ x: xv, y: yv });
    filasTab.push(`<tr><td>${xv}</td><td>${Number(yv.toFixed(6))}</td></tr>`);
  }

  tablaTab.innerHTML = `
    <h5>Tabulación (${desde} a ${hasta})</h5>
    <table class="tabla-mate">
      <thead><tr><th>x</th><th>P(x)</th></tr></thead>
      <tbody>${filasTab.join("")}</tbody>
    </table>
  `;

  const { ctx, w, h } = prepararCanvasBlanco("canvas-graf-int");
  const xMin = Math.min(desde, ...pts.map((p) => p.x)) - 0.5;
  const xMax = Math.max(hasta, ...pts.map((p) => p.x)) + 0.5;
  let yMin = Infinity;
  let yMax = -Infinity;

  puntosGraf.concat(pts).forEach((p) => {
    if (p.y < yMin) yMin = p.y;
    if (p.y > yMax) yMax = p.y;
  });
  const padY = (yMax - yMin) * 0.15 || 1;
  yMin -= padY;
  yMax += padY;

  const toPx = (x) => 48 + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * (w - 66);
  const toPy = (y) => 24 + (1 - (y - yMin) / Math.max(1e-6, yMax - yMin)) * (h - 52);

  dibujarEjesConCoordenadas(ctx, w, h, xMin, xMax, yMin, yMax, toPx, toPy, 6, 5);

  ctx.strokeStyle = "#7c3aed";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 150; i++) {
    const xv = xMin + (i / 150) * (xMax - xMin);
    const yv = evalPoli(xv);
    if (i === 0) ctx.moveTo(toPx(xv), toPy(yv));
    else ctx.lineTo(toPx(xv), toPy(yv));
  }
  ctx.stroke();

  pts.forEach((p) => dibujarEtiquetaPunto(ctx, toPx(p.x), toPy(p.y), `(${p.x}, ${p.y})`, "#2563eb", -12));
});

/* ==================== MAPA 4: PROGRAMACIÓN LINEAL (CON ≤ Y ≥) ==================== */
document.getElementById("btn-calc-pl").addEventListener("click", () => {
  const tipo = document.getElementById("pl-tipo").value;
  const a = parseNum(document.getElementById("pl-a").value);
  const b = parseNum(document.getElementById("pl-b").value);

  const restricciones = [
    {
      nombre: "R1",
      c: parseNum(document.getElementById("pl-c1").value),
      d: parseNum(document.getElementById("pl-d1").value),
      op: document.getElementById("pl-op1").value,
      r: parseNum(document.getElementById("pl-r1").value),
      color: "#16a34a"
    },
    {
      nombre: "R2",
      c: parseNum(document.getElementById("pl-c2").value),
      d: parseNum(document.getElementById("pl-d2").value),
      op: document.getElementById("pl-op2").value,
      r: parseNum(document.getElementById("pl-r2").value),
      color: "#b45309"
    },
    {
      nombre: "R3",
      c: parseNum(document.getElementById("pl-c3").value),
      d: parseNum(document.getElementById("pl-d3").value),
      op: document.getElementById("pl-op3").value,
      r: parseNum(document.getElementById("pl-r3").value),
      color: "#7e22ce"
    }
  ];

  const proc = document.getElementById("m4-proc");
  const tabla = document.getElementById("m4-tabla");

  if ([a, b].some(Number.isNaN) || restricciones.some((rt) => [rt.c, rt.d, rt.r].some(Number.isNaN))) {
    proc.innerHTML = `<p class="mensaje error">Completa todos los coeficientes con números válidos.</p>`;
    return;
  }

  const cumpleRestriccion = (rt, x, y) => {
    const lhs = rt.c * x + rt.d * y;
    return rt.op === "<=" ? lhs <= rt.r + 1e-5 : lhs >= rt.r - 1e-5;
  };

  const pasosCortes = [];
  const candidatos = [{ x: 0, y: 0 }];
  let idxPunto = 1;

  restricciones.forEach((rt) => {
    const ecStr = `${rt.c}X1 + ${rt.d}X2 = ${rt.r}`;
    if (Math.abs(rt.c) > 1e-9 && Math.abs(rt.d) < 1e-9) {
      const xVal = rt.r / rt.c;
      candidatos.push({ x: xVal, y: 0 });
      pasosCortes.push(`${rt.nombre}: ${rt.c}X1 = ${rt.r} -> X1 = ${Number(xVal.toFixed(4))} -> P${idxPunto++} = (${Number(xVal.toFixed(4))}, 0)`);
    } else if (Math.abs(rt.d) > 1e-9 && Math.abs(rt.c) < 1e-9) {
      const yVal = rt.r / rt.d;
      candidatos.push({ x: 0, y: yVal });
      pasosCortes.push(`${rt.nombre}: ${rt.d}X2 = ${rt.r} -> X2 = ${Number(yVal.toFixed(4))} -> P${idxPunto++} = (0, ${Number(yVal.toFixed(4))})`);
    } else if (Math.abs(rt.c) > 1e-9 && Math.abs(rt.d) > 1e-9) {
      const yCorte = rt.r / rt.d;
      const xCorte = rt.r / rt.c;
      candidatos.push({ x: 0, y: yCorte });
      candidatos.push({ x: xCorte, y: 0 });
      pasosCortes.push(
        `${rt.nombre} (${ecStr}):\n` +
          `  Si X1 = 0 -> ${rt.d}X2 = ${rt.r} -> X2 = ${Number(yCorte.toFixed(4))} -> P${idxPunto++} = (0, ${Number(yCorte.toFixed(4))})\n` +
          `  Si X2 = 0 -> ${rt.c}X1 = ${rt.r} -> X1 = ${Number(xCorte.toFixed(4))} -> P${idxPunto++} = (${Number(xCorte.toFixed(4))}, 0)`
      );
    }
  });

  for (let i = 0; i < restricciones.length; i++) {
    for (let j = i + 1; j < restricciones.length; j++) {
      const rA = restricciones[i];
      const rB = restricciones[j];
      const det = rA.c * rB.d - rA.d * rB.c;
      if (Math.abs(det) > 1e-9) {
        const xi = (rA.r * rB.d - rA.d * rB.r) / det;
        const yi = (rA.c * rB.r - rA.r * rB.c) / det;
        candidatos.push({ x: xi, y: yi });
      }
    }
  }

  const verticesFactibles = [];
  candidatos.forEach((p) => {
    const xL = Math.abs(p.x) < 1e-7 ? 0 : Number(p.x.toFixed(4));
    const yL = Math.abs(p.y) < 1e-7 ? 0 : Number(p.y.toFixed(4));
    const cumple =
      p.x >= -1e-6 &&
      p.y >= -1e-6 &&
      restricciones.every((rt) => cumpleRestriccion(rt, p.x, p.y));

    if (cumple && !verticesFactibles.some((u) => Math.abs(u.x - xL) < 1e-3 && Math.abs(u.y - yL) < 1e-3)) {
      verticesFactibles.push({ x: xL, y: yL });
    }
  });

  if (verticesFactibles.length === 0) {
    proc.innerHTML = `<p class="mensaje error">No existe región factible que cumpla simultáneamente todas las restricciones y X1, X2 ≥ 0.</p>`;
    tabla.innerHTML = "";
    return;
  }

  if (verticesFactibles.length >= 3) {
    const cx = verticesFactibles.reduce((acc, p) => acc + p.x, 0) / verticesFactibles.length;
    const cy = verticesFactibles.reduce((acc, p) => acc + p.y, 0) / verticesFactibles.length;
    verticesFactibles.sort((p1, p2) => Math.atan2(p2.y - cy, p2.x - cx) - Math.atan2(p1.y - cy, p1.x - cx));
    const idxOrigen = verticesFactibles.findIndex((v) => v.x === 0 && v.y === 0);
    if (idxOrigen > 0) {
      const rotado = verticesFactibles.slice(idxOrigen).concat(verticesFactibles.slice(0, idxOrigen));
      verticesFactibles.splice(0, verticesFactibles.length, ...rotado);
    }
  }

  let mejor = verticesFactibles[0];
  let mejorZ = a * mejor.x + b * mejor.y;

  const filasTabla = verticesFactibles
    .map((v, idx) => {
      const zVal = a * v.x + b * v.y;
      const esMejor = tipo === "max" ? zVal > mejorZ : zVal < mejorZ;
      if (esMejor) {
        mejorZ = zVal;
        mejor = v;
      }
      return `<tr>
        <td><strong>V${idx + 1}</strong></td>
        <td>${v.x}</td>
        <td>${v.y}</td>
        <td>Z = ${a}(${v.x}) + ${b}(${v.y}) = <strong>${Number(zVal.toFixed(4))}</strong></td>
      </tr>`;
    })
    .join("");

  const simboloOp = (op) => (op === "<=" ? "≤" : "≥");
  const modeloTexto =
    `${tipo === "max" ? "MÁX" : "MÍN"} Z = ${a}X1 + ${b}X2\n` +
    `S.a.\n` +
    restricciones.map((rt) => `  ${rt.nombre}: ${rt.c}X1 + ${rt.d}X2 ${simboloOp(rt.op)} ${rt.r}`).join("\n") +
    `\n  X1, X2 ≥ 0`;

  proc.innerHTML = `
    <pre>--- MODELO ALGEBRAICO ---\n${modeloTexto}\n\n--- PUNTOS DE CORTE DE LAS RESTRICCIONES ---\n${pasosCortes.join("\n")}\n\n--- SOLUCIÓN ÓPTIMA ---\nX1 = ${mejor.x} · X2 = ${mejor.y} · Z = ${Number(mejorZ.toFixed(4))}</pre>
  `;

  tabla.innerHTML = `
    <h5>Tabla de Vértices de la Región Factible</h5>
    <table class="tabla-mate">
      <thead><tr><th>Vértices</th><th>X₁</th><th>X₂</th><th>Z = ${a}X₁ + ${b}X₂</th></tr></thead>
      <tbody>${filasTabla}</tbody>
    </table>
  `;

  const { ctx, w, h } = prepararCanvasBlanco("canvas-graf-pl");
  const maxBruto = Math.max(
    5,
    ...candidatos.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).map((p) => Math.max(p.x, p.y))
  );
  const maxCoord = Math.ceil(maxBruto * 1.1);

  const toX = (val) => 48 + (val / maxCoord) * (w - 66);
  const toY = (val) => 24 + (1 - val / maxCoord) * (h - 52);

  dibujarEjesConCoordenadas(ctx, w, h, 0, maxCoord, 0, maxCoord, toX, toY, 8, 8, "X1", "X2");

  if (verticesFactibles.length >= 3) {
    ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2;
    ctx.beginPath();
    verticesFactibles.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(toX(p.x), toY(p.y));
      else ctx.lineTo(toX(p.x), toY(p.y));
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const cx = verticesFactibles.reduce((acc, p) => acc + p.x, 0) / verticesFactibles.length;
    const cy = verticesFactibles.reduce((acc, p) => acc + p.y, 0) / verticesFactibles.length;
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 13px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Región factible", toX(cx), toY(cy));
  }

  restricciones.forEach((rt) => {
    ctx.strokeStyle = rt.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (Math.abs(rt.d) > 1e-9) {
      ctx.moveTo(toX(0), toY(rt.r / rt.d));
      ctx.lineTo(toX(maxCoord), toY((rt.r - rt.c * maxCoord) / rt.d));
    } else if (Math.abs(rt.c) > 1e-9) {
      ctx.moveTo(toX(rt.r / rt.c), toY(0));
      ctx.lineTo(toX(rt.r / rt.c), toY(maxCoord));
    }
    ctx.stroke();
  });

  verticesFactibles.forEach((v, idx) => {
    const esOpt = v.x === mejor.x && v.y === mejor.y;
    dibujarEtiquetaPunto(
      ctx,
      toX(v.x),
      toY(v.y),
      esOpt ? `V${idx + 1}=(${v.x},${v.y}) ÓPTIMO` : `V${idx + 1}=(${v.x},${v.y})`,
      esOpt ? "#dc2626" : "#eab308",
      -12
    );
  });
});

/* ==================== FORMULARIO, NIVELES Y AUTH ==================== */
const BLOQUEAR_MAPAS = true; // pon false para probar todos los mapas

function renderizarTutorialMapa(mapaId) {
  const t = FORMULARIOS[mapaId];
  vistaTutorial.dataset.mapa = mapaId;
  tutorialEtiqueta.textContent = t.etiqueta;
  tutorialTitulo.textContent = t.titulo;
  tutorialSubtitulo.textContent = "Formulario con pasos, ejemplos, tablas y gráficas.";
  tutorialContenido.innerHTML = t.html;
  vistaTutorial.scrollTop = 0;
}
btnVerTutorialOtraVez.textContent = "Formulario";

const completados = () => datosJugador.nivelesCompletados || [];
const mapaDesbloqueado = (m) => !BLOQUEAR_MAPAS || m === 1 || completados().includes(`M${m - 1}-N5`);
function nivelDesbloqueado(m) {
  let n = 1;
  while (n < 5 && completados().includes(`M${m}-N${n}`)) n++;
  return n;
}

function mostrarMensaje(texto, esError = false) {
  mensajeEstado.textContent = texto;
  mensajeEstado.classList.toggle("error", esError);
}

function cambiarModo(modo) {
  modoActual = modo;
  mostrarMensaje("");
  const registro = modo === "registro";
  tabLogin.classList.toggle("activa", !registro);
  tabRegistro.classList.toggle("activa", registro);
  grupoNombre.classList.toggle("oculto", !registro);
  inputNombre.required = registro;
  btnSubmit.textContent = registro ? "Crear cuenta" : "Entrar";
}
tabLogin.addEventListener("click", () => cambiarModo("login"));
tabRegistro.addEventListener("click", () => cambiarModo("registro"));

function sincronizarDatosUI() {
  hudNombreMapas.textContent = datosJugador.nombre;
  hudTituloMapaNiveles.textContent = `MAPA ${mapaSeleccionado} · ${FORMULARIOS[mapaSeleccionado].titulo.toUpperCase()}`;
  hudNivelMax.textContent = nivelDesbloqueado(mapaSeleccionado);
}

async function cargarDatosJugador(user) {
  const ref = doc(db, "usuarios", user.uid);
  const snap = await getDoc(ref);
  const base = { nombre: user.displayName || "Jugador", correo: user.email || "", mapaActual: 1, nivelActual: 1, nivelesCompletados: [] };
  datosJugador = snap.exists() ? { ...base, ...snap.data() } : base;
  if (!snap.exists()) await setDoc(ref, base);
  mapaSeleccionado = datosJugador.mapaActual || 1;
  sincronizarDatosUI();
}

async function guardarProgresoEnFirestore({ mapaId, nivelCompletado }) {
  const etiqueta = `M${mapaId}-N${nivelCompletado}`;
  if (!completados().includes(etiqueta)) datosJugador.nivelesCompletados = [...completados(), etiqueta];
  datosJugador.mapaActual = mapaId;
  sincronizarDatosUI();
  if (usuarioActual) {
    await setDoc(doc(db, "usuarios", usuarioActual.uid), { mapaActual: mapaId, nivelesCompletados: arrayUnion(etiqueta) }, { merge: true });
  }
}

function renderizarBotonesNiveles() {
  sincronizarDatosUI();
  const max = nivelDesbloqueado(mapaSeleccionado);
  gridBotonesNiveles.innerHTML = "";
  for (let n = 1; n <= 5; n++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-nivel-item";
    btn.disabled = n > max;
    const hecho = completados().includes(`M${mapaSeleccionado}-N${n}`);
    btn.innerHTML = `<span>Nivel ${n}${n === 5 ? " · Jefe" : ""}</span>
      <span class="estado-nivel-badge">${hecho ? "Completado" : n <= max ? "Jugar" : "🔒"}</span>`;
    btn.addEventListener("click", () => iniciarNivel3D(n));
    gridBotonesNiveles.appendChild(btn);
  }
}

function detenerMapa13D() {
  instanciaJuego3D?.destruir();
  instanciaJuego3D = null;
}

function iniciarNivel3D(nivel) {
  detenerMapa13D();
  mostrarVista(vistaJuego3D);
  instanciaJuego3D = new JuegoMapa13D({
    mapaId: mapaSeleccionado,
    nivelInicial: nivel,
    usuarioId: usuarioActual?.uid,
    onProgreso: guardarProgresoEnFirestore,
    onSalir: () => {
      detenerMapa13D();
      mostrarVista(vistaNivelesMapa);
    }
  });
}

/* ---------- ESCENAS PIXEL ---------- */
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function fondo(ctx, colores) {
  const g = ctx.createLinearGradient(0, 0, 960, 0);
  colores.forEach((c, i) => g.addColorStop(i / (colores.length - 1), c));
  rect(ctx, g, 0, 0, 960, 500);
}

function circuloPixel(ctx, cx, cy, r, color, p = 8) {
  for (let y = -r; y <= r; y += p) {
    const m = Math.floor(Math.sqrt(r * r - y * y) / p) * p;
    rect(ctx, color, cx - m, cy + y, m * 2, p);
  }
}

function nube(ctx, x, y, e = 1) {
  const bolas = [[20, 30, 20], [50, 18, 30], [90, 28, 22], [118, 34, 16]];
  bolas.forEach(([a, b, r]) => circuloPixel(ctx, x + a * e, y + b * e, r * e, "#93a8e8", 5));
  bolas.forEach(([a, b, r]) => circuloPixel(ctx, x + a * e, y + b * e - 4, r * e - 5, "#e6f0ff", 5));
  rect(ctx, "#7f9ae0", x, y + 44 * e, 136 * e, 6);
}

function moneda(ctx, x, y) {
  circuloPixel(ctx, x, y, 20, "#b45309", 4);
  circuloPixel(ctx, x, y, 16, "#facc15", 4);
  circuloPixel(ctx, x, y, 8, "#f59e0b", 4);
}

function suelo(ctx) {
  rect(ctx, "#8a2f0c", 0, 430, 960, 70);
  for (let x = 0; x < 960; x += 8) {
    for (let y = 450; y < 500; y += 8) rect(ctx, ["#a33a0a", "#c2530f", "#7c2d12"][(x * 7 + y * 3) % 3], x, y, 8, 8);
    rect(ctx, "#2e1f55", x, 442 + ((x / 8) % 3) * 3, 8, 10);
    rect(ctx, "#16a60a", x, 428, 8, 14 + ((x / 8) % 4) * 2);
    rect(ctx, "#4ade12", x, 425 + ((x / 8) % 2) * 3, 8, 7);
  }
}

function bandera(ctx) {
  rect(ctx, "#cbd5e1", 470, 335, 10, 90);
  rect(ctx, "#94a3b8", 458, 418, 34, 9);
  [[48, 8], [44, 8], [36, 8], [20, 8]].forEach(([w, h], i) => rect(ctx, "#1d8cf0", 480, 344 + i * h, w, h));
}

function casa(ctx) {
  rect(ctx, "#a0482a", 680, 345, 115, 80);
  for (let y = 355; y < 425; y += 12) rect(ctx, "#7c2d12", 680, y, 115, 3);
  for (let i = 0; i < 8; i++) rect(ctx, i % 2 ? "#d4a017" : "#eab530", 730 - i * 8, 292 + i * 7, 16 + i * 16, 8);
  rect(ctx, "#4a2340", 720, 368, 34, 57);
}

function pino(ctx, x) {
  rect(ctx, "#7c2d12", x - 7, 390, 14, 36);
  for (let p = 0; p < 3; p++)
    for (let i = 0; i < 5; i++) rect(ctx, i % 2 ? "#15803d" : "#22c55e", x - 8 - i * 8 - p * 4, 290 + p * 30 + i * 8, 16 + i * 16 + p * 8, 8);
}

function girasol(ctx, x) {
  rect(ctx, "#15803d", x - 3, 370, 6, 58);
  rect(ctx, "#22c55e", x - 16, 400, 13, 7);
  rect(ctx, "#22c55e", x + 3, 388, 13, 7);
  circuloPixel(ctx, x, 366, 18, "#facc15", 4);
  circuloPixel(ctx, x, 366, 8, "#92400e", 4);
}

function roca(ctx, x) {
  for (let i = 0; i < 9; i++) rect(ctx, i % 2 ? "#6b7f78" : "#84968f", x - 25 - i * 7, 355 + i * 8, 55 + i * 14, 8);
}

function titulo(ctx, texto, y, tam) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${tam}px Audiowide, sans-serif`;
  ctx.fillStyle = "#38bdf8";
  ctx.fillText(texto, 485, y + 5);
  ctx.fillStyle = "#2d1b5a";
  ctx.fillText(texto, 480, y);
}

const ctxDe = (id) => document.getElementById(id).getContext("2d");

function dibujarEscenaJugar() {
  const ctx = ctxDe("canvas-jugar");
  fondo(ctx, ["#000000", "#171458", "#3730c4"]);
  circuloPixel(ctx, 800, -20, 340, "#f0f8ff", 3);
  nube(ctx, 0, 70, 1.5);
  nube(ctx, 220, 8, 1.1);
  nube(ctx, 590, 35, 1.6);
  moneda(ctx, 890, 80);
  suelo(ctx);
  moneda(ctx, 265, 385);
  moneda(ctx, 385, 385);
  bandera(ctx);
  casa(ctx);
  pino(ctx, 905);
  titulo(ctx, "JUGAR", 235, 98);
}

function candado(ctx, x, y) {
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#4b3a57";
  ctx.strokeRect(x + 38, y + 10, 40, 45);
  rect(ctx, "#f9a825", x + 26, y + 40, 64, 52);
  rect(ctx, "#ffd05a", x + 26, y + 40, 64, 10);
  circuloPixel(ctx, x + 58, y + 62, 8, "#3b2f4a", 3);
  rect(ctx, "#3b2f4a", x + 55, y + 65, 7, 18);
}

function dibujarEscenaMapas() {
  const ctx = ctxDe("canvas-mapas");
  fondo(ctx, ["#ff66c4", "#ffa88a", "#ffde59"]);
  nube(ctx, -30, 20, 1.7);
  nube(ctx, 750, 18, 1.1);
  suelo(ctx);
  girasol(ctx, 80);
  roca(ctx, 875);
  titulo(ctx, "MAPAS", 90, 60);
  [145, 325, 505, 685].forEach((x, i) => {
    ctx.font = "bold 20px 'Space Mono', monospace";
    ctx.fillStyle = "#111827";
    ctx.fillText(`Mapa ${i + 1}`, x + 58, 235);
    for (let a = 0; a < 112; a += 8)
      for (let b = 0; b < 104; b += 8) rect(ctx, ["#14532d", "#16a34a", "#22c55e", "#166534"][(a * 5 + b * 11 + a * b) / 8 % 4], x + 2 + a, 254 + b, 8, 8);
    if (!mapaDesbloqueado(i + 1)) candado(ctx, x, 254);
    ctx.font = "bold 13px 'Space Mono', monospace";
    ctx.fillStyle = "#2d1b5a";
    ctx.fillText(["Errores", "Matrices", "Interpolación", "Prog. lineal"][i], x + 58, 380);
  });
}

function dibujarEscenaNiveles() {
  const ctx = ctxDe("canvas-niveles");
  const cielos = { 1: ["#ffbd59", "#ffbd59"], 2: ["#8b6fc0", "#d98aa8"], 3: ["#3b2a6b", "#6a4a8c"], 4: ["#2a0a14", "#7a2e2e"] };
  fondo(ctx, cielos[mapaSeleccionado]);
  nube(ctx, 10, 40, 1.4);
  nube(ctx, 800, 50, 1.2);
  rect(ctx, "#6b4025", 450, 260, 60, 170);
  [[480, 200, 130], [370, 240, 80], [590, 240, 80], [480, 120, 80]].forEach(([x, y, r]) => circuloPixel(ctx, x, y, r, "#08794a", 10));
  [[430, 170, 55], [545, 200, 60], [480, 110, 45]].forEach(([x, y, r]) => circuloPixel(ctx, x, y, r, "#10a51c", 10));
  suelo(ctx);
  girasol(ctx, 82);
}

const fuentes = document.createElement("link");
fuentes.rel = "stylesheet";
fuentes.href = "https://fonts.googleapis.com/css2?family=Audiowide&family=Space+Mono:wght@400;700&display=swap";
fuentes.onload = async () => {
  await document.fonts.load("40px Audiowide");
  dibujarEscenaJugar();
  dibujarEscenaMapas();
};
document.head.appendChild(fuentes);

/* ---------- NAVEGACIÓN ---------- */
btnJugarGrande.addEventListener("click", () => {
  avisoMapas.textContent = "Derrota al jefe de un mapa para desbloquear el siguiente.";
  mostrarVista(vistaMapas);
});

[btnSelMapa1, btnSelMapa2, btnSelMapa3, btnSelMapa4].forEach((btn, i) => {
  btn.addEventListener("click", () => {
    if (!mapaDesbloqueado(i + 1)) {
      avisoMapas.textContent = `Mapa bloqueado. Derrota al jefe del Mapa ${i}.`;
      return;
    }
    mapaSeleccionado = i + 1;
    sincronizarDatosUI();
    mostrarVista(vistaTutorial);
  });
});

[btnCerrarTutorial, btnCerrarTutorialAbajo].forEach((btn) =>
  btn.addEventListener("click", () => mostrarVista(vistaNivelesMapa))
);
btnVerTutorialOtraVez.addEventListener("click", () => mostrarVista(vistaTutorial));
btnVolverMapas.addEventListener("click", () => mostrarVista(vistaMapas));

[btnCerrarSesion, btnCerrarSesionMapas, btnCerrarSesionNiveles].forEach((btn) =>
  btn.addEventListener("click", async () => {
    detenerMapa13D();
    await signOut(auth);
  })
);

/* ---------- AUTENTICACIÓN ---------- */
formAuth.addEventListener("submit", async (e) => {
  e.preventDefault();
  mostrarMensaje("");
  const nombre = inputNombre.value.trim();
  const correo = inputCorreo.value.trim();
  const password = inputPassword.value;
  try {
    btnSubmit.disabled = true;
    if (modoActual === "registro") {
      if (nombre.length < 2) throw new Error("Por favor ingresa tu nombre.");
      const cred = await createUserWithEmailAndPassword(auth, correo, password);
      await updateProfile(cred.user, { displayName: nombre });
      await setDoc(doc(db, "usuarios", cred.user.uid), { nombre, correo, mapaActual: 1, nivelActual: 1, nivelesCompletados: [] }, { merge: true });
      datosJugador.nombre = nombre;
      sincronizarDatosUI();
    } else {
      await signInWithEmailAndPassword(auth, correo, password);
    }
    formAuth.reset();
  } catch (error) {
    const textos = {
      "auth/email-already-in-use": "Este correo ya está registrado.",
      "auth/invalid-email": "El correo no es válido.",
      "auth/invalid-credential": "Correo o contraseña incorrectos.",
      "auth/weak-password": "La contraseña debe tener al menos 6 caracteres."
    };
    mostrarMensaje(textos[error.code] || error.message, true);
  } finally {
    btnSubmit.disabled = false;
  }
});

onAuthStateChanged(auth, async (user) => {
  usuarioActual = user;
  detenerMapa13D();
  if (user) {
    await cargarDatosJugador(user);
    mostrarVista(vistaJugar);
  } else {
    mostrarVista(vistaAuth);
  }
});

/* ===== CANDADOS DE HERRAMIENTA ===== */
const mapaCompletado = (m) => completados().includes(`M${m}-N5`);
const herramientaDesbloqueada = () => mapaCompletado(1);
const NOMBRES_TAB = ["1. Errores y No Lineales", "2. Matrices", "3. Interpolación", "4. Programación Lineal"];
const botonesHerramienta = [btnHerramientaJugar, btnHerramientaMapas, btnHerramientaTutorial, btnHerramientaNiveles];

function mostrarToast(texto) {
  let t = document.getElementById("toast-bm");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast-bm";
    t.style.cssText =
      "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2d1b5a;color:#fff;border:3px solid #ffde59;padding:10px 18px;font-weight:700;z-index:9999;max-width:90vw;text-align:center;font-family:'Space Mono',monospace";
    document.body.appendChild(t);
  }
  t.textContent = texto;
  t.style.display = "block";
  clearTimeout(t._t);
  t._t = setTimeout(() => (t.style.display = "none"), 2800);
}

function actualizarCandadosHerramienta() {
  const libre = herramientaDesbloqueada();
  botonesHerramienta.forEach((b) => (b.textContent = libre ? "Herramienta" : "🔒 Herramienta"));
  for (let i = 1; i <= 4; i++) {
    const tab = document.getElementById(`tab-hm-${i}`);
    const abierta = mapaCompletado(i);
    tab.textContent = abierta ? NOMBRES_TAB[i - 1] : `🔒 ${NOMBRES_TAB[i - 1]}`;
    tab.style.opacity = abierta ? "" : "0.55";
  }
}

function pestanaHerramientaInicial() {
  if (mapaCompletado(mapaSeleccionado)) return mapaSeleccionado;
  for (let i = 1; i <= 4; i++) if (mapaCompletado(i)) return i;
  return 1;
}

/* Bloquea los clics antes de que lleguen a los botones */
document.addEventListener(
  "click",
  (e) => {
    const entrada = e.target.closest(
      "#btn-herramienta-jugar, #btn-herramienta-mapas, #btn-herramienta-tutorial, #btn-herramienta-niveles"
    );
    if (entrada && !herramientaDesbloqueada()) {
      e.stopPropagation();
      e.preventDefault();
      mostrarToast("Herramienta bloqueada. Completa el Mapa 1 para desbloquearla.");
      return;
    }
    const tab = e.target.closest("[id^='tab-hm-']");
    if (tab) {
      const n = Number(tab.id.replace("tab-hm-", ""));
      if (!mapaCompletado(n)) {
        e.stopPropagation();
        e.preventDefault();
        mostrarToast(`Completa el Mapa ${n} para desbloquear esta herramienta.`);
      }
    }
  },
  true
);