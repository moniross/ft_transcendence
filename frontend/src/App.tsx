import { lazy, Suspense } from "react";
import { Spinner } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import logo from "@/assets/logo.svg";
import { GuestRoute } from "@/components/auth/GuestRoute";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import MainLayout from "@/components/layout/MainLayout";
import { ROUTES } from "@/constants";
import { AppProviders } from "./AppProviders";
import DashboardLayout from "./components/layout/dashboard/DashboardLayout";
import { CreateEvent } from "./pages/organizer/CreateEvent";

const Home = lazy(() => import("@/pages/Home"));
const Profile = lazy(() => import("@/pages/user/Profile"));
const PublicProfile = lazy(() => import("@/pages/user/PublicProfile"));
const MyTickets = lazy(() => import("@/pages/user/MyTickets"));
const Notifications = lazy(() => import("@/pages/notifications/NotificationsPage"));
const BecomeOrganizer = lazy(() => import("@/pages/user/BecomeOrganizer"));
const Dashboard = lazy(() => import("@/pages/organizer/Dashboard"));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const Users = lazy(() => import("@/pages/admin/Users"));
const AdminEvents = lazy(() => import("@/pages/admin/Events"));
const AdminOrganizerApplications = lazy(() => import("@/pages/admin/OrganizerApplications"));
const SystemStatus = lazy(() => import("@/pages/admin/SystemStatus"));
const DesignSystemPreview = lazy(() => import("@/pages/internal-tools/DesignSystemPreview"));
const Login = lazy(() => import("@/pages/auth/Login"));
const Register = lazy(() => import("@/pages/auth/Register"));
const OAuthCallback = lazy(() => import("@/pages/auth/OAuthCallback"));
const Terms = lazy(() => import("@/pages/legal/Terms"));
const Privacy = lazy(() => import("@/pages/legal/Privacy"));
const NotFound = lazy(() => import("@/pages/errors/NotFound"));
const MyEvents = lazy(() => import("@/pages/organizer/MyEvents"));
const EditEvent = lazy(() => import("@/pages/organizer/EditEvent"));
const CheckIn = lazy(() => import("@/pages/organizer/CheckIn"));

const EventRedirect = () => {
	const { id } = useParams();
	const { search } = useLocation();
	const query = new URLSearchParams(search);
	const target = new URLSearchParams(query);
	target.set("event", id ?? "");
	return <Navigate to={`/?${target.toString()}`} replace />;
};

const PageLoadingFallback = () => {
	const { t } = useTranslation();

	return (
		<div className="flex min-h-screen items-center justify-center gap-4">
			<Spinner size="xl" />
			<span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary">
				<img src={logo} alt="" className="size-8" />
				{t("Navbar.brandName")}
			</span>
		</div>
	);
};

const App = () => {
	return (
		<AppProviders>
			<Suspense fallback={<PageLoadingFallback />}>
				<MainLayout>
					<Routes>
						<Route path={ROUTES.HOME} element={<Home />} />
						<Route
							path={ROUTES.PROFILE}
							element={
								<ProtectedRoute>
									<Profile />
								</ProtectedRoute>
							}
						/>
						<Route path={ROUTES.PUBLIC_PROFILE} element={<PublicProfile />} />
						<Route
							path={ROUTES.MY_TICKETS}
							element={
								<ProtectedRoute allowedRoles={["USER"]}>
									<MyTickets />
								</ProtectedRoute>
							}
						/>
						<Route
							path={ROUTES.NOTIFICATIONS}
							element={
								<ProtectedRoute>
									<Notifications />
								</ProtectedRoute>
							}
						/>
						<Route
							path={ROUTES.BECOME_ORGANIZER}
							element={
								<ProtectedRoute allowedRoles={["USER"]}>
									<BecomeOrganizer />
								</ProtectedRoute>
							}
						/>
						<Route
							element={
								<ProtectedRoute allowedRoles={["ORGANIZER"]}>
									<DashboardLayout />
								</ProtectedRoute>
							}
						>
							<Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
							<Route path={ROUTES.DASHBOARD_MY_EVENTS} element={<MyEvents />} />
							<Route path={ROUTES.DASHBOARD_CREATE_EVENT} element={<CreateEvent />} />
							<Route path={ROUTES.DASHBOARD_EDIT_EVENT} element={<EditEvent />} />
							<Route path={ROUTES.DASHBOARD_MY_TICKETS} element={<CheckIn />} />
						</Route>
						<Route
							element={
								<ProtectedRoute allowedRoles={["ADMIN"]}>
									<DashboardLayout />
								</ProtectedRoute>
							}
						>
							<Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
							<Route path={ROUTES.ADMIN_USERS} element={<Users />} />
							<Route path={ROUTES.ADMIN_EVENTS} element={<AdminEvents />} />
							<Route
								path={ROUTES.ADMIN_ORGANIZER_APPLICATIONS}
								element={<AdminOrganizerApplications />}
							/>
							<Route path={ROUTES.SYSTEM_STATUS} element={<SystemStatus />} />
						</Route>
						<Route path={ROUTES.DESIGN_SYSTEM} element={<DesignSystemPreview />} />
						<Route path={ROUTES.EVENT_DETAILS} element={<EventRedirect />} />
						<Route
							path={ROUTES.LOGIN}
							element={
								<GuestRoute>
									<Login />
								</GuestRoute>
							}
						/>
						<Route
							path={ROUTES.SIGNUP}
							element={
								<GuestRoute>
									<Register />
								</GuestRoute>
							}
						/>
						<Route path={ROUTES.AUTH_CALLBACK} element={<OAuthCallback />} />
						<Route path={ROUTES.TERMS} element={<Terms />} />
						<Route path={ROUTES.PRIVACY} element={<Privacy />} />
						<Route path={ROUTES.ERROR} element={<NotFound />} />
					</Routes>
				</MainLayout>
			</Suspense>
		</AppProviders>
	);
};

export default App;
