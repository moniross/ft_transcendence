import type { IconType } from "react-icons";

type NavActionItem = {
	label: string;
	variant?: "primary" | "secondary";
} & (
	| {
			type: "link";
			to: string;
			id?: string;
			icon?: IconType;
	  }
	| {
			type: "action";
			id: string;
			icon: IconType;
			to?: never;
	  }
);

interface NavLinkItem {
	label: string;
	to: string;
}

interface FooterColumn {
	title: string;
	links: NavLinkItem[];
}

interface SocialLink {
	label: string;
	href: string;
	icon: IconType;
}

export type { NavLinkItem, NavActionItem, FooterColumn, SocialLink };
