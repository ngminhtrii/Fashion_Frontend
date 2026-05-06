import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import messagesEn from "./locales/en/messages_en.json";
import messagesVi from "./locales/vi/messages_vi.json";

void i18n.use(initReactI18next).init({
  resources: {
    vi: {
      translation: messagesVi,
    },
    en: {
      translation: messagesEn,
    },
  },
  lng: "vi",
  fallbackLng: "vi",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
