import { Link } from "react-router-dom";
import { Button, Avatar } from "@/components/ui";

import type { NavActionItem } from "@/types";

interface NavActionProps {
	item: NavActionItem;
	mobile?: boolean;
	onClick?: () => void;
}

const NavAction = ({ item, mobile = false, onClick }: NavActionProps) => {
	if (item.type === "link" && item.id === "profile") {
		return (
			<Link
				to={item.to}
				onClick={onClick}
				className={`inline-flex items-center rounded-full text-text-secondary transition-colors hover:bg-bg-tertiary ${
					mobile ? "w-full gap-2 p-2 justify-start rounded-md text-base" : "ml-2 p-1"
				}`}
			>
				{/* TODO: Replace hardcoded user name and avatar with authenticated user profile data */}
				<Avatar name="Mohamed Ait Youssef" src="https://i.pravatar.cc/?img=12" size="sm" />
				{mobile && item.label}
			</Link>
		);
	}

	if (item.type === "link") {
		const isPrimary = item.variant === "primary";
		const variantClasses = isPrimary
			? "bg-bg-primary text-text-on-primary hover:bg-bg-primary-hover active:opacity-90"
			: "border-thin border-border-primary text-text-primary hover:bg-bg-primary-subdued active:opacity-90";

		const sizeClasses = mobile ? "h-10 px-4 text-base w-full" : "h-8 px-3 text-sm";

		return (
			<Link
				to={item.to}
				onClick={onClick}
				className={`relative inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors ${variantClasses} ${sizeClasses}`}
			>
				{item.icon && (
					<item.icon className="size-icon-sm" strokeWidth="var(--icon-stroke-width)" />
				)}
				{item.label}
			</Link>
		);
	}

	return (
		<Button
			variant="secondary"
			size="md"
			iconOnly={!mobile}
			onClick={onClick}
			title={item.label}
			className={mobile ? "w-full justify-start" : ""}
		>
			<item.icon
				className={mobile ? "size-icon-sm" : "size-icon-md"}
				strokeWidth="var(--icon-stroke-width)"
			/>
			{mobile && item.label}
		</Button>
	);
};

export default NavAction;
