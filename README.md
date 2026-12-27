# PVPC Card

Tarjeta de Lovelace para Home Assistant que muestra el **precio horario de
la electricidad regulada en España (PVPC 2.0TD)** y su coste total por hora.

[![HACS Default](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Tarrerator&repository=ha-pvpc-card&category=plugin)
[![Version](https://img.shields.io/github/v/release/Tarrerator/ha-pvpc-card?style=for-the-badge&color=brightgreen)](https://github.com/Tarrerator/ha-pvpc-card/releases)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.1%2B-41BDF5.svg?style=for-the-badge&logo=homeassistant)](https://www.home-assistant.io/)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Tarrerator&repository=ha-pvpc-card&category=plugin)

![Tarjeta PVPC: gráfica del coste horario por periodo, media, hora más barata y hora más cara](images/pvpc-card.png)

![Tarjeta PVPC con las horas baratas (verde) y caras (rojo) a destacar](images/pvpc-card-range.png)

Parte del proyecto **[ha-pvpc](https://github.com/Tarrerator/ha-pvpc)**:
la integración se encarga de todos los datos (API de e·sios, modelo de
coste, sensores) y esta tarjeta se limita a leer `sensor.pvpc_price` y
dibujar.

Publicación pensada para el [Marketplace de Home Assistant](https://contributors.home-assistant.io/marketplace/),
el catálogo oficial integrado en HA 2026.11+ (Ajustes → Marketplace),
mismo formato que HACS.

## Características

- **Gráfica horaria del coste total**: energía + peajes + impuestos, con
  la copa (cargos) marcada con textura de rallas para distinguirla de un
  vistazo.
- **Dos modos de visualización**:
  - `cost`: coste horario en €/h con un consumo medio configurable.
  - `price`: precio puro en €/kWh.
- **Selector de día**: hoy, ayer y mañana, con chips conmutables.
- **Hora actual destacada**: columna tenue, chip «Ahora» con el valor en
  curso y punto del periodo tarifario.
- **Estadísticas del día**: media, hora más barata y hora más cara.
- **Horas baratas y caras a destacar**: dos deslizadores (0-24 h,
  defecto 3) marcan con fondo semitransparente verde/rojo las N horas
  más baratas y las N más caras del día.
- **Colores por periodo**: P1 punta, P2 llano y P3 valle, con leyenda.
- **Leyenda con las 24 horas**: el eje inferior muestra todas las horas
  del día, no cada tres.
- **Multilingüe**: castellano, inglés, catalán, gallego y euskara según el
  idioma del perfil.
- **Sin dependencias**: un solo módulo, HTML5 + SVG + variables de tema de
  Home Assistant.

## Requisitos

- Home Assistant **2024.1 o superior**.
- Integración **[ha-pvpc](https://github.com/Tarrerator/ha-pvpc)**
  instalada y configurada (crea `sensor.pvpc_price`).

## Instalación

### HACS (recomendado)

1. HACS → **Panel de control** → menú ⋮ →
   **Repositorios personalizados**.
2. Añade `https://github.com/Tarrerator/ha-pvpc-card` con categoría
   *Panel de control* (plugin).
3. Instala **PVPC Card**. HACS registra el recurso automáticamente, no
   hace falta añadirlo a mano.
4. Añade la tarjeta a tu dashboard con el editor visual o en YAML:

```yaml
type: custom:pvpc-card
entity: sensor.pvpc_price
```

### Manual

1. Descarga `dist/pvpc-card.js` de la
   [última release](https://github.com/Tarrerator/ha-pvpc-card/releases).
2. Cópialo a `<config>/www/community/ha-pvpc-card/pvpc-card.js`.
3. Regístralo como recurso en **Ajustes → Dashboards → Recursos de
   Lovelace**:
   - URL: `/local/community/ha-pvpc-card/pvpc-card.js`
   - Tipo: *Módulo de JavaScript*.
4. Añade la tarjeta al dashboard.

## Configuración

![Editor de la tarjeta: entidad, título, modo, consumo, días y estadísticas](images/pvpc-card-config.png)

| Opción | Tipo | Defecto | Descripción |
|---|---|---|---|
| `entity` | string | `sensor.pvpc_price` | Entidad de la que leer los datos |
| `title` | string | `Coste de la Luz` | Título de la tarjeta |
| `mode` | string | `price` | `price` (€/kWh) o `cost` (€/h) |
| `consumption_kw` | number | — | Consumo medio para el modo `cost` |
| `days` | lista | `[today, tomorrow]` | Días con chip: `yesterday`, `today`, `tomorrow` |
| `show_stats` | boolean | `true` | Muestra media, más barata y más cara |
| `highlight_cheap_hours` | number | `3` | Horas baratas a destacar (0-24) |
| `highlight_expensive_hours` | number | `3` | Horas caras a destacar (0-24) |

Ejemplo con coste horario, consumo medio y destaque:

```yaml
type: custom:pvpc-card
entity: sensor.pvpc_price
title: Coste de la Luz
mode: cost
consumption_kw: 0.9
days: [today, tomorrow]
highlight_cheap_hours: 3
highlight_expensive_hours: 3
```

El modelo de coste (peajes, impuestos, comercializadora) se configura en
la integración, no en la tarjeta: **Ajustes → Dispositivos y servicios →
PVPC → Opciones**. Ver el [README de ha-pvpc](https://github.com/Tarrerator/ha-pvpc).

## Desarrollo

```bash
npm install        # dependencias
npm run build      # genera dist/pvpc-card.js
npm test           # tests de renderizado (node --test)
```

## Estructura

```
src/pvpc-card.js    Código fuente (clase PvpcCard)
dist/pvpc-card.js   Módulo listo para HACS
tests/              Tests de renderizado
hacs.json           Metadatos HACS
```

## Enlaces

- [ha-pvpc — integración](https://github.com/Tarrerator/ha-pvpc)
- [Documentación de e·sios](https://www.ree.es/es/mercados-y-productos/mercado-diario)
- [PVPC 2.0TD (BOE)](https://www.boe.es/buscar/act.php?id=BOE-A-2023-26525)

## Licencia

MIT. Ver [LICENSE](LICENSE).