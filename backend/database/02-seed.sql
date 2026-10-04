INSERT INTO users (
	email,
	hashed_password,
	display_name,
	avatar_url,
	bio,
	user_lang,
	user_role
	)
	VALUES
		('mofouzi@gmail.com', '$2b$10$I8IHGBzMKE1fg7VpRaH0XO4peZqlnx8GUpN2c16ddpUceqAENex7G', 'monir', 'https://api.dicebear.com/7.x/bottts/svg?seed=mofouzi', 'lorm epsum.', 'en', 'ADMIN'),
		('mait-you@gmail.com', '$2b$10$YbAW6brPjCi7L5F8FC3kbOJvFrNxlObOUxVwB.BVqUIawoUexI0E2', 'mohammed', 'https://api.dicebear.com/7.x/bottts/svg?seed=maityou', 'lorm epsum.', 'en', 'ORGANIZER'),
		('abdelali@gmail.com', '$2b$10$STYw43vdFN3UpqYwTXTSgeGFiRJE6ho6Bj6mcoz9vqin8waVNWfAS', 'Abdelali', 'https://api.dicebear.com/7.x/bottts/svg?seed=abdelali', 'lorm epsum.', 'en', 'ORGANIZER'),
		('muidbell@gmail.com', '$2b$10$oLnN.BhpEWjIeGPW9O7QKe7.j0D9ZYicC1A8.oLToIUaGm0WyHzSu', 'Mustapha', 'https://api.dicebear.com/7.x/bottts/svg?seed=muidbell', 'lorm epsum.', 'en', 'USER'),
		('ariyad@gmail.com', '$2b$10$72EIX/wqAsyIRWx/20c3Qez7TQidMUHf/hVsCG95t/Ge6Qlj3cGYa', 'riyad', 'https://api.dicebear.com/7.x/bottts/svg?seed=ariyad', 'lorm epsum.', 'en', 'USER')
		ON CONFLICT (email) DO NOTHING;

INSERT INTO categories (categorie_name, categorie_desc) VALUES
('Tech & Coding', 'Workshops, hackathons, and software engineering meetups.'),
('Gaming & Esports', 'Competitive tournaments, retro gaming, and casual LAN parties.')
ON CONFLICT (categorie_name) DO NOTHING;


INSERT INTO events (
	title,
	event_desc,
	cover_image,
	event_date,
	event_location,
	event_capacity,
	price,
	is_published,
	organizer_id,
	category_id
	)
	VALUES (
	'1337 Hackathon',
	'A 48-hour challenge building web platform',
	'https://images.unsplash.com/photo-1504384308090-c894fdcc538d',
	'2026-09-15 10:00:00+00',
	'1337 Khouribga - Lab Room',
	50,
	0.00,
	FALSE,
	(SELECT id FROM users WHERE email = 'mait-you@gmail.com' LIMIT 1),
	(SELECT id FROM categories WHERE categorie_name = 'Tech & Coding' LIMIT 1)
),
(
	'Ping Pong Championship 2026',
	'Annual single-elimination table tennis tournament with prizes for top 3 finalists.',
	'https://images.unsplash.com/photo-1534158914592-062992fbe900',
	'2026-09-20 18:00:00+00',
	'1337 Khouribga - Sports Area in Dorms',
	32,
	5.00,
	FALSE,
	(SELECT id FROM users WHERE email = 'abdelali@gmail.com' LIMIT 1),
	(SELECT id FROM categories WHERE categorie_name = 'Gaming & Esports' LIMIT 1)
);

INSERT INTO events (
	title,
	event_desc,
	cover_image,
	event_date,
	event_location,
	event_capacity,
	price,
	is_published,
	event_status,
	organizer_id,
	category_id
	)
	VALUES (
	'Open Source Day 2026',
	'A community day celebrating open source contributions, with live demos and mentoring sessions.',
	'https://images.unsplash.com/photo-1556761175-4b46a572b786',
	'2026-12-01 09:00:00+00',
	'1337 Khouribga - Main Hall',
	100,
	0.00,
	TRUE,
	'published',
	(SELECT id FROM users WHERE email = 'abdelali@gmail.com' LIMIT 1),
	(SELECT id FROM categories WHERE categorie_name = 'Tech & Coding' LIMIT 1)
);