import { useTranslation } from "react-i18next";
import type { DailyActivity } from "@/types/adminDashboard.types";

export const PlatformActivityChart = ({ daily }: { daily: DailyActivity[] }) => {
	const { t, i18n } = useTranslation();
	const number = new Intl.NumberFormat(i18n.language);
	const date = new Intl.DateTimeFormat(i18n.language, {
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});
	const maximum = Math.max(1, ...daily.map((day) => day.count));

	return (
		<figure className="min-w-0">
			<figcaption className="mb-3 text-sm text-secondary">
				{t("AdminDashboard.activityAxis")}
			</figcaption>
			<div
				dir="ltr"
				className="overflow-x-auto rounded-sm"
				role="region"
				aria-label={t("AdminDashboard.activityTitle")}
			>
				<ul className="flex gap-2 px-1 pt-6 pb-2">
					{daily.map((day) => (
						<li key={day.date} className="min-w-9 flex-1 text-center">
							<div className="flex h-48 items-end justify-center border-b border-default">
								<div
									className="relative w-full max-w-12 rounded-t-sm bg-primary"
									style={{ height: `${(day.count / maximum) * 100}%` }}
								>
									<span className="absolute inset-x-0 -top-5 text-xs tabular-nums text-secondary">
										{number.format(day.count)}
									</span>
								</div>
							</div>
							<time dateTime={day.date} className="mt-2 block text-xs text-secondary">
								{date.format(new Date(`${day.date}T00:00:00Z`))}
							</time>
						</li>
					))}
				</ul>
			</div>
			<p className="mt-3 text-sm text-secondary">{t("AdminDashboard.activityHint")}</p>
			{daily.every((day) => day.count === 0) && (
				<p className="mt-2 text-sm text-secondary">{t("AdminDashboard.noActivity")}</p>
			)}
		</figure>
	);
};
