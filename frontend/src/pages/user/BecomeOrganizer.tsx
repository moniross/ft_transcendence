import { useState } from "react";
import { LuSend } from "react-icons/lu";

import { Field, Input, Textarea, Button, Alert } from "@/components/ui";

import type { ChangeEvent, SubmitEvent } from "react";

const BENEFITS = [
	{
		title: "List your halls",
		text: "Add your venues, photos and prices in one place.",
	},
	{
		title: "Manage bookings",
		text: "See every request and answer clients quickly.",
	},
	{
		title: "Reach more clients",
		text: "Families and companies find your events on the platform.",
	},
];

export const BecomeOrganizer = () => {
	const [submitted, setSubmitted] = useState(false);
	const [formData, setFormData] = useState({
		organizationName: "",
		phone: "",
		reason: "",
		experience: "",
	});

	const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = event.target;

		setFormData((previous) => ({
			...previous,
			[name]: value,
		}));
	};

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		// TODO: Submit organizer application form data to backend API
		setSubmitted(true);
	};

	return (
		<section className="flex flex-1 items-center justify-center bg-bg-secondary px-4 py-10 md:px-8 md:py-16 lg:py-24">
			<div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-5 lg:gap-16">
				<div className="flex flex-col gap-8 lg:col-span-2 lg:pt-4">
					<div className="flex flex-col gap-3">
						<h1 className="font-display text-3xl font-bold tracking-tight text-text-default md:text-4xl">
							Become an Organizer
						</h1>

						<p className="max-w-sm text-sm text-text-secondary md:text-base">
							Submit your application to become an event organizer. We review every
							request and reply by phone.
						</p>
					</div>

					<ul className="flex flex-col gap-5">
						{BENEFITS.map((benefit) => (
							<li
								key={benefit.title}
								className="flex flex-col gap-1 border-l-thick border-border-primary pl-4"
							>
								<span className="font-display text-base font-semibold text-text-default">
									{benefit.title}
								</span>
								<span className="text-sm text-text-tertiary">{benefit.text}</span>
							</li>
						))}
					</ul>
				</div>

				<form
					onSubmit={handleSubmit}
					className="flex flex-col gap-5 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm md:p-8 lg:col-span-3"
				>
					<div className="flex flex-col gap-1 border-b-thin border-border-tertiary pb-5">
						<h2 className="font-display text-lg font-semibold text-text-default">
							Your application
						</h2>
					</div>

					{submitted && (
						<Alert
							variant="success"
							title="Application submitted!"
							onClose={() => setSubmitted(false)}
						>
							Thank you for applying. We will review your application and contact you
							soon.
						</Alert>
					)}

					<div className="grid gap-5 md:grid-cols-2">
						<Field label="Organization name" required>
							<Input
								name="organizationName"
								value={formData.organizationName}
								onChange={handleChange}
								placeholder="Your organization"
								required
							/>
						</Field>

						<Field label="Phone number" required>
							<Input
								name="phone"
								value={formData.phone}
								onChange={handleChange}
								placeholder="+212 ..."
								required
							/>
						</Field>
					</div>

					<Field label="Why do you want to become an organizer?" required>
						<Textarea
							name="reason"
							value={formData.reason}
							onChange={handleChange}
							placeholder="Tell us why..."
							required
						/>
					</Field>

					<Field label="Previous experience">
						<Textarea
							name="experience"
							value={formData.experience}
							onChange={handleChange}
							placeholder="Describe your previous event experience..."
						/>
					</Field>

					<div className="flex flex-col gap-3 border-t-thin border-border-tertiary pt-5 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-xs text-text-tertiary">
							We only use your details to review this application.
						</p>

						<Button type="submit" className="w-full sm:w-auto" rightIcon={<LuSend />}>
							Submit
						</Button>
					</div>
				</form>
			</div>
		</section>
	);
};

export default BecomeOrganizer;
