import { MerchantInfo } from "../../model/types"

export interface MerchantProfileCardProps{
    merchantInfo: MerchantInfo;
}

export function MerchantProfileCard({merchantInfo}:MerchantProfileCardProps){
    return <div>
        <p>Role rattaché : {merchantInfo.employeeRole}</p>
    </div>

}