DROP TABLE IF EXISTS events, categories, users CASCADE;
DROP TYPE IF EXISTS roles;

CREATE TYPE roles_enum AS ENUM ('USER', 'ORGANIZER', 'ADMIN');
CREATE TYPE event_status_enum AS ENUM (
	'draft',
	'pending',
	'approved',
	'published',
	'rejected',
	'suspended',
	'completed'
	);

CREATE TABLE IF NOT EXISTS users (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	google_id VARCHAR(100) UNIQUE,
	email VARCHAR(255) UNIQUE,
	hashed_password VARCHAR(255),
	display_name VARCHAR(255),
	avatar_url VARCHAR(255),
	bio TEXT,
	user_lang VARCHAR(10),
	user_role roles_enum DEFAULT 'USER',
	refresh_token TEXT,
	is_active BOOLEAN DEFAULT TRUE,
	created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	categorie_name VARCHAR(255) UNIQUE NOT NULL,
	categorie_desc VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS events (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	title VARCHAR(255) NOT NULL,
	event_desc TEXT,
	cover_image VARCHAR(255),
	event_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
	event_location VARCHAR(255),
	event_capacity INTEGER,
	price DECIMAL(10, 2) DEFAULT 0.00 CHECK (price >= 0),
	is_published BOOLEAN DEFAULT FALSE,
	event_status event_status_enum DEFAULT 'draft',
	rejection_reason TEXT DEFAULT NULL,
	organizer_id UUID REFERENCES users(id) ON DELETE CASCADE,
	category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
	created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Trigger function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;