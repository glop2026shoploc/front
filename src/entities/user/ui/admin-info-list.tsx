import { MapPinIcon } from "lucide-react";
import type { AdminInfo } from "../model/types";
import { ProfileInfoRow } from "./profile-info-row";

export interface AdminInfoListProps {
    adminInfo: AdminInfo;
}

export function AdminInfoList({ adminInfo }: AdminInfoListProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={MapPinIcon} label="Ville administrée" value={adminInfo.cityName} />
        </dl>
    );
}
