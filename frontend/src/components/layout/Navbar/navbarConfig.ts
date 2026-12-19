import { ROUTES } from "@/constants";
import type { UserRole } from "@/types";

export interface NavLink {
	id: string;
	label: string;
	ariaLabel: string;
}

const navigationLinks = (t: (key: string) => string): Record<UserRole, NavLink[]> => {
	const home = {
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

	return {
		GUEST: [home],
		USER: [home, myTickets],
		ORGANIZER: [home, dashboard],
		ADMIN: [home, adminDashboard],
	};
};

const mobileNavigationLinks = (t: (key: string) => string): Record<UserRole, NavLink[]> => {
	const home = {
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

	return {
		GUEST: [home],
		USER: [home, myTickets],
		ORGANIZER: [home, dashboard],
		ADMIN: [home, adminDashboard],
	};
};

export { mobileNavigationLinks, navigationLinks };
