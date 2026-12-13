import type { Sak } from "../typer";
import { MOBILFORBUD } from "./mobilforbud";

export const SAKER: Record<string, Sak> = {
  [MOBILFORBUD.id]: MOBILFORBUD,
};

export const SAK_LISTE = Object.values(SAKER);
