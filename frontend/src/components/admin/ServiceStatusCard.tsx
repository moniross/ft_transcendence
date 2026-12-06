import { Tooltip } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { Chip } from "@/components/ui";
import type { DailyUptimeEntry, MonitoringCoverage } from "@/types";

type ServiceStatusCardProps = {
	name: string;
	status: "up" | "down";
	responseTimeMs: number | null;
	uptime30d: number | null;
	dailyHistory?: DailyUptimeEntry[];
	coverage?: MonitoringCoverage;
};

const DEFAULT_COVERAGE: MonitoringCoverage = {
	observedDays: 0,
	totalDays: 30,
	coveragePercent: 0,
	isComplete: false,
	prometheusAvailable: false,
};

const LEGEND = [
	{ color: "bg-success", key: "SystemStatus.card.legendOperational" },
	{ color: "bg-warning", key: "SystemStatus.card.legendPartial" },
	{ color: "bg-danger", key: "SystemStatus.card.legendOutage" },
	{ color: "bg-neutral-secondary-hovered", key: "SystemStatus.card.legendNoData" },
] as const;

function getBarInfo(uptime: number | null) {
	if (uptime === null) {
		return { color: "bg-neutral-secondary-hovered", statusKey: "SystemStatus.card.dayNoData" };
	}
	if (uptime === 100) {
		return { color: "bg-success", statusKey: "SystemStatus.card.dayOperational" };
	}
	if (uptime === 0) {
		return { color: "bg-danger", statusKey: "SystemStatus.card.dayOutage" };
	}
	return { color: "bg-warning", statusKey: "SystemStatus.card.dayPartial" };
}

function formatUtcDay(date: string, lang: string, withYear = false) {
	return new Intl.DateTimeFormat(lang, {
		day: "numeric",
		month: "short",
		...(withYear ? { year: "numeric" } : {}),
		timeZone: "UTC",
	}).format(new Date(`${date}T00:00:00Z`));
}

export const ServiceStatusCard = ({
	name,
	status,
	responseTimeMs,
	uptime30d,
	dailyHistory,
	coverage,
}: ServiceStatusCardProps) => {
	const { t, i18n } = useTranslation();
	const isUp = status === "up";
	const safeDailyHistory = Array.isArray(dailyHistory) ? dailyHistory : [];
	const safeCoverage = coverage ?? DEFAULT_COVERAGE;

	const coverageNote = !safeCoverage.prometheusAvailable
		? t("SystemStatus.card.monitoringUnavailable")
		: safeCoverage.observedDays === 0
			? t("SystemStatus.card.noDataYet")
			: !safeCoverage.isComplete
				? t("SystemStatus.card.partialHistorySummary", {
						observed: safeCoverage.observedDays,
						total: safeCoverage.totalDays,
						percent: safeCoverage.coveragePercent,
					})
				: null;

	return (
		<article className="rounded-lg border-thin border-default bg-surface-raised p-5 shadow-raised">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-2.5">
					<span
						className={`size-3 shrink-0 rounded-full ${isUp ? "bg-success" : "bg-danger"}`}
					/>
					<h3 className="font-semibold text-default">{name}</h3>
				</div>

				<Chip
					color={isUp ? "success" : "danger"}
					variant="soft"
					size="sm"
					className="text-xs font-semibold uppercase"
				>
					{isUp ? t("SystemStatus.card.operational") : t("SystemStatus.card.unavailable")}
				</Chip>
			</div>

			<div className="mt-6 flex flex-wrap gap-x-8 gap-y-4 text-sm">
				<div>
					<p className="text-secondary">{t("SystemStatus.card.uptime")}</p>
					<p className="mt-1 font-semibold">
						{uptime30d !== null ? `${uptime30d}%` : t("SystemStatus.notAvailable")}
					</p>
					{uptime30d !== null && !safeCoverage.isComplete && (
						<p className="mt-0.5 text-xs text-secondary">
							{t("SystemStatus.card.partialHistoryBadge")}
						</p>
					)}
				</div>

				<div>
					<p className="text-secondary">{t("SystemStatus.card.responseTime")}</p>
					<p className="mt-1 font-semibold">
						{responseTimeMs !== null
							? `${responseTimeMs} ms`
							: t("SystemStatus.card.notMeasured")}
					</p>
				</div>
			</div>

			<div className="mt-4 rounded-md bg-surface-sunken p-3">
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<p className="font-medium text-default">
						{t("SystemStatus.card.dailyHistoryTitle")}
					</p>
					{coverageNote && <p className="text-secondary">{coverageNote}</p>}
				</div>

				<div
					role="group"
					aria-label={t("SystemStatus.card.dailyHistoryAriaLabel", { service: name })}
					className="mt-2.5 flex gap-1"
				>
					{safeDailyHistory.map((day) => {
						const { color, statusKey } = getBarInfo(day.uptime);
						const statusText = t(statusKey);
						const fullDate = formatUtcDay(day.date, i18n.language, true);
						const summary =
							day.uptime !== null ? `${day.uptime}% · ${statusText}` : statusText;
						const extraNotes = [
							day.isPartial && t("SystemStatus.card.todayPartialNote"),
							day.hasDataGap && t("SystemStatus.card.incompleteDayNote"),
						].filter(Boolean);

						return (
							<Tooltip key={day.date} delay={0}>
								<Tooltip.Trigger
									aria-label={[fullDate, summary, ...extraNotes].join(" — ")}
									className={`h-7 flex-1 cursor-pointer rounded-xs transition-opacity hover:opacity-80 ${color}`}
								/>
								<Tooltip.Content
									offset={6}
									placement="top"
									className="z-tooltip rounded-lg bg-inverse px-2.5 py-1.5 text-xs text-inverse shadow-overlay"
								>
									<p className="font-semibold">{fullDate}</p>
									<p>{summary}</p>
									{extraNotes.map((note) => (
										<p key={note as string} className="opacity-80">
											{note}
										</p>
									))}
								</Tooltip.Content>
							</Tooltip>
						);
					})}
				</div>

				{safeDailyHistory.length > 0 && (
					<div className="mt-1.5 flex justify-between text-xs text-secondary">
						<span>{formatUtcDay(safeDailyHistory[0].date, i18n.language)}</span>
						<span>
							{t("SystemStatus.card.todayLabel", {
								date: formatUtcDay(
									safeDailyHistory[safeDailyHistory.length - 1].date,
									i18n.language,
								),
							})}
						</span>
					</div>
				)}

				<div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-secondary">
					{LEGEND.map(({ color, key }) => (
						<span key={key} className="inline-flex items-center gap-1.5">
							<span className={`size-2 rounded-xs ${color}`} />
							{t(key)}
						</span>
					))}
				</div>
			</div>
		</article>
	);
};

export default ServiceStatusCard;
