import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { paginate, pagination } from "prisma-extension-pagination";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({
	connectionString,
	connectionTimeoutMillis: 3000,
	query_timeout: 5000,
});

type PaginatedPrismaClient = PrismaClient & {
	events: PrismaClient["events"] & { paginate: typeof paginate };
	tickets: PrismaClient["tickets"] & { paginate: typeof paginate };
	notifications: PrismaClient["notifications"] & { paginate: typeof paginate };
	users: PrismaClient["users"] & { paginate: typeof paginate };
};

const prisma = new PrismaClient({ adapter }).$extends(
	pagination(),
) as unknown as PaginatedPrismaClient;

export { prisma };
