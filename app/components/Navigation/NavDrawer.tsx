"use client"
import {HeaderNavigation} from './HeaderNavigation';
import CustomDrawer from './Drawer';
import {MenuIcon} from 'lucide-react';
import React from 'react';
import {useTranslations} from "next-intl";


const NavDrawer = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const toggleDrawer = () => {
        setIsOpen((prevState) => !prevState);
    };
    const t = useTranslations();
    return (
        <>
            <button
                title={'Open Website Navigation Menu'}
                aria-label={'Open Website Navigation Menu'}
                className={'text-black font-bold p-2 hover:bg-primary rounded-xl hover:text-black'}
                onClick={toggleDrawer}><MenuIcon color={"black"}/></button>
            <div className={'drawer-input'}>
                <CustomDrawer isOpen={isOpen} onClose={toggleDrawer}>
                    <div className={'p-5'}>
                        <div className={'inline-flex flex-col gap-6 w-full'}>
                            <HeaderNavigation showShadow={true}/>
                        </div>
                    </div>
                </CustomDrawer>
            </div>
        </>
    );
};

export default NavDrawer;
