import { useTranslation } from "react-i18next";

import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { TicketCheckIn } from "@/components/tickets/TicketCheckIn";

export const CheckIn = () => {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-4">
			<PageHeader title={t("CheckIn.pageTitle")} subtitle={t("CheckIn.pageSubtitle")} />
			<TicketCheckIn className="max-w-xl" showHeading={false} />
		</div>
	);
};

export default CheckIn;
