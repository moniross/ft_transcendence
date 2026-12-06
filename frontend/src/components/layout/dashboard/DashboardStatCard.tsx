import { Card, Skeleton } from "@heroui/react";
import type { IconType } from "react-icons";
import { Link } from "react-router-dom";

export interface DashboardStatCardProps {
	label: string;
	value: string | number;
	icon: IconType;
	iconClass: string;
	description?: string;
	isLoading?: boolean;
	isError?: boolean;
	to?: string;
}

export const DashboardStatCard = ({
	label,
	value,
	icon: Icon,
	iconClass,
	description,
	isLoading = false,
	isError = false,
	to,
}: DashboardStatCardProps) => {
	const card = (
		<Card
			className={`h-full min-w-0 rounded-xl border-thin border-default bg-surface-raised p-5 text-start shadow-raised ${to ? "transition-colors hover:bg-surface-raised-hovered" : ""}`}
		>
			<Card.Header className="flex-row items-center justify-between gap-3 p-0">
				<Card.Title className="min-w-0 wrap-break-word text-sm font-medium text-secondary">
					{label}
				</Card.Title>
				<span
					className={`flex size-11 shrink-0 items-center justify-center rounded-md ${iconClass}`}
				>
					<Icon className="size-6" />
				</span>
			</Card.Header>
			<Card.Content className="p-0 pt-4">
				{isLoading ? (
					<Skeleton className="h-9 w-20 rounded-md bg-surface-sunken" />
				) : (
					<p className="wrap-break-word font-display text-3xl font-bold tracking-tight tabular-nums text-default">
						{value}
					</p>
				)}
				{description && (
					<p className={`mt-1 text-xs ${isError ? "text-danger" : "text-tertiary"}`}>
						{description}
					</p>
				)}
			</Card.Content>
		</Card>
	);

	return to ? (
		<Link to={to} className="block h-full min-w-0 rounded-xl">
			{card}
		</Link>
	) : (
		card
	);
};
