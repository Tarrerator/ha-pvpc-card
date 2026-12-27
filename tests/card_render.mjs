/**
 * Test de render de pvpc-card.js sin navegador.
 *
 * Ejecutar desde la raíz del repositorio::
 *
 *     node tests/card_render.mjs
 *
 * Carga el script de la tarjeta con stubs mínimos de HTMLElement y
 * customElements, inyecta datos simulados y comprueba que el HTML
 * generado contiene la gráfica, las barras y los elementos esperados.
 */

import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = readFileSync(
  path.join(__dirname, "..", "pvpc-card.js"),
  "utf8"
);

// Stubs mínimos del DOM para evaluar el script de la tarjeta.
globalThis.window = { customCards: [] };
globalThis.customElements = { define: () => {} };
function makeStubEl() {
  return {
    innerHTML: "",
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {},
  };
}
globalThis.HTMLElement = class {
  attachShadow() {
    const main = makeStubEl();
    return {
      innerHTML: "",
      querySelector: (sel) => (sel === ".card-main" ? main : null),
      querySelectorAll: () => [],
    };
  }
};

const PvpcCard = eval(`${source}\n;PvpcCard;`);

// ---- datos simulados ------------------------------------------------------

const TOLLS = { P1: 0.097553, P2: 0.029267, P3: 0.003292 };
const TAX = 1.0511269632;
const VAT = 1.21;

function periodOfHour(hour) {
  if (hour >= 0 && hour < 8) return "P3";
  if (hour < 10) return "P2";
  if (hour < 14) return "P1";
  if (hour < 18) return "P2";
  if (hour < 22) return "P1";
  return "P2";
}

function makeDay(seed) {
  const hours = [];
  for (let i = 0; i < 24; i += 1) {
    const period = periodOfHour(i);
    let energy =
      0.12 +
      0.09 * Math.sin(((i - 5) / 24) * 2 * Math.PI) +
      0.05 * Math.sin(i / 1.7 + seed);
    energy = Math.min(0.35, Math.max(0.03, energy));
    const total = (energy + TOLLS[period]) * TAX * VAT;
    hours.push({
      hour: `${String(i).padStart(2, "0")}:00`,
      period,
      period_name: { P1: "punta", P2: "llano", P3: "valle" }[period],
      eur_mwh: Math.round(energy * 1000 * 100) / 100,
      eur_kwh: Math.round(energy * 100000) / 100000,
      total_kwh: Math.round(total * 100000) / 100000,
      eur_per_hour: Math.round(total * 0.9 * 10000) / 10000,
    });
  }
  return hours;
}

const hass = {
  states: {
    "sensor.pvpc_price": {
      state: "0.15",
      attributes: {
        today: makeDay(0),
        tomorrow: makeDay(3),
        yesterday: makeDay(-2),
        updated_at: new Date().toISOString(),
        today_stats: {
          hours: 24,
          avg_total_kwh: 0.25,
          min: { hour: "04:00", total_kwh: 0.12 },
          max: { hour: "20:00", total_kwh: 0.4 },
        },
      },
    },
  },
};

// ---- assertions -------------------------------------------------------------

const card = new PvpcCard();

card.setConfig({});
card.hass = hass;
let html = card._main.innerHTML;

assert.ok(html.includes("<svg"), "debe generar un SVG");
// 24 horas x (base + copa + rallas de la copa) + 1 columna de la hora
// actual + 2 rects de los patrones + 2 rects del swatch cebra = 77 rects,
// más 3 rects de las bandas por defecto (P=10%: 3 verdes + 3 caras, fusionadas).
assert.equal(
  (html.match(/<rect/g) || []).length,
  80,
  "debe dibujar 24 barras con base, copa y rallas, la columna de ahora, los patrones y las bandas de destaque"
);
assert.ok(
  html.includes('patternTransform="rotate(45)"'),
  "los cargos deben llevar el patrón cebra a 45º"
);
assert.ok(
  html.includes('fill="url(#pvpc-zebra)"'),
  "la copa debe rellenarse con el patrón cebra"
);
assert.ok(
  html.includes('opacity="0.25"'),
  "la hora actual debe marcarse con una columna tenue"
);
assert.ok(
  !html.includes('stroke-width="1.5"'),
  "el contorno azul de la barra actual debe estar eliminado"
);
assert.equal(
  (html.match(/class="seg"/g) || []).length,
  24,
  "cada barra dividida lleva su divisor entre base y copa"
);
assert.ok(!html.includes("<polyline"), "ya no debe dibujar la línea de energía");
assert.ok(
  html.includes('opacity="0.75"'),
  "la copa debe dibujarse con opacidad reducida"
);
assert.ok(html.includes(">Energía</span>"), "debe incluir Energía en la leyenda");
assert.ok(html.includes(">Cargos</span>"), "debe incluir Cargos en la leyenda");
assert.ok(
  /class="subtitle">[A-ZÁÉÍÓÚÜ][a-záéíóúüñ]+ \d{1,2} de [A-ZÁÉÍÓÚÜ][a-záéíóúüñ]+<\/div>/.test(
    html
  ),
  "el subtítulo debe llevar solo la fecha completa en castellano"
);
assert.ok(!html.includes("e·sios"), "no debe citarse la fuente en ningún sitio");
assert.ok(!html.includes('class="foot"'), "el pie con la fuente debe estar eliminado");
assert.ok(
  /stat-label">Más barata <span class="stat-range">\([0-9]{2}:00-[0-9]{2}:00\)<\/span><\/div>\s*<div class="stat-value good">[0-9.,]+ €\/kWh<\/div>/.test(
    html
  ),
  "la más barata debe llevar la franja junto al título y el precio en la segunda línea"
);
assert.ok(
  /stat-label">Más cara <span class="stat-range">\([0-9]{2}:00-[0-9]{2}:00\)<\/span><\/div>\s*<div class="stat-value bad">[0-9.,]+ €\/kWh<\/div>/.test(
    html
  ),
  "la más cara debe llevar la franja junto al título y el precio en la segunda línea"
);
assert.ok(
  /class="now">\s*<span class="dot"/.test(html) &&
    !html.includes('class="now-badge"') &&
    !html.includes('class="now-arrow"'),
  "el chip «ahora» debe llevar solo el círculo del periodo, sin badge ni flecha"
);
assert.ok(
  !html.includes(" ~ "),
  "la franja y la tarifa ya no se separan con «~»"
);
assert.ok(html.includes("Hoy"), "debe incluir el chip Hoy");
assert.ok(html.includes("Mañana"), "debe incluir el chip Mañana");
assert.ok(!html.includes("disabled"), "los chips nunca deben deshabilitarse");
assert.ok(html.includes("media"), "debe incluir la línea de media");
assert.ok(html.includes("Más barata"), "debe incluir estadísticas");
assert.ok(html.includes("P1 punta"), "debe incluir la leyenda P1");
assert.ok(html.includes("<title>"), "debe incluir tooltips");
console.log("  ok  modo price: barras base+copa, divisors, chips, media, stats y leyenda");

// Modo coste: valores en €/h.
card.setConfig({ mode: "cost", consumption_kw: 0.9 });
card.hass = hass;
html = card._main.innerHTML;
assert.ok(html.includes("€/h"), "modo cost debe usar €/h");
assert.ok(html.includes("consumo medio"), "debe avisar del consumo medio");
console.log("  ok  modo cost: unidades €/h y nota de consumo");

// Entidad inexistente: mensaje de error amable.
card.setConfig({ entity: "sensor.no_existe" });
card.hass = hass;
html = card._main.innerHTML;
assert.ok(html.includes("no encontrada"), "debe avisar de entidad ausente");
console.log("  ok  entidad ausente: mensaje de error");

// Entidad sin datos horarios.
const hassSinDatos = {
  states: {
    "sensor.pvpc_price": { state: "unavailable", attributes: {} },
  },
};
card.setConfig({});
card.hass = hassSinDatos;
html = card._main.innerHTML;
assert.ok(
  html.includes("no trae datos horarios"),
  "debe avisar de entidad sin datos"
);
console.log("  ok  sin datos: mensaje orientativo");

// Configuración inválida.
assert.throws(() => card.setConfig(null), /configuración/);
console.log("  ok  configuración nula lanza error");

// Mañana vacía antes de las 21h: aviso de publicación.
const hourMadrid = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Madrid",
    hour: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  return parseInt(parts.find((p) => p.type === "hour").value, 10) % 24;
};
const hassMananaVacia = {
  states: {
    "sensor.pvpc_price": {
      state: "0.15",
      attributes: { today: makeDay(0), tomorrow: [], yesterday: [] },
    },
  },
};
card.setConfig({ days: ["today", "tomorrow"] });
card.hass = hassMananaVacia;
card._selected = "tomorrow";
card._render();
html = card._main.innerHTML;
if (hourMadrid() < 21) {
  assert.ok(
    html.includes(
      "El mercado eléctrico cierra a las 20h, los datos para mañana estarán disponibles a las 21h"
    ),
    "antes de las 21h debe avisar del cierre y de la publicación a las 21h"
  );
  console.log("  ok  mañana vacía antes de las 21h: aviso de cierre y 21h");
} else {
  assert.ok(
    html.includes("Aún no hay precios publicados"),
    "después de las 21h debe mostrar el aviso genérico"
  );
  console.log("  ok  mañana vacía después de las 21h: aviso genérico");
}

// Editor visual: la clase debe exponer getConfigForm() estático.
const form = PvpcCard.getConfigForm();
assert.ok(form && Array.isArray(form.schema), "getConfigForm debe devolver un schema");
assert.deepEqual(
  form.schema.map((entry) => entry.name),
  ["entity", "title", "mode", "consumption_kw", "days", "show_stats", "highlight_percentile"],
  "el schema debe cubrir todas las opciones de la tarjeta"
);
assert.ok(
  form.schema.every((entry) => entry.selector && typeof entry.selector === "object"),
  "cada entrada del schema debe llevar su selector"
);
// v0.5.11: el destaque es un deslizador de percentil 0-50.
const pct = form.schema.find((item) => item.name === "highlight_percentile");
assert.ok(pct, "debe existir la opción highlight_percentile");
assert.equal(pct.selector.number.mode, "slider", "highlight_percentile debe ser deslizador");
assert.equal(pct.selector.number.min, 0);
assert.equal(pct.selector.number.max, 50);
console.log("  ok  editor visual: getConfigForm() con deslizador de percentil");

// ---- v0.5.9: leyenda con todas las horas ----
card.setConfig({});
card.hass = hass;
card._selected = "today";
card._render();
html = card._main.innerHTML;
const hourLabels = (html.match(/text-anchor="middle" font-size="9"/g) || []).length;
assert.equal(hourLabels, 24, "la leyenda inferior debe dibujar las 24 horas");
assert.ok(
  html.includes('>00</text>') && html.includes('>23</text>'),
  "la leyenda debe incluir la hora 00 y la 23"
);
console.log("  ok  v0.5.9: leyenda inferior dibuja las 24 horas");

// ---- v0.5.11: destaque por percentil ----
// Por defecto (P=10%) la gráfica lleva bandas verde y roja.
card.setConfig({});
card.hass = hass;
card._render();
html = card._main.innerHTML;
assert.ok(
  html.includes('fill="var(--success-color, #43a047)" opacity="0.18"'),
  "las horas baratas deben marcarse con fondo verde"
);
assert.ok(
  html.includes('fill="var(--error-color, #e53935)" opacity="0.18"'),
  "las horas caras deben marcarse con fondo rojo"
);
console.log("  ok  v0.5.11: bandas verde/rojo por defecto (P=10%)");

// La lógica de percentil se prueba directamente sobre la clase.
const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
assert.equal(card._percentile(values, 10), 1);
assert.equal(card._percentile(values, 50), 5);
assert.equal(card._percentile(values, 90), 9);
assert.equal(card._percentile(values, 100), 10);
assert.equal(card._percentile(values, 0), 1);
console.log("  ok  v0.5.11: percentiles nearest rank correctos");

// P=25: en verde las horas con valor ≤ P25 y en rojo las ≥ P75.
card.setConfig({ highlight_percentile: 25 });
card.hass = hass;
card._render();
assert.ok(
  card._main.innerHTML.includes('opacity="0.18"'),
  "con P=25 deben dibujarse bandas"
);
console.log("  ok  v0.5.11: P=25 sigue destacando");

// Cero desactiva el destaque sin romper el render.
card.setConfig({ highlight_percentile: 0 });
card.hass = hass;
card._render();
html = card._main.innerHTML;
assert.ok(
  !html.includes('opacity="0.18"'),
  "con P=0 no debe dibujarse ninguna banda"
);
assert.ok(html.includes("<svg"), "con destaque 0 la tarjeta sigue renderizando");
console.log("  ok  v0.5.11: 0 desactiva el destaque");

// Con P=50 el destaque cubre todo el día: las bandas existen pero no
// aíslan ninguna hora fuera del margen central.
card.setConfig({ highlight_percentile: 50 });
card.hass = hass;
card._render();
html = card._main.innerHTML;
assert.ok(
  html.includes('opacity="0.18"'),
  "con P=50 la banda cubre el día completo (no hay horas fuera del margen)"
);
console.log("  ok  v0.5.11: P=50 cubre el día completo");

// Valores fuera de rango se acotan sin romper el render.
card.setConfig({ highlight_percentile: 99 });
card.hass = hass;
card._render();
assert.ok(
  card._main.innerHTML.includes("<svg"),
  "valores fuera de rango no deben romper la tarjeta"
);
console.log("  ok  v0.5.11: valores fuera de rango se acotan");

// i18n: con otra lengua del perfil, los textos de la tarjeta cambian.
card._selected = "today";
const hassCa = { ...hass, language: "ca" };
card.setConfig({});
card.hass = hassCa;
html = card._main.innerHTML;
assert.ok(html.includes("Avui"), "catalán: chip Avui");
assert.ok(html.includes("P2 plana"), "catalán: periodo P2 plana");
assert.ok(html.includes("Ara ·"), "catalán: etiqueta de la hora actual");
const hassVal = { ...hass, language: "val" };
card.hass = hassVal;
html = card._main.innerHTML;
assert.ok(html.includes("Avui"), "valenciano encadena con el catalán");
const hassEu = { ...hass, language: "eu" };
card.hass = hassEu;
html = card._main.innerHTML;
assert.ok(html.includes("Gaur"), "euskara: chip Gaur");
const hassGl = { ...hass, language: "gl" };
card.hass = hassGl;
html = card._main.innerHTML;
assert.ok(html.includes("Hoxe"), "galego: chip Hoxe");
console.log("  ok  i18n: ca, val, eu y gl traducen la tarjeta");

// ---- v0.5.4: la configuración vive solo en la integración ----

// El cuerpo se pinta en .card-main; el diálogo de opciones de la tarjeta
// se ha retirado por completo (la configuración es de la integración).
card.setConfig({});
card.hass = hass;
card._selected = "today";
card._render();
assert.ok(
  card._main.innerHTML.includes("<svg"),
  "el cuerpo de la tarjeta se pinta en .card-main"
);
assert.ok(
  !source.includes("data-opt-save") && !source.includes("dialog-host"),
  "el diálogo de opciones de la tarjeta debe estar retirado"
);

// Nota: la paridad de la mini-db con companies.json del backend
// (custom_components/pvpc/companies.json) se verifica en el repo de la
// integración (ha-pvpc), ya que este repo solo contiene la tarjeta.
console.log("  ok  v0.5.4: sin diálogo de opciones");

console.log("\nRender de pvpc-card verificado sin navegador.");
