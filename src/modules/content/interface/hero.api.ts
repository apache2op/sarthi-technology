import { getHeroContent } from "../application/get-hero";

/**
 * Interface boundary for a future HTTP/GraphQL adapter.
 * The static endpoint at /api/hero.json is generated from this contract.
 */
export function getHeroResponse() {
  return {
    module: "content.hero",
    version: "1.0.0",
    data: getHeroContent(),
  };
}
