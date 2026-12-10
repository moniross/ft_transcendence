import { useState } from "react";
import { Tabs } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuPlus } from "react-icons/lu";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { Pagination, Alert, Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useEventSelection } from "@/hooks/events/useEventSelection";
import { useOrganizerEvents } from "@/hooks/events/useOrganizerEvents";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { DataToolbar, type SortOption } from "@/components/layout/dashboard/events/DataToolbar";
import { DeleteModal } from "@/components/layout/dashboard/events/DeleteModal";
import { DataTable } from "@/components/layout/dashboard/events/DataTable";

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
		clearActionError,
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
	const {
		selectedEvent: eventToView,
		isOpen: isDetailsOpen,
		openEvent,
		onOpenChange: handleDetailsOpenChange,
	} = useEventSelection(events);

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

	const totalPages = Math.ceil(filteredEvents.length / limit);
	const effectivePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;

	const paginatedEvents = sortedEvents.slice((effectivePage - 1) * limit, effectivePage * limit);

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
					<LuPlus className="size-4" />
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
					onClose={clearActionError}
					className="mb-6"
				>
					{actionError}
				</Alert>
			)}

			<Tabs
				selectedKey={activeTab}
				onSelectionChange={(key) => {
					setActiveTab(String(key));
					setCurrentPage(1);
				}}
				variant="secondary"
				className="mb-8 min-w-0 max-w-full"
			>
				<Tabs.ListContainer>
					<Tabs.List aria-label={t("MyEvents.statusFilter")}>
						{statusTabs.map(({ id, label }) => (
							<Tabs.Tab key={id} id={id} className="min-w-max whitespace-nowrap">
								{label}
								<Tabs.Indicator />
							</Tabs.Tab>
						))}
					</Tabs.List>
				</Tabs.ListContainer>
			</Tabs>

			<DataTable
				events={paginatedEvents}
				resultsStatus={resultsStatus}
				totalFilteredCount={filteredEvents.length}
				skeletonCount={limit}
				loading={loading}
				isDeleting={isDeleting}
				onView={(event) => {
					openEvent(event.id);
				}}
				onSubmit={handleSubmit}
				onPublish={handlePublish}
				onUnpublish={handleUnpublish}
				onDelete={setEventToDelete}
			/>

			<Pagination
				page={effectivePage}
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

			{eventToView && (
				<EventDetailsModal
					event={eventToView}
					isOpen={isDetailsOpen}
					onOpenChange={handleDetailsOpenChange}
				/>
			)}
		</>
	);
};

export default MyEvents;
