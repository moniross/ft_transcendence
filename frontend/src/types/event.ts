interface Event {
	id: string;
	title: string;
	event_desc: string | null;
	cover_image: string | null;
	event_date: string;
	event_location: string | null;
	price: string;
	is_published: boolean;
	categorie_name: string | null;
	organizer_name: string;
	organizer_avatar: string | null;
	organizer_email: string;
}

export type { Event };
