/* =========================================================
   Coco con Ciencia — interacciones de la landing
   - menú móvil
   - barra de progreso de lectura
   - gráficas con Chart.js y respaldo en tablas
   ========================================================= */

(function () {
  "use strict";

  /* Datos de respaldo. Deben coincidir con assets/data.json.
     Se usan solo si la página se abre como file:// y el navegador
     bloquea fetch(), o si el JSON no se puede cargar. */
  const DATOS_RESPALDO = {
    fenoles_ceco_heco: { CECO: 66, HECO: 449 },
    componentes: { WK: 55, CT: 3976, CW: 130 },
    mezclas: [
      { mezcla: "WK", CECO: 62, HECO: 78 },
      { mezcla: "WK + CT", CECO: 64, HECO: 250 },
      { mezcla: "WK + CW", CECO: 65, HECO: 358 },
      { mezcla: "WK + CT + CW", CECO: 66, HECO: 449 }
    ],
    segundo_estudio: [
      { aceite: "AVCC", fenoles: 3.0, flavonoides: 0 },
      { aceite: "AVCHM", fenoles: 60.04, flavonoides: 88.68 },
      { aceite: "AVCAP", fenoles: 78.0, flavonoides: 122.02 }
    ],
    reduccion_fenoles: [
      { condicion: "80 °C 5 días AVCHM", porcentaje: 53.29 },
      { condicion: "80 °C 5 días AVCAP", porcentaje: 64.1 },
      { condicion: "100/120 °C 24 h AVCC", porcentaje: 40 },
      { condicion: "100/120 °C 24 h AVCHM", porcentaje: 47 },
      { condicion: "100/120 °C 24 h AVCAP", porcentaje: 48 }
    ],
    actividad_divulgativa: [
      { grupo: "HEVCO", min: 80, max: 87 },
      { grupo: "CEVCO", min: 65, max: 70 },
      { grupo: "CCO", min: 35, max: 45 }
    ]
  };

  const COLORES = {
    verdePalma: "#2E7D32",
    verdeOscuro: "#1B5E20",
    marronCascara: "#5D4037",
    marronClaro: "#8D6E63",
    dorado: "#D4AF37",
    doradoBorde: "#B8961F",
    verdeBorde: "#1B5E20",
    marronBorde: "#3E2A24"
  };

  const numero = new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 2
  });

  const formato = (valor) => numero.format(Number(valor));

  /* -------------------------------------------------------
     Interfaz: menú móvil y progreso de lectura
     ------------------------------------------------------- */

  function iniciarInterfaz() {
    const header = document.getElementById("site-header");
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("nav-principal");

    if (header && toggle) {
      const cerrarMenu = () => {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menú de navegación");
      };

      const abrirMenu = () => {
        header.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Cerrar menú de navegación");
      };

      toggle.addEventListener("click", () => {
        if (header.classList.contains("is-open")) {
          cerrarMenu();
        } else {
          abrirMenu();
        }
      });

      if (nav) {
        nav.addEventListener("click", (evento) => {
          if (evento.target.closest("a")) {
            cerrarMenu();
          }
        });
      }

      document.addEventListener("click", (evento) => {
        if (header.classList.contains("is-open") && !header.contains(evento.target)) {
          cerrarMenu();
        }
      });

      document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && header.classList.contains("is-open")) {
          cerrarMenu();
          toggle.focus();
        }
      });

      window.matchMedia("(min-width: 1171px)").addEventListener("change", (evento) => {
        if (evento.matches) {
          cerrarMenu();
        }
      });
    }

    const barra = document.getElementById("reading-progress");

    if (barra) {
      const actualizarProgreso = () => {
        const raiz = document.documentElement;
        const desplazamiento = window.scrollY || raiz.scrollTop || 0;
        const alto = raiz.scrollHeight - window.innerHeight;
        const porcentaje = alto > 0 ? Math.min(100, Math.max(0, (desplazamiento / alto) * 100)) : 0;
        barra.style.width = porcentaje + "%";
      };

      window.addEventListener("scroll", actualizarProgreso, { passive: true });
      window.addEventListener("resize", actualizarProgreso);
      actualizarProgreso();
    }
  }

  /* -------------------------------------------------------
     Datos
     ------------------------------------------------------- */

  async function cargarDatos() {
    try {
      const respuesta = await fetch("assets/data.json", { cache: "no-store" });
      if (!respuesta.ok) {
        throw new Error("HTTP " + respuesta.status);
      }
      const datos = await respuesta.json();
      if (!datos || typeof datos !== "object") {
        throw new Error("El JSON no tiene la estructura esperada.");
      }
      return datos;
    } catch (error) {
      console.warn("No se pudo cargar assets/data.json. Se usan los datos incrustados.", error);
      return DATOS_RESPALDO;
    }
  }

  /* -------------------------------------------------------
     Respaldo visible si Chart.js no está disponible
     ------------------------------------------------------- */

  function marcarGraficaFallida(canvas) {
    const tarjeta = canvas.closest(".chart-card");
    if (!tarjeta) {
      return;
    }

    tarjeta.classList.add("is-failed");

    const aviso = tarjeta.querySelector(".chart-fallback");
    if (aviso) {
      aviso.hidden = false;
    }

    const detalle = tarjeta.querySelector("details.chart-data");
    if (detalle) {
      detalle.open = true;
    }
  }

  function mostrarTablasDeRespaldo() {
    document.querySelectorAll(".chart-card").forEach((tarjeta) => {
      tarjeta.classList.add("is-failed");
      const aviso = tarjeta.querySelector(".chart-fallback");
      if (aviso) {
        aviso.hidden = false;
      }
      const detalle = tarjeta.querySelector("details.chart-data");
      if (detalle) {
        detalle.open = true;
      }
    });
  }

  /* -------------------------------------------------------
     Configuración común de Chart.js
     ------------------------------------------------------- */

  function crearGrafica(id, config) {
    const canvas = document.getElementById(id);

    if (!canvas) {
      return;
    }

    if (typeof window.Chart === "undefined") {
      marcarGraficaFallida(canvas);
      return;
    }

    try {
      new window.Chart(canvas, config);
    } catch (error) {
      console.error("No se pudo dibujar la gráfica " + id + ".", error);
      marcarGraficaFallida(canvas);
    }
  }

  function iniciarGraficas(datos) {
    if (typeof window.Chart === "undefined") {
      mostrarTablasDeRespaldo();
      return;
    }

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animacion = movimientoReducido ? false : { duration: 550 };

    window.Chart.defaults.font.family =
      '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
    window.Chart.defaults.font.size = 12;
    window.Chart.defaults.color = "#2E2A26";
    window.Chart.defaults.borderColor = "rgba(93, 64, 55, 0.12)";
    window.Chart.defaults.plugins.tooltip.backgroundColor = "#2E2A26";
    window.Chart.defaults.plugins.tooltip.titleColor = "#FFFFFF";
    window.Chart.defaults.plugins.tooltip.bodyColor = "#FFFFFF";
    window.Chart.defaults.plugins.tooltip.padding = 10;

    const escalaBase = {
      grid: { color: "rgba(93, 64, 55, 0.10)", drawBorder: false },
      ticks: { color: "#4B463F" },
      border: { display: false }
    };

    const datosFenoles = datos.fenoles_ceco_heco;

    crearGrafica("chart-fenoles", {
      type: "bar",
      data: {
        labels: ["CECO", "HECO"],
        datasets: [
          {
            label: "Fenoles totales",
            data: [datosFenoles.CECO, datosFenoles.HECO],
            backgroundColor: [COLORES.verdePalma, COLORES.dorado],
            borderColor: [COLORES.verdeBorde, COLORES.doradoBorde],
            borderWidth: 1,
            borderRadius: 8,
            maxBarThickness: 84
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: animacion,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (contexto) => contexto.label + ": " + formato(contexto.raw) + " mg/kg"
            }
          }
        },
        scales: {
          x: { ...escalaBase, grid: { display: false } },
          y: {
            ...escalaBase,
            beginAtZero: true,
            suggestedMax: 500,
            title: { display: true, text: "Fenoles (mg/kg)", color: "#4B463F" }
          }
        }
      }
    });

    const componentes = datos.componentes;

    crearGrafica("chart-componentes", {
      type: "bar",
      data: {
        labels: ["WK (pulpa blanca)", "CT (testa)", "CW (agua de coco)"],
        datasets: [
          {
            label: "Fenoles",
            data: [componentes.WK, componentes.CT, componentes.CW],
            backgroundColor: [COLORES.verdePalma, COLORES.marronCascara, COLORES.dorado],
            borderColor: [COLORES.verdeBorde, COLORES.marronBorde, COLORES.doradoBorde],
            borderWidth: 1,
            borderRadius: 6,
            maxBarThickness: 44
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        animation: animacion,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (contexto) => contexto.label + ": " + formato(contexto.raw) + " mg/kg"
            }
          }
        },
        scales: {
          x: {
            ...escalaBase,
            type: "logarithmic",
            min: 10,
            max: 10000,
            title: {
              display: true,
              text: "Fenoles (mg/kg) · escala logarítmica",
              color: "#4B463F"
            },
            afterBuildTicks: (eje) => {
              eje.ticks = eje.ticks.filter((tick) => {
                const potencia = Math.log10(Number(tick.value));
                return Math.abs(potencia - Math.round(potencia)) < 1e-9;
              });
            },
            ticks: {
              color: "#4B463F",
              callback: (valor) => formato(valor)
            }
          },
          y: { ...escalaBase, grid: { display: false } }
        }
      }
    });

    const segundoEstudio = datos.segundo_estudio;

    crearGrafica("chart-segundo-estudio", {
      type: "bar",
      data: {
        labels: segundoEstudio.map((item) => item.aceite),
        datasets: [
          {
            label: "Fenoles",
            data: segundoEstudio.map((item) => item.fenoles),
            backgroundColor: [COLORES.marronClaro, COLORES.verdePalma, COLORES.dorado],
            borderColor: [COLORES.marronBorde, COLORES.verdeBorde, COLORES.doradoBorde],
            borderWidth: 1,
            borderRadius: 8,
            maxBarThickness: 84
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: animacion,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (contexto) =>
                contexto.label + ": " + formato(contexto.raw) + " mg eq AG/100 g"
            }
          }
        },
        scales: {
          x: { ...escalaBase, grid: { display: false } },
          y: {
            ...escalaBase,
            beginAtZero: true,
            suggestedMax: 90,
            title: {
              display: true,
              text: "Fenoles (mg eq AG/100 g)",
              color: "#4B463F"
            }
          }
        }
      }
    });

    const reduccion = (condicion, aceite) => {
      const encontrado = datos.reduccion_fenoles.find(
        (item) => item.condicion.startsWith(condicion) && item.condicion.endsWith(aceite)
      );
      return encontrado ? encontrado.porcentaje : null;
    };

    crearGrafica("chart-reduccion", {
      type: "bar",
      data: {
        labels: ["80 °C · 5 días", "100/120 °C · 24 h"],
        datasets: [
          {
            label: "AVCC",
            data: [reduccion("80 °C 5 días", "AVCC"), reduccion("100/120 °C 24 h", "AVCC")],
            backgroundColor: COLORES.marronClaro,
            borderColor: COLORES.marronBorde,
            borderWidth: 1,
            borderRadius: 6
          },
          {
            label: "AVCHM",
            data: [reduccion("80 °C 5 días", "AVCHM"), reduccion("100/120 °C 24 h", "AVCHM")],
            backgroundColor: COLORES.verdePalma,
            borderColor: COLORES.verdeBorde,
            borderWidth: 1,
            borderRadius: 6
          },
          {
            label: "AVCAP",
            data: [reduccion("80 °C 5 días", "AVCAP"), reduccion("100/120 °C 24 h", "AVCAP")],
            backgroundColor: COLORES.dorado,
            borderColor: COLORES.doradoBorde,
            borderWidth: 1,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: animacion,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#2E2A26", boxWidth: 12, usePointStyle: true, pointStyle: "rectRounded" }
          },
          tooltip: {
            callbacks: {
              label: (contexto) =>
                contexto.dataset.label + ": " + formato(contexto.raw) + " %"
            }
          }
        },
        scales: {
          x: { ...escalaBase, grid: { display: false } },
          y: {
            ...escalaBase,
            beginAtZero: true,
            max: 100,
            ticks: {
              color: "#4B463F",
              callback: (valor) => formato(valor) + " %"
            },
            title: { display: true, text: "Reducción de fenoles (%)", color: "#4B463F" }
          }
        }
      }
    });

    const actividad = datos.actividad_divulgativa;

    crearGrafica("chart-actividad", {
      type: "bar",
      data: {
        labels: actividad.map((item) => item.grupo),
        datasets: [
          {
            label: "Actividad antioxidante",
            data: actividad.map((item) => [item.min, item.max]),
            backgroundColor: [COLORES.dorado, COLORES.verdePalma, COLORES.marronClaro],
            borderColor: [COLORES.doradoBorde, COLORES.verdeBorde, COLORES.marronBorde],
            borderWidth: 1,
            borderRadius: 6,
            maxBarThickness: 84
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: animacion,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (contexto) => {
                const rango = contexto.raw;
                return contexto.label + ": " + formato(rango[0]) + "–" + formato(rango[1]) + " %";
              }
            }
          }
        },
        scales: {
          x: { ...escalaBase, grid: { display: false } },
          y: {
            ...escalaBase,
            beginAtZero: true,
            max: 100,
            ticks: {
              color: "#4B463F",
              callback: (valor) => formato(valor) + " %"
            },
            title: {
              display: true,
              text: "Actividad antioxidante reportada (%)",
              color: "#4B463F"
            }
          }
        }
      }
    });
  }

  /* -------------------------------------------------------
     Arranque
     ------------------------------------------------------- */

  document.addEventListener("DOMContentLoaded", async () => {
    iniciarInterfaz();

    try {
      const datos = await cargarDatos();
      iniciarGraficas(datos);
    } catch (error) {
      console.error("No se pudieron iniciar las gráficas.", error);
      mostrarTablasDeRespaldo();
    }
  });
})();
