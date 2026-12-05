import { useState } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import i18n from "@/i18n";
import { getApiErrorMessage } from "@/utils/apiError";
import {
	removeMyAvatar,
	removeMyBanner,
	updateMyAvatar,
	updateMyBanner,
	updateMyPreferences,
	updateMyProfile,
} from "@/services/userService";
import type { PreferencesInput, UpdatedUserFields } from "@/types";
import type { ProfileInput } from "@/validations/userValidation";

export const useProfile = () => {
	const { user, updateUser } = useAuth();
	const [isSaving, setIsSaving] = useState(false);
	const [uploadProgress, setUploadProgress] = useState<number | null>(null);
	const [error, setError] = useState<string | null>(null);

	const clearError = () => setError(null);

	const runUpdate = async (request: () => Promise<UpdatedUserFields>, trackProgress = false) => {
		setIsSaving(true);
		clearError();
		if (trackProgress) {
			setUploadProgress(0);
		}

		try {
			const updatedUser = await request();
			updateUser(updatedUser);
			return true;
		} catch (err) {
			setError(getApiErrorMessage(err, i18n.t("Profile.errorMessage")));
			return false;
		} finally {
			setIsSaving(false);
			if (trackProgress) {
				setUploadProgress(null);
			}
		}
	};

	return {
		user,
		isSaving,
		uploadProgress,
		error,
		setError,
		clearError,
		saveProfile: (data: ProfileInput) => runUpdate(() => updateMyProfile(data)),
		savePreferences: (data: PreferencesInput) => runUpdate(() => updateMyPreferences(data)),
		saveAvatar: (file: File) => runUpdate(() => updateMyAvatar(file, setUploadProgress), true),
		removeAvatar: () => runUpdate(() => removeMyAvatar()),
		saveBanner: (file: File) => runUpdate(() => updateMyBanner(file, setUploadProgress), true),
		removeBanner: () => runUpdate(() => removeMyBanner()),
	};
};

export default useProfile;
