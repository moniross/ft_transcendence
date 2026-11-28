import type { TabItem } from "@/components/ui";
import { ROUTES } from "@/constants";
import type { UserRole } from "@/types";

const navigationLinks = (t: (key: string) => string): Record<UserRole, TabItem[]> => {
	const discover = {
		id: ROUTES.HOME,
		label: t("Navbar.discover"),
		ariaLabel: t("Navbar.discover"),
	};
	const myTickets = {
		id: ROUTES.MY_TICKETS,
		label: t("Navbar.myTickets"),
		ariaLabel: t("Navbar.myTickets"),
	};
	const dashboard = {
		id: ROUTES.DASHBOARD,
		label: t("Navbar.dashboard"),
		ariaLabel: t("Navbar.dashboard"),
	};
	const adminDashboard = {
		id: ROUTES.ADMIN_DASHBOARD,
		label: t("Navbar.dashboard"),
		ariaLabel: t("Navbar.adminDashboard"),
	};

	const systemStatus = {
		id: ROUTES.SYSTEM_STATUS,
		label: t("Navbar.systemStatus"),
		ariaLabel: t("Navbar.systemStatus"),
	};

	return {
		GUEST: [discover],
		USER: [discover, myTickets],
		ORGANIZER: [discover, dashboard],
		ADMIN: [discover, adminDashboard, systemStatus],
	};
};

export { navigationLinks };
