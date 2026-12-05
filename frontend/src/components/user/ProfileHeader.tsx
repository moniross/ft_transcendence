import { useState } from "react";
import { Badge, Description, Form, Input, toast } from "@heroui/react";
import { useObjectUrl } from "@reactuses/core";
import { useTranslation } from "react-i18next";
import { LuImageUp, LuCheck, LuSquarePen, LuTrash2, LuX } from "react-icons/lu";

import { Avatar, Button, Chip, ProgressBar } from "@/components/ui";
import { useLanguage } from "@/hooks";
import type { ProfileField } from "@/pages/user/Profile";
import type { MeUser, PublicUser } from "@/types";
import { MAX_IMAGE_SIZE_MB, validateImageFile } from "@/validations/fileValidation";

type ImageField = Extract<ProfileField, "avatar" | "banner">;

type ProfileHeaderProps =
	| {
			user: MeUser;
			editingField: ProfileField | null;
			setEditingField: (field: ProfileField | null) => void;
			isSaving: boolean;
			uploadProgress: number | null;
			setError: (message: string | null) => void;
			clearError: () => void;
			saveAvatar: (file: File) => Promise<boolean>;
			removeAvatar: () => Promise<boolean>;
			saveBanner: (file: File) => Promise<boolean>;
			removeBanner: () => Promise<boolean>;
	  }
	| {
			user: PublicUser;
			editingField?: undefined;
			setEditingField?: undefined;
			isSaving?: undefined;
			uploadProgress?: undefined;
			setError?: undefined;
			clearError?: undefined;
			saveAvatar?: undefined;
			removeAvatar?: undefined;
			saveBanner?: undefined;
			removeBanner?: undefined;
	  };

export const ProfileHeader = ({
	user,
	editingField,
	setEditingField,
	isSaving,
	uploadProgress,
	setError,
	clearError,
	saveAvatar,
	removeAvatar,
	saveBanner,
	removeBanner,
}: ProfileHeaderProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const [selectedImage, setSelectedImage] = useState<{ field: ImageField; file: File } | null>(
		null,
	);
	const isEditable = Boolean(setEditingField);

	const activeImage =
		selectedImage && selectedImage.field === editingField ? selectedImage : null;

	if (selectedImage && !activeImage) {
		setSelectedImage(null);
	}

	const previewUrl = useObjectUrl(activeImage?.file ?? undefined);
	const avatarSrc =
		activeImage?.field === "avatar" ? (previewUrl ?? user.avatar_path) : user.avatar_path;
	const bannerSrc =
		activeImage?.field === "banner" ? (previewUrl ?? user.banner_path) : user.banner_path;

	const handleEdit = (field: ImageField) => {
		if (!clearError || !setEditingField) {
			return;
		}
		clearError();
		setSelectedImage(null);
		setEditingField(field);
	};

	const openPicker = (field: ImageField) => {
		const input = document.getElementById(`${field}-file`);
		if (!(input instanceof HTMLInputElement)) {
			return;
		}

		input.value = "";
		input.click();
	};

	const getImageValidationMessage = (file: File) => {
		const validationError = validateImageFile(file);
		if (!validationError) {
			return null;
		}
		const messageByError = {
			empty: t("ProfileHeader.imageEmpty"),
			type: t("ProfileHeader.imageInvalidType"),
			size: t("ProfileHeader.imageTooLarge", { maxSize: MAX_IMAGE_SIZE_MB }),
		};
		return messageByError[validationError];
	};

	const handleSelect = (field: ImageField, file: File | undefined) => {
		if (!file || !setError || !clearError || !setEditingField) {
			return;
		}

		const validationMessage = getImageValidationMessage(file);
		if (validationMessage) {
			const input = document.getElementById(`${field}-file`);
			if (input instanceof HTMLInputElement) {
				input.value = "";
			}
			setError(validationMessage);
			return;
		}

		clearError();
		setSelectedImage({ field, file });
		setEditingField(field);
	};

	const handleCancel = () => {
		if (!clearError || !setEditingField) {
			return;
		}
		if (selectedImage) {
			const input = document.getElementById(`${selectedImage.field}-file`);
			if (input instanceof HTMLInputElement) {
				input.value = "";
			}
		}

		clearError();
		setSelectedImage(null);
		setEditingField(null);
	};

	const handleSave = async () => {
		if (
			!selectedImage ||
			selectedImage.field !== editingField ||
			isSaving ||
			!setError ||
			!saveAvatar ||
			!saveBanner
		) {
			return;
		}

		const validationMessage = getImageValidationMessage(selectedImage.file);
		if (validationMessage) {
			setError(validationMessage);
			return;
		}

		const save = selectedImage.field === "avatar" ? saveAvatar : saveBanner;
		const saved = await save(selectedImage.file);

		if (saved) {
			toast.success(t("ProfileHeader.imageUploadSuccess"));
			handleCancel();
		}
	};

	const handleRemove = async (remove: (() => Promise<boolean>) | undefined) => {
		if (!remove || !setEditingField) {
			return;
		}
		const removed = await remove();
		if (removed) {
			toast.success(t("ProfileHeader.imageRemoveSuccess"));
			setEditingField(null);
		}
	};

	const editButtons = (field: ImageField) => {
		if (!isEditable) {
			return null;
		}
		const isAvatar = field === "avatar";
		const savedUrl = isAvatar ? user.avatar_path : user.banner_path;
		const remove = isAvatar ? removeAvatar : removeBanner;
		const size = isAvatar ? "sm" : "md";
		const buttonClassName = isAvatar ? "size-8" : undefined;

		if (activeImage?.field === field) {
			return (
				<div className="flex shrink-0 gap-1">
					<Button
						variant="primary"
						size={size}
						isIconOnly
						radius="full"
						type="submit"
						isDisabled={isSaving}
						aria-label={t("ProfileHeader.saveImage")}
						className={buttonClassName}
					>
						<LuCheck />
					</Button>

					<Button
						variant="tertiary"
						size={size}
						isIconOnly
						radius="full"
						type="button"
						isDisabled={isSaving}
						aria-label={t("ProfileHeader.cancelImageEdit")}
						className={`${buttonClassName} text-icon-danger`}
						onClick={handleCancel}
					>
						<LuX />
					</Button>
				</div>
			);
		}

		if (savedUrl && editingField !== field) {
			return (
				<Button
					variant="secondary"
					size={size}
					isIconOnly
					radius="full"
					type="button"
					isDisabled={isSaving}
					aria-label={
						isAvatar ? t("ProfileHeader.editAvatar") : t("ProfileHeader.editBanner")
					}
					className={buttonClassName}
					onClick={() => handleEdit(field)}
				>
					<LuSquarePen />
				</Button>
			);
		}

		return (
			<div className="flex shrink-0 gap-1">
				<Button
					variant="secondary"
					size={size}
					isIconOnly
					radius="full"
					type="button"
					isDisabled={isSaving}
					aria-label={
						isAvatar ? t("ProfileHeader.chooseAvatar") : t("ProfileHeader.chooseBanner")
					}
					className={buttonClassName}
					onClick={() => openPicker(field)}
				>
					<LuImageUp />
				</Button>

				{savedUrl && (
					<Button
						variant="danger-soft"
						size={size}
						isIconOnly
						radius="full"
						type="button"
						isDisabled={isSaving}
						className={buttonClassName}
						aria-label={
							isAvatar
								? t("ProfileHeader.removeAvatar")
								: t("ProfileHeader.removeBanner")
						}
						onClick={() => void handleRemove(remove)}
					>
						<LuTrash2 />
					</Button>
				)}
			</div>
		);
	};

	return (
		<header className="flex flex-col overflow-hidden rounded-xl border-thin border-default bg-surface-raised shadow-raised">
			<Form
				onSubmit={(event) => {
					event.preventDefault();
					void handleSave();
				}}
			>
				{isEditable && (
					<>
						<Input
							id="avatar-file"
							name="avatar"
							type="file"
							accept="image/jpeg,image/png,image/webp"
							className="hidden"
							onChange={(event) =>
								handleSelect("avatar", event.currentTarget.files?.[0])
							}
						/>

						<Input
							id="banner-file"
							name="banner"
							type="file"
							accept="image/jpeg,image/png,image/webp"
							className="hidden"
							onChange={(event) =>
								handleSelect("banner", event.currentTarget.files?.[0])
							}
						/>
					</>
				)}

				<div className="relative h-32 bg-primary sm:h-40">
					{bannerSrc && <img src={bannerSrc} alt="" className="size-full object-cover" />}

					<div className="absolute inset-0 bg-linear-to-t from-surface-raised via-transparent via-90% to-transparent" />

					{isEditable && (
						<div className="absolute inset-e-3 top-3">{editButtons("banner")}</div>
					)}
				</div>

				<div className="relative -mt-10 flex items-center gap-4 px-4 flex-col sm:flex-row sm:gap-6 sm:px-6">
					<Badge.Anchor>
						<Avatar
							variant="tertiary"
							name={user.username || user.id}
							alt={user.display_name}
							src={avatarSrc ?? undefined}
							className="size-20"
							animate="hover"
							outline={Boolean(avatarSrc)}
						/>

						{isEditable && (
							<Badge
								placement={language === "ar" ? "bottom-left" : "bottom-right"}
								className="h-8 min-w-8 rounded-full bg-transparent p-0"
							>
								{editButtons("avatar")}
							</Badge>
						)}
					</Badge.Anchor>

					<div className="flex items-center flex-col sm:flex-row justify-center gap-x-3 gap-y-1 ">
						<div className="flex flex-col gap-1">
							<h1 className="max-w-content truncate text-2xl font-bold">
								{user.display_name}
							</h1>

							<div className="flex items-center justify-center sm:justify-start gap-x-2">
								{user.username && <Description>@{user.username}</Description>}
								<Chip variant="soft" size="sm">
									{user.user_role}
								</Chip>
							</div>
						</div>

						{"location" in user && user.location && (
							<Description className="wrap-anywhere ">{user.location}</Description>
						)}
					</div>
				</div>
			</Form>

			<ProgressBar
				value={uploadProgress}
				label={t("ProfileHeader.uploading")}
				className="px-4 pt-3 sm:px-6"
			/>

			<Description className="p-5 text-center sm:text-start sm:ps-10">{user.bio}</Description>
		</header>
	);
};

export default ProfileHeader;
