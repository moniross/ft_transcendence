import cron from "node-cron";
import {autoCompleteEvent} from "../services/eventService.js"

export function initEventCronJob() {
	cron.schedule("5 0 * * *", async () => {
		try {
			const count = await autoCompleteEvent();
			if (count > 0) {
				console.log(`[CRON] auto completed ${count} events`);
			}
		}
		catch(err) {
			console.error("[CRON] failed to complete event", err.message);
		}
	})
};