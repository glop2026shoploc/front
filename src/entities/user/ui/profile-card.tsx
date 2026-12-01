import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import type { UserProfile } from "../model/types";

export interface ProfileProps {
    profile: UserProfile;
}

export function ProfileCard({ profile }: ProfileProps) {
    return (
        <Card data-testid="profile-card">
            <CardHeader>
                <CardTitle>Votre profil : {profile.firstName} {profile.lastName}</CardTitle>
                <CardDescription>Bienvenue sur votre profil</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
                {profile.email}
            </CardContent>
        </Card>
    );
}
