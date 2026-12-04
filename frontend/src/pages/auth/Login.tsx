import { useState } from "react";
import {
	Checkbox,
	FieldError,
	Form,
	Input,
	InputGroup,
	Label,
	Separator,
	TextField,
} from "@heroui/react";
import axios from "axios";
import { FcGoogle } from "react-icons/fc";
import { useTranslation } from "react-i18next";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { Alert, Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks";
import { setApiToken } from "@/services/api";
import { loginUser } from "@/services/authService";
import { fetchMyProfile } from "@/services/userService";
import { getLoginSchema } from "@/validations/authValidation";
import { AuthLayout } from "@/components/layout/AuthLayout";

type FieldErrors = {
	email?: string;
	password?: string;
};

export const Login = () => {
	const { t } = useTranslation();
	const [showPassword, setShowPassword] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [rememberMe, setRememberMe] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [fieldErrors, setfieldErrors] = useState<FieldErrors>({});
	const [searchParams, setSearchParams] = useSearchParams();

	const navigate = useNavigate();
	const location = useLocation();
	const { login } = useAuth();
	const errorFromUrl = searchParams.get("error");

	const oauthErrorMessages: Record<string, string> = {
		access_denied: t("Login.oauthAccessDenied"),
		account_deactivated: t("Login.oauthAccountDeactivated"),
		session_expired: t("Login.oauthSessionExpired"),
		missing_authorization_code: t("Login.oauthMissingCode"),
		server_error: t("Login.oauthServerError"),
	};

	const getOAuthErrorMessage = (code: string) => {
		return oauthErrorMessages[code] ?? t("Login.oauthUnexpected");
	};

	const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault();
		setLoading(true);
		setError(null);
		setfieldErrors({});
		setSearchParams({});
		const validationRes = getLoginSchema(t).safeParse({ email, password });
		if (!validationRes.success) {
			const errors = z.flattenError(validationRes.error).fieldErrors;
			setfieldErrors({
				email: errors.email?.[0],
				password: errors.password?.[0],
			});
			setLoading(false);
			return;
		}
		try {
			const { accessToken } = await loginUser({
				email: validationRes.data.email,
				password: validationRes.data.password,
				rememberMe,
			});
			setApiToken(accessToken);
			const user = await fetchMyProfile();
			login(user, accessToken);
			const from = location.state?.from;
			const destination = from ? `${from.pathname}${from.search}` : ROUTES.HOME;
			navigate(destination, { replace: true });
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setError(err.response?.data.message);
			} else {
				setError(t("Login.invalidCredentials"));
			}
		} finally {
			setLoading(false);
		}
	};

	const handleGoogleLogin = () => {
		window.location.href = `${import.meta.env.VITE_API_URL || ""}/api/auth/google`;
	};

	return (
		<AuthLayout>
			<div className="mb-6">
				<span className="text-sm uppercase tracking-wider font-semibold ">
					{t("Login.welcomeBack")}
				</span>
				<h1 className="font-display text-3xl font-bold text-default mt-1">
					{t("Login.title")}
				</h1>
				<p className="text-md text-secondary mt-1">{t("Login.description")}</p>
			</div>

			<Form validationBehavior="aria" className="space-y-4" onSubmit={handleSubmit}>
				{searchParams.get("registered") === "true" && (
					<Alert variant="success" title={t("Login.registeredTitle")}>
						{t("Login.registeredMessage")}
					</Alert>
				)}
				{error && (
					<Alert variant="danger" title={t("Login.failedTitle")}>
						{error}
					</Alert>
				)}
				{errorFromUrl && (
					<Alert variant="danger" title={t("Login.googleFailedTitle")}>
						{getOAuthErrorMessage(errorFromUrl)}
					</Alert>
				)}
				<TextField isInvalid={!!fieldErrors.email} isRequired>
					<Label className="text-md font-medium text-default">
						{t("Login.emailLabel")}
					</Label>
					<Input
						name="email"
						type="email"
						autoComplete="email"
						placeholder={t("Login.emailPlaceholder")}
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className="h-11 text-md border border-default"
					/>
					<FieldError>{fieldErrors.email}</FieldError>
				</TextField>

				<TextField isInvalid={!!fieldErrors.password} isRequired>
					<Label className="text-md font-medium text-default">
						{t("Login.passwordLabel")}
					</Label>

					<InputGroup className="h-11 border border-default">
						<InputGroup.Input
							name="password"
							type={showPassword ? "text" : "password"}
							autoComplete="current-password"
							placeholder={t("Login.passwordPlaceholder")}
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="text-md"
						/>
						<InputGroup.Suffix>
							<Button
								variant="ghost"
								size="sm"
								isIconOnly
								onClick={() => setShowPassword(!showPassword)}
								aria-label={
									showPassword ? t("Login.hidePassword") : t("Login.showPassword")
								}
								className="max-w-max"
							>
								{showPassword ? <LuEyeOff /> : <LuEye />}
							</Button>
						</InputGroup.Suffix>
					</InputGroup>

					<FieldError>{fieldErrors.password}</FieldError>
				</TextField>

				<div className="flex justify-between items-center text-md pt-1">
					<Checkbox name="remember" isSelected={rememberMe} onChange={setRememberMe}>
						<Checkbox.Content className="text-secondary text-md gap-2.5">
							<Checkbox.Control className="border border-default rounded-sm before:rounded-sm">
								<Checkbox.Indicator />
							</Checkbox.Control>
							<span className="text-md">{t("Login.rememberMe")}</span>
						</Checkbox.Content>
					</Checkbox>
					<Link
						to={ROUTES.FORGET_PASSWORD}
						className="text-primary hover:underline font-medium"
					>
						{t("Login.forgotPassword")}
					</Link>
				</div>

				<Button type="submit" size="lg" isPending={loading} className="w-full">
					{loading ? t("Login.submitting") : t("Login.title")}
				</Button>
			</Form>

			<div className="mt-6 flex flex-col gap-4">
				<div className="flex items-center gap-3">
					<Separator className="flex-1" />
					<span className="text-sm text-secondary uppercase">
						{t("Login.orContinueWith")}
					</span>
					<Separator className="flex-1" />
				</div>

				<Button
					type="button"
					size="lg"
					variant="outline"
					className="w-full gap-3"
					onClick={handleGoogleLogin}
				>
					<FcGoogle />
					{t("Login.continueWithGoogle")}
				</Button>
			</div>

			<p className="mt-6 text-center text-md text-secondary">
				{t("Login.noAccount")}{" "}
				<Link to={ROUTES.SIGNUP} className="font-medium text-primary hover:underline">
					{t("Login.createAccount")}
				</Link>
			</p>
		</AuthLayout>
	);
};

export default Login;
