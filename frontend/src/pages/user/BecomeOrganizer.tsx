import { useState } from "react";
import { Form, Input, Label, TextArea, TextField } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuSend } from "react-icons/lu";

import { Alert, Button } from "@/components/ui";

export const BecomeOrganizer = () => {
	const { t } = useTranslation();
	const [submitted, setSubmitted] = useState(false);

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

	const handleSubmit: React.ComponentProps<typeof Form>["onSubmit"] = (event) => {
		event.preventDefault();
		// TODO: Submit organizer application form data to backend API
		setSubmitted(true);
	};

	return (
		<section className="flex flex-1 items-center justify-center px-4 py-10 md:px-8 md:py-16 lg:py-24">
			<div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-5 lg:gap-16">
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

				<Form
					onSubmit={handleSubmit}
					className="flex flex-col gap-5 rounded-xl border-thin border-default bg-surface-raised p-6 shadow-raised md:p-8 lg:col-span-3"
				>
					<h2 className="w-full border-b-thin border-secondary pb-5 font-display text-lg font-semibold text-default">
						{t("BecomeOrganizer.formTitle")}
					</h2>

					{submitted && (
						<Alert
							variant="success"
							title={t("BecomeOrganizer.successTitle")}
							onClose={() => setSubmitted(false)}
						>
							{t("BecomeOrganizer.successMessage")}
						</Alert>
					)}

					<div className="grid w-full gap-5 md:grid-cols-2">
						<TextField isRequired>
							<Label>{t("BecomeOrganizer.organizationNameLabel")}</Label>
							<Input
								name="organizationName"
								variant="secondary"
								placeholder={t("BecomeOrganizer.organizationNamePlaceholder")}
								className="border border-default"
							/>
						</TextField>

						<TextField isRequired>
							<Label>{t("BecomeOrganizer.phoneLabel")}</Label>
							<Input
								name="phone"
								type="tel"
								variant="secondary"
								placeholder={t("BecomeOrganizer.phonePlaceholder")}
								className="border border-default"
							/>
						</TextField>
					</div>

					<TextField isRequired className="w-full">
						<Label>{t("BecomeOrganizer.reasonLabel")}</Label>
						<TextArea
							name="reason"
							variant="secondary"
							placeholder={t("BecomeOrganizer.reasonPlaceholder")}
							className="border border-default"
						/>
					</TextField>

					<TextField className="w-full">
						<Label>{t("BecomeOrganizer.experienceLabel")}</Label>
						<TextArea
							name="experience"
							variant="secondary"
							placeholder={t("BecomeOrganizer.experiencePlaceholder")}
							className="border border-default"
						/>
					</TextField>

					<div className="flex w-full flex-col gap-3 border-t-thin border-secondary pt-5 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-xs text-tertiary">{t("BecomeOrganizer.privacyNote")}</p>

						<Button type="submit">
							{t("BecomeOrganizer.submit")}
							<LuSend className="rtl:-scale-x-100" />
						</Button>
					</div>
				</Form>
			</div>
		</section>
	);
};

export default BecomeOrganizer;
