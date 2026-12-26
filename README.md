# PVPC Card

Tarjeta Lovelace para Home Assistant que muestra el precio horario de la electricidad (PVPC 2.0TD) en España.

Parte del proyecto [ha-pvpc](https://github.com/Tarrerator/ha-pvpc): la integración obtiene los datos de e·sios y crea la entidad `sensor.pvpc_price`; esta tarjeta se limita a leer esa entidad y dibujar.

## Características

- Gráfico de barras con el precio de la electricidad por hora
- Dos modos: precio puro (€/kWh) o coste total (€/h) con consumo medio
- Soporte para ver hoy, ayer y mañana
- Indicador visual de la hora actual
- Traducciones: español, inglés, catalán, gallego y euskara

## Requisitos

- Home Assistant 2024.1.0 o superior
- Integración [ha-pvpc](https://github.com/Tarrerator/ha-pvpc) instalada y configurada
- Entidad `sensor.pvpc_price` disponible

## Instalación

### Mediante HACS (recomendado)

1. Añade el repositorio como custom repository en HACS:
   - Repositorio: `Tarrerator/ha-pvpc-card`
   - Categoría: Plugin (Panel de control)

2. Instala "PVPC Card" desde HACS

3. En Home Assistant, ve a **Configuración → Dashboards → Lovelace Resources**

4. Añade un nuevo recurso:
   - URL: `/hacsfiles/ha-pvpc-card/pvpc-card.js`
   - Tipo: JavaScript Module

5. Reinicia Home Assistant

### Manual

1. Descarga `dist/pvpc-card.js` desde la última release

2. Colócalo en `<config>/www/community/ha-pvpc-card/pvpc-card.js`

3. Registra el recurso en Lovelace:
   - URL: `/local/community/ha-pvpc-card/pvpc-card.js`
   - Tipo: JavaScript Module

## Uso

1. Edita un dashboard en modo YAML

2. Añade una nueva tarjeta:

```yaml
type: custom:pvpc-card
entity: sensor.pvpc_price
title: Coste de la Luz
```

### Opciones de configuración

| Opción | Tipo | Valor por defecto | Descripción |
|--------|------|-------------------|-------------|
| `entity` | string | `sensor.pvpc_price` | Entidad de la que leer los datos |
| `title` | string | `Coste de la Luz` | Título de la tarjeta |
| `mode` | string | `cost` | Modo: `cost` (coste total) o `price` (precio puro) |
| `days` | string | `today` | Días a mostrar: `today`, `yesterday`, `tomorrow` |

## Desarrollo

```bash
# Instalar dependencias
npm install

# Compilar
npm run build

# Ejecutar tests
npm test
```

## Estructura del proyecto

```
ha-pvpc-card/
├── src/
│   └── pvpc-card.js      # Código fuente
├── dist/
│   └── pvpc-card.js      # Código compilado
├── tests/
│   └── card_render.mjs   # Tests de renderizado
├── hacs.json
├── package.json
├── rollup.config.js
└── README.md
```

## Licencia

MIT License. Ver [LICENSE](LICENSE) para más detalles.

## Enlaces

- [Repositorio de la integración ha-pvpc](https://github.com/Tarrerator/ha-pvpc)
- [Documentación de e·sios](https://www.ree.es/es/mercados-y-productos/mercado-diario)
- [PVPC 2.0TD](https://www.boe.es/buscar/act.php?id=BOE-A-2023-26525)