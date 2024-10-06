// MenuItem.tsx
import React, { FC } from 'react';

interface MenuItemProps {
  href: string;
  text: string;
  title: string;
}

const MenuItem: FC<MenuItemProps> = ({ href, text, title }) => {
  return (
    <li>
      <a
        className='text-sm md:text-lg hover:text-yellow-500 text-gray-400 py-2 px-4 block whitespace-no-wrap'
        href={href}
        title={`Navigate to  ${title}`}
        aria-labelledby={title}
        aria-label={`Navigate to  ${title}`}
      >
        {text}
      </a>
    </li>
  );
};

export default MenuItem;
