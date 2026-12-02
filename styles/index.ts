/**
 * @file Theme stylesheet entry. Fonts are bundled so decks work offline.
 */

import "@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/montserrat/wght-italic.css";
import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/source-code-pro/wght.css";
import "@fontsource-variable/source-sans-3/wght-italic.css";
import "@fontsource-variable/source-sans-3/wght.css";

// Theme styles (independent of import order: tokens only define custom properties, and later
// rules never rely on source order to override earlier files)
import "./base.css";
import "./components.css";
import "./layouts.css";
import "./looks.css";
import "./tokens.css";
