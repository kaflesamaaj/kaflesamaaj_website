// DropdownMenu.tsx
import React, { FC } from 'react';

interface DropdownMenuProps {
  children: React.ReactNode;
}

const DropdownMenu: FC<DropdownMenuProps> = ({ children }) => {
  return (
    <div
      className={`dropdown-menu md:absolute left-0 md:hidden text-gray-700 pt-1 flex-wrap w-full border-b dark:border-gray-700 dark:bg-black bg-[#ffffffee] py-10`}>
      {children}
    </div>
  );
};

export default DropdownMenu;
