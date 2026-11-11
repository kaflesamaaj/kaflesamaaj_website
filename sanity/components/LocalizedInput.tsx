"use client";

import {useEffect, useRef} from "react";
import {set, unset, type ObjectInputProps} from "sanity";

type LocaleValue = {ne?: unknown; en?: unknown};

const isEmpty = (v: unknown) => v == null || v === "" || (Array.isArray(v) && v.length === 0);
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Input for every localized field (localeString, localeText, localeBlockContent).
 *
 * Nepali is the source language. Whenever the Nepali value changes, the
 * English value is updated to match, as long as English is still empty or
 * still identical to the previous Nepali value (i.e. nobody has translated it
 * yet). As soon as an editor writes a real English translation, it is left
 * alone.
 */
export function LocalizedInput(props: ObjectInputProps<LocaleValue>) {
    const {value, onChange, readOnly} = props;
    const ne = value?.ne;
    const en = value?.en;
    const previousNe = useRef<unknown>(ne);

    useEffect(() => {
        const prev = previousNe.current;
        previousNe.current = ne;
        if (readOnly || same(ne, prev)) return;

        const englishUntouched = isEmpty(en) || same(en, prev);
        if (englishUntouched && !same(en, ne)) {
            onChange(isEmpty(ne) ? unset(["en"]) : set(ne, ["en"]));
        }
    }, [ne, en, onChange, readOnly]);

    return props.renderDefault(props);
}
