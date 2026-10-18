import type { JwtPayload } from "jsonwebtoken";

export type UserRole = "USER" | "ORGANIZER" | "ADMIN";

export interface AccessTokenPayload extends JwtPayload {
	id: string;
	role: UserRole;
}

export interface RefreshTokenPayload extends JwtPayload {
	id: string;
}
