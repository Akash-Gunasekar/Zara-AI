import { currentApiBase } from "../api/api";
import { usesCustomApiBase } from "../api/endpoint";

/** Whether the app talks to a server the person runs themselves. */
export function selfHosted(): boolean {
  return usesCustomApiBase(currentApiBase());
}
