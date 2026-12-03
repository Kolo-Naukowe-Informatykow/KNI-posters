/**
 * Ciągła wstęga tła dla karuzeli: jeden obraz rozpisany w poziomie na wszystkie slajdy.
 *
 * Karuzelę przewija się w lewo i w prawo, więc slajd jest tylko oknem `1080x1350`
 * tej samej wstęgi. Gwiazdy, długie łuki orbit, przerywane linie lotu i poświaty
 * przechodzą przez granice slajdów — na styku kadrów nic się nie rozjeżdża,
 * a swipe czyta się jak przesuwanie po jednym obrazie.
 */
import {MOSAIC_POST_HEIGHT, MOSAIC_POST_WIDTH} from "./mosaic";
import {createRandom, ellipsePath, ellipsePoint, normalizeSeed} from "./solarSystem";

export const CAROUSEL_SLIDE_WIDTH = MOSAIC_POST_WIDTH;
export const CAROUSEL_SLIDE_HEIGHT = MOSAIC_POST_HEIGHT;

export type RibbonOrbit = {
  key: string;
  path: string;
  opacity: number;
  width: number;
};

export type RibbonFlow = {
  key: string;
  path: string;
  opacity: number;
  width: number;
  /** Wzór kresek: przerywana linia lotu, a nie ciągła orbita. */
  dash: string;
};

export type RibbonBody = {
  key: string;
  cx: number;
  cy: number;
  radius: number;
  tone: "planet" | "moon" | "belt";
  ring?: boolean;
};

export type RibbonStar = {
  key: string;
  cx: number;
  cy: number;
  radius: number;
  warm: boolean;
  opacity: number;
};

export type RibbonGlow = {
  key: string;
  cx: number;
  cy: number;
  radius: number;
};

export type CarouselRibbon = {
  slides: number;
  width: number;
  height: number;
  orbits: RibbonOrbit[];
  flows: RibbonFlow[];
  bodies: RibbonBody[];
  stars: RibbonStar[];
  glows: RibbonGlow[];
};

/** Planety trzymamy przy bocznych krawędziach slajdu, nad treścią — nie wchodzą pod tekst. */
const SIDE_BANDS: ReadonlyArray<readonly [number, number]> = [
  [90, 280],
  [800, 990]
];

const FULL_BAND: readonly [number, number] = [140, CAROUSEL_SLIDE_HEIGHT - 140];

const pick = (random: () => number, [min, max]: readonly [number, number]) => min + random() * (max - min);

const clampY = (value: number) => Math.min(Math.max(value, 60), CAROUSEL_SLIDE_HEIGHT - 60);

type Point = [number, number];

/**
 * Linia lotu: gładka trasa od lewej do prawej krawędzi całej karuzeli.
 *
 * Punkty przeliczamy splinem Catmull-Roma na krzywe Beziera, więc styczne są ciągłe
 * i linia nie łamie się na styku segmentów. Dryf jest delikatny i ściągany do środka
 * kadru, żeby trasa nie uciekała w górę ani w dół. Renderowana jest przerywanie
 * (patrz `RibbonFlow.dash`), żeby czytała się jak przelot statku, a nie orbita.
 */
const flowPath = (random: () => number, width: number): string => {
  const knotCount = Math.max(3, Math.round(width / 1500));
  const step = width / knotCount;
  const middle = CAROUSEL_SLIDE_HEIGHT / 2;
  const drift = CAROUSEL_SLIDE_HEIGHT * 0.2;

  let y = pick(random, FULL_BAND);
  const points: Point[] = [[0, y]];

  for (let index = 1; index <= knotCount; index += 1) {
    const pullToMiddle = (middle - y) * 0.12;
    y = clampY(y + (random() - 0.5) * 2 * drift + pullToMiddle);
    points.push([index * step, y]);
  }

  const parts = [`M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`];

  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index - 1] ?? points[index];
    const start = points[index];
    const end = points[index + 1];
    const next = points[index + 2] ?? end;
    const c1: Point = [start[0] + (end[0] - previous[0]) / 6, start[1] + (end[1] - previous[1]) / 6];
    const c2: Point = [end[0] - (next[0] - start[0]) / 6, end[1] - (next[1] - start[1]) / 6];
    parts.push(
      `C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${end[0].toFixed(1)} ${end[1].toFixed(1)}`
    );
  }

  return parts.join(" ");
};

/** Ten sam seed daje zawsze tę samą wstęgę. */
export const buildCarouselRibbon = (rawSeed: number, slides: number): CarouselRibbon => {
  const seed = normalizeSeed(rawSeed);
  const slideCount = Math.max(1, Math.trunc(slides));
  const width = slideCount * CAROUSEL_SLIDE_WIDTH;
  const height = CAROUSEL_SLIDE_HEIGHT;
  const random = createRandom(seed);

  const orbits: RibbonOrbit[] = [];
  const flows: RibbonFlow[] = [];
  const bodies: RibbonBody[] = [];
  const stars: RibbonStar[] = [];
  const glows: RibbonGlow[] = [];

  const centerX = width / 2;
  const centerY = height / 2;
  const tilt = (random() - 0.5) * 0.12;

  // Trzy szerokie orbity: wspólny środek i nachylenie, więc są koncentryczne
  // i nie przecinają się pod losowymi kątami. Każdy łuk przechodzi przez kilka slajdów.
  for (let index = 0; index < 3; index += 1) {
    const rx = width * (0.3 + index * 0.11) + random() * 120;
    const ry = 460 + index * 150 + random() * 180;
    orbits.push({
      key: `orbit-${index}`,
      path: ellipsePath([centerX, centerY], rx, ry, tilt),
      opacity: 0.08 + random() * 0.04,
      width: index === 0 ? 2.2 : 1.5
    });
  }

  for (let index = 0; index < 2; index += 1) {
    flows.push({
      key: `flow-${index}`,
      path: flowPath(random, width),
      opacity: index === 0 ? 0.22 : 0.15,
      width: index === 0 ? 2.2 : 1.5,
      dash: index === 0 ? "26 20" : "14 16"
    });
  }

  // Pas drobnych kropek na najdalszej orbicie — to samo nachylenie co orbity.
  const beltRx = width * 0.46;
  const beltRy = 520 + random() * 140;
  for (let index = 0; index < 72; index += 1) {
    const angle = (index / 72) * Math.PI * 2 + random() * 0.06;
    const [cx, cy] = ellipsePoint([centerX, centerY], beltRx, beltRy, tilt, angle);
    bodies.push({key: `belt-${index}`, cx, cy, radius: 2 + random() * 1.6, tone: "belt"});
  }

  // Po jednej planecie na slajd — kadry mają ten sam rytm niezależnie od liczby slajdów.
  for (let slide = 0; slide < slideCount; slide += 1) {
    const side = random() > 0.5 ? 1 : 0;
    const band = SIDE_BANDS[side] as readonly [number, number];
    const cx = slide * CAROUSEL_SLIDE_WIDTH + pick(random, band);
    const cy = 185 + random() * 155;
    const radius = 18 + random() * 10;
    bodies.push({key: `planet-${slide}`, cx, cy, radius, tone: "planet", ring: random() > 0.5});

    if (random() > 0.35) {
      // Księżyc po zewnętrznej stronie planety, bliżej krawędzi slajdu.
      const outward = side === 0 ? -1 : 1;
      const distance = radius + 26 + random() * 20;
      bodies.push({
        key: `moon-${slide}`,
        cx: cx + outward * distance,
        cy: cy + (random() - 0.5) * distance * 1.2,
        radius: 4 + random() * 3,
        tone: "moon"
      });
    }

    glows.push({key: `planet-glow-${slide}`, cx, cy, radius: radius * 6});
  }

  // Poświata na każdym styku slajdów — dwa kadry łączą się w jeden obraz.
  for (let slide = 1; slide < slideCount; slide += 1) {
    glows.push({
      key: `seam-${slide}`,
      cx: slide * CAROUSEL_SLIDE_WIDTH,
      cy: 280 + random() * 780,
      radius: 420 + random() * 260
    });
  }

  glows.push({key: "core", cx: centerX + (random() - 0.5) * 200, cy: centerY, radius: 740 + random() * 180});

  const starCount = slideCount * 16;
  for (let index = 0; index < starCount; index += 1) {
    stars.push({
      key: `star-${index}`,
      cx: random() * width,
      cy: random() * height,
      radius: 0.8 + random() * 1.8,
      warm: random() > 0.7,
      opacity: 0.2 + random() * 0.35
    });
  }

  return {slides: slideCount, width, height, orbits, flows, bodies, stars, glows};
};
