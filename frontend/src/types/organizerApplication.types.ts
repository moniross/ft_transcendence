export type OrganizerApplicationStatusType = "pending" | "approved" | "rejected";

export interface OrganizerApplication {
	id: string;
	user_id: string;
	reason: string;
	document_path: string;
	status: OrganizerApplicationStatusType;
	submitted_at: string;
	updated_at: string;
}

export interface AdminOrganizerApplication extends OrganizerApplication {
	users: {
		id: string;
		display_name: string;
		email: string;
		avatar_path: string | null;
		user_role: "USER" | "ORGANIZER" | "ADMIN";
	};
}
