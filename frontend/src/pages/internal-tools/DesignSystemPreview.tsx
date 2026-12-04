import { useState } from "react";
import {
	Description,
	Dropdown,
	FieldError,
	Input,
	Label,
	Modal,
	Separator,
	TextArea,
	TextField,
} from "@heroui/react";
import {
	LuArrowRight,
	LuCalendar,
	LuCheck,
	LuChevronDown,
	LuInfo,
	LuMonitor,
	LuMoon,
	LuPlus,
	LuSettings,
	LuSun,
	LuTrash2,
	LuUser,
} from "react-icons/lu";

import { LanguageSwitcher } from "@/components/settings/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/settings/ThemeSwitcher";
import {
	Alert,
	Avatar,
	Breadcrumbs,
	Button,
	Chip,
	Link,
	Pagination,
	ResultsState,
	SearchField,
	Tabs,
} from "@/components/ui";

export const DesignSystemPreview = () => {
	// Modal demo state
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Alert demo state
	const [showAlert, setShowAlert] = useState(true);

	// Pagination demo state
	const [currentPage, setCurrentPage] = useState(1);

	// SearchField demo state
	const [searchQuery, setSearchQuery] = useState("");

	// ResultsState demo state
	const [resultsStatus, setResultsStatus] = useState<"results" | "loading" | "error" | "empty">(
		"results",
	);

	// Tabs demo state
	const [activeTab, setActiveTab] = useState("all");

	// Form playground state
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		bio: "",
	});
	const [formError, setFormError] = useState(false);

	return (
		<div className="min-h-screen px-4 py-8 sm:py-12 md:px-8 lg:px-12">
			<div className="mx-auto max-w-6xl space-y-8 sm:space-y-12">
				{/* Top Bar with Quick Controls */}
				<header className="flex flex-col gap-4 border-b-thin border-default pb-8">
					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-3">
							<Chip variant="primary" size="md">
								Internal Tool
							</Chip>
							<span className="font-mono text-xs text-tertiary">/design-system</span>
						</div>

						{/* Quick switches for Theme and Language */}
						<div className="flex flex-wrap items-center gap-3">
							<div className="w-36">
								<LanguageSwitcher />
							</div>
							<div className="w-36">
								<ThemeSwitcher />
							</div>
							<Link
								href="/"
								variant="primary"
								className="inline-flex items-center gap-1 text-sm font-medium"
							>
								Back to App <LuArrowRight className="size-3.5 rtl:-scale-x-100" />
							</Link>
						</div>
					</div>

					<h1 className="font-display text-3xl font-bold tracking-tight text-default md:text-5xl">
						Design System & Component Catalog
					</h1>

					<p className="max-w-3xl text-sm text-secondary md:text-base">
						A live visual inventory and reference table of all 10 shared UI primitives
						from <code className="font-mono text-xs">@/components/ui</code>, semantic
						design tokens, and raw HeroUI primitives. Use this page to verify styling
						consistency across light mode, dark mode, mobile viewports, and Arabic RTL.
					</p>
				</header>

				{/* 1. Design Tokens Table */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<h2 className="font-display text-xl font-bold text-default">
							1. Design Tokens Reference
						</h2>
						<p className="text-sm text-secondary">
							Core semantic colors, surfaces, status tokens, and icon sizing scale.
						</p>
					</div>

					<div className="overflow-x-auto">
						<table className="w-full text-start text-sm">
							<thead>
								<tr className="border-b-thin border-default text-tertiary">
									<th className="py-2 pe-4 font-medium">Category</th>
									<th className="py-2 pe-4 font-medium">Token / Utility Class</th>
									<th className="py-2 pe-4 font-medium">Preview / Swatch</th>
									<th className="py-2 font-medium">Description</th>
								</tr>
							</thead>
							<tbody className="divide-y-thin divide-default text-default">
								<tr>
									<td className="py-3 pe-4 font-medium">Primary Brand</td>
									<td className="py-3 pe-4 font-mono text-xs text-primary">
										bg-primary
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md bg-primary" />
									</td>
									<td className="py-3 text-secondary">
										Main brand accent, primary CTA background
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Brand Subdued</td>
									<td className="py-3 pe-4 font-mono text-xs text-primary">
										bg-primary-secondary
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md border-thin border-primary/30 bg-primary-secondary" />
									</td>
									<td className="py-3 text-secondary">
										Tinted surface for badges, alerts, active nav items
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Highlight (Accent)</td>
									<td className="py-3 pe-4 font-mono text-xs text-highlight">
										bg-highlight / text-on-highlight
									</td>
									<td className="py-3 pe-4">
										<div className="flex size-6 items-center justify-center rounded-md bg-highlight text-xs font-bold text-on-highlight">
											A
										</div>
									</td>
									<td className="py-3 text-secondary">
										10% coral accent: prices, promo badges, standout CTAs
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Inverse</td>
									<td className="py-3 pe-4 font-mono text-xs">
										bg-inverse / text-inverse / border-inverse
									</td>
									<td className="py-3 pe-4">
										<div className="flex size-6 items-center justify-center rounded-md border-thin border-inverse bg-inverse text-icon-inverse">
											<LuInfo className="size-4" />
										</div>
									</td>
									<td className="py-3 text-secondary">
										Opposite-theme colors: tooltips, snackbars, contrast blocks
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Surface Default</td>
									<td className="py-3 pe-4 font-mono text-xs">bg-surface</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md border-thin border-default bg-surface" />
									</td>
									<td className="py-3 text-secondary">
										App canvas and default background
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Surface Sunken</td>
									<td className="py-3 pe-4 font-mono text-xs">
										bg-surface-sunken
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md border-thin border-default bg-surface-sunken" />
									</td>
									<td className="py-3 text-secondary">
										Sunken container, footer, and contrast background
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Surface Raised</td>
									<td className="py-3 pe-4 font-mono text-xs">
										bg-surface-raised
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md border-thin border-default bg-surface-raised" />
									</td>
									<td className="py-3 text-secondary">
										Raised cards, popovers, and elevation containers
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Success Status</td>
									<td className="py-3 pe-4 font-mono text-xs text-success">
										bg-success-secondary
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md bg-success-secondary" />
									</td>
									<td className="py-3 text-secondary">
										Success alerts, positive badges, confirmation chips
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Warning Status</td>
									<td className="py-3 pe-4 font-mono text-xs text-warning">
										bg-warning-secondary
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md bg-warning-secondary" />
									</td>
									<td className="py-3 text-secondary">
										Pending states, warnings, caution alerts
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Error / Danger</td>
									<td className="py-3 pe-4 font-mono text-xs text-danger">
										bg-danger-secondary
									</td>
									<td className="py-3 pe-4">
										<div className="size-6 rounded-md bg-danger-secondary" />
									</td>
									<td className="py-3 text-secondary">
										Validation errors, delete buttons, error alerts
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Typography Scale</td>
									<td className="py-3 pe-4 font-mono text-xs">
										text-xs / text-sm / text-md
									</td>
									<td className="py-3 pe-4">
										<div className="flex items-baseline gap-2 text-default">
											<span className="text-xs">Aa</span>
											<span className="text-sm">Aa</span>
											<span className="text-md">Aa</span>
										</div>
									</td>
									<td className="py-3 text-secondary">
										Compact &amp; body scale: 10px / 14px (text-xs), 13px / 18px
										(text-sm), 16px / 24px (text-md)
									</td>
								</tr>
								<tr>
									<td className="py-3 pe-4 font-medium">Icon Sizing</td>
									<td className="py-3 pe-4 font-mono text-xs">
										size-4 / size-5 / size-6
									</td>
									<td className="py-3 pe-4">
										<div className="flex items-center gap-2 text-icon-secondary">
											<LuInfo className="size-4" />
											<LuInfo className="size-5" />
											<LuInfo className="size-6" />
										</div>
									</td>
									<td className="py-3 text-secondary">
										Standard icon scales: 16px (size-4), 20px (size-5), 24px
										(size-6)
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>

				{/* 2. Button Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								2. Button Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Renders a native button. Supports 8 variants, 3 sizes, radii, icon-only
							layout, pending and disabled states.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-surface p-4">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-tertiary">
							Variants
						</h3>
						<div className="flex flex-wrap items-center gap-3">
							<Button variant="primary">Primary</Button>
							<Button variant="secondary">Secondary</Button>
							<Button variant="tertiary">Tertiary</Button>
							<Button variant="outline">Outline</Button>
							<Button variant="ghost">Ghost</Button>
							<Button variant="ghost-soft">Ghost Soft</Button>
							<Button variant="danger">Danger</Button>
							<Button variant="danger-soft">Danger Soft</Button>
						</div>

						<h3 className="pt-2 text-xs font-semibold uppercase tracking-wider text-tertiary">
							Sizes & Radii
						</h3>
						<div className="flex flex-wrap items-center gap-3">
							<Button size="sm">Small (sm)</Button>
							<Button size="md">Medium (md)</Button>
							<Button size="lg">Large (lg)</Button>
							<Button radius="sm" variant="outline">
								Radius sm
							</Button>
							<Button radius="md" variant="outline">
								Radius md
							</Button>
							<Button radius="lg" variant="outline">
								Radius lg
							</Button>
							<Button radius="full" variant="outline">
								Radius full
							</Button>
						</div>

						<h3 className="pt-2 text-xs font-semibold uppercase tracking-wider text-tertiary">
							Icons & States
						</h3>
						<div className="flex flex-wrap items-center gap-3">
							<Button>
								<LuPlus className="size-4" /> Add Item
							</Button>
							<Button variant="secondary">
								Saved <LuCheck className="size-4 text-success" />
							</Button>
							<Button isPending>Loading</Button>
							<Button isDisabled>Disabled</Button>
							<Button variant="outline" isIconOnly size="sm" aria-label="Delete">
								<LuTrash2 className="size-4" />
							</Button>
						</div>
					</div>
				</section>

				{/* 3. Chip Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								3. Chip Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Compact status tags, category pills, and removable badges.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-surface p-4">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-tertiary">
							Variants, Colors & Dismissible Demo
						</h3>

						<div className="flex flex-wrap items-center gap-3">
							<Chip variant="primary">Primary</Chip>
							<Chip variant="secondary">Secondary</Chip>
							<Chip variant="tertiary">Tertiary</Chip>
							<Chip variant="soft" color="primary">
								Soft
							</Chip>
							<Chip variant="outline" color="primary">
								Outline
							</Chip>
							<Chip color="success" variant="secondary">
								Published
							</Chip>
							<Chip color="warning" variant="secondary">
								Pending Review
							</Chip>
							<Chip color="danger" variant="secondary">
								Sold Out
							</Chip>
							<Chip variant="outline" radius="md">
								Radius md
							</Chip>
							<Chip size="sm" color="success" variant="soft">
								Size sm
							</Chip>
							<Chip size="lg" variant="primary">
								Size lg
							</Chip>
							<Chip variant="soft" color="default" radius="full">
								Radius full
							</Chip>
							<Chip variant="outline" color="danger" size="sm">
								Danger Outline
							</Chip>
						</div>
					</div>

					{/* Props Reference Table */}
					<div className="overflow-x-auto">
						<table className="w-full text-start text-sm">
							<thead>
								<tr className="border-b-thin border-default text-tertiary">
									<th className="py-2 pe-4 font-medium">Prop</th>
									<th className="py-2 pe-4 font-medium">Type</th>
									<th className="py-2 pe-4 font-medium">Default</th>
									<th className="py-2 font-medium">Description</th>
								</tr>
							</thead>
							<tbody className="divide-y-thin divide-default font-mono text-xs text-default">
								<tr>
									<td className="py-2.5 pe-4 font-semibold text-primary">
										variant
									</td>
									<td className="py-2.5 pe-4 text-secondary">
										'primary' | 'secondary' | 'tertiary' | 'soft' | 'outline'
									</td>
									<td className="py-2.5 pe-4 text-tertiary">'primary'</td>
									<td className="py-2.5 font-sans text-secondary">
										Variant visual style
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pe-4 font-semibold text-primary">
										color
									</td>
									<td className="py-2.5 pe-4 text-secondary">
										'primary' | 'default' | 'success' | 'warning' | 'danger'
									</td>
									<td className="py-2.5 pe-4 text-tertiary">'primary'</td>
									<td className="py-2.5 font-sans text-secondary">Color theme</td>
								</tr>
								<tr>
									<td className="py-2.5 pe-4 font-semibold text-primary">
										radius
									</td>
									<td className="py-2.5 pe-4 text-secondary">
										'sm' | 'md' | 'lg' | 'full'
									</td>
									<td className="py-2.5 pe-4 text-tertiary">'lg'</td>
									<td className="py-2.5 font-sans text-secondary">
										Corner border radius
									</td>
								</tr>
								<tr>
									<td className="py-2.5 pe-4 font-semibold text-primary">size</td>
									<td className="py-2.5 pe-4 text-secondary">
										'sm' | 'md' | 'lg'
									</td>
									<td className="py-2.5 pe-4 text-tertiary">'md'</td>
									<td className="py-2.5 font-sans text-secondary">Chip size</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>

				{/* 4. Alert Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								4. Alert Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Contextual feedback, system banners, and dismissible notifications.
						</p>
					</div>

					<div className="space-y-3 rounded-lg bg-surface p-4">
						<Alert variant="primary" title="Information Note">
							Registration closes 24 hours prior to event start.
						</Alert>

						<Alert variant="secondary" title="Secondary Alert">
							Standard guidance note with subtle neutral contrast.
						</Alert>

						<Alert variant="success" title="Success!">
							Your ticket reservation was confirmed.
						</Alert>

						<Alert variant="warning" title="Warning">
							Only 3 seats remaining for this session.
						</Alert>

						<Alert variant="danger" title="Action Failed">
							Unable to process payment. Please verify your billing details.
						</Alert>

						{showAlert ? (
							<Alert
								variant="tertiary"
								title="Dismissible Alert"
								onClose={() => setShowAlert(false)}
							>
								Click the close icon on the trailing edge to dismiss this message.
							</Alert>
						) : (
							<Button size="sm" variant="outline" onPress={() => setShowAlert(true)}>
								Restore Dismissed Alert
							</Button>
						)}
					</div>
				</section>

				{/* 5. Avatar Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								5. Avatar Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							User profile picture with automatic initials, proportionally scaled icon
							fallback, and RTL-aware trailing online badge.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-6 rounded-lg bg-surface p-4">
						<div className="flex flex-col items-center gap-1">
							<Avatar
								src="https://images.unsplash.com/photo-1534528741775-53994a69daeb"
								name="Sarah Connor"
								size="lg"
							/>
							<span className="text-xs text-tertiary">Image + Online (lg)</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar name="Mohamed Ait Youssef" size="lg" />
							<span className="text-xs text-tertiary">Initials "MA" (lg)</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar name="Alex" size="md" variant="secondary" />
							<span className="text-xs text-tertiary">Secondary (md)</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar size="sm" />
							<span className="text-xs text-tertiary">Fallback 16px (sm)</span>
						</div>

						<div className="flex flex-col items-center gap-1">
							<Avatar size="xl" />
							<span className="text-xs text-tertiary">Fallback 32px (xl)</span>
						</div>
					</div>
				</section>

				{/* 6. Breadcrumbs Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								6. Breadcrumbs Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Hierarchical navigation trail with RTL-mirrored separator chevrons.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-surface p-4">
						<div>
							<span className="text-xs font-semibold text-tertiary">
								Default (Primary Variant)
							</span>
							<Breadcrumbs
								items={[
									{ id: "home", label: "Home", href: "/" },
									{ id: "events", label: "Events", href: "/events" },
									{ id: "tech", label: "Technology" },
								]}
								className="mt-1"
							/>
						</div>

						<div>
							<span className="text-xs font-semibold text-tertiary">
								Secondary Variant with Custom Separator
							</span>
							<Breadcrumbs
								variant="secondary"
								separator="/"
								items={[
									{ id: "dashboard", label: "Dashboard", href: "/dashboard" },
									{ id: "tickets", label: "Tickets", href: "/my-tickets" },
									{ id: "details", label: "Order #1234" },
								]}
								className="mt-1"
							/>
						</div>
					</div>
				</section>

				{/* 7. Link Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								7. Link Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Accessible navigation links with semantic variants and opt-in external
							icons (defaults to no icon).
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-6 rounded-lg bg-surface p-4">
						<Link href="/events" variant="primary">
							Primary Link
						</Link>
						<Link href="/events" variant="secondary">
							Secondary Link
						</Link>
						<Link href="/events" variant="tertiary">
							Tertiary Link
						</Link>
						<Link
							href="https://example.com"
							showIcon
							target="_blank"
							rel="noopener noreferrer"
						>
							External Link (showIcon)
						</Link>
						<Link href="/events" isDisabled>
							Disabled Link
						</Link>
					</div>
				</section>

				{/* 8. Pagination Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								8. Pagination Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Accessible pagination controls supporting sizes (`sm`, `md`, `lg`),
							radii (`none`, `sm`, `md`, `lg`, `xl`, `full`), and auto-ellipses.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-surface p-4">
						<div>
							<span className="text-xs font-semibold text-tertiary">
								Interactive Pagination (Current Page: {currentPage}) — Size md,
								Radius full
							</span>
							<Pagination
								page={currentPage}
								totalPages={12}
								onPageChange={setCurrentPage}
								size="md"
								radius="full"
								variant="primary"
								className="mt-2"
							/>
						</div>

						<div>
							<span className="text-xs font-semibold text-tertiary">
								Small Size (sm) + Secondary Variant + Radius xl
							</span>
							<Pagination
								page={currentPage}
								totalPages={8}
								onPageChange={setCurrentPage}
								size="sm"
								radius="xl"
								variant="secondary"
								className="mt-2"
							/>
						</div>
					</div>
				</section>

				{/* 9. ResultsState Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								9. ResultsState Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Unified handler for loading skeletons, errors with retry, empty states,
							and rendered results.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-surface p-4">
						<div className="flex flex-wrap items-center gap-2">
							<span className="text-xs font-semibold text-tertiary">
								Simulate State:
							</span>
							<Button
								size="sm"
								variant={resultsStatus === "results" ? "primary" : "outline"}
								onPress={() => setResultsStatus("results")}
							>
								Results
							</Button>
							<Button
								size="sm"
								variant={resultsStatus === "loading" ? "primary" : "outline"}
								onPress={() => setResultsStatus("loading")}
							>
								Loading
							</Button>
							<Button
								size="sm"
								variant={resultsStatus === "error" ? "primary" : "outline"}
								onPress={() => setResultsStatus("error")}
							>
								Error
							</Button>
							<Button
								size="sm"
								variant={resultsStatus === "empty" ? "primary" : "outline"}
								onPress={() => setResultsStatus("empty")}
							>
								Empty
							</Button>
						</div>

						<div className="rounded-lg border-thin border-default p-4">
							<ResultsState
								loading={resultsStatus === "loading"}
								error={
									resultsStatus === "error"
										? { message: "Failed to load events list." }
										: null
								}
								isEmpty={resultsStatus === "empty"}
								emptyMessage="No events match your current filter criteria."
								layout="grid"
								skeletonCount={3}
								onRetry={() => setResultsStatus("results")}
							>
								<div className="grid gap-4 sm:grid-cols-3">
									<div className="rounded-lg border-thin border-default bg-surface-raised p-4">
										<h4 className="font-semibold text-default">
											Tech Conference 2026
										</h4>
										<p className="mt-1 text-sm text-secondary">
											Marrakech, Morocco
										</p>
									</div>
									<div className="rounded-lg border-thin border-default bg-surface-raised p-4">
										<h4 className="font-semibold text-default">
											Design Summit
										</h4>
										<p className="mt-1 text-sm text-secondary">
											Casablanca, Morocco
										</p>
									</div>
									<div className="rounded-lg border-thin border-default bg-surface-raised p-4">
										<h4 className="font-semibold text-default">
											Startup Weekend
										</h4>
										<p className="mt-1 text-sm text-secondary">
											Rabat, Morocco
										</p>
									</div>
								</div>
							</ResultsState>
						</div>
					</div>
				</section>

				{/* 10. SearchField Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								10. SearchField Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Search input with search icon, clear button, and accessible labels.
						</p>
					</div>

					<div className="grid gap-6 rounded-lg bg-surface p-4 md:grid-cols-2">
						<SearchField
							label="Search Events"
							placeholder="Search by title, location..."
							value={searchQuery}
							onChange={setSearchQuery}
							variant="primary"
							radius="lg"
						/>

						<SearchField
							placeholder="Ghost variant with clear..."
							value={searchQuery}
							onChange={setSearchQuery}
							variant="ghost"
							radius="full"
							aria-label="Quick search"
						/>
					</div>
				</section>

				{/* 11. Tabs Component (Shared UI) */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								11. Tabs Component
							</h2>
							<Chip variant="soft" color="primary" size="sm">
								@/components/ui
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Segmented controllers and navigation tablists supporting text, icons,
							and navbar defaults.
						</p>
					</div>

					<div className="space-y-4 rounded-lg bg-surface p-4">
						<div>
							<span className="text-xs font-semibold text-tertiary">
								Primary Variant
							</span>
							<Tabs
								items={[
									{ id: "all", label: "All Events" },
									{ id: "tech", label: "Technology" },
									{ id: "music", label: "Music" },
								]}
								selectedKey={activeTab}
								onSelectionChange={(key) => setActiveTab(String(key))}
								variant="primary"
								className="mt-2"
							/>
						</div>

						<div>
							<span className="text-xs font-semibold text-tertiary">
								Default Variant (Navbar Style)
							</span>
							<Tabs
								items={[
									{ id: "all", label: "Discover" },
									{ id: "tech", label: "My Tickets" },
									{ id: "music", label: "Dashboard" },
								]}
								selectedKey={activeTab}
								onSelectionChange={(key) => setActiveTab(String(key))}
								variant="default"
								fitContent
								className="mt-2"
							/>
						</div>

						<div>
							<span className="text-xs font-semibold text-tertiary">
								Icon Only (Secondary Variant)
							</span>
							<Tabs
								size="sm"
								radius="full"
								fitContent
								iconOnly
								items={[
									{
										id: "light",
										label: <LuSun size={16} />,
										ariaLabel: "Light mode",
									},
									{
										id: "dark",
										label: <LuMoon size={16} />,
										ariaLabel: "Dark mode",
									},
									{
										id: "system",
										label: <LuMonitor size={16} />,
										ariaLabel: "System theme",
									},
								]}
								defaultSelectedKey="system"
								variant="secondary"
								className="mt-2"
							/>
						</div>
					</div>
				</section>

				{/* 12. Raw HeroUI: Form Suite */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								12. Raw HeroUI: Form Suite (TextField, Input, TextArea)
							</h2>
							<Chip variant="outline" color="default" size="sm">
								@heroui/react primitive
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Unwrapped primitives directly imported from{" "}
							<code className="font-mono text-xs">@heroui/react</code> for custom form
							layouts.
						</p>
					</div>

					<div className="grid gap-6 md:grid-cols-2">
						{/* Interactive Form */}
						<div className="space-y-4 rounded-lg bg-surface p-5">
							<h3 className="text-xs font-semibold uppercase tracking-wider text-tertiary">
								Live Interactive Form
							</h3>

							<TextField
								isRequired
								value={formData.name}
								onChange={(val) => setFormData({ ...formData, name: val })}
								className="flex flex-col gap-1.5"
							>
								<Label className="text-sm font-medium text-default">
									Full Name
								</Label>
								<Input placeholder="e.g. John Doe" />
								<Description className="text-xs text-secondary">
									Enter your legal name
								</Description>
							</TextField>

							<TextField
								isRequired
								isInvalid={formError}
								value={formData.email}
								onChange={(val) => setFormData({ ...formData, email: val })}
								className="flex flex-col gap-1.5"
							>
								<Label className="text-sm font-medium text-default">
									Email Address
								</Label>
								<Input type="email" placeholder="john@example.com" />
								{formError && (
									<FieldError className="text-xs text-danger">
										Please enter a valid email address
									</FieldError>
								)}
							</TextField>

							<TextField
								value={formData.bio}
								onChange={(val) => setFormData({ ...formData, bio: val })}
								className="flex flex-col gap-1.5"
							>
								<Label className="text-sm font-medium text-default">
									Bio / Note
								</Label>
								<TextArea placeholder="Tell us a little about yourself..." />
								<Description className="text-xs text-secondary">
									Max 250 characters
								</Description>
							</TextField>

							<div className="flex items-center gap-3 pt-2">
								<Button
									variant={formError ? "outline" : "danger"}
									size="sm"
									onPress={() => setFormError((prev) => !prev)}
								>
									{formError ? "Clear Error State" : "Simulate Error State"}
								</Button>
							</div>
						</div>

						{/* Form Control Specs Table */}
						<div className="space-y-4">
							<h3 className="text-xs font-semibold uppercase tracking-wider text-tertiary">
								Form Components Guide
							</h3>

							<div className="space-y-3 text-xs">
								<div className="rounded-lg border-thin border-default p-3">
									<h4 className="font-semibold text-default">
										&lt;TextField&gt;
									</h4>
									<p className="mt-1 text-secondary">
										Compound container managing value, validation state, label,
										description, and error messaging.
									</p>
								</div>

								<div className="rounded-lg border-thin border-default p-3">
									<h4 className="font-semibold text-default">&lt;Input&gt;</h4>
									<p className="mt-1 text-secondary">
										Underlying text input styled with design token borders,
										focus ring, and background colors.
									</p>
								</div>

								<div className="rounded-lg border-thin border-default p-3">
									<h4 className="font-semibold text-default">&lt;TextArea&gt;</h4>
									<p className="mt-1 text-secondary">
										Multiline resizable textarea sharing consistent styling with
										Input.
									</p>
								</div>
							</div>
						</div>
					</div>
				</section>

				{/* 13. Raw HeroUI: Modal & Dropdown Components */}
				<section className="space-y-6 rounded-xl border-thin border-default bg-surface-raised p-4 sm:p-6 shadow-raised">
					<div>
						<div className="flex items-center gap-2">
							<h2 className="font-display text-xl font-bold text-default">
								13. Raw HeroUI: Overlays (Modal & Dropdown)
							</h2>
							<Chip variant="outline" color="default" size="sm">
								@heroui/react primitive
							</Chip>
						</div>
						<p className="text-sm text-secondary">
							Overlay primitives from{" "}
							<code className="font-mono text-xs">@heroui/react</code> featuring
							backdrop blur, focus trap, and keyboard accessibility.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-4 rounded-lg bg-surface p-4">
						{/* Modal Demo Button */}
						<Button variant="primary" onPress={() => setIsModalOpen(true)}>
							Open Demo Modal
						</Button>

						{/* Dropdown Demo */}
						<Dropdown className="bg-transparent">
							<Button variant="secondary" className="inline-flex items-center gap-2">
								<LuSettings className="size-4" /> Options{" "}
								<LuChevronDown className="size-3.5" />
							</Button>
							<Dropdown.Popover
								placement="bottom start"
								className="m-1 rounded-lg bg-surface-sunken p-1 shadow-raised"
							>
								<Dropdown.Menu
									aria-label="Options Menu"
									className="bg-surface-sunken p-2"
								>
									<Dropdown.Item id="profile" className="rounded-md">
										<div className="inline-flex items-center gap-2 text-sm">
											<LuUser className="size-4 text-tertiary" /> User Profile
										</div>
									</Dropdown.Item>
									<Dropdown.Item id="settings" className="rounded-md">
										<div className="inline-flex items-center gap-2 text-sm">
											<LuSettings className="size-4 text-tertiary" /> Account
											Settings
										</div>
									</Dropdown.Item>
									<Separator variant="secondary" className="my-1" />
									<Dropdown.Item
										id="delete"
										variant="danger"
										className="rounded-md"
									>
										<div className="inline-flex items-center gap-2 text-sm text-danger">
											<LuTrash2 className="size-4" /> Delete Account
										</div>
									</Dropdown.Item>
								</Dropdown.Menu>
							</Dropdown.Popover>
						</Dropdown>

						{/* Modal Dialog */}
						<Modal isOpen={isModalOpen} onOpenChange={setIsModalOpen}>
							<Modal.Backdrop>
								<Modal.Container size="md">
									<Modal.Dialog>
										<Modal.Header>
											<div className="flex items-center gap-2">
												<LuCalendar className="size-5 text-icon-primary" />
												<h3 className="font-display text-lg font-semibold text-default">
													Event Details Dialog
												</h3>
											</div>
										</Modal.Header>

										<Modal.Body>
											<p className="text-sm leading-relaxed text-secondary">
												This is a demo of the compound Modal component from
												HeroUI. It features Escape key closing, backdrop
												dismissal, and semantic design tokens.
											</p>
										</Modal.Body>

										<Modal.Footer className="flex justify-end gap-2 p-2">
											<Button
												variant="outline"
												onPress={() => setIsModalOpen(false)}
											>
												Cancel
											</Button>
											<Button
												variant="primary"
												onPress={() => setIsModalOpen(false)}
											>
												Confirm
											</Button>
										</Modal.Footer>
									</Modal.Dialog>
								</Modal.Container>
							</Modal.Backdrop>
						</Modal>
					</div>
				</section>
			</div>
		</div>
	);
};

export default DesignSystemPreview;
