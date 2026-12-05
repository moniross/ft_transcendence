import { useEffect, useState } from "react";
import { Spinner, toast } from "@heroui/react";
import { useTranslation } from "react-i18next";

import { Alert } from "@/components/ui";
import { OrganizerApplicationForm } from "@/components/organizer/OrganizerApplicationForm";
import { OrganizerApplicationStatus } from "@/components/organizer/OrganizerApplicationStatus";
import { OrganizerIntro } from "@/components/organizer/OrganizerIntro";
import {
	fetchMyOrganizerApplication,
	withdrawOrganizerApplication,
} from "@/services/organizerApplicationService";
import type { OrganizerApplication } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";

export const BecomeOrganizer = () => {
	const { t } = useTranslation();
	const [application, setApplication] = useState<OrganizerApplication | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isWithdrawing, setIsWithdrawing] = useState(false);

	useEffect(() => {
		let cancelled = false;

		const loadApplication = async () => {
			try {
				const data = await fetchMyOrganizerApplication();
				if (!cancelled) {
					setApplication(data);
				}
			} catch (err) {
				if (!cancelled) {
					setError(getApiErrorMessage(err, t("BecomeOrganizer.loadError")));
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		};

		void loadApplication();
		return () => {
			cancelled = true;
		};
	}, [t]);

	const handleWithdraw = async () => {
		if (!application || isWithdrawing) {
			return;
		}
		setIsWithdrawing(true);
		setError(null);
		try {
			await withdrawOrganizerApplication(application.id);
			setApplication(null);
			toast.success(t("BecomeOrganizer.withdrawSuccess"));
		} catch (err) {
			setError(getApiErrorMessage(err, t("BecomeOrganizer.withdrawError")));
		} finally {
			setIsWithdrawing(false);
		}
	};

	const canSubmitNew = !application || application.status === "rejected";

	return (
		<section className="flex flex-1 items-center justify-center px-4 py-10 md:px-8 md:py-16 lg:py-24">
			<div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-5 lg:gap-16">
				<OrganizerIntro />

				<div className="flex flex-col gap-6 lg:col-span-3">
					{error && (
						<Alert variant="danger" onClose={() => setError(null)}>
							{error}
						</Alert>
					)}

					{loading ? (
						<div className="flex min-h-60 items-center justify-center rounded-xl border-thin border-default bg-surface-raised p-8 shadow-raised">
							<Spinner size="lg" />
						</div>
					) : (
						<>
							{application && (
								<OrganizerApplicationStatus
									application={application}
									isWithdrawing={isWithdrawing}
									onWithdraw={() => void handleWithdraw()}
								/>
							)}

							{canSubmitNew && (
								<OrganizerApplicationForm onSubmitted={setApplication} />
							)}
						</>
					)}
				</div>
			</div>
		</section>
	);
};

export default BecomeOrganizer;
