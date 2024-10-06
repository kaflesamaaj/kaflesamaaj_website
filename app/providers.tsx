// app/providers.tsx
'use client';

import {IntlProvider} from 'next-intl';
import {ReactNode} from 'react';
import {getTimeZone} from "next-intl/server";

interface ProvidersProps {
    children: ReactNode;
    locale: string;
    messages: any;
}

export default function Providers({children, locale, messages}: ProvidersProps) {
    return (
        <IntlProvider locale={locale} messages={messages}>
            {children}
        </IntlProvider>
    );
}
