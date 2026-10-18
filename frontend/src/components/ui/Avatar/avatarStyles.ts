const variants = {
	primary: "bg-bg-primary-subdued text-text-primary border-border-primary/30",
	secondary: "bg-bg-default text-text-secondary border-border-default",
};

const sizes = {
	sm: "size-8 text-xs",
	md: "size-10 text-sm",
	lg: "size-12 text-base",
	xl: "size-16 text-lg",
};

type AvatarVariant = keyof typeof variants;
type AvatarSize = keyof typeof sizes;

export type { AvatarVariant, AvatarSize };
export { variants, sizes };
