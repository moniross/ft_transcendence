import { createElement } from "react";
import { ROUTES } from "@/constants";
import type { NavItem } from "@/components/layout/dashboard/DashboardLayout";
import { LuLayoutDashboard, LuCalendarDays, LuCalendarPlus, LuTicket } from "react-icons/lu";

export const getOrganizerLinks = (t: (key: string) => string): NavItem[] => [
	{
		to: ROUTES.DASHBOARD,
		label: t("Sidebar.overview"),
		icon: createElement(LuLayoutDashboard, { className: "size-4" }),
	},
	{
		to: ROUTES.DASHBOARD_MY_EVENTS,
		label: t("Sidebar.myEvents"),
		icon: createElement(LuCalendarDays, { className: "size-4" }),
	},
	{
		to: ROUTES.DASHBOARD_CREATE_EVENT,
		label: t("Sidebar.createEvent"),
		icon: createElement(LuCalendarPlus, { className: "size-4" }),
	},
	{
		to: ROUTES.DASHBOARD_MY_TICKETS,
		label: t("Sidebar.checkIn"),
		icon: createElement(LuTicket, { className: "size-4" }),
	},
];
