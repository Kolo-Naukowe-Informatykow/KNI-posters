import type {InstagramCompositionDefinition} from "../core/posts/InstagramPostDefinition";
import {PostSpotkanieBasePost} from "./post-spotkanie-base/post-spotkanie-base.post";
import {PostSekcjaRobotykaPost} from "./post-sekcja-robotyka/post-sekcja-robotyka-template.post";
import {PostSekcjaOgolnaPost} from "./post-sekcja-ogolna/post-sekcja-ogolna-template.post";
import {PostSekcjaGamedevPost} from "./post-sekcja-gamedev/post-sekcja-gamedev-template.post";
import {PostRedflagPost} from "./post-redflag/post-redflag-template.post";
import {PostRewind2026Post, PostRewind2026StripPost} from "./post-rewind/post-rewind-2026-12-03.post";

export const postRegistry = [
  new PostSpotkanieBasePost(),
  new PostSekcjaOgolnaPost(),
  new PostSekcjaRobotykaPost(),
  new PostSekcjaGamedevPost(),
  new PostRedflagPost(),
  new PostRewind2026Post()
];

export const compositionRegistry: InstagramCompositionDefinition<any>[] = [
  ...postRegistry,
  // Podgląd całej karuzeli jako jeden obraz (kompozycja techniczna, nie post).
  new PostRewind2026StripPost()
];
