import type { ServiceWorkerScope } from "./service-worker";
import { installServiceWorker } from "./service-worker";

declare const self: ServiceWorkerScope;
// Replaced with the built shell and its versioned cache name by the PWA build plugin.
declare const __ZARA_SW_PRECACHE__: string[];
declare const __ZARA_SW_CACHE__: string;

installServiceWorker(self, __ZARA_SW_PRECACHE__, __ZARA_SW_CACHE__);
