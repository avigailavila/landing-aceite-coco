# Aceite de coco: ciencia y no propaganda

Landing page estática, responsive y accesible para divulgar el ensayo homónimo. Separa visualmente **Evidencia**, **Matiz** y **Propaganda**, reúne 7 tablas y 5 gráficas, y no inventa datos ni afirmaciones médicas: todo el contenido se apoya en las fuentes [1], [2] y [3] citadas en el ensayo.

**Sitio publicado:** https://avigailavila.github.io/landing-aceite-coco/

**Autor:** Ing Avigail Avila B., Educador, Investigador y Analista de IA Aplicada.

Documento fuente: *Ensayo sobre el aceite de coco* (no incluido en este repositorio).

## Cómo abrirla

La forma recomendada es servir la carpeta con un servidor local para que `fetch()` pueda leer `assets/data.json`:

```bash
# Desde la raíz del proyecto:
python3 -m http.server 8000
# Abrir http://localhost:8000
```

También funciona al abrir `index.html` directamente (`file://`). En ese caso el navegador puede bloquear `fetch()`; `script.js` usa una copia incrustada equivalente de los datos y las gráficas siguen funcionando.

## Estructura

```text
landing-aceite-coco/
├── index.html
├── styles.css
├── script.js
├── README.md
└── assets/
    ├── data.json
    ├── img/
    │   ├── hero-coconut-palms.jpg
    │   ├── coconut-milk.jpg
    │   ├── coconut-oil-extraction.jpg
    │   ├── coconut-testa.jpg
    │   ├── coconut-oil-jar.jpg
    │   ├── lab-antioxidantes.jpg
    │   └── favicon.svg
    └── vendor/
        └── chart.umd.min.js
```

### Paleta y fondo

Los fondos claros usan tonos mostaza tenue (`--fondo-mostaza: #F4E5B2` y `--fondo-mostaza-claro: #FAF1D7`) para reducir el brillo de las zonas blancas. Los colores de marca de la paleta original se mantienen en encabezados, etiquetas, botones y gráficas; las tarjetas y tablas conservan fondos claros para la lectura.

## Secciones de la landing

1. Hero: título, subtítulo, imagen de coco/palma y botón «Leer con criterio».
2. Introducción: qué es el aceite de coco y por qué hay tanta propaganda.
3. Tipos de aceite: RBD, hidrogenado, MCT/líquido, virgen y «extra virgen», con tarjetas y etiquetas de lectura crítica.
4. El debate del calor: CECO vs HECO, tabla y gráfica de fenoles.
5. La testa del coco: explicación sencilla, tabla de componentes, tabla de mezclas y gráfica logarítmica.
6. El segundo estudio: fenoles, flavonoides, reducción por calentamiento, ácidos grasos e índice de peróxidos.
7. Antioxidantes: qué son, qué se ha medido y qué no está demostrado.
8. Fuentes y propaganda: cómo leer un documento promocional y balance crítico de [3].
9. Recomendaciones prácticas.
10. Conclusión.
11. Referencias y nota metodológica.
12. Footer con el disclaimer «Este contenido es divulgativo; no sustituye consejo médico.»

## Datos, tablas y gráficas

- `assets/data.json` contiene el JSON base usado por `script.js` para las 5 gráficas.
- Las tablas 1–6 y la tabla 7 están renderizadas como HTML semántico con `<caption>`, `<thead>`, `<tbody>`, `<tfoot>` y cabeceras con `scope`.
- La tabla 7 conserva la numeración del encargo y aparece en la sección de tipos por afinidad temática; las tablas 1–6 se presentan después.
- Cada gráfica tiene `aria-label`, descripción textual, una tabla de datos desplegable y un aviso de respaldo. Si Chart.js no carga, `script.js` muestra las tablas y oculta el lienzo.
- La gráfica 5 usa las cifras que el documento divulgativo [3] atribuye a un estudio; está marcada como dato divulgativo y no como ensayo clínico.
- No se recalcularon los valores. Los porcentajes de la gráfica 4 y los rangos de la gráfica 5 se presentan tal como se recogen en los datos de la landing.

Si editas `assets/data.json`, actualiza también la constante `DATOS_RESPALDO` de `script.js` y, cuando corresponda, las tablas estáticas de `index.html` para que la página siga siendo coherente sin servidor y con fallback de Chart.js.

### Fuentes

1. Seneviratne, K. N., Hapuarachchi, C. D., & Ekanayake, S. (2009). *Comparison of the phenolic-dependent antioxidant properties of coconut oil extracted under cold and hot conditions.* **Food Chemistry**, 114, 1444–1449. https://www.sciencedirect.com/science/article/pii/S0308814608013745 (DOI: https://doi.org/10.1016/j.foodchem.2008.11.038)
2. Elodio-Policarpo, F., Peñaloza-Herrera, B., Maldonado-Astudillo, Y. I., Jiménez-Hernández, J., Flores-Casamayor, V., Arámbula-Villa, G., & Salazar, R. (2019). *Estabilidad térmica de aceite virgen de coco obtenido de dos cultivares crecidos en Guerrero, México.* **Rev. Fitotec. Mex.**, 42(2), 101–109. https://revfitotecnia.mx/index.php/RFM/article/view/28 (DOI: https://doi.org/10.35196/rfm.2019.2.101-109)
3. CoconutOil.com. (2014). *¿Qué tipo de aceite de coco es el mejor? ¿Cómo escoger el aceite de coco?* https://coconutoil.com/que-tipo-de-aceite-de-coco-es-el-mejor-como-escoger-el-aceite-de-coco/

**Nota:** [1] es la fuente directa para CECO vs HECO. [2] es evidencia complementaria sobre estabilidad térmica y efecto del calentamiento en aceites ya elaborados; no debe citarse como si comparara directamente CECO vs HECO. [3] es un documento divulgativo con sesgo promocional y se usa solo para describir tipos de mercado y mitos, no como evidencia clínica.

## Imágenes y créditos

Todas las fotografías tienen licencia libre. Se usan como recurso ilustrativo; el recorte visual se hace con CSS (`object-fit: cover`) sin modificar el archivo. Las imágenes de Wikimedia Commons se descargaron a 1280 px de ancho.

| Archivo | Título original | Autor | Licencia | Fuente |
|---|---|---|---|---|
| `hero-coconut-palms.jpg` | Corong Corong Beach, Coconut palm trees, El Nido, Palawan Island, Philippines | Vyacheslav Argenberg | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Corong_Corong_Beach,_Coconut_palm_trees,_El_Nido,_Palawan_Island,_Philippines.jpg) |
| `coconut-testa.jpg` | Copra full | Rajesh dangi at English Wikipedia | CC BY 2.5 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Copra_full.JPG) |
| `coconut-oil-jar.jpg` | Oil Coconut | Dana Tentis | CC0 1.0 | [StockSnap](https://stocksnap.io/photo/oil-coconut-QYF5HNIQ7Z) |
| `coconut-milk.jpg` | Benefits of Coconut Milk | John Revo Puno | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/80081066@N08/8288386803) |
| `coconut-oil-extraction.jpg` | Coconut Oil Machine | Tracy Hunter | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/11121785@N00/2564984283) |
| `lab-antioxidantes.jpg` | Test tubes and other recipients in chemistry lab | Horia Varlan | CC BY 2.0 | [Flickr](https://www.flickr.com/photos/10361931@N06/4273968004) |

Licencias: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

`favicon.svg` es una marca gráfica propia derivada del motivo del coco de la página; no proviene de terceros.

La imagen de la testa (`coconut-testa.jpg`) muestra la capa marrón que cubre la pulpa seca (copra); no es la cáscara dura. La sección de RBD conserva la imagen del frasco de aceite para no repetir la misma fotografía.

No se usaron imágenes con marcas comerciales. La fotografía de extracción artesanal ilustra el proceso y no representa literalmente el montaje del estudio [2].

## Librería de gráficas

Se incluye Chart.js 4.4.1 en local (`assets/vendor/chart.umd.min.js`) para que la página no dependa de una CDN.

Chart.js — https://www.chartjs.org/ — MIT License.

```text
Copyright (c) 2014-2024 Chart.js Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Accesibilidad

- HTML semántico con un único `<h1>`, jerarquía de encabezados y regiones `header`, `main`, `section` y `footer`.
- Enlace «Saltar al contenido principal».
- Foco visible con `:focus-visible`.
- Menú móvil con `aria-expanded`, `aria-controls` y cierre con Escape.
- Gráficas con `role="img"`, `aria-label` y descripción textual; tablas de respaldo desplegables.
- Tablas con `<caption>`, cabeceras `scope` y contenedores desplazables etiquetados.
- Contraste AA comprobado para los textos principales; el dorado se usa como acento, no como texto pequeño sobre blanco.
- Respeto de `prefers-reduced-motion` y estilos de impresión.
- Imágenes con `alt` descriptivo, `width` y `height`, y carga diferida fuera del hero.

## Comprobaciones realizadas

- Carga y renderizado en Chromium headless a 1440, 1280, 1171, 1170, 1024, 768, 390 y 320 px, sin desbordamiento horizontal.
- El menú de escritorio se colapsa a hamburguesa por debajo de 1171 px; a partir de 1171 px los 9 ítems, incluido «Referencias y nota metodológica», caben en una fila.
- El menú móvil incluye «Referencias y nota metodológica» y se vuelve desplazable verticalmente en pantallas bajas (comprobado a 320 × 568 px).
- Las 5 gráficas se dibujan correctamente con Chart.js y los datos de `assets/data.json`.
- Al bloquear `chart.umd.min.js`, las 5 tarjetas de gráfica muestran el aviso de respaldo y abren sus tablas de datos.
- Al abrir `index.html` con `file://`, las gráficas siguen funcionando con la copia incrustada de los datos.
- Auditoría automática con axe-core 4.10.2: 0 violaciones. Las comprobaciones de contraste marcadas como incompletas corresponden a textos sobre fondos con gradiente y se revisaron manualmente.
- Sin errores de consola ni peticiones locales rotas en la carga final.
- Enlaces de [1] y [2] verificados contra la página del artículo en ScienceDirect y la Revista Fitotecnia Mexicana; los DOI se incluyen como enlaces de respaldo.

## Limitaciones

- Es una landing divulgativa: no es un ensayo clínico ni sustituye consejo médico.
- Las conclusiones sobre antioxidantes se basan en marcadores de laboratorio y en un ensayo en ratas descrito en [1]; no en resultados clínicos en humanos.
- Los datos de [2] son evidencia complementaria y no una comparación CECO/HECO.
- Las cifras de la gráfica 5 son divulgativas y provienen de cómo [3] cita un estudio; no deben presentarse como ensayo clínico.
- El contenido debe citarse junto con las fuentes originales [1]–[3].
