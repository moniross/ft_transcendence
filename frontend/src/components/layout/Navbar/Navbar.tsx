import { Modal, Popover, Tabs } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuSlidersHorizontal, LuLogIn, LuSearch, LuUserPlus } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";

import logo from "@/assets/logo.svg";
import { EventSearchModal } from "@/components/events/EventSearchModal";
import { NotificationBell } from "@/components/notifications";
import { PreferenceControls } from "@/components/settings";
import { Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks";

import { mobileNavigationLinks, navigationLinks, type NavLink } from "./navbarConfig";
import { ProfileMenu } from "./ProfileMenu";

const renderTabs = (items: NavLink[]) =>
	items.map(({ id, label, ariaLabel }) => (
		<Tabs.Tab
			key={id}
			id={id}
			aria-label={ariaLabel}
			className="min-w-max px-3 whitespace-nowrap md:w-auto"
		>
			{label}
			<Tabs.Indicator />
		</Tabs.Tab>
	));

const Navbar = () => {
	const { user, isLoading } = useAuth();
	const { t } = useTranslation();
	const navigate = useNavigate();
	const location = useLocation();

	const userRole = user?.user_role ?? "GUEST";
	const links = navigationLinks(t)[userRole];
	const mobileLinks = mobileNavigationLinks(t)[userRole];
	const isDashboard =
		location.pathname.startsWith(ROUTES.ADMIN_DASHBOARD) ||
		location.pathname.startsWith(ROUTES.DASHBOARD);

	const selectedKey = location.pathname;

	const handleNavigation = (key: string) => {
		navigate(key);
		const [, hash] = key.split("#");
		if (hash) {
			setTimeout(() => {
				document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
			}, 50);
		} else {
			window.scrollTo({ top: 0, behavior: "smooth" });
		}
	};

	return (
		<>
			<nav className="sticky top-0 z-sticky shadow-raised bg-surface-sunken backdrop-blur">
				<div
					className={`mx-auto flex items-center justify-between ${isDashboard ? "p-3 md:px-12 md:py-3" : "max-w-page p-3"}`}
				>
					<Button variant="ghost" onClick={() => handleNavigation(ROUTES.HOME)}>
						<span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary">
							<img src={logo} alt="" className="size-8" />
							{t("Navbar.brandName")}
						</span>
					</Button>

					<Tabs
						variant="secondary"
						selectedKey={selectedKey}
						onSelectionChange={(key) => handleNavigation(String(key))}
						className="hidden md:flex"
					>
						<Tabs.ListContainer className="w-fit">
							<Tabs.List aria-label={t("Navbar.primaryNavigation")}>
								{renderTabs(links)}
							</Tabs.List>
						</Tabs.ListContainer>
					</Tabs>

					<div className="inline-flex items-center gap-2">
						<Modal>
							<Button
								variant="ghost-soft"
								aria-label={t("Navbar.search")}
								isIconOnly
								className="hidden sm:inline-flex"
							>
								<LuSearch className="size-5" />
							</Button>

							<EventSearchModal />
						</Modal>

						{userRole === "GUEST" ? (
							!isLoading && (
								<>
									<Popover>
										<Button variant="ghost-soft" isIconOnly>
											<LuSlidersHorizontal className="size-5" />
										</Button>

										<Popover.Content
											placement="bottom end"
											className="rounded-lg bg-surface-sunken"
										>
											<Popover.Dialog className="grid w-48 gap-3 p-3">
												<PreferenceControls />
											</Popover.Dialog>
										</Popover.Content>
									</Popover>

									<Button
										variant="outline"
										size="sm"
										onClick={() => navigate(ROUTES.LOGIN)}
									>
										<LuLogIn className="size-4 rtl:-scale-x-100" />
										<span className="hidden md:inline">
											{t("Navbar.login")}
										</span>
									</Button>

									<Button
										variant="primary"
										size="sm"
										onClick={() => navigate(ROUTES.SIGNUP)}
									>
										<LuUserPlus className="size-4" />
										<span className="hidden md:inline">
											{t("Navbar.signup")}
										</span>
									</Button>
								</>
							)
						) : (
							<NotificationBell />
						)}

						{user && <ProfileMenu user={user} />}
					</div>
				</div>
			</nav>
			<nav className="fixed inset-x-0 bottom-0 z-sticky flex h-14 items-center px-2 md:hidden">
				<Tabs
					selectedKey={location.pathname}
					onSelectionChange={(key) => handleNavigation(String(key))}
					className="w-full"
				>
					<Tabs.ListContainer>
						<Tabs.List aria-label={t("Navbar.mobileNavigation")}>
							{renderTabs(mobileLinks)}
						</Tabs.List>
					</Tabs.ListContainer>
				</Tabs>
			</nav>
		</>
	);
};

export default Navbar;
