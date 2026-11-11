"use client";

import {Button, Card, Flex, Text} from "@sanity/ui";
import {LeaveIcon} from "@sanity/icons/Leave";
import type {NavbarProps} from "sanity";

/** Default Studio navbar plus a "sign out" for the site's own CMS gate. */
export function StudioNavbar(props: NavbarProps) {
    return (
        <Flex direction="column">
            {props.renderDefault(props)}
            <Card paddingX={3} paddingY={1} borderBottom tone="transparent">
                <Flex align="center" justify="space-between" gap={2}>
                    <Text size={1} muted>
                        Kafle Samaaj CMS — Nepali is the main language; English copies it until you translate.
                    </Text>
                    <form action="/cms/logout" method="post">
                        <Button type="submit" icon={LeaveIcon} mode="bleed" fontSize={1} padding={2} text="Sign out of CMS"/>
                    </form>
                </Flex>
            </Card>
        </Flex>
    );
}
