import { Link } from "react-router-dom";
import { Badge } from "@/components/ui";
import { ROUTES } from "@/constants";
import { formatDateShort } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";

import type { Event } from "@/types";

interface EventCardProps {
	event: Event;
}

const EventCard = ({ event }: EventCardProps) => {
	return (
		<article className="overflow-hidden rounded-lg border-thin border-border-default bg-bg-default shadow-xl">
			{event.cover_image && (
				<img
					src={event.cover_image}
					alt={event.title}
					loading="lazy"
					decoding="async"
					className="h-48 w-full object-cover"
				/>
			)}

			<div className="flex flex-col gap-3 p-4">
				<div className="flex items-center justify-between">
					<Badge variant="secondary" size="sm">
						{event.categorie_name ?? "Uncategorized"}
					</Badge>

					{Number(event.price) === 0 && (
						<Badge variant="success" size="sm">
							Free
						</Badge>
					)}
				</div>

				<h3 className="text-lg font-semibold text-text-primary">{event.title}</h3>

				<p className="text-sm text-text-secondary">{formatDateShort(event.event_date)}</p>

				<p className="text-sm text-text-secondary">
					{event.event_location ?? "Location not provided"}
				</p>

				<div className="flex items-center justify-between">
					<p className="font-semibold text-text-primary">{formatPrice(event.price)}</p>

					<Link
						to={ROUTES.EVENT_DETAILS.replace(":id", event.id)}
						className="inline-flex h-8 items-center justify-center rounded-md bg-bg-primary px-3 text-sm font-medium text-text-on-primary transition-colors hover:bg-bg-primary-hover"
					>
						View Event
					</Link>
				</div>
			</div>
		</article>
	);
};

export default EventCard;
