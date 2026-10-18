import { LuBell, LuLogIn, LuPlus, LuSearch, LuUserPlus } from "react-icons/lu";

import type { UserRole, NavLinkItem, NavActionItem } from "@/types";

import { ROUTES } from "@/constants";

const navigationLinks: Record<UserRole, NavLinkItem[]> = {
	guest: [{ label: "Discover", to: ROUTES.HOME }],

	user: [
		{ label: "Discover", to: ROUTES.HOME },
		{ label: "My Tickets", to: ROUTES.MY_TICKETS },
	],

	organizer: [
		{ label: "Discover", to: ROUTES.HOME },
		{ label: "My Tickets", to: ROUTES.MY_TICKETS },
		{ label: "Dashboard", to: ROUTES.DASHBOARD },
	],

	admin: [
		{ label: "Discover", to: ROUTES.HOME },
		{ label: "My Tickets", to: ROUTES.MY_TICKETS },
		{ label: "Admin Dashboard", to: ROUTES.ADMIN_DASHBOARD },
	],
};

const navigationActions: Record<UserRole, NavActionItem[]> = {
	guest: [
		{ type: "action", id: "search", icon: LuSearch, label: "Search" },
		{ type: "link", label: "Log in", to: ROUTES.LOGIN, icon: LuLogIn },
		{
			type: "link",
			label: "Sign up",
			to: ROUTES.SIGNUP,
			icon: LuUserPlus,
			variant: "primary",
		},
	],

	user: [
		{ type: "action", id: "search", icon: LuSearch, label: "Search" },
		{
			type: "action",
			id: "notifications",
			icon: LuBell,
			label: "Notifications",
		},
		{
			type: "link",
			id: "profile",
			label: "Profile",
			to: ROUTES.PROFILE,
			variant: "primary",
		},
	],

	organizer: [
		{ type: "action", id: "search", icon: LuSearch, label: "Search" },
		{ type: "action", id: "create", icon: LuPlus, label: "Create event" },
		{
			type: "action",
			id: "notifications",
			icon: LuBell,
			label: "Notifications",
		},
		{
			type: "link",
			id: "profile",
			label: "Profile",
			to: ROUTES.PROFILE,
			variant: "primary",
		},
	],

	admin: [
		{ type: "action", id: "search", icon: LuSearch, label: "Search" },
		{ type: "action", id: "create", icon: LuPlus, label: "Create event" },
		{
			type: "action",
			id: "notifications",
			icon: LuBell,
			label: "Notifications",
		},
		{
			type: "link",
			id: "profile",
			label: "Profile",
			to: ROUTES.PROFILE,
			variant: "primary",
		},
	],
};

export { navigationLinks, navigationActions };
