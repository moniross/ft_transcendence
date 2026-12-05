import type { event_status_enum } from "@prisma/client";

export type ranges = "7d" | "30d" | "90d";

export interface TicketStats {
	totalValidReservations: number;
	availableTickets: number;
	unlimitedEvents: number;
	checkedInTickets: number;
	cancelledTickets: number;
}

export interface DashboardOverview {
	totalUsers: number;
	totalEvents: number;
	pendingEvents: number;
	tickets: TicketStats;
}

export interface DailyActivity {
	date: string;
	count: number;
}

export interface RecentEvent {
	id: string;
	title: string;
	status: event_status_enum;
	startDate: string;
	coverPath: string | null;
	ticketCount: number;
}

export interface DashboardData {
	overview: DashboardOverview;
	platformActivity?: {
		range: ranges;
		daily: DailyActivity[];
	};
	recentEvents?: RecentEvent[];
}
