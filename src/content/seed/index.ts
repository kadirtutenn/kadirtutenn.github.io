// SEED CONTRACT — owner: CONTENT agent (data); consumed by BE's scripts/seed.ts.
// Verified facts only. Unknown → leave the entry as status "draft" with empty fields.
import type { EntryInput } from "../types";
import { articleEntries, interestEntries } from "./articles";
import { labEntries } from "./lab";
import { careerEntries } from "./career";
import { openSourceEntries, projectEntries } from "./projects";
import { skillEntries } from "./skills";

export { seedSettings } from "./settings";
export { NOT_FOUND_PROJECTS } from "./projects";

export const seedEntries: EntryInput[] = [
  ...careerEntries,
  ...projectEntries,
  ...openSourceEntries,
  ...skillEntries,
  ...articleEntries,
  ...labEntries,
  ...interestEntries,
];
