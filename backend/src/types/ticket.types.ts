import { ticketPurchaseForm, ticketCheckInFormSchema } from "../validations/ticketValidation.js";
import z from "zod";

export type ticketPurchaseForm = z.infer<typeof ticketPurchaseForm>;
export type TicketCheckInForm = z.infer<typeof ticketCheckInFormSchema>;
