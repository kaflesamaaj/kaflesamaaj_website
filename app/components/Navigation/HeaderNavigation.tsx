// HeaderNavigation.tsx
'use client'
import React, {FC} from 'react';
import {Link} from "@nextui-org/link";
import {useTranslations} from 'next-intl';

interface HeaderNavigationProps {
    showShadow?: boolean;
}

export const HeaderNavigation: FC<HeaderNavigationProps> = ({}) => {
    const t = useTranslations();
    return (
        <>
            <Link
                href='/posts'
                title={t('menus.posts')}
                className={"px-4 py-1 hover:bg-gray-100 rounded-md text-black"}
            >{t('top_navigation.menus.posts')}</Link>
            <Link
                href='/downloads'
                title={t('menus.downloads')}
                className={"px-4 py-1 hover:bg-gray-100 rounded-md text-black"}
            >{t('top_navigation.menus.downloads')}</Link>
            <Link
                href='/committees'
                title={t('menus.committees')}
                className={"px-4 py-1 hover:bg-gray-100 rounded-md text-black"}
            >{t('top_navigation.menus.committees')}</Link>
            <Link href={"https://kafle.banshabali.com"} target={"_blank"} size={"lg"}
                  className={"flex items-center gap-2 text-md font-bold"}>
                <img src="/assets/banshabali/logo.png" alt="Kafle Banshabali"
                     className={"h-6 w-6"}/> {t('digital_banshabali')}
            </Link>
        </>
    );
};