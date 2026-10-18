import { FaTwitter, FaInstagram } from "react-icons/fa";
import { ROUTES } from "@/constants";

import type { UserRole, FooterColumn, SocialLink } from "@/types";

const footerGridColumns: Record<UserRole, string> = {
	guest: "sm:grid-cols-4",
	user: "sm:grid-cols-5",
	organizer: "sm:grid-cols-6",
	admin: "sm:grid-cols-6",
};

const footerColumns: Record<UserRole, FooterColumn[]> = {
	guest: [
		{
			title: "Platform",
			links: [
				{ label: "Discover Events", to: ROUTES.HOME },
				{ label: "Sign up", to: ROUTES.SIGNUP },
				{ label: "Log in", to: ROUTES.LOGIN },
			],
		},
		{
			title: "Support",
			links: [
				{ label: "Help Center", to: ROUTES.HELP },
				{ label: "Contact", to: ROUTES.CONTACT },
			],
		},
	],

	user: [
		{
			title: "Platform",
			links: [
				{ label: "Discover Events", to: ROUTES.HOME },
				{ label: "Become an Organizer", to: ROUTES.BECOME_ORGANIZER },
			],
		},
		{
			title: "Account",
			links: [
				{ label: "My Tickets", to: ROUTES.MY_TICKETS },
				{ label: "Profile", to: ROUTES.PROFILE },
			],
		},
		{
			title: "Support",
			links: [
				{ label: "Help Center", to: ROUTES.HELP },
				{ label: "Contact", to: ROUTES.CONTACT },
			],
		},
	],

	organizer: [
		{
			title: "Platform",
			links: [{ label: "Discover Events", to: ROUTES.HOME }],
		},
		{
			title: "Organizer",
			links: [
				{ label: "Dashboard", to: ROUTES.DASHBOARD },
				{ label: "Create Event", to: ROUTES.CREATE_EVENT },
			],
		},
		{
			title: "Account",
			links: [{ label: "Profile", to: ROUTES.PROFILE }],
		},
		{
			title: "Support",
			links: [
				{ label: "Help Center", to: ROUTES.HELP },
				{ label: "Contact", to: ROUTES.CONTACT },
			],
		},
	],

	admin: [
		{
			title: "Platform",
			links: [{ label: "Discover Events", to: ROUTES.HOME }],
		},
		{
			title: "Administration",
			links: [
				{
					label: "Admin Dashboard",
					to: ROUTES.ADMIN_DASHBOARD,
				},
			],
		},
		{
			title: "Account",
			links: [{ label: "Profile", to: ROUTES.PROFILE }],
		},
		{
			title: "Support",
			links: [
				{ label: "Help Center", to: ROUTES.HELP },
				{ label: "Contact", to: ROUTES.CONTACT },
			],
		},
	],
};

const socialLinks: SocialLink[] = [
	{
		label: "Twitter",
		href: "https://twitter.com",
		icon: FaTwitter,
	},
	{
		label: "Instagram",
		href: "https://instagram.com",
		icon: FaInstagram,
	},
];

export { footerColumns, socialLinks, footerGridColumns };
