"use client";

import {useActionState} from "react";
import {Loader2, LogIn} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {cmsLogin, type LoginState} from "@/lib/cms-auth/actions";

export function LoginForm({next}: {next?: string}) {
    const [state, action, pending] = useActionState<LoginState, FormData>(cmsLogin, {});

    return (
        <form action={action} className="flex flex-col gap-4">
            <input type="hidden" name="next" value={next ?? ""}/>
            <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" autoComplete="username" defaultValue={state.email} key={state.email} required autoFocus={!state.email}/>
            </div>
            <div className="flex flex-col gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" autoComplete="current-password" required autoFocus={!!state.email} aria-invalid={state.error ? true : undefined}/>
            </div>
            {state.error && (
                <p role="alert" className="text-sm text-destructive">
                    {state.error}
                </p>
            )}
            <Button type="submit" disabled={pending}>
                {pending ? <Loader2 className="animate-spin"/> : <LogIn/>} Sign in
            </Button>
        </form>
    );
}
