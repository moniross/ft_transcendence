import { useTranslation } from "react-i18next";
import { LuPlus } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import { Alert, Button } from "@/components/ui";
import { DashboardStats } from "@/components/layout/dashboard/DashboardStats";
import { NeedsAttentionSection } from "@/components/layout/dashboard/NeedsAttentionSection";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { PublishedEventsSection } from "@/components/layout/dashboard/PublishedEventsSection";
import { ROUTES } from "@/constants";
import { useOrganizerEvents } from "@/hooks/events/useOrganizerEvents";

export const Dashboard = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const {
		events,
		resultsStatus,
		loading,
		error,
		actionError,
		clearActionError,
		handleSubmit,
		handlePublish,
	} = useOrganizerEvents();

	return (
		<div className="flex flex-col gap-4">
			<PageHeader title={t("Dashboard.title")} subtitle={t("Dashboard.subtitle")}>
				<Button
					variant="secondary"
					size="md"
					onClick={() => navigate(ROUTES.DASHBOARD_MY_EVENTS)}
				>
					{t("Dashboard.viewMyEvents")}
				</Button>
				<Button
					variant="primary"
					size="md"
					onClick={() => navigate(ROUTES.DASHBOARD_CREATE_EVENT)}
				>
					<LuPlus className="size-4" />
					{t("PageHeader.createButton")}
				</Button>
			</PageHeader>

			{actionError && (
				<Alert
					variant="danger"
					title={t("Dashboard.errorActionFailed")}
					onClose={clearActionError}
					className="mb-6"
				>
					{actionError}
				</Alert>
			)}

			<DashboardStats events={events} resultsStatus={resultsStatus} />

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div className="lg:col-span-7">
					<NeedsAttentionSection
						events={events}
						resultsStatus={resultsStatus}
						errorMessage={error}
						loadingId={loading}
						onSubmit={handleSubmit}
						onPublish={handlePublish}
					/>
				</div>

				<div className="lg:col-span-5">
					<PublishedEventsSection
						events={events}
						resultsStatus={resultsStatus}
						errorMessage={error}
					/>
				</div>
			</div>
		</div>
	);
};

export default Dashboard;
