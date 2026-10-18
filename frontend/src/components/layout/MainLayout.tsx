import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";

import type { ReactNode } from "react";
import type { UserRole } from "@/types";

// TODO: Replace hardcoded user role with authenticated user
const user: { role: UserRole } = { role: "user" };

interface MainLayoutProps {
	children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
	return (
		<div className="min-h-screen flex flex-col">
			<Navbar role={user.role} />
			<main className="flex flex-1 flex-col">{children}</main>
			<Footer role={user.role} />
		</div>
	);
};

export default MainLayout;
