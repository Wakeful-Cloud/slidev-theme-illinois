/**
 * @file Vue app setup: adjusts Slidev's click directives (see `internal/clicks.ts`).
 */

import {defineAppSetup} from "@slidev/types";
import {setupClicks} from "#internal/clicks.ts";

export default defineAppSetup(({app}) => {
  setupClicks(app);
});
