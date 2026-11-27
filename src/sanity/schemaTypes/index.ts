import type { SchemaTypeDefinition } from "sanity";

// Documents
import { page } from "./documents/page";
import { siteSettings } from "./documents/siteSettings";
import { submission } from "./documents/submission";

// Objects
import { section } from "./objects/section";
import { link } from "./objects/link";

// Blocks
import { eyebrow } from "./blocks/eyebrow";
import { heading } from "./blocks/heading";
import { paragraph } from "./blocks/paragraph";
import { richText } from "./blocks/richText";
import { button } from "./blocks/button";
import { buttonGroup } from "./blocks/buttonGroup";
import { imageBlock } from "./blocks/imageBlock";
import { card } from "./blocks/card";
import { grid } from "./blocks/grid";
import { accordion } from "./blocks/accordion";
import { tabs } from "./blocks/tabs";
import { slider } from "./blocks/slider";
import { formBlock } from "./blocks/formBlock";

export const schemaTypes: SchemaTypeDefinition[] = [
  // documents
  page,
  siteSettings,
  submission,
  // objects
  section,
  link,
  // blocks
  eyebrow,
  heading,
  paragraph,
  richText,
  button,
  buttonGroup,
  imageBlock,
  card,
  grid,
  accordion,
  tabs,
  slider,
  formBlock,
];
