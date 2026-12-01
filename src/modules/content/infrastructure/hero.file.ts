import heroData from "../../../content/hero.json";
import { assertHeroContent, type HeroContent } from "../domain/hero";

/**
 * File-backed infrastructure adapter.
 * Swap this for a CMS, database or HTTP adapter without changing the page or use case.
 */
export function readHeroFromFile(): HeroContent {
  return assertHeroContent(heroData);
}
