import { Badge, Alert } from "@/components/ui";

export const MyTickets = () => {
	// TODO: Fetch user's booked tickets from backend API
	return (
		<div>
			<div className="flex flex-col items-center justify-center gap-6 px-4 py-24 text-center md:py-32">
				<Badge>My Tickets</Badge>

				<h1 className="font-display text-3xl font-bold tracking-tight text-text-default md:text-5xl lg:text-6xl">
					Your tickets, all in one place
				</h1>

				<p className="max-w-md text-sm text-text-secondary md:text-base lg:text-lg">
					View your upcoming events and manage all the tickets you have purchased.
				</p>

				<div className="max-w-md px-4">
					<Alert variant="neutral" title="No tickets booked yet">
						You haven't booked any tickets yet. Explore upcoming events on the home page
						to find sessions that interest you.
					</Alert>
				</div>
			</div>
		</div>
	);
};

export default MyTickets;
