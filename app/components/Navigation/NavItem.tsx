// NavItem.tsx
import React, {FC} from 'react';

interface NavItemProps {
    href?: string;
    mainText: string;
    children: React.ReactNode;
}

const AnchorTag: FC<NavItemProps> = ({href, mainText, children}) => {
    return (
        <>
            <a
                href={href}
                className={'py-3  chakra inline-flex  items-center hover:text-yellow-500'}
                title={`Navigate to  ${mainText}`}
                aria-labelledby={mainText}
                aria-label={`Navigate to  ${mainText}`}
            >
                {children}
            </a>
        </>
    );
};
const DivTag: FC<NavItemProps> = ({mainText, children}) => {
    return (
        <>
            <div
                className={'py-3  chakra inline-flex items-center hover:text-yellow-500'}
                title={`${mainText}`}
                aria-labelledby={mainText}
                aria-label={`${mainText}`}
            >
                {children}
            </div>
        </>
    );
};
const NavItem: FC<NavItemProps> = (props) => {
    return (
        <div className='dropdown inline-block'>
            {props.href ? <AnchorTag {...props}>
                    <span className='mr-1'>{`${props.mainText}`}</span>
                    <svg className='fill-current h-4 w-4' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'>
                        <path d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/>
                    </svg>
                </AnchorTag> :
                <DivTag {...props}>
                    <span className='mr-1'>{`${props.mainText}`}</span>
                    <svg className='fill-current h-4 w-4' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'>
                        <path d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/>
                    </svg>
                </DivTag>
            }
            <br className={'flex md:hidden'}/>
            <br className={'flex md:hidden'}/>
            {props.children}
        </div>
    );
};

export default NavItem;
