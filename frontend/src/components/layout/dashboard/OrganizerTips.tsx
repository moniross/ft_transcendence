import { Accordion, Card } from "@heroui/react";
import { LuImage, LuBadgeCheck, LuDollarSign, LuFileText, LuMapPin } from "react-icons/lu";
import { useTranslation } from "react-i18next";

const tips = [
	{
		id: "image",
		icon: LuImage,
	},
	{
		id: "title",
		icon: LuFileText,
	},
	{
		id: "description",
		icon: LuBadgeCheck,
	},
	{
		id: "location",
		icon: LuMapPin,
	},
	{
		id: "pricing",
		icon: LuDollarSign,
	},
];

export const OrganizerTips = () => {
	const { t } = useTranslation();

	return (
		<Card className="border border-default bg-surface rounded-xl shadow-sm">
			<Card.Header className="px-6 pt-5 pb-3">
				<div>
					<Card.Title className="text-sm font-semibold text-default uppercase tracking-wider">
						{t("OrganizerTips.title")}
					</Card.Title>
					<Card.Description className="text-xs text-secondary mt-0.5">
						{t("OrganizerTips.description")}
					</Card.Description>
				</div>
			</Card.Header>

			<div className="px-6 pb-5">
				<Accordion allowsMultipleExpanded>
					{tips.map(({ id, icon: Icon }) => (
						<Accordion.Item key={id} id={id}>
							<Accordion.Heading>
								<Accordion.Trigger className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-medium text-default transition-colors hover:text-primary focus:outline-none">
									<span className="flex items-center gap-2.5">
										<Icon className="size-4 shrink-0 text-primary" />
										{t(`OrganizerTips.items.${id}.title`)}
									</span>
									<Accordion.Indicator className="size-4 shrink-0 text-secondary transition-transform duration-200 group-data-expanded:rotate-180" />
								</Accordion.Trigger>
							</Accordion.Heading>
							<Accordion.Panel>
								<Accordion.Body className="pb-4 text-xs text-secondary leading-relaxed">
									{t(`OrganizerTips.items.${id}.body`)}
								</Accordion.Body>
							</Accordion.Panel>
						</Accordion.Item>
					))}
				</Accordion>
			</div>
		</Card>
	);
};

export default OrganizerTips;
