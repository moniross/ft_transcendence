import type { ReactNode } from "react";
import {
	Description,
	FieldError,
	Label,
	SearchField as HeroSearchField,
	type SearchFieldProps as HeroSearchFieldProps,
} from "@heroui/react";

import { type SearchFieldStyleProps, searchFieldStyles } from "./searchFieldStyles";

export interface SearchFieldProps
	extends
		Omit<HeroSearchFieldProps, keyof SearchFieldStyleProps | "children" | "className">,
		SearchFieldStyleProps {
	label?: string;
	placeholder?: string;
	description?: string;
	errorMessage?: string;
	startIcon?: ReactNode;
	clearIcon?: ReactNode;
	clearAriaLabel?: string;
	className?: string;
}

export const SearchField = ({
	variant,
	radius,
	label,
	placeholder,
	description,
	errorMessage,
	startIcon = true,
	clearIcon = true,
	size,
	className,
	...props
}: SearchFieldProps) => {
	const styles = searchFieldStyles({ variant, radius, size });

	return (
		<HeroSearchField {...props} className={styles.base({ className })}>
			{label && <Label>{label}</Label>}

			<HeroSearchField.Group className={styles.group()}>
				{startIcon && (
					<HeroSearchField.SearchIcon className={styles.searchIcon()}>
						{startIcon === true ? undefined : startIcon}
					</HeroSearchField.SearchIcon>
				)}

				<HeroSearchField.Input placeholder={placeholder} className={styles.input()} />

				{clearIcon && (
					<HeroSearchField.ClearButton className={styles.clearButton()}>
						{clearIcon === true ? undefined : clearIcon}
					</HeroSearchField.ClearButton>
				)}
			</HeroSearchField.Group>

			{description && <Description>{description}</Description>}
			{errorMessage && <FieldError>{errorMessage}</FieldError>}
		</HeroSearchField>
	);
};
