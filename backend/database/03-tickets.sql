-- 03-tickets.sql
-- Create ticket-related enums, tables, and triggers

DROP TABLE IF EXISTS tickets CASCADE;
DROP TYPE IF EXISTS ticket_status CASCADE;

CREATE TYPE ticket_status AS ENUM (
    'active',
    'used',
    'cancelled'
);

-- Table to store event tickets
CREATE TABLE IF NOT EXISTS tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    ticket_code VARCHAR(255) NOT NULL UNIQUE,
    qr_code_url VARCHAR(255),
    status ticket_status NOT NULL DEFAULT 'active',
    checked_in_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS update_tickets_updated_at ON tickets;
CREATE TRIGGER update_tickets_updated_at
    BEFORE UPDATE ON tickets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

