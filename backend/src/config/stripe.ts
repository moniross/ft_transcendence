import { Prisma } from "@prisma/client";
import Stripe from "stripe";

import { AppError } from "../utils/errors.js";

let client: Stripe | undefined;

const TEST_KEY_PREFIX = "sk_test_";

function testSecretKey(): string | undefined {
	const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
	return secretKey && secretKey.startsWith(TEST_KEY_PREFIX) ? secretKey : undefined;
}

// Constructed on first use so the rest of the API can boot without a Stripe key.
export function getStripe(): Stripe {
	const secretKey = testSecretKey();
	if (!secretKey) {
		throw new AppError(503, "Payments are not configured", "PAYMENTS_NOT_CONFIGURED");
	}
	// Bounded so a hung call cannot outlive the window in which a ticket row is
	// considered "starting" and gets released by another request.
	client ??= new Stripe(secretKey, { timeout: 15_000, maxNetworkRetries: 1 });
	return client;
}

export function isStripeConfigured(): boolean {
	return testSecretKey() !== undefined;
}

export function toMinorUnits(amount: Prisma.Decimal | string | number): number {
	// MAD is a two-decimal currency.
	return Math.round(Number(amount) * 100);
}
