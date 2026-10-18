import { Badge } from "@/components/ui";

export const Profile = () => {
	// TODO: Fetch and manage user profile details from backend API
	return (
		<div>
			<div className="flex flex-col items-center justify-center gap-6 px-4 py-24 text-center md:py-32">
				<Badge>My Profile</Badge>

				<h1 className="font-display text-3xl font-bold tracking-tight text-text-default md:text-5xl lg:text-6xl">
					Manage your profile
				</h1>

				<p className="max-w-md text-sm text-text-secondary md:text-base lg:text-lg">
					View and update your personal information, account settings, and preferences.
				</p>
			</div>
		</div>
	);
};

export default Profile;
