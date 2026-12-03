import type React from "react";
import {AbsoluteFill, Img, useCurrentFrame} from "remotion";
import logoKniTextWhite from "../../../assets/logoKNI-text-white.svg";
import {CarouselRibbonBackground} from "../../components/backgrounds/CarouselRibbonBackground";
import {TopicIcon, type TopicIconName} from "../../components/icons/TopicIcon";
import {KNI_FONT_FAMILY} from "../../core/fonts/kniFonts";
import {CAROUSEL_SLIDE_HEIGHT, CAROUSEL_SLIDE_WIDTH} from "../../core/mosaic/carouselRibbon";
import {resolvePostTheme, type PostTheme, type PostThemeName} from "../../core/posts/postThemes";

export type RewindCoverSlide = {
  kind: "cover";
  /** Mały napis nad tytułem, np. `KNI`. */
  kicker: string;
  /** Wielki tytuł, np. `REWIND`. */
  title: string;
  /** Rama w pillu pod tytułem, np. `WRAPPED 2026`. */
  badge: string;
  subtitle: string;
  hint?: string;
};

export type RewindStatSlide = {
  kind: "stat";
  kicker: string;
  /** Duża liczba albo wynik, np. `8`, `100+`. */
  value: string;
  /** Dopisek obok liczby, np. `osób`. */
  unit?: string;
  label: string;
  detail?: string;
  icon?: TopicIconName;
};

export type RewindOutroSlide = {
  kind: "outro";
  kicker: string;
  title: string;
  subtitle: string;
  detail?: string;
  icon?: TopicIconName;
};

export type PostRewindSlide = RewindCoverSlide | RewindStatSlide | RewindOutroSlide;

export type PostRewindProps = {
  /** Kolejne slajdy karuzeli; jedna klatka kompozycji = jeden slajd. */
  slides: PostRewindSlide[];
  /** Ziarno tła: ten sam seed = ta sama wstęga mozaiki. */
  seed: number;
  /** Paleta materiału — `rewind` to ciemny fiolet ze złotym akcentem. */
  theme?: PostThemeName;
  /** Nazwa materiału w generatorze; nie trafia na slajd. */
  previewTitle?: string;
};

/** Liczba jest skalowana do długości tekstu, żeby „100+” i „8” miały podobny ciężar. */
const valueFontSize = (value: string): number => {
  const length = value.trim().length;
  if (length <= 2) return 400;
  if (length === 3) return 320;
  if (length === 4) return 250;
  return 180;
};

const ContentColumn: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: "absolute",
      top: 330,
      left: 84,
      right: 84,
      bottom: 170,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center"
    }}
  >
    {children}
  </div>
);

/** Strefa tagu na stałej wysokości — dzięki temu pill jest w jednej linii na każdym slajdzie. */
const PillZone: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: "absolute",
      top: 412,
      left: 84,
      right: 84,
      display: "flex",
      justifyContent: "center"
    }}
  >
    {children}
  </div>
);

/** Treść pod tagiem: liczba, kreska, etykieta i dopisek. */
const BodyColumn: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: "absolute",
      top: 540,
      left: 84,
      right: 84,
      bottom: 170,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center"
    }}
  >
    {children}
  </div>
);

const ArrowRight: React.FC<{color: string}> = ({color}) => (
  <svg width={72} height={40} viewBox="0 0 72 40" fill="none" aria-hidden="true" style={{opacity: 0.75}}>
    <path d="M4 20H62" stroke={color} strokeWidth={5} strokeLinecap="round" />
    <path d="M46 6L64 20L46 34" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Kicker: React.FC<{label: string; icon?: TopicIconName; theme: PostTheme}> = ({label, icon, theme}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 16,
      padding: "12px 32px",
      border: `2px solid ${theme.glow}`,
      borderRadius: 999,
      backgroundColor: `${theme.glow}26`
    }}
  >
    {icon ? <TopicIcon name={icon} size={44} color={theme.accent} /> : null}
    <span
      style={{
        fontSize: 32,
        fontWeight: 700,
        letterSpacing: 5,
        color: theme.accent,
        textTransform: "uppercase"
      }}
    >
      {label}
    </span>
  </div>
);

const ProgressBar: React.FC<{count: number; active: number; theme: PostTheme}> = ({count, active, theme}) => (
  <div style={{position: "absolute", top: 48, left: 84, right: 84, display: "flex", gap: 8}}>
    {Array.from({length: count}).map((_, index) => (
      <div
        key={index}
        style={{
          flex: 1,
          height: 8,
          borderRadius: 999,
          backgroundColor:
            index < active ? `${theme.accent}8c` : index === active ? theme.accent : "rgba(255,255,255,0.18)"
        }}
      />
    ))}
  </div>
);

const CoverSlide: React.FC<{slide: RewindCoverSlide; theme: PostTheme}> = ({slide, theme}) => (
  <ContentColumn>
    <p
      style={{
        margin: 0,
        fontSize: 34,
        fontWeight: 700,
        letterSpacing: 12,
        color: theme.accentSoft,
        textTransform: "uppercase"
      }}
    >
      {slide.kicker}
    </p>
    <p
      style={{
        margin: "26px 0 0",
        fontSize: 196,
        fontWeight: 800,
        fontStyle: "italic",
        lineHeight: 0.9,
        letterSpacing: -4,
        color: "#ffffff"
      }}
    >
      {slide.title}
    </p>
    <div
      style={{
        marginTop: 34,
        padding: "14px 40px",
        border: `3px solid ${theme.accent}`,
        borderRadius: 999,
        color: theme.accent,
        fontSize: 44,
        fontWeight: 800,
        letterSpacing: 3,
        textTransform: "uppercase"
      }}
    >
      {slide.badge}
    </div>
    <p style={{margin: "40px 0 0", fontSize: 46, fontWeight: 600, lineHeight: 1.2, color: "#f3f6ff"}}>
      {slide.subtitle}
    </p>
    {slide.hint ? (
      <div style={{display: "flex", alignItems: "center", gap: 18, marginTop: 52}}>
        <span
          style={{
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 5,
            color: theme.accentSoft,
            opacity: 0.75,
            textTransform: "uppercase"
          }}
        >
          {slide.hint}
        </span>
        <ArrowRight color={theme.accentSoft} />
      </div>
    ) : null}
  </ContentColumn>
);

const StatSlide: React.FC<{slide: RewindStatSlide; theme: PostTheme}> = ({slide, theme}) => (
  <>
    <PillZone>
      <Kicker label={slide.kicker} icon={slide.icon} theme={theme} />
    </PillZone>
    <BodyColumn>
      <div style={{display: "flex", alignItems: "baseline", justifyContent: "center", gap: 24}}>
        <span
          style={{
            fontSize: valueFontSize(slide.value),
            fontWeight: 800,
            lineHeight: 0.86,
            letterSpacing: -6,
            color: theme.accent
          }}
        >
          {slide.value}
        </span>
        {slide.unit ? (
          <span style={{fontSize: 54, fontWeight: 600, letterSpacing: 1, color: theme.accentSoft}}>{slide.unit}</span>
        ) : null}
      </div>
      <div
        style={{width: 120, height: 5, marginTop: 34, borderRadius: 999, backgroundColor: theme.accent, opacity: 0.85}}
      />
      <p
        style={{
          margin: "34px 0 0",
          maxWidth: 840,
          fontSize: 52,
          fontWeight: 700,
          lineHeight: 1.18,
          whiteSpace: "pre-line"
        }}
      >
        {slide.label}
      </p>
      {slide.detail ? (
        <p
          style={{
            margin: "26px 0 0",
            maxWidth: 780,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.35,
            color: theme.accentSoft,
            opacity: 0.85,
            whiteSpace: "pre-line"
          }}
        >
          {slide.detail}
        </p>
      ) : null}
    </BodyColumn>
  </>
);

const OutroSlide: React.FC<{slide: RewindOutroSlide; theme: PostTheme}> = ({slide, theme}) => (
  <>
    <PillZone>
      <Kicker label={slide.kicker} icon={slide.icon} theme={theme} />
    </PillZone>
    <BodyColumn>
      <p
        style={{
          margin: 0,
          fontSize: 112,
          fontWeight: 800,
          lineHeight: 1.02,
          letterSpacing: -2,
          color: "#ffffff",
          whiteSpace: "pre-line"
        }}
      >
        {slide.title}
      </p>
      <p style={{margin: "18px 0 0", fontSize: 104, fontWeight: 800, lineHeight: 1, letterSpacing: -1, color: theme.accent}}>
        {slide.subtitle}
      </p>
      {slide.detail ? (
        <p
          style={{
            margin: "42px 0 0",
            maxWidth: 820,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.45,
            color: theme.accentSoft,
            whiteSpace: "pre-line"
          }}
        >
          {slide.detail}
        </p>
      ) : null}
    </BodyColumn>
  </>
);

type SlideViewProps = {
  slide: PostRewindSlide;
  index: number;
  count: number;
  seed: number;
  theme: PostTheme;
};

/** Pojedynczy slajd 1080x1350: okno wspólnej wstęgi tła + treść story. */
const SlideView: React.FC<SlideViewProps> = ({slide, index, count, seed, theme}) => (
  <div
    style={{
      position: "relative",
      width: CAROUSEL_SLIDE_WIDTH,
      height: CAROUSEL_SLIDE_HEIGHT,
      overflow: "hidden",
      background: theme.backgroundEnd,
      color: "#ffffff",
      fontFamily: KNI_FONT_FAMILY
    }}
  >
    <CarouselRibbonBackground seed={seed} slides={count} slideIndex={index} palette={theme} />

    <ProgressBar count={count} active={index} theme={theme} />

    <div
      style={{
        position: "absolute",
        top: 92,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center"
      }}
    >
      <Img src={logoKniTextWhite} style={{width: 300, maxWidth: "100%"}} />
    </div>

    {slide.kind === "cover" ? <CoverSlide slide={slide} theme={theme} /> : null}
    {slide.kind === "stat" ? <StatSlide slide={slide} theme={theme} /> : null}
    {slide.kind === "outro" ? <OutroSlide slide={slide} theme={theme} /> : null}

    <div
      style={{
        position: "absolute",
        left: 84,
        right: 84,
        bottom: 56,
        display: "flex",
        justifyContent: "space-between",
        fontSize: 26,
        fontWeight: 700,
        letterSpacing: 4,
        color: theme.accentSoft,
        opacity: 0.7
      }}
    >
      <span>KNI REWIND 2026</span>
      <span>
        {index + 1} / {count}
      </span>
    </div>
  </div>
);

/**
 * Karuzela KNI REWIND (1080x1350), w stylistyce story.
 *
 * Jedna klatka kompozycji to jeden slajd, a tło (`CarouselRibbonBackground`)
 * jest jednym obrazem rozpiętym w poziomie na całą karuzelę — swipe w lewo
 * i w prawo czyta się jak przesuwanie po ciągłej mozaice.
 */
export const PostRewindTemplate: React.FC<PostRewindProps> = ({slides, seed, theme: themeName}) => {
  const theme = resolvePostTheme(themeName);
  const frame = useCurrentFrame();
  const slideCount = Math.max(slides.length, 1);
  const index = Math.min(Math.max(Math.trunc(frame), 0), slideCount - 1);

  return (
    <AbsoluteFill>
      <SlideView slide={slides[index]} index={index} count={slideCount} seed={seed} theme={theme} />
    </AbsoluteFill>
  );
};

/**
 * Podgląd całej karuzeli: wszystkie slajdy stoją obok siebie na jednym,
 * wspólnym tle — widać, że kolejne kadry to wycinki tego samego obrazu.
 */
export const PostRewindStripTemplate: React.FC<PostRewindProps> = ({slides, seed, theme: themeName}) => {
  const theme = resolvePostTheme(themeName);
  const count = Math.max(slides.length, 1);

  return (
    <div style={{display: "flex", width: count * CAROUSEL_SLIDE_WIDTH, height: CAROUSEL_SLIDE_HEIGHT}}>
      {slides.map((slide, index) => (
        <SlideView key={index} slide={slide} index={index} count={count} seed={seed} theme={theme} />
      ))}
    </div>
  );
};

export default PostRewindTemplate;
