// Module augmentation extends Styled Components DefaultTheme with the airline theme contract.
// This declaration can affect the entire TypeScript program, because DefaultTheme is shared.
// Manual integration must check for existing theme declarations before adding this file,
// so two augmentations do not describe incompatible theme shapes.
// This collection does not modify tsconfig.json. Including this file is part of optional integration.

import type { AirlineTheme } from "./theme";

declare module "styled-components" {
  export interface DefaultTheme extends AirlineTheme {}
}
