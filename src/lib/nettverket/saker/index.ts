import type { Sak } from "../typer";
import { VANNKRISEN } from "./vannkrisen";

export const SAKER: Record<string, Sak> = {
  vannkrisen: VANNKRISEN,
};

export const SAK_LISTE = Object.values(SAKER);
