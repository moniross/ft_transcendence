import { useTranslation } from "react-i18next";
import { LuArrowRight } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import eventTicket from "@/assets/event-ticket.svg";
import { Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks";

export const HomeOrganizerBanner = () => {
	const { t } = useTranslation();
	const { user } = useAuth();
	const navigate = useNavigate();

	const target =
		user?.user_role === "ORGANIZER" ? ROUTES.DASHBOARD_CREATE_EVENT : ROUTES.BECOME_ORGANIZER;

	return (
		<section className="flex flex-col items-center gap-6 rounded-2xl bg-inverse p-6 text-center text-inverse md:flex-row md:gap-10 md:p-10 md:text-start">
			<img src={eventTicket} alt="" aria-hidden="true" className="w-32 shrink-0 md:w-44" />

			<div className="flex flex-1 flex-col gap-3">
				<p className="text-xs font-semibold uppercase tracking-wide opacity-70">
					{t("HomeOrganizerBanner.eyebrow")}
				</p>
				<h2 className="font-display text-2xl font-bold md:text-3xl">
					{t("HomeOrganizerBanner.title")}
				</h2>
				<p className="max-w-xl text-sm opacity-80 md:text-md">
					{t("HomeOrganizerBanner.description")}
				</p>
			</div>

			<Button
				variant="tertiary"
				onPress={() => navigate(target)}
				className="shrink-0 bg-surface-raised text-default"
			>
				{t("HomeOrganizerBanner.startCreating")}
				<LuArrowRight className="size-4 rtl:-scale-x-100" />
			</Button>
		</section>
	);
};

export default HomeOrganizerBanner;
