import type { UserRole } from "./auth.types.js";

export interface User {
	id: string;
	google_id: string | null;
	email: string;
	hashed_password: string | null;
	display_name: string;
	avatar_url: string | null;
	bio: string | null;
	user_lang: string | null;
	user_role: UserRole;
	refresh_token: string | null;
	is_active: boolean;
	created_at: Date;
	updated_at: Date;
}

export type PublicUser = Pick<User, "id" | "display_name" | "avatar_url" | "bio">;

export type MeUser = Pick<
	User,
	| "id"
	| "email"
	| "display_name"
	| "avatar_url"
	| "bio"
	| "user_lang"
	| "user_role"
	| "created_at"
	| "updated_at"
>;

export interface AuthUserResponse {
	id: string;
	email: string;
	display_name: string;
	is_active: boolean;
	user_role: UserRole;
	avatar_url: string | null;
}
