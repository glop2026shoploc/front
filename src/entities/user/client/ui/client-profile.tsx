import { MapPinIcon } from "lucide-react";
import type { ClientInfo } from "../../model/types";
import { ProfileInfoRow } from "../../ui/profile-info-row";

export interface ClientProfileCardProps {
    clientInfo: ClientInfo;
}

export function ClientProfileCard({ clientInfo }: ClientProfileCardProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={MapPinIcon} label="Ville rattachée" value={clientInfo.cityName} />
        </dl>
    );
}
