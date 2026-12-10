import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import {
	UsersToolbar,
	type RoleFilter,
	type StatusFilter,
} from "@/components/admin/users/UsersToolbar";
import { UsersTable, type ResultTypes } from "@/components/admin/users/UsersTable";
import { UserDetailsModal } from "@/components/admin/users/UserDetailsModal";
import { UserStatusModal } from "@/components/admin/users/UserStatusModal";
import { ChangeRoleModal } from "@/components/admin/users/ChangeRoleModal";
import { DeleteUserModal } from "@/components/admin/users/DeleteUserModal";
import { Alert, Pagination } from "@/components/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useDebounceValue } from "usehooks-ts";
import { useAuth } from "@/hooks/auth/useAuth";
import { useAdminRefresh } from "@/hooks/useAdminRefresh";
import { getApiErrorMessage } from "@/utils/apiError";
import { readEnumParam, readPageParam, setOrDeleteParam } from "@/utils/searchParams";
import {
	fetchAdminUsers,
	updateAdminUserRole,
	updateAdminUserStatus,
	deleteAdminUser,
} from "@/services/adminUserService";
import type { AdminUserView, UserRole } from "@/types";

const ROLES: RoleFilter[] = ["all", "USER", "ORGANIZER", "ADMIN"];
const STATUSES: StatusFilter[] = ["all", "active", "inactive"];
const MAX_SEARCH_LENGTH = 255;

const readSearchParam = (params: URLSearchParams) =>
	(params.get("search") ?? "").slice(0, MAX_SEARCH_LENGTH);

export const Users = () => {
	const { t } = useTranslation();
	const { user: currentUser } = useAuth();
	const [searchParams, setSearchParams] = useSearchParams();
	const limit = 10;

	const [currentPage, setCurrentPage] = useState(() => readPageParam(searchParams));
	const [totalPages, setTotalPages] = useState(1);
	const [totalUsers, setTotalUsers] = useState(0);

	const [searchQuery, setSearchQuery] = useState(() => readSearchParam(searchParams));
	const [roleFilter, setRoleFilter] = useState<RoleFilter>(() =>
		readEnumParam(searchParams.get("role"), ROLES, "all"),
	);
	const [statusFilter, setStatusFilter] = useState<StatusFilter>(() =>
		readEnumParam(searchParams.get("status"), STATUSES, "all"),
	);
	const [debouncedSearch, setDebouncedSearch] = useDebounceValue(searchQuery, 300);

	const search = searchParams.toString();
	const syncedSearchRef = useRef(search);
	const skipUrlWriteRef = useRef(false);
	const pendingClampRef = useRef<{ search: string; page: number } | null>(null);
	const setSearchParamsRef = useRef(setSearchParams);

	useEffect(() => {
		setSearchParamsRef.current = setSearchParams;
	}, [setSearchParams]);

	const [users, setUsers] = useState<AdminUserView[]>([]);
	const [resultsStatus, setResultsStatus] = useState<ResultTypes>("loading");
	const [loadError, setLoadError] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);

	const [userForView, setUserForView] = useState<AdminUserView | null>(null);
	const [userForStatus, setUserForStatus] = useState<AdminUserView | null>(null);
	const [userForRole, setUserForRole] = useState<AdminUserView | null>(null);
	const [userForDelete, setUserForDelete] = useState<AdminUserView | null>(null);
	const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
	const [isUpdatingRole, setIsUpdatingRole] = useState(false);
	const [isDeletingUser, setIsDeletingUser] = useState(false);
	const [refreshKey, setRefreshKey] = useState(0);

	useEffect(() => {
		const controller = new AbortController();
		let cancelled = false;

		const loadUsers = async () => {
			setResultsStatus("loading");
			setActionError(null);
			setLoadError(null);
			try {
				const data = await fetchAdminUsers(
					{
						page: currentPage,
						limit,
						role: roleFilter === "all" ? undefined : roleFilter,
						status: statusFilter === "all" ? undefined : statusFilter,
						search: debouncedSearch.trim() || undefined,
					},
					controller.signal,
				);

				if (cancelled) {
					return;
				}

				setUsers(data.users);
				setTotalPages(data.totalPages);
				setTotalUsers(data.totalUsers);
				if (data.totalPages > 0 && currentPage > data.totalPages) {
					setSearchParamsRef.current(
						(current) => {
							const next = new URLSearchParams(current);
							if (data.totalPages > 1) {
								next.set("page", String(data.totalPages));
							} else {
								next.delete("page");
							}
							pendingClampRef.current = {
								search: next.toString(),
								page: data.totalPages,
							};
							return next;
						},
						{ replace: true },
					);
					return;
				}
				setResultsStatus(data.users.length === 0 ? "empty" : "results");
			} catch (error) {
				if (cancelled || controller.signal.aborted) {
					return;
				}
				setLoadError(getApiErrorMessage(error, "AdminUsers.table.errorLoadFailed"));
				setResultsStatus("error");
			}
		};

		loadUsers();

		return () => {
			cancelled = true;
			controller.abort();
		};
	}, [currentPage, debouncedSearch, roleFilter, statusFilter, refreshKey, t]);

	useEffect(() => {
		if (search === syncedSearchRef.current) {
			return;
		}

		syncedSearchRef.current = search;
		const pendingClamp = pendingClampRef.current;
		if (pendingClamp && pendingClamp.search === search) {
			pendingClampRef.current = null;
			skipUrlWriteRef.current = true;
			setCurrentPage(pendingClamp.page);
			return;
		}
		const nextSearch = readSearchParam(searchParams);

		skipUrlWriteRef.current = true;
		setSearchQuery(nextSearch);
		setDebouncedSearch(nextSearch);
		setDebouncedSearch.flush();
		setRoleFilter(readEnumParam(searchParams.get("role"), ROLES, "all"));
		setStatusFilter(readEnumParam(searchParams.get("status"), STATUSES, "all"));
		setCurrentPage(readPageParam(searchParams));
	}, [search, searchParams, setDebouncedSearch]);

	useEffect(() => {
		if (skipUrlWriteRef.current) {
			skipUrlWriteRef.current = false;
			return;
		}

		const next = new URLSearchParams(searchParams);

		setOrDeleteParam(next, "search", debouncedSearch.trim());
		setOrDeleteParam(next, "role", roleFilter === "all" ? undefined : roleFilter);
		setOrDeleteParam(next, "status", statusFilter === "all" ? undefined : statusFilter);
		setOrDeleteParam(next, "page", currentPage > 1 ? String(currentPage) : undefined);

		const nextSearch = next.toString();
		if (nextSearch !== search) {
			syncedSearchRef.current = nextSearch;
			setSearchParams(next, { replace: true });
		}
	}, [
		currentPage,
		debouncedSearch,
		roleFilter,
		statusFilter,
		search,
		searchParams,
		setSearchParams,
	]);

	const handleRetry = useCallback(() => {
		setRefreshKey((prev) => prev + 1);
	}, []);

	useAdminRefresh("users", () => setRefreshKey((prev) => prev + 1));

	const handleConfirmStatus = async (targetUser: AdminUserView) => {
		try {
			setIsUpdatingStatus(true);
			setActionError(null);
			const newStatus = !targetUser.is_active;
			await updateAdminUserStatus(targetUser.id, newStatus);
			setRefreshKey((prev) => prev + 1);
			setUserForStatus(null);
		} catch (error) {
			if (import.meta.env.DEV) {
				console.error("Failed to update user status:", error);
			}
			setActionError(getApiErrorMessage(error, "AdminUsers.table.errorLoadFailed"));
		} finally {
			setIsUpdatingStatus(false);
		}
	};

	const handleConfirmRole = async (targetUser: AdminUserView, newRole: UserRole) => {
		try {
			setIsUpdatingRole(true);
			setActionError(null);
			await updateAdminUserRole(targetUser.id, newRole);
			setRefreshKey((prev) => prev + 1);
			setUserForRole(null);
		} catch (error) {
			if (import.meta.env.DEV) {
				console.error("Failed to update user role:", error);
			}
			setActionError(getApiErrorMessage(error, "AdminUsers.table.errorLoadFailed"));
		} finally {
			setIsUpdatingRole(false);
		}
	};

	const handleConfirmDelete = async (targetUser: AdminUserView) => {
		try {
			setIsDeletingUser(true);
			setActionError(null);
			await deleteAdminUser(targetUser.id);
			if (users.length === 1 && currentPage > 1) {
				setCurrentPage((prev) => prev - 1);
			} else {
				setRefreshKey((prev) => prev + 1);
			}
		} catch (error) {
			if (import.meta.env.DEV) {
				console.error("Failed to delete user:", error);
			}
			setActionError(getApiErrorMessage(error, "AdminUsers.table.errorDeleteFailed"));
		} finally {
			setUserForDelete(null);
			setIsDeletingUser(false);
		}
	};

	return (
		<>
			<PageHeader
				badge={t("AdminUsers.headerBadge")}
				title={t("AdminUsers.headerTitle")}
				subtitle={t("AdminUsers.headerSubtitle")}
			/>

			<UsersToolbar
				searchQuery={searchQuery}
				onSearchChange={(value) => {
					setSearchQuery(value);
					setCurrentPage(1);
				}}
				roleFilter={roleFilter}
				onRoleChange={(value) => {
					setRoleFilter(value);
					setCurrentPage(1);
				}}
				statusFilter={statusFilter}
				onStatusChange={(value) => {
					setStatusFilter(value);
					setCurrentPage(1);
				}}
			/>

			{actionError && (
				<Alert variant="danger" onClose={() => setActionError(null)} className="mb-6">
					{t(actionError)}
				</Alert>
			)}

			<UsersTable
				users={users}
				resultsStatus={resultsStatus}
				totalFilteredCount={totalUsers}
				currentUserId={currentUser?.id}
				onViewUser={(user) => setUserForView(user)}
				onChangeRole={(user) => setUserForRole(user)}
				onToggleStatus={(user) => setUserForStatus(user)}
				onDeleteUser={(user) => setUserForDelete(user)}
				errorMessage={loadError}
				onRetry={handleRetry}
			/>

			{totalPages > 1 && (
				<Pagination
					page={currentPage}
					totalPages={totalPages}
					onPageChange={setCurrentPage}
					size="md"
					radius="md"
					variant="primary"
					className="mt-10 mx-auto"
				/>
			)}

			<UserDetailsModal
				key={userForView?.id}
				user={userForView}
				onClose={() => setUserForView(null)}
				isCurrent={currentUser?.id === userForView?.id}
			/>

			<UserStatusModal
				user={userForStatus}
				isUpdating={isUpdatingStatus}
				onClose={() => setUserForStatus(null)}
				onConfirm={handleConfirmStatus}
			/>

			<ChangeRoleModal
				user={userForRole}
				isUpdating={isUpdatingRole}
				onClose={() => setUserForRole(null)}
				onConfirm={handleConfirmRole}
			/>

			<DeleteUserModal
				user={userForDelete}
				isDeleting={isDeletingUser}
				onClose={() => setUserForDelete(null)}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
};

export default Users;
