/**
 * @file Registers the theme's Vite plugins.
 */

import {defineVitePluginsSetup} from "@slidev/types";
import {createCitationsPlugin} from "#citations/plugin.ts";

export default defineVitePluginsSetup(options => [createCitationsPlugin(options)]);
