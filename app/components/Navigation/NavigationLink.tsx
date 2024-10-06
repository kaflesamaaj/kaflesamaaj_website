// NavigationLink.tsx
import React, { FC } from 'react';

interface NavigationLinkProps {
  href: string;
  text: string;
  title: string;
}

const NavigationLink: FC<NavigationLinkProps> = ({ href, text, title }) => {
  return (
    <a
      href={href}
      className={'py-3 inline-flex text-sm text-gray-400 hover:text-primary'}
      title={`Navigate to  ${title}`}
      aria-labelledby={title}
      aria-label={`Navigate to  ${title}`}
    >
      {text}
    </a>
  );
};

export default NavigationLink;
