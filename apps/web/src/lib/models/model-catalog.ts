import type { ModelCatalogEntry, ModelCredential } from "@zara/contracts";
import type { ConnectedModelChoice } from "@zara/core";
import { connectedModelChoices } from "@zara/core";
import { localizeModelEntry } from "@zara/i18n/model-provider";

export { modelOptionKey, parseModelOptionKey } from "@zara/core";

/** The models the connected credentials can run, as one list for a picker. */
export function connectedModelOptions(
  credentials: ModelCredential[],
  catalog: ModelCatalogEntry[],
): ConnectedModelChoice[] {
  return connectedModelChoices(credentials, catalog.map(localizeModelEntry));
}
