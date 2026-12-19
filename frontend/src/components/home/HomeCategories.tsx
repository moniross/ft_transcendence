import { useTranslation } from "react-i18next";
import { LuLayoutGrid, LuTag } from "react-icons/lu";

import { Button, ResultsState } from "@/components/ui";
import { useCategories } from "@/hooks";
import { getCategoryDescription, getCategoryName } from "@/utils/categoryText";

const CATEGORY_LIST = "flex flex-wrap items-center justify-center gap-2";

export interface HomeCategoriesProps {
	selectedId?: string;
	onSelect: (categoryId?: string) => void;
}

export const HomeCategories = ({ selectedId, onSelect }: HomeCategoriesProps) => {
	const { t } = useTranslation();
	const { categories, loading, error, refetch } = useCategories();

	const items = [
		{
			id: undefined,
			name: t("HomeCategories.allCategories"),
			desc: t("HomeCategories.allDescription"),
		},
		...categories.map((category) => ({
			id: category.id,
			name: getCategoryName(category.categorie_name, t),
			desc: getCategoryDescription(category.categorie_name, category.categorie_desc, t),
		})),
	];

	return (
		<section aria-label={t("HomeCategories.title")} className="flex flex-col gap-2 text-start">
			<ResultsState
				loading={loading}
				error={error}
				isEmpty={categories.length === 0}
				emptyMessage={t("HomeCategories.empty")}
				layout="grid"
				skeletonClassName="h-10 w-36 rounded-full"
				loadingClassName={CATEGORY_LIST}
				skeletonCount={5}
				onRetry={refetch}
			>
				<div className={CATEGORY_LIST}>
					{items.map((item) => {
						const selected = item.id === selectedId;
						const Icon = item.id ? LuTag : LuLayoutGrid;

						return (
							<Button
								key={item.id ?? "all"}
								variant="ghost-soft"
								size="sm"
								aria-pressed={selected}
								onClick={() => onSelect(item.id)}
								className={`inline-flex h-10 items-center gap-2 rounded-full border-thin border-solid px-3.5 text-start transition-all ${
									selected
										? "border-primary bg-primary-secondary text-default shadow-raised"
										: "border-default bg-surface-raised text-secondary hover:-translate-y-0.5 hover:border-primary/40 hover:text-default hover:shadow-raised"
								}`}
							>
								<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-secondary text-primary">
									<Icon className="m-0 size-3.5" />
								</span>

								<span
									title={item.desc || undefined}
									className="whitespace-nowrap font-display text-sm font-semibold"
								>
									{item.name}
								</span>
							</Button>
						);
					})}
				</div>
			</ResultsState>
		</section>
	);
};

export default HomeCategories;
