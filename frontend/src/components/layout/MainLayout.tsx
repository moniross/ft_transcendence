import type { ReactNode } from "react";

import Footer from "@/components/layout/Footer/Footer";
import Navbar from "@/components/layout/Navbar/Navbar";
import { useLocation } from "react-router-dom";
import { ROUTES } from "@/constants";

interface MainLayoutProps {
	children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
	const location = useLocation().pathname;
	const isAuthPage = location.startsWith(ROUTES.LOGIN) || location.startsWith(ROUTES.SIGNUP);
	const isDashboard =
		location.startsWith(ROUTES.ADMIN_DASHBOARD) || location.startsWith(ROUTES.DASHBOARD);

	return (
		<div className={`flex min-h-screen flex-col ${isAuthPage ? "" : "pb-14 md:pb-0"}`}>
			{!isAuthPage && <Navbar />}
			<main
				className="relative isolate flex flex-1 flex-col
				pattern-grid-xl bg-position-[-1px_-6px]
				before:absolute before:inset-0 before:-z-10 before:bg-linear-to-t
				before:from-surface before:from-30%
				before:via-surface/95 before:via-80%
				before:to-surface/80 before:to-130%"
			>
				{children}
			</main>
			{!isDashboard && !isAuthPage && <Footer />}
		</div>
	);
};

export default MainLayout;
