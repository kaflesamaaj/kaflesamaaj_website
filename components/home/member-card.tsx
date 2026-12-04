import Image from "next/image";

export interface MemberCardProps {
    name: string;
    role: string;
    imageUrl: string;
}

export function MemberCard({name, role, imageUrl}: MemberCardProps) {
    return (
        <div className="group flex w-full flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-card-foreground transition-all hover:shadow-xl sm:w-72">
            <div className="relative size-36 overflow-hidden rounded-full bg-muted ring-4 ring-background">
                <Image src={imageUrl} alt={name} fill sizes="144px" className="object-cover transition-transform group-hover:scale-110"/>
            </div>
            <div className="text-center">
                <h3 className="text-2xl font-semibold group-hover:text-primary">{name}</h3>
                <p className="text-muted-foreground">{role}</p>
            </div>
        </div>
    );
}
