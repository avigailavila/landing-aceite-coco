# Aceite de coco: cómo elegir con ciencia y no con propaganda

Landing page estática, bilingüe (español / inglés) y accesible basada en el ensayo
«Aceite de coco: cómo elegir con ciencia y no con propaganda», publicada bajo la
marca **Coco con Ciencia**. No tiene paso de compilación ni dependencias externas
en tiempo de ejecución: HTML, CSS, JavaScript y recursos locales.

**Sitio publicado:** https://avigailavila.github.io/landing-aceite-coco/

**Autor:** Ing Avigail Avila B., Educador, Investigador y Analista de IA Aplicada.

> **Aviso:** este contenido es divulgativo; no sustituye consejo médico.

## Cómo verla en local

El sitio obtiene los datos de las gráficas desde `assets/data.json`, por lo que
conviene servirlo con un servidor HTTP local (abrir el HTML con `file://` bloquea
`fetch` y las gráficas muestran sus tablas alternativas):

```bash
cd aceite-coco-landing
python3 -m http.server 8000
# Abrir http://localhost:8000/
```

## Estructura

```text
aceite-coco-landing/
├── index.html              # Documento único con las secciones, tablas y gráficas
├── styles.css              # Sistema de diseño, componentes, responsive e impresión
├── script.js               # Idioma, menú móvil, progreso, scrollspy y Chart.js
├── README.md               # Este archivo
└── assets/
    ├── data.json           # Datos numéricos de las gráficas 1–5
    ├── i18n-es.js          # Diccionario español (window.I18N_ES)
    ├── i18n-en.js          # Diccionario inglés (window.I18N_EN)
    ├── fonts/              # Fraunces (normal e itálica) y Manrope, autoalojadas
    ├── img/                # Fotografías WebP optimizadas y favicon SVG
    └── vendor/
        └── chart.umd.min.js # Chart.js 4.4.7 (MIT)
```

## Secciones de la página

1. Portada (hero)
2. Introducción: qué es el aceite de coco y por qué hay tanta propaganda
3. Tipos de aceite (virgen, extra virgen, RBD, MCT, hidrogenado…)
4. El debate del calor: CECO vs HECO
5. La testa del coco
6. Segundo estudio: aceites artesanales frente a comercial
7. Antioxidantes: evidencia, matices y promesas
8. Fuentes y propaganda (incluye la tabla 8, ranking jerárquico)
9. Recomendaciones
10. Conclusión
11. Referencias y nota metodológica
12. Pie de página con aviso importante y créditos

## Tablas y gráficas

- **8 tablas principales** (tablas 1–8). La **tabla 8** es una tabla vertical
  jerárquica de tipos de aceite de coco (puesto 1 = mejor, puesto 7 = peor) con
  puntuación 0–10, veredicto, forma de extracción, calor, refinado, ácido láurico
  y una columna de «lectura crítica». **Procede del documento divulgativo y
  promocional CoconutOil.com [3]**: la puntuación es suya y no constituye
  evidencia clínica. La tabla lo indica en su título, introducción y nota.
- **5 gráficas** con Chart.js (vendorizado): fenoles CECO vs HECO, fenoles por
  componente en escala logarítmica, fenoles en el segundo estudio, reducción de
  fenoles por calentamiento y rangos de actividad antioxidante citados en [3].
- **Tablas alternativas**: cada gráfica incluye una tabla HTML equivalente en
  `[data-chart-fallback]`. Sin JavaScript se muestran las tablas estáticas en
  español; con JavaScript se reconstruyen localizadas y solo se muestran si
  Chart.js no está disponible, falla o no se pueden cargar los datos.
- La gráfica 4 no inventa el dato de AVCC a 80 °C: el estudio [2] no lo reporta y
  se muestra como «No reportado» / «Not reported».
- La gráfica 5 usa rangos mín–máx (barras flotantes) sobre 0–100 % y advierte que
  el dato es divulgativo, citado en [3], no un ensayo clínico.

### Datos (`assets/data.json`)

Conserva las claves `fenoles_ceco_heco`, `componentes`, `mezclas`,
`segundo_estudio`, `reduccion_fenoles` y `actividad_divulgativa` (además de
`perfil_acidos_grasos`, `indice_peroxidos` y `limite_codex_peroxidos`).
Los valores de las gráficas se leen de este archivo; no hay cifras duplicadas
en el HTML ni en `script.js`.

## Internacionalización

- Idioma por defecto: **español** (`<html lang="es">`).
- El selector ES / EN cambia todo el contenido sin recargar: textos, títulos,
  descripciones, `aria-label`, `alt`, metadatos, leyendas, tooltips de las
  gráficas y tablas alternativas.
- La preferencia se guarda en `localStorage` bajo la clave `preferred-lang`.
- Los textos visibles están en `assets/i18n-es.js` y `assets/i18n-en.js` con las
  mismas claves. En el HTML se aplican con `data-i18n`, `data-i18n-aria-label`,
  `data-i18n-alt` y `data-i18n-content`; `script.js` usa `textContent` y
  `setAttribute`, nunca `innerHTML`.
- Al cambiar de idioma se destruyen y vuelven a crear las cinco gráficas con los
  textos y formatos numéricos del idioma activo (`3,00` en español; `3.00` en
  inglés), y se anuncian el cambio en la región viva `#lang-live`.

## Accesibilidad

- HTML semántico con `<main>`, secciones con `aria-labelledby`, tablas con
  `<caption>`, `scope` y regiones desplazables enfocables.
- Enlace «Saltar al contenido principal», foco visible, menú móvil con
  `aria-expanded` que se cierra con `Escape` o clic fuera, y barra de progreso
  de lectura.
- Gráficas con `role="img"`, `aria-label` traducido y descripción asociada;
  tabla alternativa como respaldo.
- Superficies claras en tonos marfil y mostaza muy tenues (`#F3ECD9`, `#F7F1E0`,
  `#F8F3E4`) para atenuar el brillo de las secciones y tarjetas sin perder contraste.
- Contraste verificado para los pares de texto principales (WCAG AA); se respeta
  `prefers-reduced-motion` (animaciones y scroll suave desactivados) y se
  incluyen estilos para `forced-colors` e impresión.
- El menú principal incluye un acceso directo a «Referencias y nota metodológica»
  y destaca «Recomendaciones» como pastilla verde ovalada.

## Imágenes y créditos

Todas las imágenes están en `assets/img/` en formato WebP, con nombre descriptivo,
dimensiones declaradas y texto alternativo traducido. La fotografía de portada es
una imagen propia («Playa de Carúpano, Estado Sucre, Venezuela», fuente: el autor);
el resto son fotografías libres de Wikimedia Commons. Los pies de foto en la página
y esta tabla recogen autor, licencia y origen.

| Archivo | Autor | Licencia | Origen |
|---------|-------|----------|--------|
| `hero-playa-carupano.webp` | El autor (fotografía propia) | Uso autorizado por el autor | Playa de Carúpano, Estado Sucre, Venezuela (`playa-carupano-vertical-2.jpg`, 1005×1665) |
| `coconut-oil-jar.webp` | greek food ta mystika | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Coconut-oil-on-wooden-spoon.jpg) |
| `copra-drying.webp` | Peter Davis / AusAID | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Coconuts_drying_before_being_processed_into_copra,_Polomuhu_village,_Central_Province,_Solomon_Islands_2004._Photo-_Peter_Davis_-_AusAID_(10687170956).jpg) |
| `coconut-milk-artisanal.webp` | Peace Corps | Dominio público | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Making_of_Coconut_Milk.jpg) |
| `coconut-testa.webp` | Rajesh dangi (English Wikipedia) | CC BY 2.5 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Copra_full.JPG) |
| `lab-antioxidants.webp` | SozvezdieL | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:AA09007.jpg) |

Notas:

- `coconut-testa.webp` muestra la capa marrón que cubre la pulpa seca (copra);
  no es la cáscara dura. Es la imagen que ilustra la sección de la testa.
- `lab-antioxidants.webp` es una imagen genérica de laboratorio (una plántula en
  un tubo de ensayo). Es ilustrativa: no muestra aceite de coco ni un ensayo de
  antioxidantes, y la página no afirma lo contrario.
- No se usan logotipos ni marcas comerciales.
- `favicon.svg` es un icono vectorial propio.

## Tipografías y librerías

- **Fraunces** (normal e itálica) y **Manrope**: autoalojadas en
  `assets/fonts/` en formato WOFF2, licencia SIL Open Font License 1.1.
- **Chart.js 4.4.7**: copia local en `assets/vendor/chart.umd.min.js`, licencia
  MIT. No se carga nada desde CDN.

## Rendimiento y caché

- Imágenes WebP optimizadas y ajustadas al tamaño de visualización (≈ 450 KB en
  total, frente a más de 1 MB antes): portada 900×1491, tarro 1000×666, copra
  900×600, leche artesanal 820×1233, testa 900×675 y laboratorio 960×640.
- La portada se precarga con `fetchpriority="high"`; el resto de imágenes usan
  `loading="lazy"` y `decoding="async"`. Todas declaran `width` y `height` para
  evitar saltos de maquetación.
- Los recursos locales (CSS, JS, i18n, Chart.js, imágenes, favicon y `data.json`)
  llevan el parámetro de versión `?v=20261225b`. Al publicar cambios, actualiza
  ese valor en `index.html`, `script.js` y `styles.css` si cambian los recursos,
  para evitar mezclas con copias antiguas en caché.
- Las tablas se ajustan al ancho de su tarjeta en escritorio; en pantallas
  estrechas se desplazan horizontalmente dentro de una región enfocable con
  barra de desplazamiento visible.

## Fuentes del ensayo

- **[1]** Seneviratne, K. N., Hapuarachchi, C. D. y Ekanayake, S. (2009).
  «Comparison of the phenolic-dependent antioxidant properties of coconut oil
  extracted under cold and hot conditions». *Food Chemistry*, 114, 1444–1449.
  https://www.sciencedirect.com/science/article/pii/S0308814608013745
  (DOI: https://doi.org/10.1016/j.foodchem.2008.11.038)
- **[2]** Elodio-Policarpo, F., Peñaloza-Herrera, B., Maldonado-Astudillo, Y. I.,
  Jiménez-Hernández, J., Flores-Casamayor, V., Arámbula-Villa, G. y Salazar, R.
  (2019). «Estabilidad térmica de aceite virgen de coco obtenido de dos cultivares
  crecidos en Guerrero, México». *Rev. Fitotec. Mex.*, 42(2), 101–109.
  https://revfitotecnia.mx/index.php/RFM/article/view/28
  (DOI: https://doi.org/10.35196/rfm.2019.2.101-109)
- **[3]** CoconutOil.com (2014). «Qué tipo de aceite de coco es el mejor: cómo
  escoger el aceite de coco».
  https://coconutoil.com/que-tipo-de-aceite-de-coco-es-el-mejor-como-escoger-el-aceite-de-coco/
  Fuente divulgativa y promocional: se usa solo para tipos de aceite en el
  mercado, mitos, la gráfica 5 y la tabla 8 (ranking), siempre señalando su
  sesgo y sin presentarla como evidencia clínica.

## Nota metodológica

Las gráficas 1–4 y las tablas 1–6 provienen de los estudios [1] y [2]. La
gráfica 5 y la tabla 8 provienen del documento divulgativo [3] y se marcan como
tales. El ranking de la tabla 8 ordena tipos de aceite según la puntuación 0–10
de [3]; la columna «Lectura crítica» contrasta cada puesto con la evidencia
disponible (por ejemplo, que el calor durante la extracción aumente los fenoles
según [1], que «virgen» no tenga una certificación única o que la hidrogenación
genere grasas trans). Ninguna tabla ni gráfica de esta página constituye una
recomendación clínica individual.
