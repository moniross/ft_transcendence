import { useTranslation } from "react-i18next";
import { LuBellRing, LuLanguages, LuQrCode } from "react-icons/lu";

export const HomeAbout = () => {
	const { t } = useTranslation();

	const highlights = [
		{
			icon: LuLanguages,
			iconClass: "bg-primary-secondary text-primary",
			title: t("HomeAbout.languagesTitle"),
			description: t("HomeAbout.languagesDescription"),
		},
		{
			icon: LuQrCode,
			iconClass: "bg-success-secondary text-success",
			title: t("HomeAbout.ticketsTitle"),
			description: t("HomeAbout.ticketsDescription"),
		},
		{
			icon: LuBellRing,
			iconClass: "bg-warning-secondary text-warning",
			title: t("HomeAbout.updatesTitle"),
			description: t("HomeAbout.updatesDescription"),
		},
	];

	return (
		<section
			id="about"
			className="grid scroll-mt-28 grid-cols-1 items-center gap-8 text-start md:grid-cols-12 md:gap-12"
		>
			<div className="flex flex-col gap-3 md:col-span-6">
				<p className="text-xs font-semibold uppercase tracking-widest text-primary">
					{t("HomeAbout.label")}
				</p>
				<h2 className="font-display text-3xl font-bold leading-tight text-default md:text-4xl">
					{t("HomeAbout.title")}
				</h2>
				<p className="max-w-xl text-sm leading-relaxed text-secondary md:text-md">
					{t("HomeAbout.description")}
				</p>
			</div>

			<div className="flex flex-col gap-2 md:col-span-6">
				{highlights.map(({ icon: Icon, iconClass, title, description }) => (
					<div
						key={title}
						className="flex items-start gap-4 rounded-xl p-3.5 transition-colors hover:bg-surface-raised/70"
					>
						<span
							className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
						>
							<Icon className="size-5" />
						</span>
						<div className="flex flex-col gap-0.5">
							<h3 className="text-sm font-semibold text-default">{title}</h3>
							<p className="text-xs leading-relaxed text-secondary">{description}</p>
						</div>
					</div>
				))}
			</div>
		</section>
	);
};

export default HomeAbout;
