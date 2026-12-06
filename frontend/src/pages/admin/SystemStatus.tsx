import { isAxiosError } from "axios";
import { useState, useEffect } from "react";
import type { HealthReport, StatusColorTypes } from "@/types";
import { Chip, Button, Alert, Link } from "@/components/ui";
import { fetchSystemStatus } from "@/services/systemStatusService";
import { ServiceStatusCard } from "@/components/admin/ServiceStatusCard";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/formatDate";
import type { Language } from "@/contexts/LanguageContext";

export const SystemStatus = () => {
	const { t, i18n } = useTranslation();

	const ServicesName: Record<string, string> = {
		backend: t("SystemStatus.services.backend"),
		frontend: t("SystemStatus.services.frontend"),
		postgresql: t("SystemStatus.services.postgresql"),
	};
	const [report, setReport] = useState<HealthReport | null>(null);
	const [loading, setLoading] = useState(true);
	const [refreshCount, setRefreshCount] = useState(0);
	const [error, setError] = useState<{ cause: unknown; fallbackKey: string } | null>(null);

	useEffect(() => {
		let active = true;

		const loadStatus = async () => {
			setLoading(true);
			setError(null);

			try {
				const data = await fetchSystemStatus();
				if (active) {
					setReport(data);
				}
			} catch (error) {
				if (!active) {
					return;
				}

				setReport(null);

				if (isAxiosError(error)) {
					const isRefreshFailure = error.config?.url?.includes("/api/auth/refresh");
					const fallbackKey =
						isRefreshFailure || error.response?.status === 401
							? "SystemStatus.errors.signInAgain"
							: error.response?.status === 403
								? "SystemStatus.errors.adminRequired"
								: "SystemStatus.errors.fetchFailed";

					setError({ cause: error, fallbackKey });
				} else {
					setError({ cause: error, fallbackKey: "SystemStatus.errors.fetchFailed" });
				}
			} finally {
				if (active) {
					setLoading(false);
				}
			}
		};

		void loadStatus();

		return () => {
			active = false;
		};
	}, [refreshCount]);

	const services = report
		? Object.entries(report.dependencies).map(([id, health]) => ({
				id,
				name: ServicesName[id] ?? id,
				...health,
			}))
		: [];

	let statusColor: StatusColorTypes = "default";
	let statusLabel = loading ? t("SystemStatus.checking") : t("SystemStatus.statusUnavailable");

	if (report) {
		if (report.status === "healthy") {
			statusColor = "success";
			statusLabel = t("SystemStatus.healthy");
		} else if (report.status === "degraded") {
			statusColor = "warning";
			statusLabel = t("SystemStatus.degraded");
		} else {
			statusColor = "danger";
			statusLabel = t("SystemStatus.unhealthy");
		}
	}

	const date = report ? formatDate(report.timestamp, i18n.language as Language) : null;

	return (
		<section className="flex-1">
			<div className="mx-auto w-full max-w-page space-y-8">
				<header className="space-y-5">
					<p className="text-sm font-bold uppercase tracking-wider text-primary">
						{t("SystemStatus.operations")}
					</p>

					<div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
						<div>
							<h1 className="font-display text-4xl font-bold tracking-tight text-default sm:text-5xl">
								{t("SystemStatus.title")}
							</h1>

							<p className="mt-3 text-secondary">{t("SystemStatus.description")}</p>
						</div>

						<Chip color={statusColor} variant="soft" radius="full" size="lg">
							{statusLabel}
						</Chip>
					</div>

					<div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-secondary">
						<p>
							{t("SystemStatus.lastChecked")}:{" "}
							<strong>
								{date
									? `${date.day} ${date.month} ${date.year}, ${date.hour}:${date.minute}`
									: t("SystemStatus.notAvailable")}
							</strong>
						</p>

						<Button
							variant="outline"
							size="sm"
							isDisabled={loading}
							onPress={() => setRefreshCount((counter: number) => counter + 1)}
						>
							{loading ? t("SystemStatus.refreshing") : t("SystemStatus.refresh")}
						</Button>
					</div>
				</header>

				<section>
					{loading && !report && (
						<p className="text-secondary">{t("SystemStatus.loadingServices")}</p>
					)}

					{error && (
						<Alert variant="danger" title={t("SystemStatus.errors.title")}>
							{getApiErrorMessage(error.cause, t(error.fallbackKey))}
						</Alert>
					)}

					{report && (
						<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
							{services.map((service) => (
								<ServiceStatusCard
									key={service.id}
									name={service.name}
									status={service.status}
									responseTimeMs={service.responseTimeMs}
									uptime30d={service.uptime30d}
									dailyHistory={service.dailyHistory}
									coverage={service.coverage}
								/>
							))}
						</div>
					)}
				</section>

				<section className="rounded-xl border-thin border-default bg-surface-raised p-6 shadow-raised md:p-8">
					<h2 className="font-display text-xl font-semibold">
						{t("SystemStatus.resources.title")}
					</h2>

					<div className="divide-y divide-default">
						<div className="flex flex-wrap items-center justify-between gap-3 py-4">
							<Link
								href="/grafana/"
								target="_blank"
								rel="noopener noreferrer"
								variant="primary"
								showIcon
								className="text-sm font-medium"
							>
								{t("SystemStatus.resources.grafana")}
							</Link>

							<span className="text-xs text-secondary">
								{t("SystemStatus.resources.grafanaHint")}
							</span>
						</div>
					</div>
				</section>
			</div>
		</section>
	);
};

export default SystemStatus;
