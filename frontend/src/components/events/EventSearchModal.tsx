import { useMemo, useState } from "react";
import { useEvents } from "@/hooks";
import { Link } from "react-router-dom";
import { LuSearch, LuX, LuEraser } from "react-icons/lu";

import { Button, Input, Modal } from "@/components/ui";
import { ROUTES } from "@/constants";
import { formatDate } from "@/utils/formatDate";

import type { ComponentProps } from "react";

type EventSearchModalProps = ComponentProps<typeof Modal>;

const EventSearchModal = ({ open = false, onClose, ...props }: EventSearchModalProps) => {
	const { events, loading, error } = useEvents();
	const [prevOpen, setPrevOpen] = useState(open);
	const [searchTxt, setSearchTxt] = useState("");

	// Reset search text during render when closing to avoid stale queries on reopen
	if (prevOpen !== open) {
		setPrevOpen(open);
		if (!open) setSearchTxt("");
	}

	const results = useMemo(() => {
		const normalized = searchTxt.trim().toLowerCase();

		if (!normalized) return [];

		return events.filter((event) => event.title.toLowerCase().includes(normalized));
	}, [events, searchTxt]);

	let message: string | null = null;

	switch (true) {
		case loading:
			message = "Loading events...";
			break;

		case Boolean(error):
			message = error;
			break;

		case events.length === 0:
			message = "No events available.";
			break;

		case Boolean(searchTxt.trim()) && results.length === 0:
			message = "No events found.";
			break;
	}

	return (
		<Modal
			open={open}
			onClose={onClose}
			size="lg"
			position="topCenter"
			className="rounded-xl"
			{...props}
		>
			<Modal.Body
				className={`flex items-center gap-3 px-3 py-2 ${
					results.length > 0 ? "border-b-thin border-border-default" : ""
				}`}
			>
				<Input
					variant="secondary"
					size="sm"
					value={searchTxt}
					onChange={(event) => setSearchTxt(event.target.value)}
					placeholder="Search events..."
					focusStyle={false}
					leftIcon={
						<LuSearch
							className="size-icon-sm text-icon-secondary"
							strokeWidth="var(--icon-stroke-width)"
						/>
					}
					autoFocus
				/>

				{searchTxt && (
					<Button
						variant="link"
						size="sm"
						iconOnly
						onClick={() => setSearchTxt("")}
						title="Clear search"
					>
						<LuEraser className="size-icon-sm" strokeWidth="var(--icon-stroke-width)" />
					</Button>
				)}

				<Button
					variant="secondary"
					size="sm"
					iconOnly
					onClick={onClose}
					title="Close search"
				>
					<LuX className="size-icon-sm" strokeWidth="var(--icon-stroke-width)" />
				</Button>
			</Modal.Body>

			{results.length > 0 && (
				<Modal.Footer className="max-h-80 overflow-y-auto scrollbar-hide p-2 flex-col items-stretch">
					{results.map((event) => (
						<Link
							key={event.id}
							to={ROUTES.EVENT_DETAILS.replace(":id", event.id)}
							onClick={onClose}
							className="block rounded-md px-4 py-2 transition-colors hover:bg-bg-secondary"
						>
							<p className="font-medium text-text-default">{event.title}</p>
							<p className="text-sm text-text-secondary">
								{formatDate(event.event_date)}
							</p>
						</Link>
					))}
				</Modal.Footer>
			)}

			{message && (
				<div className="px-4 py-6 text-center">
					<p className="text-sm text-text-secondary">{message}</p>
				</div>
			)}
		</Modal>
	);
};

export default EventSearchModal;
