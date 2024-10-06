/* eslint-disable import/no-extraneous-dependencies */
const path = require('path');
const {nextui} = require("@nextui-org/theme");

const withBundleAnalyzer = require('@next/bundle-analyzer')({
    enabled: process.env.ANALYZE === 'true'
});

module.exports = withBundleAnalyzer({
    exportPathMap: async function (defaultPathMap, {dev, dir, outDir, distDir, buildId}) {
        // Exclude the specific file from being exported
        delete defaultPathMap['/server-sitemap.xml'];

        return defaultPathMap;
    },

    sassOptions: {
        includePaths: [path.join(__dirname, 'src', 'styles')]
    },
    poweredByHeader: false,
    trailingSlash: true,
    basePath: '',
    // The starter code load resources from `public` folder with `router.basePath` in React old_components.
    // So, the source code is "basePath-ready".
    // You can remove `basePath` if you don't need it.
    reactStrictMode: true,
    env: {
        // APP_URL: `http://localhost:3000`,
        // FIREBASE_CONFIG: `{"apiKey":"AIzaSyBOANTQeW1TJuGfMcx-CtmL4HDL49CsWDs","authDomain":"dev-test-1b6c6.firebaseapp.com","projectId":"dev-test-1b6c6","storageBucket":"dev-test-1b6c6.appspot.com","messagingSenderId":"847381892978","appId":"1:847381892978:web:cc635e228ee0e048e4d7eb","measurementId":"G-K293CF8VPD"}`
        // APP_URL: `https://app.vedicastrogpt.com`,
        FIREBASE_CONFIG: `{"apiKey":"AIzaSyDmY03Z3s_9Y6fregrne6yNV2WsmnLzCfU","authDomain":"astrogpt-a3aa3.firebaseapp.com","projectId":"astrogpt-a3aa3","storageBucket":"astrogpt-a3aa3.appspot.com","messagingSenderId":"1079131097621","appId":"1:1079131097621:web:a520eba2f3d6eb291b5c1c","measurementId":"G-ZYE1MD02L1"}`
    },
    // server: {
    //   port: 3001 // Replace 3001 with your desired port number
    // },
    typescript: {
        // Set this to false if you want production builds to abort if there's type errors
        ignoreBuildErrors: true
    },
    eslint: {
        /// Set this to false if you want production builds to abort if there's lint errors
        ignoreDuringBuilds: true
    },
});
