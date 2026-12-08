import cron from "node-cron";
import { prisma } from "../config/prisma.js";
import { getStripe, isStripeConfigured } from "../config/stripe.js";
import {
	activateTicketForSession,
	releasePendingTicket,
} from "../services/checkoutFulfilmentService.js";
import { notifyEventChange } from "../services/notificationsService.js";

const parseCutoffMinutes = (raw: string | undefined): number => {
	const parsed = Number(raw?.trim());
	return Number.isFinite(parsed) && parsed > 0 ? parsed : 15;
};

export const CHECKOUT_SWEEP_CUTOFF_MINUTES = parseCutoffMinutes(
	process.env.CHECKOUT_SWEEP_CUTOFF_MINUTES,
);
const parseSweepCron = (raw: string | undefined): string => {
	const candidate = raw?.trim();
	return candidate && cron.validate(candidate) ? candidate : "*/5 * * * *";
};

export const CHECKOUT_SWEEP_CRON = parseSweepCron(process.env.CHECKOUT_SWEEP_CRON);
const SWEEP_BATCH_SIZE = 50;

let inFlight = false;

export function initCheckoutSweepJob(): void {
	cron.schedule(CHECKOUT_SWEEP_CRON, async () => {
		if (inFlight) {
			return;
		}
		inFlight = true;
		try {
			if (!isStripeConfigured()) {
				return;
			}
			const cutoff = new Date(Date.now() - CHECKOUT_SWEEP_CUTOFF_MINUTES * 60 * 1000);
			const tickets = await prisma.tickets.findMany({
				where: { status: "pending", created_at: { lt: cutoff } },
				orderBy: [{ created_at: "asc" }, { id: "asc" }],
				take: SWEEP_BATCH_SIZE,
				select: { id: true, stripe_session_id: true },
			});

			for (const ticket of tickets) {
				try {
					if (!ticket.stripe_session_id) {
						// A session can attach between the read and this release.
						const released = await releasePendingTicket(ticket.id, {
							requireNoSession: true,
						});
						if (released) {
							await notifyEventChange(
								[released.userId],
								{ action: "checkout_expired" },
								released.eventId,
							);
						}
						continue;
					}
					const session = await getStripe().checkout.sessions.retrieve(
						ticket.stripe_session_id,
					);
					if (session.payment_status === "paid") {
						await activateTicketForSession(ticket.stripe_session_id);
						continue;
					}
					if (session.status === "open") {
						try {
							await getStripe().checkout.sessions.expire(ticket.stripe_session_id);
						} catch {
							// The session may have completed between the read and the expiry.
							// Re-check before releasing anything: releasing a paid ticket
							// would take the money and the seat.
							const fresh = await getStripe().checkout.sessions.retrieve(
								ticket.stripe_session_id,
							);
							if (fresh.payment_status === "paid") {
								await activateTicketForSession(ticket.stripe_session_id);
							}
							continue;
						}
					}
					const released = await releasePendingTicket(ticket.id);
					if (released) {
						await notifyEventChange(
							[released.userId],
							{ action: "checkout_expired" },
							released.eventId,
						);
					}
				} catch (err) {
					console.error(`[CRON] failed to sweep checkout ${ticket.id}:`, err);
				}
			}
		} catch (err) {
			console.error("[CRON] checkout sweep failed:", err);
		} finally {
			inFlight = false;
		}
	});
}
