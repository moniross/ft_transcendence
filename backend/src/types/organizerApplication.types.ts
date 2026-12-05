import type { organizer_application_status } from "@prisma/client";

export type OrganizerApplicationResponse = {
	id: string;
	user_id: string;
	reason: string;
	document_path: string;
	status: organizer_application_status;
	submitted_at: Date;
	updated_at: Date;
};
