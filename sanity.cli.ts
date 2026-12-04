import {defineCliConfig} from "sanity/cli";

export default defineCliConfig({
    api: {
        projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dzr62s2p",
        dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    },
    typegen: {path: "./{app,lib,sanity}/**/*.{ts,tsx}", generates: "./sanity.types.ts"},
});
