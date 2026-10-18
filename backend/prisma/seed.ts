import { prisma } from "../src/config/prisma.js";

import bcrypt from "bcrypt";

async function main() {
	console.log("Starting database seeding...");

	const password = process.env.SEED_PASSWORD;

	if (!password) {
		throw new Error("SEED_PASSWORD environment variable is not defined!");
	}
	const saltRounds = 10;
	const hashedPassword = await bcrypt.hash(password, saltRounds);

	// 1. Seed Users
	const users = [
		{
			email: "admin@email.com",
			hashed_password: hashedPassword,
			display_name: "admin_name",
			avatar_url: "https://api.dicebear.com/7.x/bottts/svg?seed=admin",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "ADMIN" as const,
		},
		{
			email: "organizer@email.com",
			hashed_password: hashedPassword,
			display_name: "organizer_name",
			avatar_url: "https://api.dicebear.com/7.x/bottts/svg?seed=organizer",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "ORGANIZER" as const,
		},
		{
			email: "organizer2@email.com",
			hashed_password: hashedPassword,
			display_name: "organizer2",
			avatar_url: "https://api.dicebear.com/7.x/bottts/svg?seed=organizer2",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "ORGANIZER" as const,
		},
		{
			email: "user@email.com",
			hashed_password: hashedPassword,
			display_name: "user",
			avatar_url: "https://api.dicebear.com/7.x/bottts/svg?seed=user",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER" as const,
		},
		{
			email: "user2@email.com",
			hashed_password: hashedPassword,
			display_name: "user2",
			avatar_url: "https://api.dicebear.com/7.x/bottts/svg?seed=user2",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER" as const,
		},
	];

	for (const user of users) {
		await prisma.users.upsert({
			where: { email: user.email },
			update: user,
			create: user,
		});
	}
	console.log(`Seeded ${users.length} users`);

	// 2. Seed Categories
	const categories = [
		{
			categorie_name: "Tech & Coding",
			categorie_desc: "Workshops, hackathons, and software engineering meetups.",
		},
		{
			categorie_name: "Gaming & Esports",
			categorie_desc: "Competitive tournaments, retro gaming, and casual LAN parties.",
		},
	];

	for (const category of categories) {
		await prisma.categories.upsert({
			where: { categorie_name: category.categorie_name },
			update: category,
			create: category,
		});
	}
	console.log(`Seeded ${categories.length} categories`);

	// 3. Lookup IDs for Foreign Keys
	const organizer = await prisma.users.findUnique({ where: { email: "organizer@email.com" } });
	const organizer2 = await prisma.users.findUnique({ where: { email: "organizer2@email.com" } });
	const techCategory = await prisma.categories.findUnique({
		where: { categorie_name: "Tech & Coding" },
	});
	const gamingCategory = await prisma.categories.findUnique({
		where: { categorie_name: "Gaming & Esports" },
	});

	if (!organizer || !organizer2 || !techCategory || !gamingCategory) {
		throw new Error("organizers or categories not found for event seeding");
	}

	// 4. Seed Events
	const events = [
		{
			title: "1337 Hackathon",
			event_desc: "A 48-hour challenge building web platform",
			cover_image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d",
			event_date: new Date("2026-09-15T10:00:00Z"),
			event_location: "1337 Khouribga - Lab Room",
			event_capacity: 50,
			price: 0.0,
			is_published: true,
			event_status: "published" as const,
			organizer_id: organizer.id,
			category_id: techCategory.id,
		},
		{
			title: "Ping Pong Championship 2026",
			event_desc:
				"Annual single-elimination table tennis tournament with prizes for top 3 finalists.",
			cover_image: "https://images.unsplash.com/photo-1534158914592-062992fbe900",
			event_date: new Date("2026-12-20T18:00:00Z"),
			event_location: "1337 Khouribga - Sports Area in Dorms",
			event_capacity: 32,
			price: 5.0,
			is_published: true,
			event_status: "published" as const,
			organizer_id: organizer2.id,
			category_id: gamingCategory.id,
		},
		{
			title: "Open Source Day 2026",
			event_desc:
				"A community day celebrating open source contributions, with live demos and mentoring sessions.",
			cover_image: "https://images.unsplash.com/photo-1556761175-4b46a572b786",
			event_date: new Date("2026-12-01T09:00:00Z"),
			event_location: "1337 Khouribga - Main Hall",
			event_capacity: 100,
			price: 0.0,
			is_published: true,
			event_status: "published" as const,
			organizer_id: organizer2.id,
			category_id: techCategory.id,
		},
	];

	for (const event of events) {
		const existing = await prisma.events.findFirst({
			where: { title: event.title },
		});
		if (!existing) {
			await prisma.events.create({ data: event });
		}
	}
	console.log(`Seeded ${events.length} events`);

	console.log("Seeding completed successfully!");
}

try {
	await main();
} catch (err) {
	console.error("Seeding error:", err);
	process.exit(1);
} finally {
	await prisma.$disconnect();
}
