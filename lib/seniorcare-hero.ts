/**
 * Region-specific, illustrative hero images for paid senior-care campaigns.
 * Keep existing corporate and generic fallback photos in public/.
 */
type HeroImage = { src: string; alt: string };

const LOCAL_HEROES = {
    "bergen-county": "Caregiver and older adult enjoying a leafy garden patio",
    "contra-costa": "Caregiver and older adult on a sunny garden patio in an East Bay setting",
    "southlake": "Caregiver and older adult relaxing on a shaded patio beside a green lawn",
    "south-bay": "Caregiver and older adult enjoying a sunny coastal-style garden",
    "marin-county": "Caregiver and older adult on a deck surrounded by wooded greenery",
    "san-diego": "Caregiver and older adult enjoying a sunny Mediterranean-style patio",
    "pasadena": "Caregiver and older adult sharing a moment on a leafy garden porch",
    "dallas": "Caregiver and older adult relaxing on a shaded Texas backyard patio",
    "las-vegas": "Caregiver and older adult on a shaded patio with desert landscaping",
    "orlando": "Caregiver and older adult relaxing on a covered patio surrounded by tropical greenery",
    "tampa": "Caregiver and older adult enjoying a shaded coastal-style veranda",
} as const;

type HeroSlug = keyof typeof LOCAL_HEROES;

const SLUG_ALIASES: Record<string, HeroSlug> = {
    "bergen": "bergen-county",
    "bergencounty": "bergen-county",
    "contra-costa-county": "contra-costa",
    "contracosta": "contra-costa",
    "south-lake": "southlake",
    "southbay": "south-bay",
    "marin": "marin-county",
    "marincounty": "marin-county",
    "sandiego": "san-diego",
    "lasvegas": "las-vegas",
};

function normalize(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/^cerna\s+home\s*care\s*[-–—:]?\s*(?:of\s+)?/i, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .replace(/-(nj|ca|tx|nv|fl|new-jersey|california|texas|nevada|florida)$/, "");
}

function findHeroSlug(value: string | null | undefined): HeroSlug | undefined {
    if (!value) return undefined;
    const normalized = normalize(value);
    const key = Object.prototype.hasOwnProperty.call(SLUG_ALIASES, normalized)
        ? SLUG_ALIASES[normalized]
        : normalized;
    return Object.prototype.hasOwnProperty.call(LOCAL_HEROES, key)
        ? (key as HeroSlug)
        : undefined;
}

export function getSeniorCareHero(
    locationSlug?: string | null,
    locationName?: string | null,
    fallbackSrc = "/seniorcare/caregiver.webp",
): HeroImage {
    const key = findHeroSlug(locationSlug) ?? findHeroSlug(locationName);
    if (!key) {
        return {
            src: fallbackSrc,
            alt: "Caregiver sharing a warm moment with an older adult at home",
        };
    }
    return {
        src: `/seniorcare/locations/${key}.webp`,
        alt: LOCAL_HEROES[key],
    };
}
