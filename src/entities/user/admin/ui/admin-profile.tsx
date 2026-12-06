import { AdminInfo } from "../../model/types"

export interface AdminProfileCardProps{
    adminInfo: AdminInfo;
}

export function AdminProfileCard({adminInfo}:AdminProfileCardProps){
    return <div>
        <p>Ville Rattachée : {adminInfo.cityName}</p>
    </div>

}