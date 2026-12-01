import { getProfile, ProfileCard } from "@/entities/user";

export async function Profile() {
    const profile = await getProfile();

    return (
        <div className="flex flex-col gap-6">
            <ProfileCard profile={profile} />
        </div>
    );
}
