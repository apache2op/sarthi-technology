import { getHeroResponse } from "../../modules/content/interface/hero.api";

export const prerender = true;

export function GET() {
  return new Response(JSON.stringify(getHeroResponse(), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
