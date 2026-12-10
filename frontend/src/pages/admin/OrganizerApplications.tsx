import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Table } from "@heroui/react";
import { LuExternalLink, LuFileText } from "react-icons/lu";
import { Avatar, Chip, Alert, Button, Pagination, ResultsState } from "@/components/ui";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { formatDate } from "@/utils/formatDate";
import { useLanguage } from "@/hooks/language/useLanguage";
import { useAdminRefresh } from "@/hooks/useAdminRefresh";
import {
	fetchAdminOrganizerApplications,
	approveOrganizerApplication,
	rejectOrganizerApplication,
} from "@/services/adminApplicationService";
import { fetchPrivateFileBlob } from "@/services/fileService";
import { getApiErrorMessage } from "@/utils/apiError";
import type { AdminOrganizerApplication, OrganizerApplicationStatusType } from "@/types";

type ResultTypes = "results" | "loading" | "error" | "empty";

const STATUS_CHIP_COLOR: Record<OrganizerApplicationStatusType, "warning" | "success" | "danger"> =
	{
		pending: "warning",
		approved: "success",
		rejected: "danger",
	};

export const OrganizerApplications = () => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const limit = 10;

	const [currentPage, setCurrentPage] = useState(1);

	const [applications, setApplications] = useState<AdminOrganizerApplication[]>([]);
	const [resultsStatus, setResultsStatus] = useState<ResultTypes>("loading");
	const [loadError, setLoadError] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
	const [openingPdfId, setOpeningPdfId] = useState<string | null>(null);
	const [refreshKey, setRefreshKey] = useState(0);

	useEffect(() => {
		let cancelled = false;

		const loadApplications = async () => {
			setResultsStatus("loading");
			setActionError(null);
			setLoadError(null);
			try {
				const data = await fetchAdminOrganizerApplications();
				if (cancelled) {
					return;
				}
				setApplications(data);
				setCurrentPage((page) =>
					Math.min(page, Math.max(Math.ceil(data.length / limit), 1)),
				);
				setResultsStatus(data.length === 0 ? "empty" : "results");
			} catch (err) {
				if (cancelled) {
					return;
				}
				setLoadError(getApiErrorMessage(err, "AdminApplications.errorLoadFailed"));
				setResultsStatus("error");
			}
		};

		loadApplications();

		return () => {
			cancelled = true;
		};
	}, [refreshKey, t]);

	useAdminRefresh("applications", () => setRefreshKey((prev) => prev + 1));

	const paginatedApplications = applications.slice(
		(currentPage - 1) * limit,
		currentPage * limit,
	);
	const totalPages = Math.ceil(applications.length / limit);

	const handleOpenPdf = async (application: AdminOrganizerApplication) => {
		setOpeningPdfId(application.id);
		setActionError(null);
		try {
			const blob = await fetchPrivateFileBlob(application.document_path);
			const objectUrl = URL.createObjectURL(blob);
			window.open(objectUrl, "_blank", "noopener,noreferrer");
			window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
		} catch (err) {
			setActionError(getApiErrorMessage(err, "AdminApplications.openPdfError"));
		} finally {
			setOpeningPdfId(null);
		}
	};

	const handleApprove = async (id: string) => {
		try {
			setActionLoadingId(id);
			setActionError(null);
			const updated = await approveOrganizerApplication(id);
			setApplications((prev) =>
				prev.map((application) => (application.id === id ? updated : application)),
			);
		} catch (err) {
			setActionError(getApiErrorMessage(err, "AdminApplications.errorActionFailed"));
		} finally {
			setActionLoadingId(null);
		}
	};

	const handleReject = async (id: string) => {
		try {
			setActionLoadingId(id);
			setActionError(null);
			const updated = await rejectOrganizerApplication(id);
			setApplications((prev) =>
				prev.map((application) => (application.id === id ? updated : application)),
			);
		} catch (err) {
			setActionError(getApiErrorMessage(err, "AdminApplications.errorActionFailed"));
		} finally {
			setActionLoadingId(null);
		}
	};

	return (
		<>
			<PageHeader
				badge={t("AdminApplications.badge")}
				title={t("AdminApplications.title")}
				subtitle={t("AdminApplications.subtitle")}
			/>

			{actionError && (
				<Alert
					variant="danger"
					title={t("AdminApplications.errorActionFailed")}
					onClose={() => setActionError(null)}
					className="mb-6"
				>
					{t(actionError)}
				</Alert>
			)}

			<ResultsState
				loading={resultsStatus === "loading"}
				error={
					resultsStatus === "error"
						? t(loadError ?? "AdminApplications.errorLoadFailed")
						: null
				}
				isEmpty={
					resultsStatus === "empty" ||
					(resultsStatus === "results" && applications.length === 0)
				}
				emptyMessage={t("AdminApplications.emptyMessage")}
				layout="list"
				skeletonCount={limit}
				skeletonClassName="h-16 min-w-full bg-surface-raised"
				onRetry={() => setRefreshKey((prev) => prev + 1)}
			>
				<div className="hidden md:block">
					<Table>
						<Table.ScrollContainer>
							<Table.Content aria-label={t("AdminApplications.tableApplicant")}>
								<Table.Header className="bg-surface-raised">
									<Table.Column isRowHeader>
										{t("AdminApplications.tableApplicant")}
									</Table.Column>
									<Table.Column>
										{t("AdminApplications.tableReason")}
									</Table.Column>
									<Table.Column>{t("AdminApplications.tableDate")}</Table.Column>
									<Table.Column>
										{t("AdminApplications.tableStatus")}
									</Table.Column>
									<Table.Column>
										{t("AdminApplications.tableDocument")}
									</Table.Column>
									<Table.Column>
										{t("AdminApplications.tableActions")}
									</Table.Column>
								</Table.Header>

								<Table.Body>
									{paginatedApplications.map((application) => {
										const submitted = formatDate(
											application.submitted_at,
											language,
										);

										return (
											<Table.Row key={application.id}>
												<Table.Cell>
													<div className="flex items-center gap-2.5">
														<Avatar
															name={application.users.id}
															alt={application.users.display_name}
															src={
																application.users.avatar_path ??
																undefined
															}
															size="sm"
														/>
														<div className="flex min-w-0 flex-col">
															<span className="truncate text-xs font-semibold text-default">
																{application.users.display_name}
															</span>
															<span className="truncate text-[11px] text-tertiary">
																{application.users.email}
															</span>
														</div>
													</div>
												</Table.Cell>

												<Table.Cell>
													<p className="line-clamp-2 max-w-xs text-xs text-secondary">
														{application.reason}
													</p>
												</Table.Cell>

												<Table.Cell className="whitespace-nowrap text-xs text-secondary">
													{submitted.day} {submitted.month}{" "}
													{submitted.year}
												</Table.Cell>

												<Table.Cell>
													<Chip
														color={
															STATUS_CHIP_COLOR[application.status]
														}
														variant="secondary"
													>
														{t(
															`BecomeOrganizer.status.${application.status}`,
														)}
													</Chip>
												</Table.Cell>

												<Table.Cell>
													<Button
														variant="secondary"
														size="sm"
														isPending={openingPdfId === application.id}
														isDisabled={openingPdfId !== null}
														onClick={() => handleOpenPdf(application)}
													>
														<LuFileText className="size-3.5" />
														{t("AdminApplications.openPdf")}
														<LuExternalLink className="size-3" />
													</Button>
												</Table.Cell>

												<Table.Cell>
													{application.status === "pending" && (
														<div className="flex items-center gap-1.5">
															<Button
																variant="primary"
																size="sm"
																isPending={
																	actionLoadingId ===
																	application.id
																}
																isDisabled={
																	actionLoadingId !== null
																}
																onClick={() =>
																	handleApprove(application.id)
																}
															>
																{t(
																	"AdminApplications.actionApprove",
																)}
															</Button>
															<Button
																variant="danger"
																size="sm"
																isPending={
																	actionLoadingId ===
																	application.id
																}
																isDisabled={
																	actionLoadingId !== null
																}
																onClick={() =>
																	handleReject(application.id)
																}
															>
																{t(
																	"AdminApplications.actionReject",
																)}
															</Button>
														</div>
													)}
												</Table.Cell>
											</Table.Row>
										);
									})}
								</Table.Body>
							</Table.Content>
						</Table.ScrollContainer>
					</Table>
				</div>

				<div className="flex flex-col gap-4 md:hidden">
					{paginatedApplications.map((application) => {
						const submitted = formatDate(application.submitted_at, language);

						return (
							<div
								key={application.id}
								className="flex flex-col gap-3 rounded-xl border-thin border-default bg-surface-raised p-4"
							>
								<div className="flex items-start justify-between gap-3">
									<div className="flex min-w-0 items-center gap-2.5">
										<Avatar
											name={application.users.id}
											alt={application.users.display_name}
											src={application.users.avatar_path ?? undefined}
											size="sm"
										/>
										<div className="flex min-w-0 flex-col">
											<span className="truncate text-sm font-semibold text-default">
												{application.users.display_name}
											</span>
											<span className="truncate text-xs text-tertiary">
												{application.users.email}
											</span>
										</div>
									</div>
									<Chip
										color={STATUS_CHIP_COLOR[application.status]}
										variant="secondary"
									>
										{t(`BecomeOrganizer.status.${application.status}`)}
									</Chip>
								</div>

								<p className="text-xs leading-relaxed text-secondary">
									{application.reason}
								</p>

								<div className="flex items-center justify-between border-t border-default pt-2 text-xs text-secondary">
									<span>
										{submitted.day} {submitted.month} {submitted.year}
									</span>
									<Button
										variant="secondary"
										size="sm"
										isPending={openingPdfId === application.id}
										isDisabled={openingPdfId !== null}
										onClick={() => handleOpenPdf(application)}
									>
										<LuFileText className="size-3.5" />
										{t("AdminApplications.openPdf")}
									</Button>
								</div>

								{application.status === "pending" && (
									<div className="flex items-center gap-2 border-t border-default pt-2">
										<Button
											variant="primary"
											size="sm"
											className="flex-1"
											isPending={actionLoadingId === application.id}
											isDisabled={actionLoadingId !== null}
											onClick={() => handleApprove(application.id)}
										>
											{t("AdminApplications.actionApprove")}
										</Button>
										<Button
											variant="danger"
											size="sm"
											className="flex-1"
											isPending={actionLoadingId === application.id}
											isDisabled={actionLoadingId !== null}
											onClick={() => handleReject(application.id)}
										>
											{t("AdminApplications.actionReject")}
										</Button>
									</div>
								)}
							</div>
						);
					})}
				</div>
			</ResultsState>

			{totalPages > 1 && (
				<Pagination
					page={currentPage}
					totalPages={totalPages}
					onPageChange={setCurrentPage}
					size="md"
					radius="md"
					variant="primary"
					className="mx-auto mt-10"
				/>
			)}
		</>
	);
};

export default OrganizerApplications;
