import { useAuth } from "@/hooks/auth/useAuth";
import { useState, type ReactNode } from "react";
import { NavLink, Link } from "react-router-dom";
import { Button, Avatar } from "@/components/ui";
import { LuArrowLeft } from "react-icons/lu";
import { Separator, Tooltip } from "@heroui/react";
import { useTranslation } from "react-i18next";

interface SidebarProps {
	links: { to: string; label: string; icon?: ReactNode }[];

	menuLabel: string;
}

const Sidebar = ({ links, menuLabel }: SidebarProps) => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const [isCollapsed, setIsCollapsed] = useState(false);
	const handleCollapse = () => {
		setIsCollapsed((prev) => !prev);
	};
	return (
		<aside
			aria-label={t("Sidebar.workspace")}
			className={`hidden md:flex md:flex-col transition-[width] duration-200 overflow-x-hidden ${
				isCollapsed ? "w-20" : "w-64"
			} border-e border-default bg-surface p-4 pb-0 sticky top-15 self-start h-[calc(100vh-60px)]`}
		>
			<Tooltip isDisabled={!isCollapsed} delay={0}>
				<Tooltip.Trigger tabIndex={-1} className="w-full block">
					<Button
						variant="tertiary"
						size="sm"
						aria-expanded={!isCollapsed}
						aria-controls="dashboard-sidebar-nav"
						aria-label={isCollapsed ? t("Sidebar.expand") : t("Sidebar.collapse")}
						className={`text-secondary w-full ${isCollapsed ? "gap-0" : "justify-start gap-2"}`}
						onClick={handleCollapse}
					>
						<LuArrowLeft
							size={16}
							aria-hidden
							className={`transition-transform duration-300 ${
								isCollapsed ? "rotate-180 rtl:rotate-0" : "rotate-0 rtl:rotate-180"
							}`}
						/>

						<span
							className={`overflow-hidden whitespace-nowrap transition-all
							duration-200 ${isCollapsed ? "max-w-0 opacity-0" : "max-w-40 opacity-100"}`}
						>
							{t("Sidebar.collapse")}
						</span>
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content
					offset={20}
					className="bg-inverse text-inverse text-xs rounded-lg px-2.5 py-1"
					placement="end"
				>
					<p>{t("Sidebar.expand")}</p>
				</Tooltip.Content>
			</Tooltip>
			<div className={`flex items-center gap-3 p-4 ${isCollapsed ? "justify-center" : ""}`}>
				<Avatar
					src={
						user?.avatar_path ||
						`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.display_name ?? "User")}`
					}
					name={user?.display_name}
					size="md"
					radius="md"
				/>
				{!isCollapsed && (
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
							{user?.user_role?.toLowerCase() ?? t("Sidebar.guest")}
						</span>
					</div>
				)}
			</div>
			<Separator />
			<nav id="dashboard-sidebar-nav" aria-label={menuLabel} className="mt-4">
				<ul className="flex flex-col gap-1">
					{links.map((link) => (
						<li key={link.to}>
							<Tooltip isDisabled={!isCollapsed} delay={0}>
								<Tooltip.Trigger tabIndex={-1} className="w-full block">
									<NavLink
										to={link.to}
										aria-label={link.label}
										className={({ isActive }) =>
											isActive
												? `flex items-center ${isCollapsed ? "justify-center" : "gap-3"} rounded-lg px-3
											py-2 text-sm font-medium text-primary bg-primary-secondary
											transition-colors focus:outline-none focus:ring-2 focus:ring-(--border-color-primary)`
												: `flex items-center ${isCollapsed ? "justify-center" : "gap-3"} rounded-lg px-3
											py-2 text-sm font-medium text-secondary
											hover:bg-surface-hovered hover:text-default
											transition-colors focus:outline-none focus:ring-2 focus:ring-(--border-color-primary)`
										}
										end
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
													className={`whitespace-nowrap overflow-hidden transition-all duration-200 ${
														isCollapsed
															? "max-w-0 opacity-0"
															: "max-w-40 opacity-100"
													} font-medium text-sm ${isActive ? "text-primary" : ""}`}
												>
													{link.label}
												</span>
											</>
										)}
									</NavLink>
								</Tooltip.Trigger>
								<Tooltip.Content
									offset={20}
									className="bg-inverse text-inverse text-xs rounded-lg px-2.5 py-1"
									placement="end"
								>
									<p>{link.label}</p>
								</Tooltip.Content>
							</Tooltip>
						</li>
					))}
				</ul>
			</nav>
			<div className="mt-auto mb-0.5">
				<Separator />
				<Tooltip isDisabled={!isCollapsed} delay={0}>
					<Tooltip.Trigger tabIndex={-1} className="w-full block">
						<Link
							to="/"
							aria-label={t("Sidebar.backToEventra")}
							className={`flex items-center text-sm py-4 px-2 rounded-lg text-secondary w-full focus:outline-none focus:ring-2 focus:ring-(--border-color-primary) ${isCollapsed ? "justify-center gap-0" : "justify-start gap-2"}`}
						>
							<LuArrowLeft className="rtl:rotate-180" size={16} aria-hidden="true" />
							<span
								className={`overflow-hidden whitespace-nowrap transition-all
							duration-200 ${isCollapsed ? "max-w-0 opacity-0" : "max-w-40 opacity-100"}`}
							>
								{t("Sidebar.backToEventra")}
							</span>
						</Link>
					</Tooltip.Trigger>
					<Tooltip.Content
						offset={20}
						className="bg-inverse text-inverse text-xs rounded-lg px-2.5 py-1"
						placement="end"
					>
						<p>{t("Sidebar.backToEventra")}</p>
					</Tooltip.Content>
				</Tooltip>
			</div>
		</aside>
	);
};

export default Sidebar;
