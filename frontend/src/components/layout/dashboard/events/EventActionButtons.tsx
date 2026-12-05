import { Button } from "@/components/ui";
import { LuTrash2 } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/constants";
import type { OrganizerEvent } from "@/types";

interface EventActionButtonsProps {
	event: OrganizerEvent;
	loading: string | null;
	isDeleting: boolean;
	onView: (event: OrganizerEvent) => void;
	onSubmit: (id: string) => void;
	onPublish: (id: string) => void;
	onUnpublish: (id: string) => void;
	onDelete: (event: OrganizerEvent) => void;
}

export const EventActionButtons = ({
	event,
	loading,
	isDeleting,
	onView,
	onSubmit,
	onPublish,
	onUnpublish,
	onDelete,
}: EventActionButtonsProps) => {
	const { t } = useTranslation();
	const navigate = useNavigate();

	switch (event.event_status) {
		case "draft":
			return (
				<div className="flex items-center gap-2">
					<Button
						variant="secondary"
						size="sm"
						onClick={() =>
							navigate(ROUTES.DASHBOARD_EDIT_EVENT.replace(":id", event.id))
						}
					>
						{t("EventActionButtons.actionEdit")}
					</Button>
					<Button
						variant="primary"
						size="sm"
						isPending={loading === event.id}
						isDisabled={loading !== null}
						onClick={() => onSubmit(event.id)}
					>
						{loading === event.id
							? t("EventActionButtons.actionSubmitting")
							: t("EventActionButtons.actionSubmit")}
					</Button>
					<Button
						variant="danger-soft"
						size="sm"
						isIconOnly
						aria-label={`${t("EventActionButtons.actionDeleteEvent")}: ${event.title}`}
						isDisabled={isDeleting}
						onClick={() => onDelete(event)}
					>
						<LuTrash2 className="size-4" aria-hidden="true" />
					</Button>
				</div>
			);
		case "pending":
			return (
				<div className="flex items-center gap-2">
					<Button
						variant="ghost-soft"
						className="text-primary"
						size="sm"
						onClick={() => onView(event)}
					>
						{t("EventActionButtons.actionView")}
					</Button>
				</div>
			);
		case "approved":
			return (
				<div className="flex items-center gap-2">
					<Button
						variant="primary"
						size="sm"
						isPending={loading === event.id}
						isDisabled={loading !== null}
						onClick={() => onPublish(event.id)}
					>
						{loading === event.id
							? t("EventActionButtons.actionPublishing")
							: t("EventActionButtons.actionPublish")}
					</Button>
					<Button
						variant="danger-soft"
						size="sm"
						isIconOnly
						aria-label={`${t("EventActionButtons.actionDeleteEvent")}: ${event.title}`}
						isDisabled={isDeleting}
						onClick={() => onDelete(event)}
					>
						<LuTrash2 className="size-4" aria-hidden="true" />
					</Button>
				</div>
			);
		case "published":
			return (
				<div className="flex items-center gap-2">
					<Button
						variant="ghost-soft"
						className="text-primary"
						size="sm"
						onClick={() => onView(event)}
					>
						{t("EventActionButtons.actionView")}
					</Button>
					<Button
						variant="primary"
						size="sm"
						isPending={loading === event.id}
						isDisabled={loading !== null}
						onClick={() => onUnpublish(event.id)}
					>
						{loading === event.id
							? t("EventActionButtons.actionUnpublishing")
							: t("EventActionButtons.actionUnpublish")}
					</Button>
				</div>
			);
		case "rejected":
			return (
				<div className="flex items-center gap-2">
					<Button
						variant="secondary"
						size="sm"
						onClick={() =>
							navigate(ROUTES.DASHBOARD_EDIT_EVENT.replace(":id", event.id))
						}
					>
						{t("EventActionButtons.actionEdit")}
					</Button>
					<Button
						variant="primary"
						size="sm"
						isPending={loading === event.id}
						isDisabled={loading !== null}
						onClick={() => onSubmit(event.id)}
					>
						{loading === event.id
							? t("EventActionButtons.actionSubmitting")
							: t("EventActionButtons.actionSubmit")}
					</Button>
					<Button
						variant="danger-soft"
						size="sm"
						isIconOnly
						aria-label={`${t("EventActionButtons.actionDeleteEvent")}: ${event.title}`}
						isDisabled={isDeleting}
						onClick={() => onDelete(event)}
					>
						<LuTrash2 className="size-4" aria-hidden="true" />
					</Button>
				</div>
			);
		default:
			return (
				<div className="flex items-center gap-2">
					<Button
						variant="ghost-soft"
						className="text-primary"
						size="sm"
						onClick={() => onView(event)}
					>
						{t("EventActionButtons.actionView")}
					</Button>
				</div>
			);
	}
};
