import {getTranslations} from "next-intl/server";
import {Landmark} from "lucide-react";
import type {Settings} from "@/lib/content";
import {cn} from "@/lib/utils";
import {CopyButton} from "@/components/copy-button";

/**
 * Bank details for donations: bank, branch, account name and the account
 * number with a copy button. Shared by the Donate page and the home page so
 * both always show the same details. Renders nothing without an account number.
 */
export async function BankCard({bank, id = "bank", className}: {bank: Settings["bank"]; id?: string; className?: string}) {
    if (!bank?.accountNumber) return null;
    const t = await getTranslations("donate");

    const rows = [
        {label: t("bank"), value: bank.bankName},
        {label: t("branch"), value: bank.branch},
        {label: t("account_name"), value: bank.accountName},
    ].filter((r) => r.value);

    return (
        <section aria-labelledby={id} className={cn("bg-brand flex flex-col gap-6 rounded-4xl p-6 text-white md:p-10", className)}>
            <h2 id={id} className="flex items-center gap-3 text-h3">
                <Landmark className="size-6" aria-hidden/> {bank.bankName}
            </h2>
            <dl className="grid gap-4 sm:grid-cols-2">
                {rows.map((r) => (
                    <div key={r.label}>
                        <dt className="text-small text-white/70">{r.label}</dt>
                        <dd className="mt-0.5 text-title">{r.value}</dd>
                    </div>
                ))}
                <div className="sm:col-span-2">
                    <dt className="text-small text-white/70">{t("account_number")}</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-3">
                        <span className="font-mono text-2xl font-bold tracking-wider select-all md:text-3xl">{bank.accountNumber}</span>
                        <CopyButton value={bank.accountNumber} label={t("copy")} copiedLabel={t("copied")}/>
                    </dd>
                </div>
            </dl>
        </section>
    );
}
