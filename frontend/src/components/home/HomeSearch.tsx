import { Input, Label, TextField } from "@heroui/react";
import { useTranslation } from "react-i18next";

import { EventFilterBar } from "@/components/events/EventFilterBar";
import type { EventFilterState } from "@/hooks";

export interface HomeSearchProps {
	state: EventFilterState;
	onChange: <K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => void;
	onClear: () => void;
}

export const HomeSearch = ({ state, onChange, onClear }: HomeSearchProps) => {
	const { t } = useTranslation();

	return (
		<div className="flex w-full flex-col gap-3">
			<TextField>
				<Label className="sr-only">{t("Home.search")}</Label>
				<Input
					type="search"
					value={state.q}
					onChange={(event) => onChange("q", event.target.value)}
					placeholder={t("Home.searchPlaceholder")}
					className="h-11 border border-secondary bg-surface-raised"
				/>
			</TextField>
			<EventFilterBar state={state} onChange={onChange} onClear={onClear} />
		</div>
	);
};

export default HomeSearch;
