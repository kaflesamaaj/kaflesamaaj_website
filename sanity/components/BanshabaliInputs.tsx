"use client";

import {useEffect, useState} from "react";
import {Avatar, Box, Button, Card, Flex, Select, Spinner, Stack, Text} from "@sanity/ui";
import {Autocomplete} from "@sanity/ui/autocomplete";
import {SearchIcon} from "@sanity/icons/Search";
import {LaunchIcon} from "@sanity/icons/Launch";
import {set, setIfMissing, unset, type ObjectInputProps, type StringInputProps} from "sanity";

/*
 * Studio pickers backed by the Banshabali public API, through the CMS-only
 * proxy at /api/cms/banshabali/… (the API key stays on the server).
 */

type Text2 = {ne: string; en: string};
type Option = {slug: string; title: Text2; area?: Text2 | null};
type ApiPerson = {id: number; name: string; photo: string | null; profile_url: string; roles?: {post: {title: Text2}; committee: {title: Text2} | null; status_label: Text2}[]};

const api = async <T,>(path: string): Promise<T> => {
    const res = await fetch(`/api/cms/banshabali/${path}`, {credentials: "same-origin"});
    if (!res.ok) throw new Error(res.status === 401 ? "Sign in to the CMS again." : `Banshabali answered ${res.status}.`);
    return res.json();
};

const tidy = (s: string) => s.replace(/\s+/g, " ").trim();
const label = (o: Option) => [o.area?.ne, o.title.ne].filter(Boolean).join(" ") + (o.title.en && o.title.en !== o.title.ne ? ` / ${o.title.en}` : "") + `  (${o.slug})`;

function Problem({children}: {children: React.ReactNode}) {
    return (
        <Card padding={3} radius={2} tone="critical">
            <Text size={1}>{children}</Text>
        </Card>
    );
}

/** A select of Banshabali committees or posts. Stores the slug. */
export function banshabaliChoice(kind: "committees" | "posts") {
    function BanshabaliChoice(props: StringInputProps) {
        const {value, onChange, readOnly, elementProps} = props;
        const [options, setOptions] = useState<Option[] | null>(null);
        const [error, setError] = useState<string | null>(null);

        useEffect(() => {
            api<Record<"committees" | "posts", Option[]>>("meta")
                .then((m) => setOptions(m[kind]))
                .catch((e: Error) => setError(e.message));
        }, []);

        if (error) return <Problem>Could not load {kind} from Banshabali: {error}</Problem>;
        if (!options) return <Spinner muted/>;
        const missing = value && !options.some((o) => o.slug === value);
        return (
            <Stack gap={2}>
                <Select
                    {...elementProps}
                    value={value ?? ""}
                    readOnly={readOnly}
                    onChange={(e) => onChange(e.currentTarget.value ? set(e.currentTarget.value) : unset())}
                >
                    <option value="">— Default —</option>
                    {options.map((o) => (
                        <option key={o.slug} value={o.slug}>
                            {label(o)}
                        </option>
                    ))}
                    {missing && <option value={value}>{value} (not in Banshabali)</option>}
                </Select>
                {missing && <Problem>“{value}” no longer exists in Banshabali. Pick another one.</Problem>}
            </Stack>
        );
    }
    return BanshabaliChoice;
}

type PersonValue = {id?: number; name?: string};

/** Search Banshabali people by name or id; stores {id, name}. Shows the picked person with their posts. */
export function BanshabaliPersonInput(props: ObjectInputProps<PersonValue>) {
    const {value, onChange, readOnly, elementProps} = props;
    const [query, setQuery] = useState("");
    // Each answer remembers what it answers, so stale ones are simply not shown.
    const [found, setFound] = useState<{q: string; people: ApiPerson[]}>({q: "", people: []});
    const [loaded, setLoaded] = useState<{id: number; person: ApiPerson | null} | null>(null);
    const [error, setError] = useState<string | null>(null);

    const q = query.trim();
    const results = q.length >= 2 && found.q === q ? found.people : [];
    const loading = q.length >= 2 && found.q !== q;
    const picked = loaded && loaded.id === value?.id ? loaded.person : null;

    // Search as the editor types (debounced).
    useEffect(() => {
        if (q.length < 2) return;
        const timer = setTimeout(() => {
            api<{results: ApiPerson[]}>(`people?status=all&page_size=20&ordering=name&q=${encodeURIComponent(q)}`)
                .then((r) => (setFound({q, people: r.results}), setError(null)))
                .catch((e: Error) => (setFound({q, people: []}), setError(e.message)));
        }, 250);
        return () => clearTimeout(timer);
    }, [q]);

    // Load the picked person to show their photo and posts.
    useEffect(() => {
        const id = value?.id;
        if (id == null) return;
        api<ApiPerson>(`people/${id}`)
            .then((person) => setLoaded({id, person}))
            .catch(() => setLoaded({id, person: null}));
    }, [value?.id]);

    const options = results.map((p) => ({value: String(p.id), person: p}));

    const choose = (id: string) => {
        const p = results.find((r) => String(r.id) === id);
        if (p) onChange([setIfMissing({}), set(p.id, ["id"]), set(tidy(p.name), ["name"])]);
    };

    return (
        <Stack gap={3}>
            {value?.id != null && (
                <Card padding={3} radius={2} border>
                    <Flex align="center" gap={3}>
                        <Avatar src={picked?.photo ?? undefined} size={2}/>
                        <Box flex={1}>
                            <Stack gap={2}>
                                <Text weight="semibold">
                                    {tidy(picked?.name ?? value.name ?? "")} <span style={{opacity: 0.6}}>#{value.id}</span>
                                </Text>
                                {picked?.roles?.length ? (
                                    <Text size={1} muted>
                                        {picked.roles.map((r) => `${r.post.title.ne}${r.committee ? `, ${r.committee.title.ne}` : ""} (${r.status_label.ne})`).join(" · ")}
                                    </Text>
                                ) : (
                                    !picked && <Text size={1} muted>Not found in Banshabali, or holds no public post any more.</Text>
                                )}
                            </Stack>
                        </Box>
                        {picked && <Button as="a" href={picked.profile_url} target="_blank" rel="noreferrer" mode="ghost" icon={LaunchIcon} text="Banshabali" fontSize={1}/>}
                        {!readOnly && <Button mode="bleed" tone="critical" text="Change" fontSize={1} onClick={() => onChange(unset())}/>}
                    </Flex>
                </Card>
            )}
            {value?.id == null && !readOnly && (
                <Autocomplete
                    {...elementProps}
                    id={elementProps.id}
                    icon={SearchIcon}
                    placeholder="Name or Banshabali id, e.g. अध्यक्ष काफ्ले or 175"
                    options={options}
                    loading={loading}
                    onQueryChange={(q) => setQuery(q ?? "")}
                    onSelect={choose}
                    filterOption={() => true}
                    renderOption={(o) => {
                        const p = (o as (typeof options)[number]).person;
                        return (
                            <Card as="button" padding={2}>
                                <Flex align="center" gap={3}>
                                    <Avatar src={p.photo ?? undefined} size={1}/>
                                    <Stack gap={2}>
                                        <Text size={1} weight="semibold">
                                            {tidy(p.name)} <span style={{opacity: 0.6}}>#{p.id}</span>
                                        </Text>
                                        <Text size={1} muted>
                                            {(p.roles ?? []).map((r) => r.post.title.ne + (r.committee ? `, ${r.committee.title.ne}` : "")).join(" · ")}
                                        </Text>
                                    </Stack>
                                </Flex>
                            </Card>
                        );
                    }}
                    renderValue={(v) => results.find((r) => String(r.id) === v)?.name ?? v}
                />
            )}
            {error && <Problem>{error}</Problem>}
        </Stack>
    );
}
