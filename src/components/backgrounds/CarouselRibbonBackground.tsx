import type React from "react";
import {useMemo} from "react";
import {
  buildCarouselRibbon,
  CAROUSEL_SLIDE_HEIGHT,
  CAROUSEL_SLIDE_WIDTH
} from "../../core/mosaic/carouselRibbon";
import {POST_THEMES, type PostTheme} from "../../core/posts/postThemes";

type Props = {
  /** Ziarno generatora: ten sam seed = ta sama wstęga. */
  seed: number;
  /** Liczba slajdów karuzeli — długość wstęgi. */
  slides: number;
  /** Które okno wstęgi pokazuje slajd (0 = lewa krawędź). */
  slideIndex: number;
  /** Paleta materiału: kolory gradientu i obiektów wspólne dla całej wstęgi. */
  palette?: PostTheme;
};

/**
 * Tło karuzeli: jeden SVG rozpięty w poziomie na wszystkie slajdy.
 *
 * Gradient, gwiazdy, orbity i planety liczone są we współrzędnych całej wstęgi,
 * a slajd przesuwa tylko `viewBox` o własną szerokość. Karuzelę przewija się
 * w lewo i w prawo, więc tło płynie bez szwu — elementy przechodzące przez granicę
 * kadru są te same po obu stronach.
 */
export const CarouselRibbonBackground: React.FC<Props> = ({
  seed,
  slides,
  slideIndex,
  palette = POST_THEMES.default
}) => {
  const ribbon = useMemo(() => buildCarouselRibbon(seed, slides), [seed, slides]);
  const index = Math.min(Math.max(Math.trunc(slideIndex), 0), ribbon.slides - 1);
  const idPrefix = `ribbon-${palette.glow.replace(/#/g, "")}-${seed}-${ribbon.slides}`;

  return (
    <svg
      width={CAROUSEL_SLIDE_WIDTH}
      height={CAROUSEL_SLIDE_HEIGHT}
      viewBox={`${index * CAROUSEL_SLIDE_WIDTH} 0 ${CAROUSEL_SLIDE_WIDTH} ${CAROUSEL_SLIDE_HEIGHT}`}
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
      aria-hidden="true"
    >
      <defs>
        {/* Gradient ciągnięty przez całą wstęgę — kolejne slajdy mają ten sam kolor na styku. */}
        <linearGradient id={`${idPrefix}-base`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={ribbon.width} y2="0">
          <stop offset="0%" stopColor={palette.backgroundStart} />
          <stop offset="28%" stopColor={palette.backgroundMid} />
          <stop offset="58%" stopColor={palette.backgroundEnd} />
          <stop offset="82%" stopColor={palette.backgroundMid} />
          <stop offset="100%" stopColor={palette.backgroundStart} />
        </linearGradient>
        <radialGradient id={`${idPrefix}-glow`}>
          <stop offset="0%" stopColor={palette.accent} stopOpacity={0.2} />
          <stop offset="55%" stopColor={palette.glow} stopOpacity={0.1} />
          <stop offset="100%" stopColor={palette.glow} stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={ribbon.width} height={ribbon.height} fill={`url(#${idPrefix}-base)`} />

      {ribbon.glows.map((glow) => (
        <circle key={glow.key} cx={glow.cx} cy={glow.cy} r={glow.radius} fill={`url(#${idPrefix}-glow)`} />
      ))}

      {ribbon.stars.map((star) => (
        <circle
          key={star.key}
          cx={star.cx}
          cy={star.cy}
          r={star.radius}
          fill={star.warm ? palette.accent : "#ffffff"}
          opacity={star.opacity}
        />
      ))}

      {ribbon.orbits.map((orbit) => (
        <path
          key={orbit.key}
          d={orbit.path}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={orbit.opacity}
          strokeWidth={orbit.width}
        />
      ))}

      {ribbon.flows.map((flow) => (
        <path
          key={flow.key}
          d={flow.path}
          fill="none"
          stroke={palette.accent}
          strokeOpacity={flow.opacity}
          strokeWidth={flow.width}
          strokeDasharray={flow.dash}
          strokeLinecap="round"
        />
      ))}

      {ribbon.bodies.map((body) => {
        if (body.tone === "belt") {
          return <circle key={body.key} cx={body.cx} cy={body.cy} r={body.radius} fill="#ffffff" opacity={0.28} />;
        }
        if (body.tone === "moon") {
          return (
            <circle key={body.key} cx={body.cx} cy={body.cy} r={body.radius} fill={palette.accentSoft} opacity={0.5} />
          );
        }
        return (
          <g key={body.key}>
            <circle cx={body.cx} cy={body.cy} r={body.radius * 2.4} fill={palette.accent} opacity={0.08} />
            {body.ring ? (
              <ellipse
                cx={body.cx}
                cy={body.cy}
                rx={body.radius * 2.2}
                ry={body.radius * 0.6}
                fill="none"
                stroke={palette.accentSoft}
                strokeOpacity={0.3}
                strokeWidth={1.6}
                transform={`rotate(-18 ${body.cx} ${body.cy})`}
              />
            ) : null}
            <circle cx={body.cx} cy={body.cy} r={body.radius} fill={palette.accentSoft} opacity={0.7} />
          </g>
        );
      })}
    </svg>
  );
};

export default CarouselRibbonBackground;
