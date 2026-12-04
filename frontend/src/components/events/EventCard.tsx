import { createContext, useContext, useState, type ReactNode } from "react";
import { Card, Separator, Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuArrowRight, LuCalendar, LuClock, LuMapPin } from "react-icons/lu";

import { Button, Chip } from "@/components/ui";
import { buttonStyles } from "@/components/ui/Button/buttonStyles";
import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { useLanguage } from "@/hooks";
import type { Event } from "@/types";
import { formatDate } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";

interface EventCardContextValue {
	event: Event;
	clickable: boolean;
	size: "default" | "lg";
	startDate: ReturnType<typeof formatDate> | null;
	price: string;
	location: string;
	category: string;
}

const EventCardContext = createContext<EventCardContextValue | null>(null);

const useEventCard = () => {
	const context = useContext(EventCardContext);
	if (!context) {
		throw new Error("EventCard subcomponents must be used within EventCard.Container");
	}

	return context;
};

export interface EventCardContainerProps {
	event: Event;
	clickable?: boolean;
	size?: "default" | "lg";
	className?: string;
	children: ReactNode;
}

const EventCardContainer = ({
	event,
	clickable = false,
	size = "default",
	className = "",
	children,
}: EventCardContainerProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const [failedImage, setFailedImage] = useState<string | null>(null);

	const cover = event.cover_image;
	const startDate = event.start_date ? formatDate(event.start_date, language) : null;
	const price =
		Number(event.price) === 0 ? t("EventCard.free") : formatPrice(event.price, language);
	const location = event.event_location?.trim() || t("EventCard.locationNotProvided");
	const category = event.categories?.categorie_name ?? t("EventCard.uncategorized");

	const card = (
		<Card
			className={`group relative isolate overflow-hidden bg-surface-raised p-4 shadow-raised ${
				clickable
					? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focused"
					: ""
			} ${className}`}
		>
			{cover && cover !== failedImage && (
				<img
					src={cover}
					alt={clickable ? "" : event.title}
					loading="lazy"
					decoding="async"
					onError={() => setFailedImage(cover)}
					className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-101"
				/>
			)}

			<div className="absolute inset-0 -z-10 bg-linear-to-t from-surface-raised via-surface-raised/92 via-35% to-surface-raised/10 to-50%" />

			{children}
		</Card>
	);

	return (
		<EventCardContext.Provider
			value={{ event, clickable, size, startDate, price, location, category }}
		>
			{clickable ? (
				<Modal>
					<Modal.Trigger
						aria-label={event.title}
						className="block h-full w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focused"
					>
						{card}
					</Modal.Trigger>
					<EventDetailsModal event={event} />
				</Modal>
			) : (
				card
			)}
		</EventCardContext.Provider>
	);
};

export interface EventCardHeaderProps {
	showCategory?: boolean;
	className?: string;
	children?: ReactNode;
}

const EventCardHeader = ({
	showCategory = true,
	className = "",
	children,
}: EventCardHeaderProps) => {
	const { category, price } = useEventCard();

	return (
		<Card.Header
			className={`flex-row items-start gap-3 p-0 ${
				showCategory ? "justify-between" : "justify-end"
			} ${className}`}
		>
			{children ?? (
				<>
					{showCategory && (
						<span className="rounded-full border-thin border-inverse/20 bg-inverse/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
							{category}
						</span>
					)}

					<Chip
						radius="full"
						className="bg-highlight px-3 py-1 font-bold text-on-highlight shadow-raised"
					>
						{price}
					</Chip>
				</>
			)}
		</Card.Header>
	);
};

export interface EventCardContentProps {
	compact?: boolean;
	className?: string;
	children?: ReactNode;
}

const EventCardContent = ({ compact = false, className = "", children }: EventCardContentProps) => {
	const { event, size, startDate, location } = useEventCard();
	const isLarge = size === "lg";

	return (
		<Card.Content
			className={`flex-none flex-col p-0 ${compact ? (isLarge ? "gap-1.5" : "gap-0") : "gap-3"} ${className}`}
		>
			<Card.Title
				className={`line-clamp-2 font-display font-semibold ${isLarge ? "text-2xl leading-tight lg:text-3xl" : "text-xl"}`}
			>
				{event.title}
			</Card.Title>

			{children ??
				(compact ? (
					startDate && (
						<Card.Description
							className={`flex items-center gap-2 text-secondary ${isLarge ? "text-md leading-normal" : "text-sm"}`}
						>
							<LuCalendar size={isLarge ? 18 : 16} className="shrink-0" />
							{startDate.day} {startDate.month} | {startDate.time}
						</Card.Description>
					)
				) : (
					<div className="flex items-center gap-4">
						{startDate && (
							<>
								<div className="flex flex-col items-center px-3 py-2">
									<span className="text-xl font-bold text-default">
										{startDate.day}
									</span>
									<span className="text-xs font-semibold text-highlight">
										{startDate.month}
									</span>
								</div>

								<Separator orientation="vertical" variant="secondary" />
							</>
						)}

						<div className="flex min-w-0 flex-col gap-2">
							{startDate && (
								<Card.Description className="flex items-center gap-2">
									<LuClock size={16} />
									<span>{startDate.time}</span>
								</Card.Description>
							)}

							<Card.Description className="flex items-center gap-2">
								<LuMapPin size={16} />
								<span className="truncate">{location}</span>
							</Card.Description>
						</div>
					</div>
				))}
		</Card.Content>
	);
};

export interface EventCardFooterProps {
	variant?: "action" | "location";
	className?: string;
	children?: ReactNode;
}

const EventCardFooter = ({
	variant = "action",
	className = "",
	children,
}: EventCardFooterProps) => {
	const { t } = useTranslation();
	const { location, event, clickable, size } = useEventCard();
	const isLarge = size === "lg";

	if (children) {
		return <Card.Footer className={`p-0 ${className}`}>{children}</Card.Footer>;
	}

	if (variant === "location") {
		return (
			<Card.Footer
				className={`min-w-0 gap-2 p-0 text-secondary ${isLarge ? "text-md" : "text-sm"} ${className}`}
			>
				<LuMapPin size={isLarge ? 18 : 16} className="shrink-0" />
				<span className="truncate">{location}</span>
			</Card.Footer>
		);
	}

	const actionLabel = (
		<>
			{t("EventCard.viewEvent")}
			<LuArrowRight
				size={20}
				className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
			/>
		</>
	);

	return (
		<Card.Footer className={`p-0 ${className}`}>
			{clickable ? (
				<span className={buttonStyles({ className: "w-full text-sm" })}>{actionLabel}</span>
			) : (
				<Modal>
					<Button className="w-full text-sm">{actionLabel}</Button>
					<EventDetailsModal event={event} />
				</Modal>
			)}
		</Card.Footer>
	);
};

interface EventCardProps {
	event: Event;
	clickable?: boolean;
}

export const EventCard = ({ event, clickable = false }: EventCardProps) => (
	<EventCardContainer
		event={event}
		clickable={clickable}
		className="h-100 justify-end gap-4 rounded-2xl border transition-all duration-700 hover:scale-101 hover:shadow-overlay sm:h-125"
	>
		<EventCardHeader />
		<EventCardContent />
		<EventCardFooter />
	</EventCardContainer>
);

EventCard.Container = EventCardContainer;
EventCard.Header = EventCardHeader;
EventCard.Content = EventCardContent;
EventCard.Footer = EventCardFooter;

export default EventCard;
