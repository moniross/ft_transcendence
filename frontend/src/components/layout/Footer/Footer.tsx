import { Link } from "react-router-dom";
import { ROUTES } from "@/constants";
import { footerColumns, socialLinks, footerGridColumns } from "./footerConfig";

import type { UserRole } from "@/types";

interface FooterProps {
	role?: UserRole;
}

const Footer = ({ role = "guest" }: FooterProps) => {
	const columns = footerColumns[role];
	const gridColumns = footerGridColumns[role];

	return (
		<footer className="w-full border-t-thin border-border-default bg-bg-tertiary">
			<div className={`grid gap-8 px-4 py-8 grid-cols-2 ${gridColumns}`}>
				<div className="col-span-2">
					<Link
						to={ROUTES.HOME}
						className="font-display text-xl font-bold tracking-tight text-text-primary"
					>
						Event Platform
					</Link>

					<p className="mt-2 text-sm text-text-secondary">
						Discover, book, and manage events in one place.
					</p>
				</div>

				{columns.map((column) => (
					<div key={column.title}>
						<h3 className="text-sm font-semibold text-text-default">{column.title}</h3>

						<ul className="mt-3 flex flex-col gap-2">
							{column.links.map((link) => (
								<li key={link.to}>
									<Link
										to={link.to}
										className="text-sm text-text-secondary transition-colors hover:text-text-primary"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>

			<div className="border-t-thin border-border-default">
				<div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 px-4 py-2">
					<p className="text-xs text-text-disabled">
						© Event Platform. All rights reserved.
					</p>
					<div className="flex items-center gap-1">
						{socialLinks.map((social) => (
							<a
								key={social.label}
								href={social.href}
								target="_blank"
								title={social.label}
								className="p-2 text-icon-secondary transition-colors hover:text-icon-primary"
							>
								<social.icon
									className="size-icon-sm"
									strokeWidth="var(--icon-stroke-width)"
								/>
							</a>
						))}
					</div>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
