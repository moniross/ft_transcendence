import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import { Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { EventForm } from "@/components/events/EventForm";
import { OrganizerTips } from "@/components/layout/dashboard/OrganizerTips";

export const CreateEvent = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<div className="pb-16">
			<PageHeader
				badge={t("CreateEvent.workspaceBadge")}
				title={t("CreateEvent.title")}
				subtitle={t("CreateEvent.subtitle")}
				action={
					<Button
						variant="outline"
						size="md"
						onClick={() => navigate(ROUTES.DASHBOARD_MY_EVENTS)}
					>
						<LuArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
						{t("CreateEvent.backToEvents")}
					</Button>
				}
			/>

			<div className="flex flex-col lg:flex-row gap-8">
				<div className="w-full lg:flex-1">
					<EventForm />
				</div>

				<div className="w-full lg:w-80 xl:w-96 lg:sticky lg:top-20">
					<OrganizerTips />
				</div>
			</div>
		</div>
	);
};

export default CreateEvent;
