import { ticketPurchaseForm } from "../validations/ticketValidation.js";
import z from "zod";

export type ticketPurchaseForm = z.infer<typeof ticketPurchaseForm>;
