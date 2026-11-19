/** Named accent palettes for per-person widgets. */
export const PERSON_COLOR_PALETTES = {
  ocean: { label: "Ocean", accent: "#287c8e" },
  rose: { label: "Rose", accent: "#b54769" },
  sunshine: { label: "Sunshine", accent: "#a16a00" },
  violet: { label: "Violet", accent: "#7350a3" },
  forest: { label: "Forest", accent: "#397657" },
  sky: { label: "Sky", accent: "#366db1" },
} as const;

export type PersonColorScheme = keyof typeof PERSON_COLOR_PALETTES;

export const PERSON_COLOR_OPTIONS = [
  { value: "auto", label: "Automatic" },
  ...Object.entries(PERSON_COLOR_PALETTES).map(([value, palette]) => ({
    value,
    label: palette.label,
  })),
];

export function isPersonColorScheme(value: unknown): value is PersonColorScheme {
  return typeof value === "string" && value in PERSON_COLOR_PALETTES;
}

/** Cycle through distinct defaults in the order people appear on the card. */
export function personColorForIndex(index: number): PersonColorScheme {
  const schemes = Object.keys(PERSON_COLOR_PALETTES) as PersonColorScheme[];
  return schemes[index % schemes.length];
}

/** Assign the same palettes consistently across Routine Chores cards. */
export function personColorSchemeMap(
  people: Array<{ deviceId: string; name: string }>,
  configured: Record<string, unknown> = {}
): Map<string, PersonColorScheme> {
  const schemes = new Map<string, PersonColorScheme>();
  people.forEach((person, index) => {
    const configuredScheme = configured[person.name];
    schemes.set(
      person.deviceId,
      isPersonColorScheme(configuredScheme)
        ? configuredScheme
        : personColorForIndex(index)
    );
  });
  return schemes;
}
