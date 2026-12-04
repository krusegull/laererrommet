import type { Sak } from "../typer";
import { KLIMATOPPMOTET } from "./klimatoppmotet";

export const SAKER: Record<string, Sak> = {
  [KLIMATOPPMOTET.id]: KLIMATOPPMOTET,
};

export const SAK_LISTE = Object.values(SAKER);
