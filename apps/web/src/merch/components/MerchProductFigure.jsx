/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/components/MerchProductFigure.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Componente React reutilizable del dominio merch frontend. Encapsula la UI y la interaccion principal asociada a merch product figure.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - MerchProductFigure()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function clampChannel(value) {
  return Math.max(0, Math.min(255, value));
}

function adjustHexColor(hexColor, amount) {
  const normalized = String(hexColor ?? "").replace("#", "");

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return "#808080";
  }

  const red = clampChannel(parseInt(normalized.slice(0, 2), 16) + amount);
  const green = clampChannel(parseInt(normalized.slice(2, 4), 16) + amount);
  const blue = clampChannel(parseInt(normalized.slice(4, 6), 16) + amount);

  return `#${[red, green, blue]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

function buildFigurePalette(baseColor) {
  return {
    trouserBase: baseColor,
    trouserShadow: adjustHexColor(baseColor, -28),
    trouserMid: adjustHexColor(baseColor, -10),
    trouserLight: adjustHexColor(baseColor, 18),
    backgroundTop: adjustHexColor(baseColor, 160),
    backgroundBottom: adjustHexColor(baseColor, 132)
  };
}

function renderFrontDetails(detailStyle, pocketShape, palette) {
  if (detailStyle === "cargo") {
    return (
      <>
        <rect x="110" y="248" width="56" height="78" rx="10" fill={palette.trouserMid} />
        <rect x="252" y="238" width="58" height="82" rx="10" fill={palette.trouserMid} />
        <path d="M112 266h52M254 254h54" stroke={palette.trouserLight} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  if (detailStyle === "aviator") {
    return (
      <>
        <path d="M104 158c34-14 70-16 104-10" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
        <path d="M214 148c34-6 66-4 100 10" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
        <path d="M122 236c28-10 56-12 82-6" stroke={palette.trouserShadow} strokeWidth="3.5" strokeLinecap="round" />
      </>
    );
  }

  if (pocketShape === "plain") {
    return (
      <>
        <path d="M112 164c28-10 56-12 82-8" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
        <path d="M224 156c24-4 52-2 80 8" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      </>
    );
  }

  return null;
}

function renderQuarterDetails(detailStyle, palette) {
  if (detailStyle === "cargo") {
    return (
      <>
        <rect x="116" y="240" width="52" height="78" rx="10" fill={palette.trouserMid} />
        <path d="M118 258h46" stroke={palette.trouserLight} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  if (detailStyle === "aviator") {
    return (
      <path d="M116 156c28-12 62-16 96-12" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
    );
  }

  return (
    <path d="M118 160c26-8 54-10 82-6" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
  );
}

function ProductFigureFront({ palette, silhouette, detailStyle, pocketShape }) {
  const outerLegOffset = silhouette === "wide" ? 14 : silhouette === "straight" ? -6 : 0;

  return (
    <>
      <rect x="132" y="28" width="156" height="98" rx="26" fill="#181615" />
      <rect x="98" y="72" width="24" height="100" rx="12" fill="#d2ad9a" />
      <rect x="298" y="72" width="24" height="100" rx="12" fill="#d2ad9a" />
      <path
        d="M128 112h164l28 88-18 286h-70l-14-206h-24l-12 206h-74L92 200l36-88Z"
        fill={palette.trouserBase}
      />
      <path
        d="M128 112h164l12 34-42 14-46 2-48-2-44-16 4-32Z"
        fill={palette.trouserLight}
        opacity="0.5"
      />
      <path d="M206 116v134l-18 236" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      <path d="M222 116v134l20 236" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      <path
        d="M132 198c8 128 4 208-10 288"
        stroke={palette.trouserMid}
        strokeWidth={silhouette === "wide" ? "7" : "5"}
        strokeLinecap="round"
      />
      <path
        d="M288 198c-10 128-4 208 12 288"
        stroke={palette.trouserMid}
        strokeWidth={silhouette === "wide" ? "7" : "5"}
        strokeLinecap="round"
      />
      {renderFrontDetails(detailStyle, pocketShape, palette)}
      <ellipse cx={152 - outerLegOffset} cy="510" rx="44" ry="16" fill="rgba(0,0,0,0.08)" />
      <ellipse cx={260 + outerLegOffset} cy="510" rx="44" ry="16" fill="rgba(0,0,0,0.08)" />
      <path d="M104 486h96l4 22H106Z" fill="#f6f6f2" />
      <path d="M214 486h98l4 22h-96Z" fill="#f6f6f2" />
      <path d="M112 504h84" stroke="#242424" strokeWidth="4" strokeLinecap="round" />
      <path d="M224 504h84" stroke="#242424" strokeWidth="4" strokeLinecap="round" />
      <path d="M134 490h26M246 490h26" stroke="#d0d0cc" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function ProductFigureQuarter({ palette, silhouette, detailStyle }) {
  const frontLegWidth = silhouette === "wide" ? 86 : silhouette === "straight" ? 66 : 76;
  const backLegWidth = silhouette === "wide" ? 68 : silhouette === "straight" ? 54 : 60;

  return (
    <>
      <rect x="136" y="28" width="152" height="98" rx="26" fill="#181615" />
      <rect x="102" y="74" width="24" height="100" rx="12" fill="#d2ad9a" />
      <rect x="292" y="74" width="24" height="100" rx="12" fill="#d2ad9a" />
      <path
        d={`M142 112h132l34 84-18 290h-${backLegWidth}l-20-188-18-84-10 272h-${frontLegWidth}l-20-292 20-82Z`}
        fill={palette.trouserBase}
      />
      <path d="M142 112h132l12 38-42 10-60-8-28-18 4-22Z" fill={palette.trouserLight} opacity="0.42" />
      <path d="M204 122c18 86 24 172 16 360" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      <path d="M248 160c18 80 28 170 18 320" stroke={palette.trouserMid} strokeWidth="5" strokeLinecap="round" />
      {renderQuarterDetails(detailStyle, palette)}
      <ellipse cx="166" cy="510" rx="44" ry="16" fill="rgba(0,0,0,0.08)" />
      <ellipse cx="258" cy="510" rx="42" ry="16" fill="rgba(0,0,0,0.08)" />
      <path d="M118 486h92l4 22h-94Z" fill="#f6f6f2" />
      <path d="M214 486h94l4 22h-94Z" fill="#f6f6f2" />
      <path d="M128 504h78M224 504h80" stroke="#242424" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function ProductFigureTop({ palette }) {
  return (
    <>
      <ellipse cx="210" cy="492" rx="136" ry="28" fill="rgba(0,0,0,0.05)" />
      <path
        d="M132 118c22-28 48-42 78-42h0c30 0 56 14 78 42l54 38-34 56-40-28v238H152V184l-40 28-34-56 54-38Z"
        fill={palette.trouserBase}
      />
      <path
        d="M164 110c18-10 33-14 46-14s28 4 46 14l18 32-20 22H166l-20-22 18-32Z"
        fill={palette.trouserLight}
        opacity="0.38"
      />
      <path d="M170 148h80" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      <path d="M150 214h120" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      <path d="M150 264h120" stroke={palette.trouserMid} strokeWidth="3" strokeLinecap="round" />
      <rect x="174" y="76" width="72" height="28" rx="14" fill="#d8b3a0" />
    </>
  );
}

function ProductFigureScarf({ palette }) {
  return (
    <>
      <ellipse cx="210" cy="472" rx="120" ry="24" fill="rgba(0,0,0,0.05)" />
      <path d="M118 144 212 86l90 58-90 222-94-222Z" fill={palette.trouserBase} />
      <path d="M136 152h152l-76 186-76-186Z" fill={palette.trouserLight} opacity="0.42" />
      <path d="M162 188c28 14 56 14 84 0" stroke={palette.trouserShadow} strokeWidth="4" strokeLinecap="round" />
      <path d="M186 364h52l18 88h-40l-6-44h-4l-6 44h-38l24-88Z" fill={palette.trouserMid} />
      <circle cx="212" cy="86" r="10" fill="#d8b3a0" />
    </>
  );
}

function ProductFigureGeneric({ garmentType, palette }) {
  if (garmentType === "panoleta") {
    return <ProductFigureScarf palette={palette} />;
  }

  return <ProductFigureTop palette={palette} />;
}

export function MerchProductFigure({ item, variant, photo, className = "", title }) {
  const palette = buildFigurePalette(variant?.swatch ?? "#7d7a6a");
  const silhouette = item?.artwork?.silhouette ?? "relaxed";
  const detailStyle = item?.artwork?.detailStyle ?? "clean";
  const pocketShape = item?.artwork?.pocketShape ?? "plain";
  const garmentType = item?.garmentType ?? "camiseta";
  const isQuarterView = photo?.view === "quarter";
  const imageUrl = typeof photo?.imageUrl === "string" ? photo.imageUrl.trim() : "";

  return (
    <div
      className={`merch-product-figure ${className}`.trim()}
      style={{
        "--merch-stage-top": palette.backgroundTop,
        "--merch-stage-bottom": palette.backgroundBottom
      }}
      aria-label={title ?? item?.name ?? "Ilustracion del producto"}
      role={imageUrl ? undefined : "img"}
    >
      {imageUrl ? (
        <img
          className="merch-product-figure-image"
          src={imageUrl}
          alt={title ?? item?.name ?? "Imagen del producto"}
          loading="lazy"
        />
      ) : (
        <svg viewBox="0 0 420 540" className="merch-product-figure-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="420" height="540" fill="url(#merch-stage-gradient)" />
          {garmentType === "pantalon" ? (
            <>
              <ellipse cx="210" cy="490" rx="138" ry="28" fill="rgba(0,0,0,0.05)" />
              {isQuarterView ? (
                <ProductFigureQuarter
                  palette={palette}
                  silhouette={silhouette}
                  detailStyle={detailStyle}
                />
              ) : (
                <ProductFigureFront
                  palette={palette}
                  silhouette={silhouette}
                  detailStyle={detailStyle}
                  pocketShape={pocketShape}
                />
              )}
            </>
          ) : (
            <ProductFigureGeneric garmentType={garmentType} palette={palette} />
          )}
          <defs>
            <linearGradient
              id="merch-stage-gradient"
              x1="210"
              y1="0"
              x2="210"
              y2="540"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="var(--merch-stage-top)" />
              <stop offset="1" stopColor="var(--merch-stage-bottom)" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </div>
  );
}
