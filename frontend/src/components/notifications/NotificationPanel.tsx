import { useTranslation } from "react-i18next";
import { LuArrowRight } from "react-icons/lu";
import { Link } from "react-router-dom";

import { Alert, Button, Chip, ResultsState } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useNotifications } from "@/hooks";

import { NotificationItem } from "./NotificationItem";

const PANEL_LIMIT = 8;

interface NotificationPanelProps {
	onNavigate?: () => void;
}

export const NotificationPanel = ({ onNavigate }: NotificationPanelProps) => {
	const { t } = useTranslation();
	const {
		notifications,
		unreadCount,
		loading,
		error,
		refresh,
		isConnected,
		markRead,
		markAllRead,
	} = useNotifications();
	const visibleNotifications = notifications.slice(0, PANEL_LIMIT);
	const isEmpty = visibleNotifications.length === 0;

	return (
		<div className="w-full">
			<div className="flex items-center gap-2 border-b border-default px-4 py-3">
				<h2 className="flex-1 font-semibold text-default">{t("Notifications.title")}</h2>
				{unreadCount > 0 && <Chip size="sm">{unreadCount}</Chip>}
				<Button
					size="sm"
					variant="ghost"
					onPress={() => void markAllRead()}
					isDisabled={unreadCount === 0 || loading}
				>
					{t("Notifications.markAllRead")}
				</Button>
			</div>

			<div className="max-h-72 overflow-y-auto p-2 sm:max-h-96">
				{error && !isEmpty && <Alert variant="danger" title={error} className="mb-2" />}
				<ResultsState
					loading={loading}
					error={isEmpty ? (error ? { message: error } : null) : null}
					isEmpty={isEmpty && !error}
					emptyMessage={t("Notifications.empty")}
					skeletonCount={3}
					skeletonClassName="h-16"
					layout="list"
					onRetry={refresh}
				>
					<ul className="grid gap-1">
						{visibleNotifications.map((notification) => (
							<NotificationItem
								key={notification.id}
								notification={notification}
								onRead={(id) => void markRead(id)}
							/>
						))}
					</ul>
				</ResultsState>
			</div>

			{!isConnected && !loading && (
				<p className="border-t border-default px-4 py-2 text-xs text-tertiary">
					{t("Notifications.reconnecting")}
				</p>
			)}

			<Link
				to={ROUTES.NOTIFICATIONS}
				onClick={onNavigate}
				className="flex items-center justify-center gap-1.5 border-t border-default px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-surface-hovered"
			>
				{t("Notifications.viewAll")}
				<LuArrowRight size={14} className="rtl:rotate-180" />
			</Link>
		</div>
	);
};
