import { useTranslation } from "react-i18next";
import { LuLayoutGrid, LuTag } from "react-icons/lu";

import { Button, ResultsState } from "@/components/ui";
import { useCategories } from "@/hooks";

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
			name: category.categorie_name,
			desc: category.categorie_desc,
		})),
	];

	return (
		<section className="flex flex-col gap-4 text-start">
			<h2 className="font-display text-2xl font-bold text-default md:text-3xl">
				{t("HomeCategories.title")}
			</h2>

			<ResultsState
				loading={loading}
				error={error ? { message: error } : null}
				isEmpty={categories.length === 0}
				emptyMessage={t("HomeCategories.empty")}
				layout="grid"
				skeletonClassName="h-24 rounded-2xl"
				skeletonCount={3}
				onRetry={refetch}
			>
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
					{items.map((item) => {
						const selected = item.id === selectedId;
						const Icon = item.id ? LuTag : LuLayoutGrid;

						return (
							<Button
								key={item.id ?? "all"}
								variant="ghost-soft"
								aria-pressed={selected}
								onClick={() => onSelect(item.id)}
								className={`flex h-auto w-full items-center justify-start gap-2 whitespace-normal rounded-2xl border p-2 text-start transition-all md:h-auto ${
									selected
										? "border-primary bg-primary-secondary shadow-raised"
										: "border-secondary bg-surface-raised hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-raised"
								}`}
							>
								<span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-secondary text-primary">
									<Icon className="m-0 size-4" />
								</span>

								<span className="flex min-w-0 flex-1 flex-col gap-0.5">
									<span className="truncate font-display text-sm font-semibold text-default">
										{item.name}
									</span>
									{item.desc && (
										<span className="line-clamp-2 text-xs text-secondary">
											{item.desc}
										</span>
									)}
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
