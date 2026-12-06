import { Popover } from "@heroui/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuBell } from "react-icons/lu";

import { Button } from "@/components/ui";
import { useNotifications } from "@/hooks";

import { NotificationPanel } from "./NotificationPanel";

export const NotificationBell = () => {
	const { t } = useTranslation();
	const { unreadCount } = useNotifications();
	const [isOpen, setIsOpen] = useState(false);
	const label =
		unreadCount > 0
			? t("Notifications.bellLabel", { count: unreadCount })
			: t("Notifications.title");

	return (
		<Popover isOpen={isOpen} onOpenChange={setIsOpen}>
			<Button variant="ghost-soft" isIconOnly aria-label={label} className="relative">
				<LuBell size={18} />
				{unreadCount > 0 && (
					<span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] leading-4 text-on-bold rtl:-left-1 rtl:right-auto">
						{unreadCount > 99 ? "99+" : unreadCount}
					</span>
				)}
			</Button>
			<Popover.Content
				placement="bottom end"
				className="w-72 max-w-[calc(100vw-2rem)] rounded-lg bg-surface-raised p-0 sm:w-88"
			>
				<Popover.Dialog aria-label={t("Notifications.title")} className="p-0">
					<NotificationPanel onNavigate={() => setIsOpen(false)} />
				</Popover.Dialog>
			</Popover.Content>
		</Popover>
	);
};
