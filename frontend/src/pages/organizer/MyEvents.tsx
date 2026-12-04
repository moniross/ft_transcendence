import { useState } from "react";
import { Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuPlus } from "react-icons/lu";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { Tabs, Pagination, Alert, Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useOrganizerEvents } from "@/hooks/events/useOrganizerEvents";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { DataToolbar, type SortOption } from "@/components/layout/dashboard/events/DataToolbar";
import { DeleteModal } from "@/components/layout/dashboard/events/DeleteModal";
import { DataTable } from "@/components/layout/dashboard/events/DataTable";
import type { OrganizerEvent } from "@/types";

const VALID_STATUS_TABS = new Set([
	"all",
	"draft",
	"pending",
	"approved",
	"published",
	"rejected",
	"suspended",
	"completed",
]);

export const MyEvents = () => {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const limit = 10;
	const [searchQuery, setSearchQuery] = useState("");
	const {
		events,
		resultsStatus,
		loading,
		actionError,
		setActionError,
		eventToDelete,
		setEventToDelete,
		isDeleting,
		handleSubmit,
		handlePublish,
		handleUnpublish,
		handleDelete,
	} = useOrganizerEvents();
	const [activeTab, setActiveTab] = useState(() => {
		const statusParam = searchParams.get("status");
		return statusParam && VALID_STATUS_TABS.has(statusParam) ? statusParam : "all";
	});
	const [currentPage, setCurrentPage] = useState(1);
	const [sortBy, setSortBy] = useState<SortOption>("newest");
	const [eventToView, setEventToView] = useState<OrganizerEvent | null>(null);
	const [isDetailsOpen, setIsDetailsOpen] = useState(false);

	const filteredEvents = events.filter((event) => {
		const matchTab = activeTab === "all" || event.event_status === activeTab;
		const matchSearch =
			searchQuery === "" ||
			event.title.toLowerCase().includes(searchQuery.trim().toLowerCase());
		return matchTab && matchSearch;
	});

	const sortedEvents = filteredEvents.toSorted((a, b) => {
		if (sortBy === "date") {
			return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
		}
		return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
	});

	const paginatedEvents = sortedEvents.slice((currentPage - 1) * limit, currentPage * limit);
	const totalPages = Math.ceil(filteredEvents.length / limit);

	const statusTabs = [
		{ id: "all", label: t("MyEvents.tabAll") },
		{ id: "draft", label: t("MyEvents.tabDraft") },
		{ id: "pending", label: t("MyEvents.tabPending") },
		{ id: "approved", label: t("MyEvents.tabApproved") },
		{ id: "published", label: t("MyEvents.tabPublished") },
		{ id: "rejected", label: t("MyEvents.tabRejected") },
		{ id: "suspended", label: t("MyEvents.tabSuspended") },
		{ id: "completed", label: t("MyEvents.tabCompleted") },
	];

	return (
		<>
			<PageHeader title={t("PageHeader.title")} subtitle={t("PageHeader.subtitle")}>
				<Button
					variant="primary"
					size="md"
					onClick={() => navigate(ROUTES.DASHBOARD_CREATE_EVENT)}
				>
					<LuPlus className="size-4" aria-hidden="true" />
					{t("PageHeader.createButton")}
				</Button>
			</PageHeader>

			<DataToolbar
				searchQuery={searchQuery}
				onSearchChange={(value) => {
					setSearchQuery(value);
					setCurrentPage(1);
				}}
				sortBy={sortBy}
				onSortChange={(value) => {
					setSortBy(value);
					setCurrentPage(1);
				}}
			/>

			{actionError && (
				<Alert
					variant="danger"
					title={t("MyEvents.errorActionFailed")}
					onClose={() => setActionError(null)}
					className="mb-6"
				>
					{actionError}
				</Alert>
			)}

			<Tabs
				items={statusTabs}
				selectedKey={activeTab}
				onSelectionChange={(key) => {
					setActiveTab(String(key));
					setCurrentPage(1);
				}}
				variant="default"
				className="mb-8 md:max-w-160"
			/>

			<DataTable
				events={paginatedEvents}
				resultsStatus={resultsStatus}
				totalFilteredCount={filteredEvents.length}
				skeletonCount={limit}
				loading={loading}
				isDeleting={isDeleting}
				onView={(event) => {
					setEventToView(event);
					setIsDetailsOpen(true);
				}}
				onSubmit={handleSubmit}
				onPublish={handlePublish}
				onUnpublish={handleUnpublish}
				onDelete={setEventToDelete}
			/>

			<Pagination
				page={currentPage}
				totalPages={totalPages}
				onPageChange={setCurrentPage}
				size="md"
				radius="md"
				variant="primary"
				className="mt-10 mx-auto"
			/>

			<DeleteModal
				event={eventToDelete}
				isDeleting={isDeleting}
				onClose={() => setEventToDelete(null)}
				onConfirm={(id) => {
					handleDelete(id);
					setCurrentPage(1);
				}}
			/>

			<Modal isOpen={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
				{eventToView && <EventDetailsModal event={eventToView} />}
			</Modal>
		</>
	);
};

export default MyEvents;
