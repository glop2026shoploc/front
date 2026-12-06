import { MapPinIcon } from "lucide-react";
import type { AdminInfo } from "../../model/types";
import { ProfileInfoRow } from "../../ui/profile-info-row";

export interface AdminProfileCardProps {
    adminInfo: AdminInfo;
}

export function AdminProfileCard({ adminInfo }: AdminProfileCardProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={MapPinIcon} label="Ville administrée" value={adminInfo.cityName} />
        </dl>
    );
}
