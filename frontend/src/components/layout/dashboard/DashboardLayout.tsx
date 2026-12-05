import type { ReactNode } from "react";
import Sidebar from "@/components/layout/dashboard/navigation/Sidebar";
import { Outlet } from "react-router-dom";
import { Drawer, Separator, useOverlayState } from "@heroui/react";
import { Button, Avatar } from "@/components/ui";
import { LuMenu, LuArrowLeft, LuArrowRight } from "react-icons/lu";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTranslation } from "react-i18next";
import { getOrganizerLinks } from "@/components/layout/dashboard/navigation/organizerNavConfig";
import { getAdminLinks } from "@/components/layout/dashboard/navigation/AdminDashboard";

export interface NavItem {
	to: string;
	label: string;
	icon?: ReactNode;
}

const DashboardLayout = () => {
	const { user } = useAuth();
	const { t, i18n } = useTranslation();
	const isRtl = i18n.dir() === "rtl";
	const state = useOverlayState();

	const isAdmin = user?.user_role === "ADMIN";

	const links = isAdmin ? getAdminLinks(t) : getOrganizerLinks(t);
	// TODO: Use DashboardLayout.key instead of Sidebar.key
	const menuLabel = isAdmin ? t("Sidebar.adminMenu") : t("Sidebar.organizerMenu");

	return (
		<div id="dashboard-content" className="flex flex-1">
			<Sidebar links={links} menuLabel={menuLabel} />
			<div className="flex-1 w-full px-6 py-6 md:px-12 md:py-8">
				<div className="max-w-page mx-auto">
					<Drawer state={state}>
						<Button
							aria-haspopup="dialog"
							aria-expanded={state.isOpen}
							aria-controls="mobile-dashboard-drawer"
							aria-label={menuLabel}
							variant="tertiary"
							size="sm"
							className="mb-4 flex md:hidden"
						>
							<LuMenu size={20} aria-hidden="true" />
							{menuLabel}
						</Button>
						<Drawer.Backdrop variant="blur">
							<Drawer.Content
								placement={isRtl ? "right" : "left"}
								className="w-72 max-w-[80vw]"
							>
								<Drawer.Dialog
									id="mobile-dashboard-drawer"
									aria-label={menuLabel}
									className="flex flex-col bg-surface p-3 pb-0"
								>
									<Drawer.Header className="pb-3">
										<Drawer.Heading className="flex items-center gap-3 p-3">
											<Avatar
												src={
													user?.avatar_path ||
													`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.display_name ?? "User")}`
												}
												name={user?.display_name}
												size="md"
												radius="md"
											/>
											<div className="flex flex-col min-w-0">
												<span
													className="uppercase text-[10px] font-semibold tracking-wider
											text-secondary leading-none"
												>
													{t("Sidebar.workspace")}
												</span>
												<span
													className="text-sm font-semibold text-default capitalize
											truncate mt-1"
												>
													{user?.user_role?.toLowerCase() ??
														t("Sidebar.guest")}
												</span>
											</div>
										</Drawer.Heading>
									</Drawer.Header>
									<Separator />
									<Drawer.Body className="flex-1 py-3">
										<nav aria-label={menuLabel} className="mt-3">
											<ul className="flex flex-col gap-1">
												{links.map((link) => (
													<li key={link.to}>
														<NavLink
															to={link.to}
															aria-label={link.label}
															className={({ isActive }) =>
																isActive
																	? `flex items-center gap-3 rounded-lg px-3
														py-2 text-sm font-medium text-primary bg-primary-secondary
														transition-colors focus:outline-none focus:ring-2 focus:ring-(--border-color-primary)`
																	: `flex items-center gap-3 rounded-lg px-3
														py-2 text-sm font-medium text-secondary
														hover:bg-surface-hovered hover:text-default
														transition-colors focus:outline-none focus:ring-2 focus:ring-(--border-color-primary)`
															}
															end
															onClick={() =>
																setTimeout(() => state.close(), 300)
															}
														>
															{({ isActive }) => (
																<>
																	<span
																		aria-hidden="true"
																		className={`flex items-center justify-center rounded-md p-1.5
															transition-colors ${isActive ? "bg-primary text-icon-on-bold shadow-xs" : "text-secondary"}`}
																	>
																		{link.icon}
																	</span>
																	<span
																		className={`font-medium text-sm ${isActive ? "text-primary" : ""}`}
																	>
																		{link.label}
																	</span>
																</>
															)}
														</NavLink>
													</li>
												))}
											</ul>
										</nav>
									</Drawer.Body>
									<Separator />
									<Drawer.Footer>
										<Link
											to="/"
											aria-label={t("Sidebar.backToEventra")}
											className="flex items-center justify-start text-secondary w-full gap-2 text-sm py-4 px-2 mb-0.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-(--border-color-primary)"
										>
											{isRtl ? (
												<LuArrowRight size={16} aria-hidden="true" />
											) : (
												<LuArrowLeft size={16} aria-hidden="true" />
											)}
											<span>{t("Sidebar.backToEventra")}</span>
										</Link>
									</Drawer.Footer>
								</Drawer.Dialog>
							</Drawer.Content>
						</Drawer.Backdrop>
					</Drawer>
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default DashboardLayout;
