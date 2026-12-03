import {InstagramCompositionDefinition, InstagramPostDefinition} from "../../core/posts/InstagramPostDefinition";
import {CAROUSEL_SLIDE_HEIGHT, CAROUSEL_SLIDE_WIDTH} from "../../core/mosaic/carouselRibbon";
import {
  PostRewindStripTemplate,
  PostRewindTemplate,
  type PostRewindProps,
  type PostRewindSlide
} from "./post-rewind-template.component";

/**
 * Slajdy karuzeli KNI REWIND 2026. Kolejność = kolejność przewijania w poście:
 * okładka, siedem liczb z roku i plansza zamykająca.
 *
 * Liczby tymczasowe (100+, 50+) podmienia się tutaj — reszta materiału zostaje bez zmian.
 */
const REWIND_SLIDES: PostRewindSlide[] = [
  {
    kind: "cover",
    kicker: "KNI",
    title: "REWIND",
    badge: "WRAPPED 2026",
    subtitle: "podsumowanie roku w liczbach",
    hint: "przesuń dalej"
  },
  {
    kind: "stat",
    kicker: "Pierwsze spotkanie",
    value: "58",
    unit: "osób",
    label: "przyszło w październiku",
    detail: "wysoka frekwencja pierwszaków — dziękujemy!",
    icon: "users-three"
  },
  {
    kind: "stat",
    kicker: "Spotkania",
    value: "35+",
    label: "spotkań w tym roku",
    detail: "wtorki, 18:00, sala L9",
    icon: "calendar"
  },
  {
    kind: "stat",
    kicker: "Sekcje",
    value: "3",
    unit: "sekcje",
    label: "działają w Kole",
    detail: "w tym roku dołączyła sekcja robotyki",
    icon: "kni-robot"
  },
  {
    kind: "stat",
    kicker: "Konferencje",
    value: "7",
    label: "wyjazdów na konferencje członków reprezentujących Koło",
    icon: "airplane-tilt"
  },
  {
    kind: "stat",
    kicker: "Eventy",
    value: "8",
    label: "wydarzeń wspieranych lub współorganizowanych przez Koło",
    icon: "calendar-dots"
  },
  {
    kind: "stat",
    kicker: "LAN Party 2026",
    value: "150+",
    unit: "osób",
    label: "na tegorocznym LAN Party",
    detail: "dziękujemy wszystkim uczestnikom za udział",
    icon: "monitor-play"
  },
  {
    kind: "stat",
    kicker: "Wolontariat",
    value: "27",
    unit: "wolontariuszy",
    label: "z Koła pomagało przy LAN Party",
    icon: "hand-heart"
  },
  {
    kind: "outro",
    kicker: "KNI 2026",
    title: "do zobaczenia",
    subtitle: "w 2027",
    detail: "dzięki, że byliście z nami przez cały rok\ndziękujemy członkom Koła za wspólną pracę\nwtorki, 18:00, sala L9",
    icon: "kni-chat"
  }
];

/**
 * Karuzela podsumowująca rok. Jedna klatka kompozycji to jeden slajd, więc render
 * (`npm run remotion:carousel`) daje od razu cały zestaw PNG do wrzucenia na Instagram.
 */
export class PostRewind2026Post extends InstagramPostDefinition<PostRewindProps> {
  public readonly id = "PostRewind2026";

  public readonly component = PostRewindTemplate;

  public readonly aspectRatio = "4:5" as const;

  public readonly spec = {
    width: 1080,
    height: 1350,
    fps: 30,
    durationInFrames: REWIND_SLIDES.length
  };

  public readonly caption = `KNI REWIND 2026 — rok w liczbach.

8 wydarzeń wspieranych lub współorganizowanych przez Koło, 7 wyjazdów na konferencje, 35+ spotkań, 3 sekcje (w tym nowa sekcja robotyki), 150+ osób na LAN Party, 27 wolontariuszy z Koła i 58 osób na pierwszym spotkaniu w październiku.

Dziękujemy uczestnikom LAN Party i wszystkim członkom Koła za ten rok. Spotykamy się we wtorki, 18:00, w sali L9 na Wydziale Matematyki i Informatyki — wstęp wolny.

#KNI #UMK #KNIrewind`;

  public readonly defaultProps: PostRewindProps = {
    slides: REWIND_SLIDES,
    seed: 2026,
    theme: "rewind",
    previewTitle: "KNI REWIND 2026"
  };
}

/**
 * Podgląd całej karuzeli jako jeden obraz: wszystkie slajdy stoją obok siebie
 * na wspólnym tle. Kompozycja techniczna (nie publikujemy jej na Instagramie) —
 * służy do sprawdzenia, że granice kadrów schodzą się bez szwu.
 */
export class PostRewind2026StripPost extends InstagramCompositionDefinition<PostRewindProps> {
  public readonly id = "PostRewind2026Strip";

  public readonly component = PostRewindStripTemplate;

  public readonly spec = {
    width: REWIND_SLIDES.length * CAROUSEL_SLIDE_WIDTH,
    height: CAROUSEL_SLIDE_HEIGHT,
    fps: 30,
    durationInFrames: 1
  };

  public readonly defaultProps: PostRewindProps = {
    slides: REWIND_SLIDES,
    seed: 2026,
    theme: "rewind",
    previewTitle: "KNI REWIND 2026 — podgląd karuzeli"
  };
}
