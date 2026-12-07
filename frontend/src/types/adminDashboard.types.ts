import type { EventStatus } from "./event.types";

export type DashboardRange = "7d" | "30d" | "90d";

export interface DashboardOverview {
	totalUsers: number;
	totalEvents: number;
	pendingEvents: number;
	tickets: {
		totalValidReservations: number;
		availableTickets: number;
		unlimitedEvents: number;
		checkedInTickets: number;
		cancelledTickets: number;
	};
}

export interface DailyActivity {
	date: string;
	count: number;
}

export interface RecentAdminEvent {
	id: string;
	title: string;
	status: EventStatus;
	startDate: string;
	coverPath: string | null;
	ticketCount: number;
}

export interface AdminDashboardData {
	overview: DashboardOverview;
	platformActivity?: { range: DashboardRange; daily: DailyActivity[] };
	recentEvents?: RecentAdminEvent[];
}

export interface AdminDashboardResponse {
	status: "success";
	data: AdminDashboardData;
}
