export const ROUTES = {
	HOME: "/",
	PROFILE: "/profile",
	MY_TICKETS: "/my-tickets",
	DASHBOARD: "/dashboard",
	ADMIN_DASHBOARD: "/admin-dashboard",
	LOGIN: "/login",
	SIGNUP: "/signup",
	CREATE_EVENT: "/create-event",
	HELP: "/help",
	CONTACT: "/contact",
	BECOME_ORGANIZER: "/become-organizer",
	EVENT_DETAILS: "/events/:id",
	DESIGN_SYSTEM: "/design-system",
	ERROR: "*",
} as const;

export default ROUTES;
