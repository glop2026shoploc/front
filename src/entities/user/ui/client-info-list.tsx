import { MapPinIcon } from "lucide-react";
import type { ClientInfo } from "../model/types";
import { ProfileInfoRow } from "./profile-info-row";

export interface ClientInfoListProps {
    clientInfo: ClientInfo;
}

export function ClientInfoList({ clientInfo }: ClientInfoListProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={MapPinIcon} label="Ville rattachée" value={clientInfo.cityName} />
        </dl>
    );
}
