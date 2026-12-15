import { BriefcaseIcon, MapPinHouse } from "lucide-react";
import type { MerchantInfo } from "../model/types";
import { formatMerchantAddress } from "../lib/merchant-address";
import { InfoRow } from "@/shared/ui/info-row";

export interface MerchantInfoListProps {
    merchantInfo: MerchantInfo;
}

export function MerchantInfoList({ merchantInfo }: MerchantInfoListProps) {
    return (
        <dl className="grid gap-2 sm:grid-cols-2">
            <InfoRow icon={BriefcaseIcon} label="Rôle dans le commerce" value={merchantInfo.employeeRole} />
            <InfoRow icon={MapPinHouse} label="Adresse du commerce" value={formatMerchantAddress(merchantInfo.addressPayload)} />
        </dl>
    );
}
