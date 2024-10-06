import React from 'react';
import {X} from 'lucide-react';
import {BrandLogo} from "../BrandLogo";

interface CustomDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    children?: React.ReactNode;
}

const CustomDrawer: React.FC<CustomDrawerProps> = ({isOpen, onClose, children}) => {
    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        // Close the drawer only if the backdrop is clicked
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <>
            {isOpen && (
                <div
                    className='fixed top-0 inset-0 bg-white bg-opacity-70  z-[99999999999]'
                    onClick={handleBackdropClick}
                >
                    <div className='w-full h-full flex justify-end items-start overflow-y-auto'>
                        <div className='w-full bg-[#ffffffee] p-5 shadow-md'>
                            {/* Close button within the drawer */}
                            <div className={"flex items-center justify-between gap-3"}>
                                <div className="flex flex-shrink-0 items-center">
                                    <a href="/" className="flex items-center gap-4 ">
                                        <BrandLogo dark={true} size={32} containerSize={32} showLabel={true}
                                                   showBeta={false}/>
                                    </a>
                                </div>
                                <div className={'flex items-center justify-between w-full'}>
                                    <div></div>
                                    <button onClick={onClose}><X fontSize={40} color={'black'}/></button>
                                </div>
                            </div>
                            {children}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CustomDrawer;
