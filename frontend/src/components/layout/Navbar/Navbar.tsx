import { Modal, Popover } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuSlidersHorizontal, LuLogIn, LuSearch, LuUserPlus } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";

import logo from "@/assets/logo.svg";
import { EventSearchModal } from "@/components/events/EventSearchModal";
import { NotificationBell } from "@/components/notifications";
import { PreferenceControls } from "@/components/settings";
import { Button, Tabs } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks";

import { navigationLinks } from "./navbarConfig";
import { ProfileMenu } from "./ProfileMenu";

const Navbar = () => {
	const { user, isLoading } = useAuth();
	const { t } = useTranslation();
	const navigate = useNavigate();
	const location = useLocation();

	const userRole = user?.user_role ?? "GUEST";
	const links = navigationLinks(t)[userRole];
	const isDashboard =
		location.pathname.startsWith(ROUTES.ADMIN_DASHBOARD) ||
		location.pathname.startsWith(ROUTES.DASHBOARD);

	return (
		<>
			<nav className="sticky top-0 z-sticky shadow-raised bg-surface-sunken backdrop-blur">
				<div
					className={`mx-auto flex items-center justify-between ${isDashboard ? "p-3 md:px-12 md:py-3" : "max-w-page p-3"}`}
				>
					<Button variant="ghost" onClick={() => navigate(ROUTES.HOME)}>
						<span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary">
							<img src={logo} alt="" className="size-8" />
							{t("Navbar.brandName")}
						</span>
					</Button>

					<Tabs
						fitContent
						items={links}
						variant="default"
						selectedKey={location.pathname}
						onSelectionChange={(key) => navigate(String(key))}
						className="hidden md:flex"
					/>

					<div className="inline-flex items-center gap-2">
						<Modal>
							<Button variant="ghost-soft" isIconOnly aria-label={t("Navbar.search")}>
								<LuSearch size={18} />
							</Button>

							<EventSearchModal />
						</Modal>

						{userRole === "GUEST" ? (
							!isLoading && (
								<>
									<Popover>
										<Button
											variant="ghost-soft"
											isIconOnly
											aria-label={t("Navbar.preferences")}
										>
											<LuSlidersHorizontal size={18} />
										</Button>

										<Popover.Content
											placement="bottom end"
											className="rounded-lg bg-surface-sunken"
										>
											<Popover.Dialog
												aria-label={t("Navbar.preferences")}
												className="grid w-48 gap-3 p-3"
											>
												<PreferenceControls />
											</Popover.Dialog>
										</Popover.Content>
									</Popover>

									<Button
										variant="outline"
										size="sm"
										onClick={() => navigate(ROUTES.LOGIN)}
									>
										<LuLogIn size={16} className="rtl:-scale-x-100" />
										{t("Navbar.login")}
									</Button>

									<Button
										variant="primary"
										size="sm"
										onClick={() => navigate(ROUTES.SIGNUP)}
									>
										<LuUserPlus size={16} />
										{t("Navbar.signup")}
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
					items={links}
					variant="secondary"
					selectedKey={location.pathname}
					onSelectionChange={(key) => navigate(String(key))}
					className="w-full"
				/>
			</nav>
		</>
	);
};

export default Navbar;
