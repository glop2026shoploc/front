import type { LucideIcon } from "lucide-react";

export interface WalletStatProps {
    icon: LucideIcon;
    label: string;
    value: string;
}

export function WalletStat({ icon: Icon, label, value }: WalletStatProps) {
    return (
        <div className="group flex flex-1 min-w-0 flex-col items-center gap-1.5 rounded-lg border border-transparent bg-muted/50 px-3 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:bg-background hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <Icon aria-hidden className="size-8 text-muted-foreground transition-all duration-200 group-hover:scale-110 group-hover:text-primary"/>
            <div className="flex w-full min-w-0 flex-col-reverse">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="truncate text-2xl font-semibold">{value}</dd>
            </div>
        </div>
    );
}
