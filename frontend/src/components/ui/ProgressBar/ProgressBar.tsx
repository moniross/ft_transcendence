import {
	Label,
	ProgressBar as HeroProgressBar,
	type ProgressBarProps as HeroProgressBarProps,
} from "@heroui/react";

import { colorMap, progressBarStyles, type ProgressBarStyleProps } from "./progressBarStyles";

export interface ProgressBarProps
	extends
		Omit<
			HeroProgressBarProps,
			keyof ProgressBarStyleProps | "value" | "children" | "className"
		>,
		ProgressBarStyleProps {
	value?: number | null;
	label?: string;
	className?: string;
}

export const ProgressBar = ({
	value,
	label,
	color = "primary",
	size = "sm",
	className,
	...props
}: ProgressBarProps) => {
	if (value === null || value === undefined) {
		return null;
	}

	const styles = progressBarStyles({ color, size });

	return (
		<HeroProgressBar
			{...props}
			value={value}
			size={size}
			color={colorMap[color]}
			className={styles.base({ className })}
		>
			<div className={styles.header()}>
				{label && <Label className={styles.label()}>{label}</Label>}
				<HeroProgressBar.Output className={styles.output()} />
			</div>
			<HeroProgressBar.Track>
				<HeroProgressBar.Fill />
			</HeroProgressBar.Track>
		</HeroProgressBar>
	);
};

export default ProgressBar;
