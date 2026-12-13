import { BriefcaseIcon, MapPinHouse } from "lucide-react";
import type { MerchantInfo } from "../model/types";
import { formatMerchantAddress } from "../lib/merchant-address";
import { ProfileInfoRow } from "./profile-info-row";

export interface MerchantInfoListProps {
    merchantInfo: MerchantInfo;
}

export function MerchantInfoList({ merchantInfo }: MerchantInfoListProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={BriefcaseIcon} label="Rôle dans le commerce" value={merchantInfo.employeeRole} />
            <ProfileInfoRow icon={MapPinHouse} label="Adresse du commerce" value={formatMerchantAddress(merchantInfo.addressPayload)} />
        </dl>
    );
}
