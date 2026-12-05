import { createElement } from "react";
import { LuLayoutDashboard, LuUsers, LuCalendar, LuFileText, LuActivity } from "react-icons/lu";

import { ROUTES } from "@/constants";
import type { NavItem } from "@/components/layout/dashboard/DashboardLayout";

export const getAdminLinks = (t: (key: string) => string): NavItem[] => [
	{
		to: ROUTES.ADMIN_DASHBOARD,
		label: t("Sidebar.overview"),
		icon: createElement(LuLayoutDashboard, { className: "size-4" }),
	},
	{
		to: ROUTES.ADMIN_USERS,
		label: t("Sidebar.users"),
		icon: createElement(LuUsers, { className: "size-4" }),
	},
	{
		to: ROUTES.ADMIN_EVENTS,
		label: t("Sidebar.events"),
		icon: createElement(LuCalendar, { className: "size-4" }),
	},
	{
		to: ROUTES.ADMIN_ORGANIZER_APPLICATIONS,
		label: t("Sidebar.organizerApplications"),
		icon: createElement(LuFileText, { className: "size-4" }),
	},
	{
		to: ROUTES.SYSTEM_STATUS,
		label: t("Sidebar.systemStatus"),
		icon: createElement(LuActivity, { className: "size-4" }),
	},
];
