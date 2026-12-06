import { ClientInfo } from "../../model/types"

export interface ClientProfileCardProps{
    clientInfo: ClientInfo;
}

export function ClientProfileCard({clientInfo}:ClientProfileCardProps){
    return <div>
        <p>Ville Rattachée : {clientInfo.cityName}</p>
    </div>

}