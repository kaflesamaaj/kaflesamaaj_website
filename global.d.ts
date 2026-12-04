import type {routing} from "@/i18n/routing";
import type messages from "./messages/ne.json";

// Makes next-intl type-check every translation key and locale at compile time,
// so a missing key is a TypeScript error instead of a runtime MISSING_MESSAGE.
declare module "next-intl" {
    interface AppConfig {
        Locale: (typeof routing.locales)[number];
        Messages: typeof messages;
    }
}
