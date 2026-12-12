import type { LucideIcon } from "lucide-react";

interface ProfileInfoRowProps {
    icon: LucideIcon;
    label: string;
    value: string;
}

/** Ligne « icône + libellé + valeur », à placer dans un <dl>. */
export function ProfileInfoRow({ icon: Icon, label, value }: ProfileInfoRowProps) {
    return (
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground ring-1 ring-foreground/10">
                <Icon aria-hidden className="size-4" />
            </span>
            <div className="flex min-w-0 flex-col">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="truncate font-medium">{value}</dd>
            </div>
        </div>
    );
}
