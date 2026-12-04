import { Separator } from "@heroui/react";
import { useTranslation } from "react-i18next";

import { useLanguage } from "@/hooks";
import type { MeUser } from "@/types";
import { formatDate } from "@/utils/formatDate";

interface ProfileCommunityProps {
	user: MeUser;
}

export const ProfileCommunity = ({ user }: ProfileCommunityProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();

	const joined = formatDate(String(user.created_at), language);
	const memberSince = `${joined.day} ${joined.month} ${joined.year}`;

	const communityStats = [
		{ label: t("ProfileCommunity.events"), value: 86 },
		{ label: t("ProfileCommunity.tickets"), value: 76 },
	];

	return (
		<div className="flex flex-col justify-around gap-5 rounded-xl border-thin border-default bg-surface-raised p-4 shadow-raised sm:p-6 lg:flex-2">
			<section>
				<h2 className="mb-3 font-semibold">{t("ProfileCommunity.community")}</h2>

				<dl className="flex gap-2 rounded-lg bg-surface p-3 text-center">
					{communityStats.map(({ label, value }) => (
						<div key={label} className="flex flex-1 flex-col-reverse">
							<dt className="text-xs font-semibold text-highlight">{label}</dt>
							<dd className="text-lg font-bold">{value}</dd>
						</div>
					))}
				</dl>
			</section>

			<Separator variant="secondary" />

			<section>
				<h2 className="mb-3 font-semibold">{t("ProfileCommunity.accountInfo")}</h2>

				<dl className="flex flex-col gap-3 text-sm">
					<div className="flex justify-between gap-3">
						<dt>{t("ProfileCommunity.email")}</dt>
						<dd className="text-end text-secondary">{user.email}</dd>
					</div>

					<div className="flex justify-between gap-3">
						<dt>{t("ProfileCommunity.memberSince")}</dt>
						<dd className="text-end text-secondary">{memberSince}</dd>
					</div>
				</dl>
			</section>
		</div>
	);
};

export default ProfileCommunity;
