'use client';
import React, {FC} from 'react';
import {useTranslations} from 'next-intl';

interface BrandLogoProps {
    size?: 16 | 32 | 64 | 128 | 256 | 512 | 1024;

    showLabel?: boolean;
    showBeta?: boolean;
    containerSize?: number;
    dark?: boolean;
    title?: string;
    variant?: 'default' | 'black' | 'white';
}

export const BrandLogo: FC<BrandLogoProps> = ({
                                                  dark = false,
                                                  size,
                                                  title = "Kafle Samaaj",
                                                  showLabel,
                                                  showBeta = false,
                                                  containerSize
                                              }) => {

    const t = useTranslations('top_navigation');
    return (
        <div className={`${dark ?? 'dark'} flex items-center gap-2`}>
            <div style={{height: containerSize ?? size, width: containerSize ?? size}}>
                {/*<img className={'w-full h-full object-contain flex items-center justify-center mt-[-4px]'} height={150} width={150} style={{ height: size, width: size }}*/}
                {/*     src={`/assets/brand_icons/main_${variant && variant != 'default' ? `${variant}_` : ''}${containerSize ? '50' : size}x${containerSize ? '50' : size}.webp`}*/}
                {/*     alt='Vedic AstroGPT brand_icons logo' />*/}
                <img className={'w-full h-full object-contain flex items-center justify-center mt-[-4px]'} height={150}
                     width={150} style={{height: size, width: size}}
                     src={`/assets/brand_icons${dark ? '/light/' : '/dark/'}brand_logo_${containerSize ? '32' : size}x${containerSize ? '32' : size}.png`}
                     alt='Aakar brand logo'/>
            </div>

            {showLabel &&
                <div className={""}>
                    <div
                        className={
                            `text-3xl font-thin m-0 ${dark ? '' : ''}`
                        }
                    >
                        {t('website_title').toUpperCase()}
                    </div>
                </div>
            }
            {showBeta && <div
                className={'ml-1 mt-[-3px] mb-1 p-[2px] px-2 !text-black text-[10px] font-bold chakra rounded-full bg-white'}>
                BETA
            </div>}

        </div>
    );
};