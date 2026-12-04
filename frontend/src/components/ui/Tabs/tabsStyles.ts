import { tabsVariants, tv, type VariantProps } from "@heroui/react";

export const tabsStyles = tv({
	defaultVariants: {
		variant: "primary",
		size: "md",
		radius: "md",
	},

	slots: {
		base: tabsVariants.slots.base, // <HeroTabs> root
		scrollNext: tabsVariants.slots.scrollNext, // Next scroll button
		scrollPrev: tabsVariants.slots.scrollPrev, // Previous scroll button
		scroller: tabsVariants.slots.scroller, // Scrollable area inside <HeroTabs.ListContainer>
		separator: tabsVariants.slots.separator, // <HeroTabs.Separator>
		tab: tabsVariants.slots.tab, // <HeroTabs.Tab>
		tabIndicator: tabsVariants.slots.tabIndicator, // <HeroTabs.Indicator>
		tabList: tabsVariants.slots.tabList, // <HeroTabs.List>
		tabListContainer: tabsVariants.slots.tabListContainer, // <HeroTabs.ListContainer>
	},

	variants: {
		size: {
			sm: { tab: "h-6 px-2 text-xs" },
			md: { tab: "h-8 px-3 text-sm" },
			lg: { tab: "h-10 px-4 text-md" },
		},
		radius: {
			sm: {
				tabListContainer: "rounded-sm",
				tabList: "rounded-sm",
				tabIndicator: "rounded-sm",
			},
			md: {
				tabListContainer: "rounded-md",
				tabList: "rounded-md",
				tabIndicator: "rounded-md",
			},
			lg: {
				tabListContainer: "rounded-lg",
				tabList: "rounded-lg",
				tabIndicator: "rounded-lg",
			},
			full: {
				tabListContainer: "rounded-full",
				tabList: "rounded-full",
				tabIndicator: "rounded-full",
			},
		},
		fitContent: {
			true: {
				tabListContainer: "w-fit max-w-full",
				tab: "w-fit",
			},
		},
		iconOnly: {
			true: {
				tabListContainer: "w-fit",
				tabList: "w-fit gap-2",
				tab: "aspect-square px-0",
			},
		},
		variant: {
			primary: {
				tabList: "bg-surface-sunken",
				tabIndicator: "bg-surface-raised",
			},
			secondary: {
				tabList: "bg-transparent",
				tabIndicator: "bg-surface-raised",
			},
			tertiary: {
				tab: "data-[selected]:text-primary",
				tabList: "border border-default",
				tabIndicator: "bg-primary-secondary",
			},
			default: {
				base: tabsVariants.variants.variant.secondary.base,
				tabListContainer: "rounded-none border-none",
				tab: "data-[selected]:text-primary",
			},
			ghost: {
				tabListContainer: "bg-transparent",
				tabList: "bg-transparent",
				tabIndicator: "bg-transparent shadow-none border-none",
			},
		},
	},
});

export type TabsStyleProps = VariantProps<typeof tabsStyles>;
