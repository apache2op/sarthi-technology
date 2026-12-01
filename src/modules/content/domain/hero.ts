export type HeroHeadline = {
  before: string;
  emphasis: string;
  after: string;
};

export type HeroCta = {
  label: string;
  href: string;
};

export type HeroContent = {
  eyebrow: string;
  headline: HeroHeadline;
  lede: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  meta: string[];
  scene: {
    variant: "banyan-gopuram";
    caption: string;
  };
};

const isString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isCta = (value: unknown): value is HeroCta => {
  if (!value || typeof value !== "object") return false;
  const cta = value as Record<string, unknown>;
  return isString(cta.label) && isString(cta.href);
};

export function assertHeroContent(value: unknown): HeroContent {
  if (!value || typeof value !== "object") {
    throw new Error("Hero content must be an object.");
  }

  const content = value as Record<string, unknown>;
  const headline = content.headline as Record<string, unknown> | undefined;

  if (
    !isString(content.eyebrow) ||
    !isString(content.lede) ||
    !headline ||
    !isString(headline.before) ||
    !isString(headline.emphasis) ||
    !isString(headline.after) ||
    !isCta(content.primaryCta) ||
    !isCta(content.secondaryCta) ||
    !Array.isArray(content.meta) ||
    !content.meta.every(isString) ||
    !content.scene ||
    typeof content.scene !== "object"
  ) {
    throw new Error("Hero content is incomplete.");
  }

  return content as unknown as HeroContent;
}
