"use client"
import React, {FC} from 'react';
import {BrandLogo} from './BrandLogo';
import {HeaderNavigation} from './Navigation/HeaderNavigation';
import NavDrawer from './Navigation/NavDrawer';
import LocaleSwitcher from "./locale-switcher";
import {Link} from "@nextui-org/link";
import {useTranslations} from "next-intl";

export const Header: FC = () => {
    const t = useTranslations();
    return (
        <nav className={`sticky !bg-[#ffffffee] border-b-2 border-primary  w-full top-0 z-[999999999]`}>
            <div className={'md:px-10 px-2 mx-auto'}>
                <nav className={'py-2 px-0 z-10'}>
                    <div className={'flex flex-row items-center mx-auto justify-between flex-wrap'}>
                        <div className={'flex items-center gap-3'}>
                            <a href="/" className="flex items-center gap-4 ">
                                <BrandLogo dark={true} size={32} containerSize={32} showLabel={true}
                                           showBeta={false}/>
                            </a>
                        </div>
                        <div className={'hidden lg:flex flex-shrink-0 md:flex-1 px-10'}>
                            <div className={'flex gap-3'}>
                                <HeaderNavigation showShadow={false}/>
                            </div>
                        </div>
                        <div>
                            <div className="hidden lg:inline-flex gap-4">
                                <LocaleSwitcher/>
                            </div>
                            <div className={'lg:hidden main-content'}>
                                <NavDrawer/>
                            </div>
                        </div>
                    </div>
                </nav>
            </div>
        </nav>

    );
};