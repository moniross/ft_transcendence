import { useState } from "react";
import { Button, Badge, Alert, Avatar, Modal, Field, Input, Textarea } from "@/components/ui";
import { LuPlus, LuCheck, LuTrash2, LuMail, LuCalendar, LuInfo, LuUser } from "react-icons/lu";

export const DesignSystemPreview = () => {
	// Modal demo state
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Alert demo state
	const [showAlert, setShowAlert] = useState(true);

	// Form playground state
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		bio: "",
	});
	const [formError, setFormError] = useState(false);

	return (
		<div className="min-h-screen bg-bg-secondary px-4 py-12 md:px-8 lg:px-12">
			<div className="mx-auto max-w-6xl space-y-12">
				{/* Header */}
				<header className="flex flex-col gap-3 border-b-thin border-border-default pb-8">
					<div className="flex items-center gap-3">
						<Badge variant="primary" size="md">
							Internal Tool
						</Badge>
						<span className="text-xs font-mono text-text-tertiary">
							/design-system (7itach hadi temp page generatha kamlha b AI :) )
						</span>
					</div>

					<h1 className="font-display text-3xl font-bold tracking-tight text-text-default md:text-5xl">
						Design System & Component Catalog
					</h1>

					<p className="max-w-3xl text-sm text-text-secondary md:text-base">
						A live visual inventory and reference table of all UI primitives, design
						tokens, and form controls in the Event Platform. Use this catalog to verify
						styling consistency and understand component APIs.
					</p>
				</header>

				{/* 1. Design Tokens Table */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							1. Design Tokens Reference
						</h2>
						<p className="text-sm text-text-secondary">
							Core semantic colors, typography, border widths, and icon sizing scales.
						</p>
					</div>

					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b-thin border-border-default text-text-tertiary">
									<th className="py-2 pr-4 font-medium">Category</th>
									<th className="py-2 pr-4 font-medium">Token / Utility Class</th>
									<th className="py-2 pr-4 font-medium">Preview / Swatch</th>
									<th className="py-2 font-medium">Description</th>
								</tr>
							</thead>
							<tbody className="divide-y-thin divide-border-tertiary text-text-default">
								<tr>
									<td className="py-3 pr-4 font-medium">Primary Brand</td>
									<td className="py-3 pr-4 font-mono text-xs text-text-primary">
										bg-bg-primary
									</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md bg-bg-primary" />
									</td>
									<td className="py-3 text-text-secondary">
										Main brand accent, primary CTA background
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Brand Subdued</td>
									<td className="py-3 pr-4 font-mono text-xs text-text-primary">
										bg-bg-primary-subdued
									</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md border-thin border-border-primary/30 bg-bg-primary-subdued" />
									</td>
									<td className="py-3 text-text-secondary">
										Tinted surface for badges, alerts, active nav items
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Surface Default</td>
									<td className="py-3 pr-4 font-mono text-xs">bg-bg-default</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md border-thin border-border-default bg-bg-default" />
									</td>
									<td className="py-3 text-text-secondary">
										Primary card and container background (pure white)
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Surface Secondary</td>
									<td className="py-3 pr-4 font-mono text-xs">bg-bg-secondary</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md border-thin border-border-default bg-bg-secondary" />
									</td>
									<td className="py-3 text-text-secondary">
										App body / canvas background (#fcfcfc)
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Surface Tertiary</td>
									<td className="py-3 pr-4 font-mono text-xs">bg-bg-tertiary</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md bg-bg-tertiary" />
									</td>
									<td className="py-3 text-text-secondary">
										Footer, hover states, secondary badges
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Success Status</td>
									<td className="py-3 pr-4 font-mono text-xs text-text-success">
										bg-bg-success-subdued
									</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md bg-bg-success-subdued" />
									</td>
									<td className="py-3 text-text-secondary">
										Success alerts, positive badges, confirmation chips
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Warning Status</td>
									<td className="py-3 pr-4 font-mono text-xs text-text-warning">
										bg-bg-warning-subdued
									</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md bg-bg-warning-subdued" />
									</td>
									<td className="py-3 text-text-secondary">
										Pending states, warnings, caution alerts
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Error / Danger</td>
									<td className="py-3 pr-4 font-mono text-xs text-text-error">
										bg-bg-error-subdued
									</td>
									<td className="py-3 pr-4">
										<div className="size-6 rounded-md bg-bg-error-subdued" />
									</td>
									<td className="py-3 text-text-secondary">
										Validation errors, delete buttons, error alerts
									</td>
								</tr>
								<tr>
									<td className="py-3 pr-4 font-medium">Icon Sizing</td>
									<td className="py-3 pr-4 font-mono text-xs">
										size-icon-sm / md / lg
									</td>
									<td className="py-3 pr-4">
										<div className="flex items-center gap-2 text-icon-secondary">
											<LuInfo className="size-icon-sm" />
											<LuInfo className="size-icon-md" />
											<LuInfo className="size-icon-lg" />
										</div>
									</td>
									<td className="py-3 text-text-secondary">
										Standard icon scales: 16px (sm), 20px (md), 24px (lg)
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>

				{/* 2. Button Component */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							2. Button Component
						</h2>
						<p className="text-sm text-text-secondary">
							Always renders a native{" "}
							<code className="font-mono text-xs">&lt;button&gt;</code>. Supports
							variants, sizes, icon slots, and loading state.
						</p>
					</div>

					{/* Live Demos */}
					<div className="space-y-4 rounded-lg bg-bg-secondary p-4">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
							Live Examples
						</h3>

						{/* Variants */}
						<div className="flex flex-wrap items-center gap-3">
							<Button variant="primary">Primary</Button>
							<Button variant="secondary">Secondary</Button>
							<Button variant="outline">Outline</Button>
							<Button variant="danger">Danger</Button>
							<Button variant="link">Link Style</Button>
						</div>

						{/* Sizes */}
						<div className="flex flex-wrap items-center gap-3">
							<Button size="sm">Small (sm)</Button>
							<Button size="md">Medium (md)</Button>
							<Button size="lg">Large (lg)</Button>
						</div>

						{/* Icons & States */}
						<div className="flex flex-wrap items-center gap-3">
							<Button leftIcon={<LuPlus className="size-icon-sm" />}>Add Item</Button>
							<Button rightIcon={<LuCheck className="size-icon-sm" />}>Saved</Button>
							<Button loading>Loading</Button>
							<Button disabled>Disabled</Button>
							<Button variant="outline" iconOnly size="sm" title="Delete">
								<LuTrash2 className="size-icon-sm" />
							</Button>
						</div>
					</div>

					{/* Props Table */}
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b-thin border-border-default text-text-tertiary">
									<th className="py-2 pr-4 font-medium">Prop</th>
									<th className="py-2 pr-4 font-medium">Type</th>
									<th className="py-2 pr-4 font-medium">Default</th>
									<th className="py-2 font-medium">Description</th>
								</tr>
							</thead>
							<tbody className="divide-y-thin divide-border-tertiary text-text-default font-mono text-xs">
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										variant
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">
										'primary' | 'secondary' | 'outline' | 'danger' | 'link'
									</td>
									<td className="py-2.5 pr-4 text-text-tertiary">'primary'</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Visual appearance theme
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										size
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">
										'sm' | 'md' | 'lg'
									</td>
									<td className="py-2.5 pr-4 text-text-tertiary">'md'</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Height, padding, and text size
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										loading
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">boolean</td>
									<td className="py-2.5 pr-4 text-text-tertiary">false</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Renders a spinner and disables interaction
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										iconOnly
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">boolean</td>
									<td className="py-2.5 pr-4 text-text-tertiary">false</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Formats button as square for standalone icons
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										leftIcon / rightIcon
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">ReactNode</td>
									<td className="py-2.5 pr-4 text-text-tertiary">-</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Slot for decorative or action icons
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>

				{/* 3. Badge Component */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							3. Badge Component
						</h2>
						<p className="text-sm text-text-secondary">
							Compact status tags and category pills.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-bg-secondary p-4">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
							Live Examples
						</h3>

						<div className="flex flex-wrap items-center gap-3">
							<Badge variant="primary">Technology</Badge>
							<Badge variant="secondary">Community</Badge>
							<Badge variant="success" withDot>
								Published
							</Badge>
							<Badge variant="warning" withDot>
								Pending Review
							</Badge>
							<Badge variant="error" withDot>
								Sold Out
							</Badge>
							<Badge variant="outline" shape="rounded">
								Outline Rounded
							</Badge>
							<Badge size="sm" variant="success">
								Small
							</Badge>
							<Badge size="lg" variant="primary">
								Large
							</Badge>
						</div>
					</div>

					{/* Props Table */}
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b-thin border-border-default text-text-tertiary">
									<th className="py-2 pr-4 font-medium">Prop</th>
									<th className="py-2 pr-4 font-medium">Type</th>
									<th className="py-2 pr-4 font-medium">Default</th>
									<th className="py-2 font-medium">Description</th>
								</tr>
							</thead>
							<tbody className="divide-y-thin divide-border-tertiary text-text-default font-mono text-xs">
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										variant
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">
										'primary' | 'secondary' | 'neutral' | 'success' | 'warning'
										| 'error' | 'outline'
									</td>
									<td className="py-2.5 pr-4 text-text-tertiary">'primary'</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Color theme
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										shape
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">
										'pill' | 'rounded'
									</td>
									<td className="py-2.5 pr-4 text-text-tertiary">'pill'</td>
									<td className="py-2.5 font-sans text-text-secondary">
										'rounded-full' vs 'rounded-md'
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pr-4 font-semibold text-text-primary">
										withDot
									</td>
									<td className="py-2.5 pr-4 text-text-secondary">boolean</td>
									<td className="py-2.5 pr-4 text-text-tertiary">false</td>
									<td className="py-2.5 font-sans text-text-secondary">
										Displays a circular status indicator
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>

				{/* 4. Alert Component */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							4. Alert Component
						</h2>
						<p className="text-sm text-text-secondary">
							Contextual feedback and system status banners.
						</p>
					</div>

					<div className="space-y-3 rounded-lg bg-bg-secondary p-4">
						<Alert variant="info" title="Information Note">
							Registration closes 24 hours prior to event start.
						</Alert>

						<Alert variant="success" title="Success!">
							Your ticket reservation was confirmed.
						</Alert>

						<Alert variant="warning" title="Warning">
							Only 3 seats remaining for this session.
						</Alert>

						<Alert variant="error" title="Action Failed">
							Unable to process payment. Please verify your billing details.
						</Alert>

						{showAlert ? (
							<Alert
								variant="neutral"
								title="Dismissible Alert"
								onClose={() => setShowAlert(false)}
							>
								Click the close icon to dismiss this message.
							</Alert>
						) : (
							<Button size="sm" variant="outline" onClick={() => setShowAlert(true)}>
								Restore Dismissed Alert
							</Button>
						)}
					</div>
				</section>

				{/* 5. Avatar Component */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							5. Avatar Component
						</h2>
						<p className="text-sm text-text-secondary">
							User profile picture with automatic fallback to user initials when no
							image is provided or if the URL fails.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-6 rounded-lg bg-bg-secondary p-4">
						<div className="flex flex-col items-center gap-1">
							<Avatar
								src="https://images.unsplash.com/photo-1534528741775-53994a69daeb"
								name="Sarah Connor"
								size="lg"
							/>
							<span className="text-xs text-text-tertiary">Image (lg)</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar name="Mohamed Ait Youssef" size="lg" />
							<span className="text-xs text-text-tertiary">Initials "MA"</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar name="Alex" size="md" variant="secondary" />
							<span className="text-xs text-text-tertiary">Secondary (md)</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar size="sm" />
							<span className="text-xs text-text-tertiary">Fallback "?" (sm)</span>
						</div>
					</div>
				</section>

				{/* 6. Form System */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							6. Form Suite (Field, Input, Textarea)
						</h2>
						<p className="text-sm text-text-secondary">
							Simple, predictable form controls without hidden context or confusing ID
							linking.
						</p>
					</div>

					<div className="grid gap-6 md:grid-cols-2">
						{/* Interactive Form */}
						<div className="space-y-4 rounded-lg bg-bg-secondary p-5">
							<h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
								Live Interactive Form
							</h3>

							<Field label="Full Name" required hint="Enter your legal name">
								<Input
									placeholder="e.g. John Doe"
									leftIcon={
										<LuUser className="size-icon-sm text-icon-secondary" />
									}
									value={formData.name}
									onChange={(e) =>
										setFormData({ ...formData, name: e.target.value })
									}
								/>
							</Field>

							<Field
								label="Email Address"
								required
								error={formError ? "Please enter a valid email address" : undefined}
							>
								<Input
									type="email"
									placeholder="john@example.com"
									leftIcon={
										<LuMail className="size-icon-sm text-icon-secondary" />
									}
									value={formData.email}
									onChange={(e) =>
										setFormData({ ...formData, email: e.target.value })
									}
								/>
							</Field>

							<Field label="Bio / Note" hint="Max 250 characters">
								<Textarea
									placeholder="Tell us a little about yourself..."
									value={formData.bio}
									onChange={(e) =>
										setFormData({ ...formData, bio: e.target.value })
									}
								/>
							</Field>

							<div className="flex items-center gap-3 pt-2">
								<Button
									variant={formError ? "outline" : "danger"}
									size="sm"
									onClick={() => setFormError((prev) => !prev)}
								>
									{formError ? "Clear Error State" : "Simulate Error State"}
								</Button>
							</div>
						</div>

						{/* Form Control Specs Table */}
						<div className="space-y-4">
							<h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
								Form Components Guide
							</h3>

							<div className="space-y-3 text-xs">
								<div className="rounded-lg border-thin border-border-default p-3">
									<h4 className="font-semibold text-text-default">
										&lt;Field&gt;
									</h4>
									<p className="mt-1 text-text-secondary">
										Layout wrapper providing{" "}
										<code className="font-mono">label</code>, required{" "}
										<span className="text-text-error">*</span>,{" "}
										<code className="font-mono">hint</code>, and{" "}
										<code className="font-mono">error</code> message.
									</p>
								</div>

								<div className="rounded-lg border-thin border-border-default p-3">
									<h4 className="font-semibold text-text-default">
										&lt;Input&gt;
									</h4>
									<p className="mt-1 text-text-secondary">
										Custom styled input supporting{" "}
										<code className="font-mono">leftIcon</code>,{" "}
										<code className="font-mono">rightIcon</code>, and{" "}
										<code className="font-mono">size</code> (sm, md, lg).
									</p>
								</div>

								<div className="rounded-lg border-thin border-border-default p-3">
									<h4 className="font-semibold text-text-default">
										&lt;Textarea&gt;
									</h4>
									<p className="mt-1 text-text-secondary">
										Multiline resizable textarea sharing the same borders and
										focus ring as Input.
									</p>
								</div>
							</div>
						</div>
					</div>
				</section>

				{/* 7. Modal Component */}
				<section className="space-y-6 rounded-xl border-thin border-border-default bg-bg-default p-6 shadow-sm">
					<div>
						<h2 className="font-display text-xl font-bold text-text-default">
							7. Modal Component
						</h2>
						<p className="text-sm text-text-secondary">
							Portal-based dialog with backdrop blur, escape key listener, and
							compound subcomponents.
						</p>
					</div>

					<div className="rounded-lg bg-bg-secondary p-4">
						<Button variant="primary" onClick={() => setIsModalOpen(true)}>
							Open Demo Modal
						</Button>

						<Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} size="md">
							<Modal.Header>
								<div className="flex items-center gap-2">
									<LuCalendar className="size-icon-md text-icon-primary" />
									<h3 className="font-display text-lg font-semibold text-text-default">
										Event Details Dialog
									</h3>
								</div>
							</Modal.Header>

							<Modal.Body>
								<p className="text-sm text-text-secondary leading-relaxed">
									This is a demo of the compound Modal component. It features
									Escape key closing, backdrop dismissal, and semantic design
									tokens.
								</p>
							</Modal.Body>

							<Modal.Footer className="flex justify-end gap-2 p-2">
								<Button variant="outline" onClick={() => setIsModalOpen(false)}>
									Cancel
								</Button>
								<Button variant="primary" onClick={() => setIsModalOpen(false)}>
									Confirm
								</Button>
							</Modal.Footer>
						</Modal>
					</div>
				</section>
			</div>
		</div>
	);
};

export default DesignSystemPreview;
