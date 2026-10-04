import "dotenv/config";
import app from "./src/app.js";
import {initEventCronJob} from "./src/jobs/eventStatusJob.js"

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
	console.log(`server is running in http://localhost:${PORT}`);
	initEventCronJob();
})