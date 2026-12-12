import { BriefcaseIcon, MapPinHouse } from "lucide-react";
import type { MerchantInfo } from "../../model/types";
import { ProfileInfoRow } from "../../ui/profile-info-row";

export interface MerchantProfileCardProps {
    merchantInfo: MerchantInfo;
}

export function MerchantProfileCard({ merchantInfo }: MerchantProfileCardProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={BriefcaseIcon} label="Rôle dans le commerce" value={merchantInfo.employeeRole} />
            <ProfileInfoRow icon={MapPinHouse} label="Adresse du commerce" value={`adresse : ${merchantInfo.addressPayload.number} ${merchantInfo.addressPayload.road}, ${merchantInfo.addressPayload.city} `} />
            
        </dl>
    );
}
