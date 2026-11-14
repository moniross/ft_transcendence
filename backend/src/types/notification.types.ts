import {
	NotificationPayloadSchema,
	NotificationQuerySchema,
} from "../validations/notificationValidation.js";
import { z } from "zod";

export type NotificationQuery = z.infer<typeof NotificationQuerySchema>;
export type NotificationPayload = z.infer<typeof NotificationPayloadSchema>;
export type NotificationAction = NotificationPayload["action"];
