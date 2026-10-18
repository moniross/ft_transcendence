import { Badge } from "@/components/ui";

export const AdminDashboard = () => {
	// TODO: Fetch admin platform statistics and user management data from backend API
	return (
		<div>
			<div className="flex flex-col items-center justify-center gap-6 px-4 py-24 text-center md:py-32">
				<Badge>Admin Dashboard</Badge>

				<h1 className="font-display text-3xl font-bold tracking-tight text-text-default md:text-5xl lg:text-6xl">
					Manage your platform
				</h1>

				<p className="max-w-md text-sm text-text-secondary md:text-base lg:text-lg">
					Manage users, events, and platform activity from one place.
				</p>
			</div>
		</div>
	);
};

export default AdminDashboard;
