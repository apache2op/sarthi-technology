import type { HeroContent } from "../domain/hero";
import { readHeroFromFile } from "../infrastructure/hero.file";

/**
 * Application use case. The page asks for hero content; it does not know
 * whether the content came from a JSON file, a CMS or an HTTP adapter.
 */
export function getHeroContent(): HeroContent {
  return readHeroFromFile();
}
