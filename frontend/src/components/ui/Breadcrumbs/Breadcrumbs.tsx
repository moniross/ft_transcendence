import type { ReactNode } from "react";
import {
	Breadcrumbs as HeroBreadcrumbs,
	type BreadcrumbsProps as HeroBreadcrumbsProps,
} from "@heroui/react";
import { LuChevronRight } from "react-icons/lu";

import { type BreadcrumbsStyleProps, breadcrumbsStyles } from "./breadcrumbsStyles";

export interface BreadcrumbItem {
	id: string;
	label: ReactNode;
	onClick?: () => void;
}

export interface BreadcrumbsProps
	extends
		Omit<
			HeroBreadcrumbsProps,
			keyof BreadcrumbsStyleProps | "children" | "items" | "className"
		>,
		BreadcrumbsStyleProps {
	items: BreadcrumbItem[];
	allowLastClick?: boolean;
	className?: string;
}

export const Breadcrumbs = ({
	items,
	variant,
	separator,
	allowLastClick = false,
	className,
	...props
}: BreadcrumbsProps) => {
	const styles = breadcrumbsStyles({ variant });

	return (
		<HeroBreadcrumbs
			{...props}
			className={styles.base({ className })}
			separator={
				<span>
					<span className={styles.separator()}>
						{separator ?? <LuChevronRight className="size-full rtl:rotate-180" />}
					</span>
				</span>
			}
		>
			{items.map((item, index) => (
				<HeroBreadcrumbs.Item
					key={item.id}
					onClick={!allowLastClick && index === items.length - 1 ? undefined : item.onClick}
					className={styles.item()}
				>
					{item.label}
				</HeroBreadcrumbs.Item>
			))}
		</HeroBreadcrumbs>
	);
};

export default Breadcrumbs;
