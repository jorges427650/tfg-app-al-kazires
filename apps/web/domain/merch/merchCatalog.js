/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/merch/merchCatalog.js
 * Modulo principal: domain/merch
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de merch catalog.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchModel.js
 *
 * Puntos de entrada / bloques principales:
 * - getMerchItemById()
 * - getMerchColorVariant()
 * - getMerchGalleryPhoto()
 * - merchCatalog
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { inferMerchArtwork } from "./merchModel.js";

const merchCatalog = [
  {
    itemId: "sudadera-grupo-horizonte",
    name: "Sudadera del Grupo Horizonte",
    shortName: "Sudadera grupo",
    categoryLabel: "grupo",
    garmentType: "sudadera",
    priceCoins: 650,
    overview:
      "Sudadera base del grupo para reuniones, salidas y montajes frios con una lectura limpia y reconocible.",
    description:
      "Prenda pensada para uso real dentro del grupo. Tiene cuerpo, abriga bien y funciona tanto para uniforme como para dia a dia en actividades internas.",
    materialAndCare:
      "Felpa de algodon con interior perchado. Lavar del reves en frio y evitar secadora para conservar color y forma.",
    specifications: [
      { label: "Uso", value: "Reuniones, acampadas y vida de grupo" },
      { label: "Acabado", value: "Interior suave con puno elastico" }
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    defaultSize: "M",
    artwork: inferMerchArtwork("sudadera"),
    colorVariants: [
      {
        colorId: "granate-grupo",
        label: "Granate grupo",
        swatch: "#6f2830",
        gallery: [
          { photoId: "granate-grupo-front", label: "Vista frontal", view: "front" },
          { photoId: "granate-grupo-quarter", label: "Vista tres cuartos", view: "quarter" }
        ]
      }
    ]
  },
  {
    itemId: "camiseta-manada-brujula",
    name: "Camiseta Manada Brujula",
    shortName: "Camiseta manada",
    categoryLabel: "manada",
    garmentType: "camiseta",
    priceCoins: 320,
    overview:
      "Camiseta ligera para actividades de manada, pensada para juego, uniforme y recambio facil.",
    description:
      "Una base resistente y comoda para el uso semanal. Tiene patron sencillo y colores que encajan bien con el resto de prendas del grupo.",
    materialAndCare:
      "Algodon peinado de gramaje medio. Lavado suave a 30 grados y secado al aire.",
    specifications: [
      { label: "Uso", value: "Actividad semanal y campamento" },
      { label: "Peso", value: "Ligera y facil de doblar" }
    ],
    sizes: ["6", "8", "10", "12", "14"],
    defaultSize: "10",
    artwork: inferMerchArtwork("camiseta"),
    colorVariants: [
      {
        colorId: "arena-suave",
        label: "Arena suave",
        swatch: "#d8ceb8",
        gallery: [
          { photoId: "arena-suave-front", label: "Vista frontal", view: "front" },
          { photoId: "arena-suave-quarter", label: "Vista tres cuartos", view: "quarter" }
        ]
      }
    ]
  },
  {
    itemId: "pantalon-scout-campo",
    name: "Pantalon Scout Campo",
    shortName: "Pantalon scout",
    categoryLabel: "scouts",
    garmentType: "pantalon",
    priceCoins: 540,
    overview:
      "Pantalon resistente para rutas y servicio, con lectura sobria y stock por talla para uso real.",
    description:
      "La pieza mas robusta de la tienda interna. Aguanta bien jornadas largas y ofrece una base uniforme para actividades exteriores.",
    materialAndCare:
      "Sarga de algodon con refuerzo ligero. Lavar con colores similares y evitar calor alto.",
    specifications: [
      { label: "Uso", value: "Ruta, servicio y campamento" },
      { label: "Construccion", value: "Tejido firme para uso intensivo" }
    ],
    sizes: ["28", "30", "32", "34", "36"],
    defaultSize: "32",
    artwork: inferMerchArtwork("pantalon"),
    colorVariants: [
      {
        colorId: "verde-oliva",
        label: "Verde oliva",
        swatch: "#6e6a48",
        gallery: [
          { photoId: "verde-oliva-front", label: "Vista frontal", view: "front" },
          { photoId: "verde-oliva-quarter", label: "Vista tres cuartos", view: "quarter" }
        ]
      }
    ]
  },
  {
    itemId: "panoleta-grupo-insignia",
    name: "Panoleta Grupo Insignia",
    shortName: "Panoleta grupo",
    categoryLabel: "grupo",
    garmentType: "panoleta",
    priceCoins: 280,
    overview:
      "Panoleta oficial del grupo con talla unica y disponibilidad pensada para altas, reposiciones y actos.",
    description:
      "Elemento identitario esencial en la tienda del grupo. Se mantiene en catalogo para reposiciones rapidas y entregas de nuevas incorporaciones.",
    materialAndCare:
      "Tejido ligero de facil secado. Lavar a mano o en programa delicado para conservar el nudo y el color.",
    specifications: [
      { label: "Uso", value: "Uniforme y actos de grupo" },
      { label: "Talla", value: "Unica" }
    ],
    sizes: ["Unica"],
    defaultSize: "Unica",
    artwork: inferMerchArtwork("panoleta"),
    colorVariants: [
      {
        colorId: "granate-dorado",
        label: "Granate y dorado",
        swatch: "#7b2832",
        gallery: [
          { photoId: "granate-dorado-front", label: "Vista frontal", view: "front" },
          { photoId: "granate-dorado-quarter", label: "Vista tres cuartos", view: "quarter" }
        ]
      }
    ]
  }
];

const merchCatalogById = new Map(merchCatalog.map((item) => [item.itemId, item]));

export { merchCatalog };

export function getMerchItemById(itemId) {
  return merchCatalogById.get(itemId) ?? null;
}

export function getMerchColorVariant(item, colorId) {
  if (!item) {
    return null;
  }

  return item.colorVariants.find((variant) => variant.colorId === colorId) ?? item.colorVariants[0] ?? null;
}

export function getMerchGalleryPhoto(item, colorId, photoId) {
  const activeVariant = getMerchColorVariant(item, colorId);

  if (!activeVariant) {
    return null;
  }

  return activeVariant.gallery.find((photo) => photo.photoId === photoId) ?? activeVariant.gallery[0] ?? null;
}
