import { getProfile, ProfileCard } from "@/entities/user";

export interface ProfileProps{
    role:string;
}

export async function Profile({role}:ProfileProps) {
    const profile = await getProfile();
    const activeRole: Role = profile.roles.find((r) => r === role) ?? profile.roles[0];
    return (
        <div className="flex flex-col gap-6">
            <ProfileCard profile={profile} role={activeRole} />
        </div>
    );
}
