import { createHash, randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";

import { prisma } from "../src/config/prisma.js";

async function main() {
	console.log("Starting database seeding...");
	const password = process.env.SEED_PASSWORD;
	if (!password) {
		throw new Error("SEED_PASSWORD environment variable is not defined!");
	}
	const hashedPassword = await bcrypt.hash(password, 10);

	// 1. Seed Users
	const users: Prisma.usersCreateInput[] = [
		{
			email: "user@email.com",
			hashed_password: hashedPassword,
			username: "user",
			display_name: "Demo User",
			bio: "lorm epsum.",
			user_lang: "en" as const,
			user_role: "USER" as const,
		},
		{
			email: "admin@email.com",
			hashed_password: hashedPassword,
			username: "admin",
			display_name: "admin_name",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "ADMIN",
		},
		{
			email: "admin2@email.com",
			hashed_password: hashedPassword,
			username: "admin2",
			display_name: "admin2_name",
			bio: "lorm epsum.",
			user_lang: "ar",
			user_role: "ADMIN",
		},
		{
			email: "organizer@email.com",
			hashed_password: hashedPassword,
			username: "organizer",
			display_name: "organizer_name",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "ORGANIZER",
		},
		{
			email: "organizer2@email.com",
			hashed_password: hashedPassword,
			display_name: "organizer2_name",
			username: "organizer2",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "ORGANIZER",
		},
		{
			email: "user@email.com",
			hashed_password: hashedPassword,
			username: "user",
			display_name: "user_name",
			bio: "lorm epsum.",
			user_lang: "en" as const,
			user_role: "USER" as const,
		},
		{
			email: "mait-you@email.com",
			hashed_password: hashedPassword,
			username: "mait-you",
			display_name: "Mohamed Ait Youssef",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "muidbell@email.com",
			hashed_password: hashedPassword,
			username: "muidbell",
			display_name: "Mustapha Idbella",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "mofouzi@email.com",
			hashed_password: hashedPassword,
			username: "mofouzi",
			display_name: "Monir Fouzi",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "ariyad@email.com",
			hashed_password: hashedPassword,
			username: "ariyad",
			display_name: "Abderrahmane Riyad",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "nadia@email.com",
			hashed_password: hashedPassword,
			username: "nadia",
			display_name: "Nadia Fassi",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "hamza@email.com",
			hashed_password: hashedPassword,
			username: "hamza",
			display_name: "Hamza Kettani",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "leila@email.com",
			hashed_password: hashedPassword,
			username: "leila",
			display_name: "Leila Bennani",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "tarik@email.com",
			hashed_password: hashedPassword,
			username: "tarik",
			display_name: "Tarik Ouazzani",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "zineb@email.com",
			hashed_password: hashedPassword,
			username: "zineb",
			display_name: "Zineb Lahlou",
			bio: "lorm epsum.",
			user_lang: "en",
			user_role: "USER",
		},
		{
			email: "meriem@email.com",
			hashed_password: hashedPassword,
			username: "meriem",
			display_name: "Meriem Skalli",
			bio: "lorm epsum.",
			user_lang: "fr",
			user_role: "USER",
		},
	];
	for (const user of users) {
		await prisma.users.upsert({ where: { email: user.email }, update: user, create: user });
	}
	console.log(`Seeded ${users.length} users`);

	// 2. Seed Categories
	const categories: Prisma.categoriesCreateInput[] = [
		{
			categorie_name: "Tech & Coding",
			categorie_desc: "Workshops, hackathons, and software engineering meetups.",
		},
		{
			categorie_name: "Gaming & Esports",
			categorie_desc: "Competitive tournaments, retro gaming, and casual LAN parties.",
		},
		{
			categorie_name: "Music & Concerts",
			categorie_desc: "Live performances, concerts, and music workshops.",
		},
		{
			categorie_name: "Sports & Fitness",
			categorie_desc: "Sports competitions, fitness, and active community events.",
		},
		{
			categorie_name: "Art & Culture",
			categorie_desc: "Arts, culture, exhibitions, and creative gatherings.",
		},
		{
			categorie_name: "Business & Startups",
			categorie_desc: "Entrepreneurship, startups, and business networking.",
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

	const organizer = await prisma.users.findUnique({ where: { email: "organizer@email.com" } });
	const organizer2 = await prisma.users.findUnique({ where: { email: "organizer2@email.com" } });
	const categoryRows = await prisma.categories.findMany({
		where: { categorie_name: { in: categories.map((c) => c.categorie_name) } },
	});
	const categoryByName = new Map(categoryRows.map((c) => [c.categorie_name, c]));
	if (
		!organizer ||
		!organizer2 ||
		categories.some((c) => !categoryByName.has(c.categorie_name))
	) {
		throw new Error("organizers or categories not found for event seeding");
	}
	const categoryId = (name: string) => {
		const category = categoryByName.get(name);
		if (!category) {
			throw new Error(`category not found: ${name}`);
		}
		return category.id;
	};

	// 3. Seed Events
	const events: Prisma.eventsUncheckedCreateInput[] = [
		{
			title: "1337 Hackathon",
			event_desc:
				"Build and present a practical web platform during this collaborative hackathon. Mentors will guide teams through kubernetes deployment.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-01T10:00:00Z"),
			end_date: new Date("2026-12-02T18:00:00Z"),
			event_location: "Casablanca - Innovation Hub",
			event_capacity: 50,
			remaining_tickets: 12,
			price: 0.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "AI Agents & Deep Learning Workshop",
			event_desc:
				"A hands-on introduction to autonomous agents and neural network prototyping.",
			cover_path:
				"https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-11-29T14:00:00Z"),
			end_date: new Date("2026-11-29T18:00:00Z"),
			event_location: "Rabat - Digital Center",
			event_capacity: 40,
			remaining_tickets: 40,
			price: 0.0,
			event_status: "draft" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Cybersecurity & Ethical Hacking Bootcamp",
			event_desc:
				"Three days of penetration testing, network defense, and responsible disclosure practice.",
			cover_path:
				"https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-06T09:00:00Z"),
			end_date: new Date("2026-12-08T17:00:00Z"),
			event_location: "Marrakech - Medina Hall",
			event_capacity: 60,
			remaining_tickets: 60,
			price: 15.0,
			event_status: "pending" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Cloud Architecture with Kubernetes",
			event_desc:
				"Explore container orchestration, microservices deployment, and resilient DevOps pipelines.",
			cover_path:
				"https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-10T10:00:00Z"),
			end_date: new Date("2026-12-10T16:00:00Z"),
			event_location: "Online",
			event_capacity: 80,
			remaining_tickets: 80,
			price: 25.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Business & Startups"),
		},
		{
			title: "Midnight Retro Gaming Jam",
			event_desc: "An all-night retro speedrunning and pixel art game development gathering.",
			cover_path:
				"https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-09-12T20:00:00Z"),
			end_date: new Date("2026-09-13T06:00:00Z"),
			event_location: "Casablanca - Student Lounge",
			event_capacity: 35,
			remaining_tickets: 35,
			price: 5.0,
			event_status: "rejected" as const,
			rejection_reason: "Please clarify the event schedule and overnight safety plan.",
			organizer_id: organizer.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Crypto & High-Frequency Trading Seminar",
			event_desc:
				"A seminar on algorithmic trading strategies and decentralized finance protocols.",
			cover_path:
				"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-15T10:00:00Z"),
			end_date: new Date("2026-12-15T15:00:00Z"),
			event_location: "Online",
			event_capacity: 100,
			remaining_tickets: 45,
			price: 50.0,
			event_status: "suspended" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Business & Startups"),
		},
		{
			title: "Web3 & Solidity Devcon 2026",
			event_desc:
				"A developer conference exploring smart contracts and decentralized applications.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-09-20T09:00:00Z"),
			end_date: new Date("2026-09-21T18:00:00Z"),
			event_location: "Rabat - Convention Center",
			event_capacity: 150,
			remaining_tickets: 0,
			price: 0.0,
			event_status: "completed" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Ping Pong Championship 2026",
			event_desc:
				"A single-elimination table tennis tournament with prizes for the top finalists.",
			cover_path:
				"https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-20T18:00:00Z"),
			end_date: new Date("2026-12-20T23:00:00Z"),
			event_location: "Marrakech - Sports Complex",
			event_capacity: 32,
			remaining_tickets: 32,
			price: 5.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Sports & Fitness"),
		},
		{
			title: "Open Source Day 2026",
			event_desc:
				"A community day celebrating open source contributions, demos, and mentoring sessions.",
			cover_path:
				"https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-23T09:00:00Z"),
			end_date: new Date("2026-12-23T17:00:00Z"),
			event_location: "Casablanca - Main Hall",
			event_capacity: 100,
			remaining_tickets: 100,
			price: 0.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Frontend Futures Summit",
			event_desc:
				"A practical summit on modern frontend architecture, tooling, and accessible interfaces.",
			cover_path:
				"https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-05T09:00:00Z"),
			end_date: new Date("2027-01-05T17:00:00Z"),
			event_location: "Rabat - Cultural Center",
			event_capacity: 120,
			remaining_tickets: 74,
			price: 20.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Business & Startups"),
		},
		{
			title: "Indie Game Showcase 2026",
			event_desc:
				"Meet local game makers, play upcoming releases, and join a friendly speedrun challenge.",
			cover_path:
				"https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-09T13:00:00Z"),
			end_date: new Date("2027-01-09T20:00:00Z"),
			event_location: "Marrakech - Medina Hall",
			event_capacity: 90,
			remaining_tickets: 68,
			price: 0.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Sports & Fitness"),
		},
		{
			title: "Data Engineering Exchange",
			event_desc:
				"Talks and hands-on sessions on reliable data platforms, streaming systems, and orchestration.",
			cover_path:
				"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-14T10:00:00Z"),
			end_date: new Date("2027-01-14T16:00:00Z"),
			event_location: "Online",
			event_capacity: 70,
			remaining_tickets: 70,
			price: 10.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Music & Concerts"),
		},
		{
			title: "Esports Strategy Arena",
			event_desc:
				"Team strategy workshops and friendly competitive matches across popular esports titles.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-19T11:00:00Z"),
			end_date: new Date("2027-01-19T19:00:00Z"),
			event_location: "Casablanca - Gaming Lab",
			event_capacity: 64,
			remaining_tickets: 38,
			price: 12.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Secure Software Builders Forum",
			event_desc:
				"Engineering sessions on threat modeling, secure code, and modern application defense.",
			cover_path:
				"https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-24T09:30:00Z"),
			end_date: new Date("2027-01-24T16:30:00Z"),
			event_location: "Rabat - Auditorium",
			event_capacity: 85,
			remaining_tickets: 85,
			price: 0.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Tabletop Tactics & Tournament Day",
			event_desc: "A full day of tabletop game tournaments, demos, and community play.",
			cover_path:
				"https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-02-02T10:00:00Z"),
			end_date: new Date("2027-02-02T18:00:00Z"),
			event_location: "Marrakech - Medina Hall",
			event_capacity: 48,
			remaining_tickets: 29,
			price: 8.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Open Source Maintainers Meetup",
			event_desc:
				"Maintainers share release practices, project health, and collaboration tips.",
			cover_path:
				"https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-02-08T10:00:00Z"),
			end_date: new Date("2027-02-08T15:00:00Z"),
			event_location: "1337 Khouribga",
			event_capacity: 55,
			remaining_tickets: 55,
			price: 0.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Art & Culture"),
		},
		{
			title: "Autumn Game Dev Playtest Night",
			event_desc:
				"Playtest works in progress and exchange practical feedback with fellow developers.",
			cover_path:
				"https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-02-16T17:00:00Z"),
			end_date: new Date("2027-02-16T22:00:00Z"),
			event_location: "Rabat - Gaming Lab",
			event_capacity: 40,
			remaining_tickets: 40,
			price: 0.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Art & Culture"),
		},
		{
			title: "Next-Gen Networked Games Lab",
			event_desc:
				"A technical lab exploring multiplayer networking, latency, and game server design.",
			cover_path:
				"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-02-25T09:00:00Z"),
			end_date: new Date("2027-02-25T17:00:00Z"),
			event_location: "Marrakech - Medina Hall",
			event_capacity: 45,
			remaining_tickets: 45,
			price: 18.0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Music & Concerts"),
		},
		{
			title: "React Basics Workshop",
			event_desc: "Build a small event card with React components and props.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-08T14:00:00Z"),
			end_date: new Date("2026-12-08T17:00:00Z"),
			event_location: "1337 Khouribga - Lab Room",
			event_capacity: 32,
			remaining_tickets: 24,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Weekend Rocket League Cup",
			event_desc: "Team up for a two-versus-two tournament with a group stage and finals.",
			cover_path:
				"https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-12T15:00:00Z"),
			end_date: new Date("2026-12-12T18:00:00Z"),
			event_location: "Khouribga - Student Lounge",
			event_capacity: 48,
			remaining_tickets: 8,
			price: 20,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Build Your First REST API",
			event_desc: "Build a small event API with Express and test it with sample requests.",
			cover_path:
				"https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-14T10:00:00Z"),
			end_date: new Date("2026-12-14T13:00:00Z"),
			event_location: "Casablanca - Community Lab",
			event_capacity: 30,
			remaining_tickets: 18,
			price: 35,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Indie Game Demo Night",
			event_desc:
				"Try short games made by local developers and share feedback with the teams.",
			cover_path:
				"https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-17T17:00:00Z"),
			end_date: new Date("2026-12-17T20:00:00Z"),
			event_location: "Rabat - Makerspace",
			event_capacity: 90,
			remaining_tickets: 54,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Git and GitHub Study Session",
			event_desc:
				"Practice branches, pull requests, and resolving merge conflicts with a partner.",
			cover_path: null,
			start_date: new Date("2026-12-19T11:00:00Z"),
			end_date: new Date("2026-12-19T14:00:00Z"),
			event_location: "1337 Khouribga - Cluster 1",
			event_capacity: 25,
			remaining_tickets: 0,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Chess Blitz Open",
			event_desc: "Play a series of five-minute chess games. Beginners are welcome.",
			cover_path:
				"https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-22T16:00:00Z"),
			end_date: new Date("2026-12-22T19:00:00Z"),
			event_location: "Beni Mellal - Community Center",
			event_capacity: 40,
			remaining_tickets: 23,
			price: 10,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Design Systems with Tailwind CSS",
			event_desc: "Build accessible buttons and cards using shared color and spacing tokens.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-23T14:00:00Z"),
			end_date: new Date("2026-12-23T17:00:00Z"),
			event_location: "Virtual / Online Stage",
			event_capacity: 60,
			remaining_tickets: 38,
			price: 45,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Speedrunning Meetup",
			event_desc:
				"Watch live runs, compare routes, and try a beginner-friendly timed challenge.",
			cover_path:
				"https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-26T14:00:00Z"),
			end_date: new Date("2026-12-26T17:00:00Z"),
			event_location: "Casablanca - Gaming Lounge",
			event_capacity: 24,
			remaining_tickets: 4,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "PostgreSQL Query Lab",
			event_desc: "Practice joins, indexes, and pagination with a sample events database.",
			cover_path:
				"https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2026-12-28T10:00:00Z"),
			end_date: new Date("2026-12-28T13:00:00Z"),
			event_location: "1337 Khouribga - Lab Room",
			event_capacity: 40,
			remaining_tickets: 27,
			price: 30,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Pixel Art for Game Developers",
			event_desc:
				"Create a small sprite sheet and animate a character in a hands-on session.",
			cover_path: null,
			start_date: new Date("2026-12-29T14:00:00Z"),
			end_date: new Date("2026-12-29T17:00:00Z"),
			event_location: "Rabat - Creative Studio",
			event_capacity: 20,
			remaining_tickets: 0,
			price: 50,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Docker for Local Development",
			event_desc: "Run a frontend, backend, and database together with Docker Compose.",
			cover_path:
				"https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-04T14:00:00Z"),
			end_date: new Date("2027-01-04T17:00:00Z"),
			event_location: "1337 Khouribga - Cluster 2",
			event_capacity: 35,
			remaining_tickets: 30,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Community LAN Party",
			event_desc: "Drop in for friendly team games and short community tournaments.",
			cover_path:
				"https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-08T16:00:00Z"),
			end_date: new Date("2027-01-08T19:00:00Z"),
			event_location: "Khouribga - Student Lounge",
			event_capacity: 64,
			remaining_tickets: 49,
			price: 25,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "TypeScript for React Developers",
			event_desc: "Practice typing component props, API responses, and custom hooks.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-09T10:00:00Z"),
			end_date: new Date("2027-01-09T13:00:00Z"),
			event_location: "Casablanca - Community Lab",
			event_capacity: 42,
			remaining_tickets: 12,
			price: 40,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Fighting Game Beginner Bracket",
			event_desc:
				"Learn basic controls, practice with a partner, and join a friendly bracket.",
			cover_path:
				"https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-10T15:00:00Z"),
			end_date: new Date("2027-01-10T18:00:00Z"),
			event_location: "Marrakech - Gaming Lounge",
			event_capacity: 32,
			remaining_tickets: 27,
			price: 15,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Web Accessibility Clinic",
			event_desc:
				"Use keyboard navigation and a screen reader to review a sample event website.",
			cover_path: null,
			start_date: new Date("2027-01-12T14:00:00Z"),
			end_date: new Date("2027-01-12T17:00:00Z"),
			event_location: "Virtual / Online Stage",
			event_capacity: 75,
			remaining_tickets: 52,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Co-op Puzzle Night",
			event_desc:
				"Solve short puzzle games in small teams. Come with friends or join a group on arrival.",
			cover_path:
				"https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-14T17:00:00Z"),
			end_date: new Date("2027-01-14T20:00:00Z"),
			event_location: "Rabat - Makerspace",
			event_capacity: 28,
			remaining_tickets: 10,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Frontend Performance Lab",
			event_desc: "Measure page load times, optimize event images, and compare the results.",
			cover_path:
				"https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-16T10:00:00Z"),
			end_date: new Date("2027-01-16T13:00:00Z"),
			event_location: "1337 Khouribga - Auditorium",
			event_capacity: 55,
			remaining_tickets: 19,
			price: 60,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Retro Arcade High Score Challenge",
			event_desc: "Play classic arcade games and try to reach the weekly leaderboard.",
			cover_path: null,
			start_date: new Date("2027-01-17T14:00:00Z"),
			end_date: new Date("2027-01-17T17:00:00Z"),
			event_location: "Casablanca - Gaming Lounge",
			event_capacity: 45,
			remaining_tickets: 3,
			price: 20,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Build a Multilingual React Page",
			event_desc:
				"Add English, French, and Arabic translations and test the right-to-left layout.",
			cover_path:
				"https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-20T14:00:00Z"),
			end_date: new Date("2027-01-20T17:00:00Z"),
			event_location: "1337 Khouribga - Cluster 1",
			event_capacity: 36,
			remaining_tickets: 36,
			price: 0,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Tech & Coding"),
		},
		{
			title: "Game Audio Workshop",
			event_desc: "Create sound effects for a small game and test them in a playable demo.",
			cover_path:
				"https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1080&q=85",
			start_date: new Date("2027-01-23T11:00:00Z"),
			end_date: new Date("2027-01-23T14:00:00Z"),
			event_location: "Marrakech - Creative Studio",
			event_capacity: 20,
			remaining_tickets: 11,
			price: 75,
			event_status: "published",
			rejection_reason: null,
			organizer_id: organizer2.id,
			category_id: categoryId("Gaming & Esports"),
		},
		{
			title: "Community Tech Meetup",
			event_desc: "Meet local developers for an evening of practical talks and conversation.",
			cover_path: null,
			start_date: new Date(Date.now() + 2 * 60 * 60 * 1000),
			end_date: new Date(Date.now() + 6 * 60 * 60 * 1000),
			event_location: "Casablanca - Community Lab",
			event_capacity: 50,
			remaining_tickets: 49,
			price: 0,
			event_status: "published" as const,
			rejection_reason: null,
			organizer_id: organizer.id,
			category_id: categoryId("Tech & Coding"),
		},
	];
	for (const event of events) {
		const existing = await prisma.events.findFirst({
			where: { title: event.title, organizer_id: event.organizer_id },
			select: { id: true },
		});
		if (!existing) {
			await prisma.events.create({ data: event });
		} else {
			await prisma.events.update({ where: { id: existing.id }, data: event });
		}
	}
	console.log(`Seeded ${events.length} events`);

	const checkInEvent = await prisma.events.findFirst({
		where: { title: "Community Tech Meetup", organizer_id: organizer.id },
		select: { id: true },
	});
	const attendee = await prisma.users.findUnique({
		where: { email: "user@email.com" },
		select: { id: true, display_name: true, email: true },
	});
	if (!checkInEvent || !attendee) {
		throw new Error("check-in event or attendee not found for demo ticket");
	}
	const existingCheckInTicket = await prisma.tickets.findFirst({
		where: { event_id: checkInEvent.id, user_id: attendee.id, status: "active" },
	});
	if (!existingCheckInTicket) {
		const [firstName, ...surnameParts] = attendee.display_name.trim().split(/\s+/);
		const lastName = surnameParts.join(" ") || firstName;
		await prisma.tickets.create({
			data: {
				event_id: checkInEvent.id,
				user_id: attendee.id,
				first_name: firstName,
				last_name: lastName,
				email: attendee.email,
				status: "active",
				ticket_code: `tck_${randomUUID()}`,
				amount_paid: null,
			},
		});
	}

	// The remaining_tickets literals above are display values with no tickets
	// behind them, so the first capacity edit hands back phantom seats. Recompute
	// from the rows that actually exist.
	await prisma.$executeRaw`
		UPDATE events e
		SET remaining_tickets = GREATEST(
			e.event_capacity - (
				SELECT count(*) FROM tickets t
				WHERE t.event_id = e.id AND t.status <> 'cancelled'
			),
			0
		)
		WHERE e.event_capacity IS NOT NULL
	`;
	console.log("Recomputed remaining tickets from sold tickets");

	const demoIds = [
		"user@email.com:event_reminder",
		"organizer@email.com:event_submitted",
		"admin@email.com:event_awaiting",
	].map((key) => {
		const hex = createHash("sha1").update(`eventra-demo:${key}`).digest("hex");
		return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
	});
	const seedUsers = await prisma.users.findMany({
		where: { email: { in: ["user@email.com", "organizer@email.com", "admin@email.com"] } },
	});
	const user = seedUsers.find((entry) => entry.email === "user@email.com");
	const organizerUser = seedUsers.find((entry) => entry.email === "organizer@email.com");
	const adminUser = seedUsers.find((entry) => entry.email === "admin@email.com");
	if (!user || !organizerUser || !adminUser || seedUsers.length !== 3) {
		throw new Error("seed users not found for demo notifications");
	}
	const seededEvents = await prisma.events.findMany({
		select: {
			id: true,
			title: true,
			organizer_id: true,
			event_status: true,
		},
	});
	await prisma.tickets.deleteMany({ where: { ticket_code: { startsWith: "DEMO-" } } });
	await prisma.notifications.deleteMany({ where: { id: { in: demoIds } } });
	const publishedEvents = seededEvents.filter((event) => event.event_status === "published");
	const pendingEvents = seededEvents.filter((event) => event.event_status === "pending");
	const organizerPublished = publishedEvents.filter(
		(event) => event.organizer_id === organizerUser.id,
	);
	const organizerPending = pendingEvents.filter(
		(event) => event.organizer_id === organizerUser.id,
	);
	const organizerStatuses = ["draft", "pending", "rejected", "suspended", "completed"];
	if (
		publishedEvents.length < 10 ||
		pendingEvents.length < 1 ||
		organizerPublished.length < 2 ||
		organizerPending.length < 1 ||
		organizerStatuses.some(
			(status) =>
				!seededEvents.some(
					(e) => e.organizer_id === organizerUser.id && e.event_status === status,
				),
		)
	) {
		throw new Error("not enough published, pending, or organizer events for demo data");
	}
	const pending = organizerPending[0];
	const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);
	const notificationRows: Prisma.notificationsCreateManyInput[] = [
		{
			id: demoIds[0],
			user_id: user.id,
			event_id: publishedEvents[0].id,
			type: "reminder",
			payload: { action: "event_reminder" },
			created_at: minutesAgo(5),
			updated_at: minutesAgo(5),
			is_read: false,
			read_at: null,
		},
		{
			id: demoIds[1],
			user_id: organizerUser.id,
			event_id: pending.id,
			type: "announcement",
			payload: { action: "event_submitted" },
			created_at: minutesAgo(10),
			updated_at: minutesAgo(10),
			is_read: false,
			read_at: null,
		},
		{
			id: demoIds[2],
			user_id: adminUser.id,
			event_id: pending.id,
			type: "announcement",
			payload: { action: "event_awaiting" },
			created_at: minutesAgo(15),
			updated_at: minutesAgo(15),
			is_read: false,
			read_at: null,
		},
	];
	await prisma.notifications.createMany({ data: notificationRows });
	console.log(`Seeded ${notificationRows.length} demo notifications`);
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
