import {redirect} from "next/navigation";
import {cookies} from "next/headers";
import {BrandLogo} from "@/components/brand-logo";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {CMS_COOKIE, STUDIO_PATH, verifyCmsSession} from "@/lib/cms-auth/session";
import {LoginForm} from "./login-form";

type Props = {searchParams: Promise<{next?: string}>};

export default async function CmsLoginPage({searchParams}: Props) {
    if (await verifyCmsSession((await cookies()).get(CMS_COOKIE)?.value)) redirect(STUDIO_PATH);
    const {next} = await searchParams;

    return (
        <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="items-center text-center">
                    <BrandLogo size={56} className="justify-center"/>
                    <CardTitle className="text-2xl">Kafle Samaaj CMS</CardTitle>
                    <CardDescription>Sign in to manage the website content.</CardDescription>
                </CardHeader>
                <CardContent>
                    <LoginForm next={next}/>
                </CardContent>
            </Card>
        </main>
    );
}
