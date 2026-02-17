import type { OnCreateAppSync } from "vike-vue/types";
import { i18n } from "./i18n";

export const onCreateApp: OnCreateAppSync = (pageContext): ReturnType<OnCreateAppSync> => {
  const { app } = pageContext;
  app.use(i18n);
};
