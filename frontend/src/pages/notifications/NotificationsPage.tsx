import { useState } from "react";
import { useTranslation } from "react-i18next";

import { NotificationItem } from "@/components/notifications";
import { Alert, Button, Chip, ResultsState, Tabs } from "@/components/ui";
import { useNotifications } from "@/hooks";
import { useNotificationList } from "@/hooks/notifications/useNotificationList";
import { getApiErrorMessage } from "@/utils/apiError";

type NotificationTab = "all" | "unread";

export const NotificationsPage = () => {
	const { t } = useTranslation();
	const { unreadCount, actionError, clearActionError, markRead, markAllRead, isConnected } =
		useNotifications();
	const [tab, setTab] = useState<NotificationTab>("all");
	const list = useNotificationList({ unreadOnly: tab === "unread" });

	const rows =
		tab === "unread"
			? list.notifications.filter((notification) => !notification.is_read)
			: list.notifications;
	const error = list.error
		? getApiErrorMessage(list.error, t("NotificationsPage.errorLoad"))
		: null;
	const isEmpty = rows.length === 0;

	const tabs = [
		{ id: "all", label: t("NotificationsPage.tabAll") },
		{
			id: "unread",
			label: (
				<span className="flex items-center gap-2">
					{t("NotificationsPage.tabUnread")}
					{unreadCount > 0 && <Chip size="sm">{unreadCount}</Chip>}
				</span>
			),
		},
	];

	return (
		<section className="mx-auto w-full max-w-3xl px-4 py-10 md:py-16">
			<header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<h1 className="font-display text-2xl font-bold tracking-tight text-default md:text-4xl">
						{t("NotificationsPage.title")}
					</h1>
					<p className="mt-2 text-sm text-secondary md:text-base">
						{t("NotificationsPage.subtitle")}
					</p>
				</div>
				<Button
					variant="secondary"
					size="sm"
					onPress={() => void markAllRead()}
					isDisabled={unreadCount === 0 || list.loading}
					className="self-start sm:self-auto"
				>
					{t("Notifications.markAllRead")}
				</Button>
			</header>

			{actionError && (
				<Alert
					variant="danger"
					title={t("NotificationsPage.actionFailed")}
					onClose={clearActionError}
					className="mb-6"
				>
					{actionError}
				</Alert>
			)}

			<Tabs
				items={tabs}
				selectedKey={tab}
				onSelectionChange={(key) => setTab(key as NotificationTab)}
				className="mb-6"
			/>

			<ResultsState
				loading={list.loading}
				error={isEmpty ? (error ? { message: error } : null) : null}
				isEmpty={isEmpty && !error}
				emptyMessage={
					tab === "unread"
						? unreadCount > 0
							? t("NotificationsPage.emptyUnreadFiltered")
							: t("NotificationsPage.emptyUnread")
						: t("NotificationsPage.emptyAll")
				}
				skeletonCount={5}
				skeletonClassName="h-16"
				layout="list"
				onRetry={() => void list.refresh()}
			>
				<ul className="grid gap-1 rounded-xl border border-default bg-surface-raised p-2">
					{rows.map((notification) => (
						<NotificationItem
							key={notification.id}
							notification={notification}
							onRead={(id) => void markRead(id)}
						/>
					))}
				</ul>
			</ResultsState>

			{error && !isEmpty && <Alert variant="danger" title={error} className="mt-4" />}

			{list.hasMore && (tab === "all" || unreadCount > 0) && (
				<div className="mt-6 flex justify-center">
					<Button
						variant="secondary"
						size="md"
						onPress={() => void list.loadMore()}
						isPending={list.loadingMore}
					>
						{t("NotificationsPage.loadMore")}
					</Button>
				</div>
			)}

			{!isConnected && !list.loading && (
				<p className="mt-6 text-center text-xs text-tertiary">
					{t("Notifications.reconnecting")}
				</p>
			)}
		</section>
	);
};

export default NotificationsPage;
