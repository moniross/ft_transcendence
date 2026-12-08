import { useEffect, useMemo, useRef, useState } from "react";
import {
	Description,
	FieldError,
	Form,
	Input,
	Label,
	ListBox,
	Select,
	Switch,
	TextArea,
	TextField,
	toast,
} from "@heroui/react";
import { useObjectUrl } from "@reactuses/core";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LuTrash2, LuUpload } from "react-icons/lu";

import { Alert, Button, ProgressBar } from "@/components/ui";
import { ROUTES } from "@/constants";
import { VALIDATION_LIMITS } from "@/validations/limits";
import { usePrivateFilePreview } from "@/hooks";
import { fetchCategories } from "@/services/categoryService";
import { createEvent, submitEvent, updateEvent, uploadEventCover } from "@/services/eventService";
import {
	getCreateEventSchema,
	getUpdateEventSchema,
	MIN_PAID_PRICE_MAD,
} from "@/validations/eventValidation";
import { validateImageFile } from "@/validations/fileValidation";
import { toDateTimeLocal } from "@/utils/formatDate";
import { getApiErrorMessage } from "@/utils/apiError";
import { getCategoryName } from "@/utils/categoryText";
import type { Category, Event } from "@/types";

type FieldErrors = {
	title?: string;
	categoryId?: string;
	eventDesc?: string;
	startDate?: string;
	endDate?: string;
	eventLocation?: string;
	price?: string;
	eventCapacity?: string;
};

interface EventFormProps {
	event?: Event;
}

export const EventForm = ({ event }: EventFormProps) => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { t } = useTranslation();

	const [title, setTitle] = useState(event?.title ?? "");
	const [categoryId, setCategoryId] = useState(event?.category_id ?? "");
	const [eventDesc, setEventDesc] = useState(event?.event_desc ?? "");
	const [startDate, setStartDate] = useState(toDateTimeLocal(event?.start_date));
	const [endDate, setEndDate] = useState(toDateTimeLocal(event?.end_date));
	const [eventLocation, setEventLocation] = useState(event?.event_location ?? "");
	const [isFree, setIsFree] = useState(event ? Number(event.price) === 0 : true);
	const [price, setPrice] = useState(event ? Number(event.price) : 0);
	const [eventCapacity, setEventCapacity] = useState(
		event?.event_capacity ? String(event.event_capacity) : "",
	);
	const [coverFile, setCoverFile] = useState<File | null>(null);
	const [coverPath, setCoverPath] = useState(event?.cover_path ?? "");
	const previewUrl = useObjectUrl(coverFile ?? undefined);
	const [coverUploadProgress, setCoverUploadProgress] = useState<number | null>(null);
	// unpublished covers are private, so an <img src> would get a 401
	const savedCoverUrl = usePrivateFilePreview(coverPath);
	const displayedCover = previewUrl || savedCoverUrl;
	const [imageError, setImageError] = useState(false);

	const [categories, setCategories] = useState<Category[]>([]);
	const [loadingCategories, setLoadingCategories] = useState(true);
	const [submittingAction, setSubmittingAction] = useState<"draft" | "review" | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	// Set only once a save in this form succeeds, so a failed "submit for review"
	// turns the form into an edit instead of creating the event a second time on
	// retry. It also holds the dates the server actually persisted, which may be
	// newer than a stale `event` prop that has not refetched yet.
	const [savedEvent, setSavedEvent] = useState<{
		id: string;
		startDate: string;
		endDate: string;
	} | null>(null);
	const isSubmittingRef = useRef(false);

	useEffect(() => {
		const loadCategories = async () => {
			try {
				const data = await fetchCategories();
				setCategories(data);
			} catch (err) {
				setError(getApiErrorMessage(err, t("EventForm.errors.categories")));
			} finally {
				setLoadingCategories(false);
			}
		};

		loadCategories();
	}, [t]);

	const clearError = (field: keyof FieldErrors) => {
		if (fieldErrors[field]) {
			setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
		}
	};

	const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) {
			return;
		}

		const validationError = validateImageFile(file);
		if (validationError) {
			const messageByError = {
				empty: t("EventForm.media.empty"),
				type: t("EventForm.media.invalidType"),
				size: t("EventForm.media.tooLarge"),
			};
			setError(messageByError[validationError]);
			return;
		}

		setCoverFile(file);
		setCoverPath("");
		setImageError(false);
		setError(null);
	};

	// A save in this form is the freshest source of truth: after a successful
	// create/update the parent `event` prop may still hold the pre-save values
	// (e.g. a paused refetch), so savedEvent wins over it.
	const originalStartDate = savedEvent?.startDate ?? event?.start_date;
	const originalEndDate = savedEvent?.endDate ?? event?.end_date;
	const isEditing = Boolean(event || savedEvent);

	const schema = useMemo(
		() =>
			isEditing
				? getUpdateEventSchema(t, {
						startDate: originalStartDate ?? "",
						endDate: originalEndDate ?? "",
					})
				: getCreateEventSchema(t),
		[t, isEditing, originalStartDate, originalEndDate],
	);

	const toIso = (value: string, original?: string | null) => {
		if (!value) {
			return "";
		}
		const date = new Date(original && toDateTimeLocal(original) === value ? original : value);
		return Number.isNaN(date.getTime()) ? value : date.toISOString();
	};

	const handleSave = async (submitForReview: boolean) => {
		if (isSubmittingRef.current) {
			return;
		}

		setError(null);

		const validationRes = schema.safeParse({
			title,
			categoryId,
			eventDesc: eventDesc || undefined,
			startDate: toIso(startDate, originalStartDate),
			endDate: toIso(endDate, originalEndDate),
			eventLocation,
			eventCapacity: eventCapacity ? Number(eventCapacity) : undefined,
			price: isFree ? 0 : price,
		});

		if (!validationRes.success) {
			const { fieldErrors: fErrors } = z.flattenError(validationRes.error);
			setFieldErrors({
				title: fErrors.title?.[0],
				categoryId: fErrors.categoryId?.[0],
				eventDesc: fErrors.eventDesc?.[0],
				startDate: fErrors.startDate?.[0],
				endDate: fErrors.endDate?.[0],
				eventLocation: fErrors.eventLocation?.[0],
				price: fErrors.price?.[0],
				eventCapacity: fErrors.eventCapacity?.[0],
			});
			return;
		}

		isSubmittingRef.current = true;
		setSubmittingAction(submitForReview ? "review" : "draft");

		// A create that already succeeded on a previous attempt is an update now:
		// retrying must never create a duplicate event.
		const targetId = event?.id ?? savedEvent?.id;

		try {
			let uploadedCoverUrl = coverPath;
			if (coverFile) {
				setCoverUploadProgress(0);
				uploadedCoverUrl = await uploadEventCover(coverFile, setCoverUploadProgress);
				setCoverUploadProgress(null);
			}

			const payload = {
				title: validationRes.data.title,
				eventDesc: validationRes.data.eventDesc || null,
				coverPath: uploadedCoverUrl || null,
				startDate: validationRes.data.startDate,
				endDate: validationRes.data.endDate,
				eventLocation: validationRes.data.eventLocation,
				eventCapacity: validationRes.data.eventCapacity ?? null,
				price: validationRes.data.price,
				categoryId: validationRes.data.categoryId || null,
			};

			const savedEventResult = targetId
				? await updateEvent(targetId, payload)
				: await createEvent(payload);
			// The payload dates are what the server persisted, so they become the
			// reference for update-mode validation on a retry.
			setSavedEvent({
				id: savedEventResult.id,
				startDate: payload.startDate,
				endDate: payload.endDate,
			});
			setCoverPath(uploadedCoverUrl);
			setCoverFile(null);

			let submitFailed = false;
			if (submitForReview) {
				try {
					await submitEvent(savedEventResult.id);
				} catch {
					// The event itself is persisted, so the caches must still refresh.
					toast.danger(t("EventForm.errors.submitFailed"));
					submitFailed = true;
				}
			}

			// Invalidate only once the save resolved: a rejected create/update
			// must not refetch lists whose contents did not change. A rejected
			// submit still leaves a committed write behind.
			await queryClient.invalidateQueries({ queryKey: ["events", "organizer"] });
			await queryClient.invalidateQueries({ queryKey: ["event", savedEventResult.id] });

			if (!submitFailed && !submitForReview) {
				toast.success(
					targetId ? t("EventForm.toasts.updated") : t("EventForm.toasts.draftSaved"),
				);
			}

			if (!submitFailed) {
				navigate(ROUTES.DASHBOARD_MY_EVENTS);
			} else if (!targetId) {
				// The create already persisted: leave the create route so a reload
				// edits this event instead of creating a duplicate.
				navigate(ROUTES.DASHBOARD_EDIT_EVENT.replace(":id", savedEventResult.id), {
					replace: true,
				});
			}
		} catch (err) {
			setError(
				getApiErrorMessage(
					err,
					targetId
						? t("EventForm.errors.updateFailed")
						: t("EventForm.errors.createFailed"),
				),
			);
		} finally {
			isSubmittingRef.current = false;
			setCoverUploadProgress(null);
			setSubmittingAction(null);
		}
	};

	return (
		<Form
			validationBehavior="aria"
			onSubmit={(e) => {
				e.preventDefault();
				handleSave(true);
			}}
			className="space-y-6"
		>
			{error && <Alert variant="danger">{error}</Alert>}

			{/* ================= CARD 1: GENERAL DETAILS ================= */}
			<div className="bg-surface-raised border-thin border-default rounded-xl p-6 shadow-raised space-y-4">
				<div>
					<h2 className="text-lg font-bold text-default">
						{t("EventForm.sections.generalTitle")}
					</h2>
					<p className="text-sm text-secondary">
						{t("EventForm.sections.generalDescription")}
					</p>
				</div>

				{/* Title */}
				<TextField isRequired isInvalid={!!fieldErrors.title}>
					<Label className="text-sm font-medium text-default">
						{t("EventForm.fields.title")}
					</Label>
					<Input
						name="title"
						maxLength={255}
						placeholder={t("EventForm.fields.titlePlaceholder")}
						value={title}
						onChange={(e) => {
							setTitle(e.target.value);
							clearError("title");
						}}
						className="h-11 text-sm border border-default"
					/>
					<FieldError>{fieldErrors.title}</FieldError>
				</TextField>

				{/* Category */}
				<Select
					name="categoryId"
					isRequired
					isInvalid={!!fieldErrors.categoryId}
					isDisabled={loadingCategories}
					value={categoryId || null}
					onChange={(val) => {
						setCategoryId(val ? String(val) : "");
						clearError("categoryId");
					}}
					placeholder={
						loadingCategories
							? t("EventForm.fields.categoryLoading")
							: t("EventForm.fields.categoryPlaceholder")
					}
					className="w-full"
				>
					<Label className="text-sm font-medium text-default">
						{t("EventForm.fields.category")}
					</Label>
					<Select.Trigger className="h-11 border border-default text-sm">
						<Select.Value />
						<Select.Indicator />
					</Select.Trigger>
					<FieldError>{fieldErrors.categoryId}</FieldError>
					<Select.Popover className="border-thin border-default bg-surface-overlay shadow-raised rounded-xl p-1">
						<ListBox>
							{categories.map((cat) => {
								const localizedName = getCategoryName(cat.categorie_name, t);
								return (
									<ListBox.Item
										key={cat.id}
										id={cat.id}
										textValue={localizedName}
									>
										{localizedName}
										<ListBox.ItemIndicator />
									</ListBox.Item>
								);
							})}
						</ListBox>
					</Select.Popover>
				</Select>

				{/* Description */}
				<TextField isInvalid={!!fieldErrors.eventDesc}>
					<div className="flex items-center justify-between">
						<Label className="text-sm font-medium text-default">
							{t("EventForm.fields.description")}
						</Label>
						<span className="text-xs text-secondary">{eventDesc.length}/1000</span>
					</div>
					<TextArea
						name="eventDesc"
						placeholder={t("EventForm.fields.descriptionPlaceholder")}
						value={eventDesc}
						onChange={(e) => {
							setEventDesc(e.target.value);
							clearError("eventDesc");
						}}
						rows={4}
						maxLength={1000}
						className="border border-default text-sm max-h-90"
					/>
					<FieldError>{fieldErrors.eventDesc}</FieldError>
				</TextField>
			</div>

			{/* ================= CARD 2: DATE & LOCATION ================= */}
			<div className="bg-surface-raised border-thin border-default rounded-xl p-6 shadow-raised space-y-4">
				<div>
					<h2 className="text-lg font-bold text-default">
						{t("EventForm.sections.dateTitle")}
					</h2>
					<p className="text-sm text-secondary">
						{t("EventForm.sections.dateDescription")}
					</p>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					{/* Start Date */}
					<TextField isRequired isInvalid={!!fieldErrors.startDate}>
						<Label className="text-sm font-medium text-default">
							{t("EventForm.fields.startDate")}
						</Label>
						<Input
							type="datetime-local"
							name="startDate"
							value={startDate}
							onChange={(e) => {
								setStartDate(e.target.value);
								clearError("startDate");
							}}
							className="h-11 text-sm border border-default"
						/>
						<FieldError>{fieldErrors.startDate}</FieldError>
					</TextField>

					{/* End Date */}
					<TextField isRequired isInvalid={!!fieldErrors.endDate}>
						<Label className="text-sm font-medium text-default">
							{t("EventForm.fields.endDate")}
						</Label>
						<Input
							type="datetime-local"
							name="endDate"
							value={endDate}
							onChange={(e) => {
								setEndDate(e.target.value);
								clearError("endDate");
							}}
							className="h-11 text-sm border border-default"
						/>
						<FieldError>{fieldErrors.endDate}</FieldError>
					</TextField>
				</div>

				{/* Location */}
				<TextField isRequired isInvalid={!!fieldErrors.eventLocation}>
					<Label className="text-sm font-medium text-default">
						{t("EventForm.fields.location")}
					</Label>
					<Input
						name="eventLocation"
						maxLength={255}
						placeholder={t("EventForm.fields.locationPlaceholder")}
						value={eventLocation}
						onChange={(e) => {
							setEventLocation(e.target.value);
							clearError("eventLocation");
						}}
						className="h-11 text-sm border border-default"
					/>
					<FieldError>{fieldErrors.eventLocation}</FieldError>
				</TextField>
			</div>

			{/* ================= CARD 3: TICKETS & CAPACITY ================= */}
			<div className="bg-surface-raised border-thin border-default rounded-xl p-6 shadow-raised space-y-4">
				<div>
					<h2 className="text-lg font-bold text-default">
						{t("EventForm.sections.ticketsTitle")}
					</h2>
					<p className="text-sm text-secondary">
						{t("EventForm.sections.ticketsDescription")}
					</p>
				</div>

				{/* Free Switch */}
				<div className="space-y-1">
					<Switch
						isSelected={isFree}
						onChange={(checked) => {
							setIsFree(checked);
							if (checked) {
								setPrice(0);
								clearError("price");
							}
						}}
					>
						<Switch.Content>
							<Switch.Control>
								<Switch.Thumb />
							</Switch.Control>
							<Label className="text-sm font-medium text-default cursor-pointer">
								{t("EventForm.fields.free")}
							</Label>
						</Switch.Content>
					</Switch>
					<p className="text-xs text-secondary">{t("EventForm.fields.freeHint")}</p>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					{/* Price */}
					<TextField isInvalid={!!fieldErrors.price} isDisabled={isFree}>
						<Label className="text-sm font-medium text-default">
							{t("EventForm.fields.price")}
						</Label>
						<Input
							type="number"
							min={isFree ? 0 : MIN_PAID_PRICE_MAD}
							max={VALIDATION_LIMITS.MAX_PRICE}
							step="0.01"
							placeholder="0.00"
							value={isFree ? 0 : price}
							onChange={(e) => {
								setPrice(Number(e.target.value));
								clearError("price");
							}}
							className="h-11 text-sm border border-default disabled:opacity-50"
						/>
						<Description className="text-xs text-secondary">
							{isFree
								? t("EventForm.fields.priceDisabled")
								: t("EventForm.fields.priceHint")}
						</Description>
						<FieldError>{fieldErrors.price}</FieldError>
					</TextField>

					{/* Capacity */}
					<TextField isInvalid={!!fieldErrors.eventCapacity}>
						<Label className="text-sm font-medium text-default">
							{t("EventForm.fields.capacity")}
						</Label>
						<Input
							type="number"
							min="1"
							max="1000000"
							placeholder={t("EventForm.fields.capacityPlaceholder")}
							value={eventCapacity}
							onChange={(e) => {
								setEventCapacity(e.target.value);
								clearError("eventCapacity");
							}}
							className="h-11 text-sm border border-default"
						/>
						<Description className="text-xs text-secondary">
							{t("EventForm.fields.capacityHint")}
						</Description>
						<FieldError>{fieldErrors.eventCapacity}</FieldError>
					</TextField>
				</div>
			</div>

			{/* ================= CARD 4: EVENT MEDIA ================= */}
			<div className="bg-surface-raised border-thin border-default rounded-xl p-6 shadow-raised space-y-4">
				<div>
					<h2 className="text-lg font-bold text-default">
						{t("EventForm.sections.mediaTitle")}
					</h2>
					<p className="text-sm text-secondary">
						{t("EventForm.sections.mediaDescription")}
					</p>
				</div>

				<input
					id="cover-image-upload"
					type="file"
					accept="image/jpeg,image/png,image/webp"
					onChange={handleImageFileChange}
					disabled={submittingAction !== null}
					className="hidden"
				/>

				{displayedCover && !imageError ? (
					<div className="space-y-3">
						<div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-xl border border-default bg-surface-sunken shadow-xs">
							<img
								src={displayedCover}
								alt={t("EventForm.fields.coverAlt")}
								className="h-full w-full object-cover"
								onError={() => setImageError(true)}
							/>
						</div>
						<div className="flex items-center gap-2">
							<label
								htmlFor="cover-image-upload"
								className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-default bg-surface hover:bg-surface-hovered text-default shadow-xs transition-colors ${
									submittingAction !== null
										? "opacity-50 pointer-events-none"
										: "cursor-pointer"
								}`}
							>
								<LuUpload className="size-3.5" />
								{t("EventForm.media.change")}
							</label>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								isDisabled={submittingAction !== null}
								onClick={() => {
									setCoverFile(null);
									setCoverPath("");
									setImageError(false);
								}}
								className="text-danger hover:bg-danger-soft text-xs"
							>
								<LuTrash2 className="size-3.5 mr-1" />
								{t("EventForm.media.remove")}
							</Button>
						</div>
					</div>
				) : (
					<label
						htmlFor="cover-image-upload"
						className={`flex aspect-video w-full max-w-lg flex-col items-center justify-center rounded-xl border-2 border-dashed border-default bg-surface-sunken hover:border-primary/60 hover:bg-surface-hovered text-secondary transition-all p-6 ${
							submittingAction !== null
								? "opacity-70 pointer-events-none cursor-wait"
								: "cursor-pointer"
						}`}
					>
						<div className="flex flex-col items-center gap-2 text-center">
							<div className="p-3 rounded-full bg-surface border border-default shadow-xs text-primary">
								<LuUpload className="size-6" />
							</div>
							<div>
								<p className="text-sm font-semibold text-default">
									{t("EventForm.media.uploadTitle")}
								</p>
								<p className="text-xs text-secondary mt-0.5">
									{t("EventForm.media.uploadHint")}
								</p>
							</div>
							{imageError && (
								<p className="text-xs text-danger mt-1">
									{t("EventForm.media.previewError")}
								</p>
							)}
						</div>
					</label>
				)}

				<ProgressBar
					value={coverUploadProgress}
					label={t("EventForm.media.uploading")}
					className="max-w-lg"
				/>
			</div>

			{/* ================= ACTION BUTTONS ================= */}
			<div className="flex items-center justify-end gap-3 pt-4">
				<Button
					type="button"
					variant="ghost"
					isDisabled={submittingAction !== null}
					onClick={() => navigate(ROUTES.DASHBOARD_MY_EVENTS)}
				>
					{t("EventForm.actions.cancel")}
				</Button>

				<Button
					type="button"
					variant="outline"
					size="md"
					isPending={submittingAction === "draft"}
					isDisabled={submittingAction !== null}
					onClick={() => handleSave(false)}
				>
					{isEditing
						? t("EventForm.actions.saveChanges")
						: t("EventForm.actions.saveDraft")}
				</Button>

				<Button
					type="button"
					variant="primary"
					size="md"
					isPending={submittingAction === "review"}
					isDisabled={submittingAction !== null}
					onClick={() => handleSave(true)}
				>
					{t("EventForm.actions.submit")}
				</Button>
			</div>
		</Form>
	);
};

export default EventForm;
