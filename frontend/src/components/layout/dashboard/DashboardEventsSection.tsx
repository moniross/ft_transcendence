import type { ReactNode } from "react";
import { Card, Separator } from "@heroui/react";
import { LuArrowRight } from "react-icons/lu";

import { Button, ResultsState } from "@/components/ui";
import type { ResultTypes } from "@/components/layout/dashboard/events/DataTable";

export interface DashboardEventsSectionProps {
	title: string;
	subtitle: string;
	viewAllLabel: string;
	onViewAll: () => void;
	resultsStatus: ResultTypes;
	errorMessage: string;
	isEmpty: boolean;
	emptyMessage: string;
	children: ReactNode;
}

export const DashboardEventsSection = ({
	title,
	subtitle,
	viewAllLabel,
	onViewAll,
	resultsStatus,
	errorMessage,
	isEmpty,
	emptyMessage,
	children,
}: DashboardEventsSectionProps) => {
	return (
		<Card className="rounded-xl border-thin border-default bg-surface-raised p-5 shadow-sm">
			<Card.Header className="flex items-center justify-between gap-3 p-0">
				<div>
					<Card.Title className="font-display text-lg font-bold text-default">
						{title}
					</Card.Title>
					<Card.Description className="mt-0.5 text-xs text-secondary">
						{subtitle}
					</Card.Description>
				</div>

				<Button variant="ghost-soft" size="sm" className="text-primary" onClick={onViewAll}>
					<span>{viewAllLabel}</span>
					<LuArrowRight className="size-4 rtl:rotate-180" />
				</Button>
			</Card.Header>

			<Separator className="my-4" />

			<Card.Content className="p-0">
				<ResultsState
					loading={resultsStatus === "loading"}
					error={resultsStatus === "error" ? { message: errorMessage } : null}
					isEmpty={isEmpty}
					emptyMessage={emptyMessage}
					layout="list"
					skeletonCount={3}
					skeletonClassName="h-20 min-w-full bg-surface-sunken"
				>
					<div className="flex flex-col divide-y divide-default">{children}</div>
				</ResultsState>
			</Card.Content>
		</Card>
	);
};

export default DashboardEventsSection;
