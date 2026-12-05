import { useTranslation } from "react-i18next";

export const OrganizerIntro = () => {
	const { t } = useTranslation();

	const benefits = [
		{
			title: t("BecomeOrganizer.listHallsTitle"),
			text: t("BecomeOrganizer.listHallsDescription"),
		},
		{
			title: t("BecomeOrganizer.manageBookingsTitle"),
			text: t("BecomeOrganizer.manageBookingsDescription"),
		},
		{
			title: t("BecomeOrganizer.reachClientsTitle"),
			text: t("BecomeOrganizer.reachClientsDescription"),
		},
	];

	return (
		<div className="flex flex-col gap-8 lg:col-span-2 lg:pt-4">
			<div className="flex flex-col gap-3">
				<h1 className="font-display text-3xl font-bold tracking-tight text-default md:text-4xl">
					{t("BecomeOrganizer.title")}
				</h1>

				<p className="max-w-sm text-sm text-secondary md:text-md">
					{t("BecomeOrganizer.description")}
				</p>
			</div>

			<ul className="flex flex-col gap-5">
				{benefits.map((benefit, index) => (
					<li
						key={index}
						className="flex flex-col gap-1 border-s-thick border-primary ps-4"
					>
						<span className="font-display text-md font-semibold text-default">
							{benefit.title}
						</span>
						<span className="text-sm text-tertiary">{benefit.text}</span>
					</li>
				))}
			</ul>
		</div>
	);
};

export default OrganizerIntro;
