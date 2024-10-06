import {i18n, type Locale} from "../../i18n-config";
import {getDictionary} from "../../get-dictionary";
import '../styles/main.css'
import {ReactNode} from "react";
import Head from "next/head";
import {CONFIG} from "../constants/const";
import {Rajdhani} from "next/font/google";
import {Header} from "../components/Header";
import Providers from "../providers";
import Footer from "../containers/Footer";


export async function generateStaticParams() {
    return i18n.locales.map((locale) => ({lang: locale}));
}

interface LayoutProps {
    title?: string;
    imageUrl?: string;
    description?: string;
    url?: string;
    keywords?: string;
    children: ReactNode;
    fullWidth?: boolean;
    hideFooter?: boolean;
    params: { lang: Locale }
}

const rajdhani = Rajdhani({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
    variable: '--font-rajdhani',
    display: 'swap',
})

export default async function Root(props: LayoutProps) {
    const {
        title,
        params: {lang},
        url = '',
        description,
        keywords,
        children,
        fullWidth,
        hideFooter,
        imageUrl = ''
    } = props;
    const ld = await getDictionary(lang);
    const appConfig = ld.app_config;
    return (
        <html lang={lang} className={`${rajdhani.variable}`}>
        <Providers locale={lang} messages={ld}>
            <Head>
                <title>{title ?? appConfig.title}</title>
                <meta name="description" content={description ?? appConfig.description}/>
                <meta name="image" content={imageUrl ?? appConfig.baseWebsiteImageForMetaTags}/>
                <meta name="url" content={url}/>
                <link rel="icon" href="/assets/brand_icons/Brand.png"/>
                <meta itemProp="name" content={title ?? appConfig.description}/>
                <meta itemProp="description" content={description ?? appConfig.description}/>


                {/*FONTS */}

                <link rel='preconnect' href='https://fonts.googleapis.com'/>
                <link rel='preconnect' href='https://fonts.gstatic.com'/>
                <link rel='preconnect' href='https://www.googletagmanager.com'/>
                <link
                    href='https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;700'
                    rel='stylesheet'/>

                {/*Facebook Meta tags*/}

                <meta property="og:url" content={url}/>
                <meta property="og:type" content="website"/>
                <meta property="og:title" content={title ?? appConfig.title}/>
                <meta property="og:description" content={description ?? appConfig.description}/>
                <meta property="og:image" content={imageUrl ?? appConfig.baseWebsiteImageForMetaTags}/>


                {/*Twitter Meta tags*/}
                <meta name="twitter:card" content="summary_large_image"/>
                <meta property="twitter:domain" content={CONFIG.domain}/>
                <meta property="twitter:url" content={url}/>
                <meta name="twitter:title" content={title ?? appConfig.title}/>
                <meta name="twitter:description" content={description ?? appConfig.description}/>
                <meta name="twitter:image" content={imageUrl ?? appConfig.baseWebsiteImageForMetaTags}/>
                <meta name="keywords" content={keywords ?? appConfig.baseMetaKeywords}/>

                <meta name='robots' content='index, follow'/>
                <meta name='author' content='Vedic AstroGPT'/>
                {/*Website metas for SEO*/}
                <meta name='theme-color' content='#000000'/>
            </Head>
            <body className={""}>
            <Header/>
            <div className="w-full min-h-screen pb-20">{children}</div>
            <Footer/>
            </body>
        </Providers>
        </html>
    );
}

