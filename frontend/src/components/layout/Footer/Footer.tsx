import { Separator } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import logo from "@/assets/logo.svg";
import { Button, Link } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks";

import { footerColumns, footerGridColumns, socialLinks } from "./footerConfig";

const Footer = () => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const navigate = useNavigate();

	const userRole = user?.user_role ?? "GUEST";
	const columns = footerColumns(t)[userRole];
	const socials = socialLinks(t);
	const gridColumns = footerGridColumns[userRole];

	return (
		<footer className="w-full border-t-thin border-default bg-surface-overlay">
			<div className="mx-auto max-w-page">
				<div className={`grid grid-cols-2 gap-8 px-4 py-8 ${gridColumns}`}>
					<div className="col-span-2">
						<Button variant="ghost" onClick={() => navigate(ROUTES.HOME)}>
							<span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary">
								<img src={logo} alt="" className="size-8" />
								{t("Footer.brandName")}
							</span>
						</Button>

						<p className="mt-2 text-sm text-secondary">{t("Footer.tagline")}</p>
					</div>

					{columns.map((column) => (
						<div key={column.title}>
							<h3 className="text-sm font-semibold text-default">{column.title}</h3>

							<ul className="mt-3 flex flex-col gap-2">
								{column.links.map((link) => (
									<li key={link.to}>
										<Link
											variant="tertiary"
											showIcon
											onClick={() => navigate(link.to)}
											className="text-sm text-secondary transition-colors hover:text-primary"
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>

				<Separator variant="secondary" />

				<div className="flex flex-col-reverse items-center justify-between gap-4 px-4 py-2 sm:flex-row">
					<p className="text-xs text-disabled">{t("Footer.copyright")}</p>

					<div className="flex items-center gap-1">
						{socials.map((social) => (
							<Link
								key={social.label}
								href={social.href}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={social.label}
								className="p-2 text-icon-secondary transition-colors hover:text-icon-primary"
							>
								<social.icon className="size-4" />
							</Link>
						))}
					</div>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
