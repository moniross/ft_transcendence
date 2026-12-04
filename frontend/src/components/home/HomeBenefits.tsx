import { Card } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuSparkles, LuTicket, LuUsers } from "react-icons/lu";

export const HomeBenefits = () => {
	const { t } = useTranslation();

	const benefits = [
		{
			icon: LuSparkles,
			tint: "bg-primary-secondary text-primary",
			title: t("HomeBenefits.curatedTitle"),
			description: t("HomeBenefits.curatedDescription"),
		},
		{
			icon: LuTicket,
			tint: "bg-success-secondary text-success",
			title: t("HomeBenefits.bookingTitle"),
			description: t("HomeBenefits.bookingDescription"),
		},
		{
			icon: LuUsers,
			tint: "bg-highlight-secondary text-highlight",
			title: t("HomeBenefits.communityTitle"),
			description: t("HomeBenefits.communityDescription"),
		},
	];

	return (
		<section className="flex flex-col gap-4 text-start">
			<div className="flex flex-col gap-1">
				<p className="text-xs font-semibold uppercase tracking-wide text-primary">
					{t("HomeBenefits.label")}
				</p>
				<h2 className="font-display text-2xl font-bold text-default md:text-3xl">
					{t("HomeBenefits.title")}
				</h2>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				{benefits.map(({ icon: Icon, tint, title, description }) => (
					<Card
						key={title}
						className="flex-row items-start gap-4 rounded-2xl border-thin border-secondary bg-surface-raised p-5"
					>
						<span
							className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tint}`}
						>
							<Icon className="size-5" aria-hidden="true" />
						</span>
						<Card.Content className="gap-1 p-0">
							<Card.Title className="text-md font-semibold text-default">
								{title}
							</Card.Title>
							<Card.Description className="text-sm text-secondary">
								{description}
							</Card.Description>
						</Card.Content>
					</Card>
				))}
			</div>
		</section>
	);
};

export default HomeBenefits;
