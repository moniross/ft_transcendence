# Event Platform Design System

Welcome to the **Event Platform Design System**! This guide is for all frontend team members to ensure consistent, accessible, and maintainable UI across the entire application.

> [!TIP]
> **Interactive Catalog**: Explore live examples, visual swatches, and test all components in your browser at:  
> 🔗 **http://localhost:5173/design-system**

---

## Quick Start: The Golden Rules

1. **Import from `@/components/ui`**: All reusable UI components are exported from a single location.
    ```jsx
    import { Button, Input, Textarea, Field, Badge, Alert, Avatar, Modal } from "@/components/ui";
    ```
2. **Never hardcode arbitrary colors**: Do **not** use `text-white`, `bg-[#123456]`, or raw Tailwind colors like `bg-blue-600`. Always use our semantic tokens (`bg-bg-primary`, `text-text-default`, etc.).
3. **Never build custom buttons or form controls from scratch**: Use the shared components. They already handle focus rings, active states, disabled logic, and accessibility attributes.
4. **Use `react-icons/lu` for icons**: Always pair with semantic icon sizing (`size-icon-*`) and `--icon-stroke-width`.

---

## 1. Design Tokens Reference

Tokens are defined in `frontend/src/index.css` and map directly to Tailwind utility classes.

### Colors & Surfaces

Always choose colors based on their **semantic meaning**:

| Token Category | Tailwind Utility Prefix | Available States / Variants                                                                                                                                                                                    | Examples                                                            |
| -------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Background** | `bg-bg-*`               | `default`, `secondary`, `tertiary`, `disabled`<br>`primary`, `primary-hover`, `primary-disable`, `primary-subdued`<br>`success`, `success-subdued`<br>`warning`, `warning-subdued`<br>`error`, `error-subdued` | `bg-bg-default`<br>`bg-bg-secondary`<br>`bg-bg-primary`             |
| **Text**       | `text-text-*`           | `default`, `secondary`, `tertiary`, `disabled`<br>`primary`, `on-primary`<br>`success`, `warning`, `error`                                                                                                     | `text-text-default`<br>`text-text-secondary`<br>`text-text-primary` |
| **Icons**      | `text-icon-*`           | `default`, `secondary`, `tertiary`, `disabled`<br>`primary`, `on-primary`<br>`success`, `warning`, `error`                                                                                                     | `text-icon-secondary`<br>`text-icon-primary`                        |
| **Borders**    | `border-border-*`       | `default`, `secondary`, `tertiary`, `disabled`<br>`primary`, `primary-hover`<br>`success`, `warning`, `error`                                                                                                  | `border-border-default`<br>`border-border-primary`                  |

### Typography

```html
<!-- Font Families -->
<h1 className="font-display">Display Headings (Sora)</h1>
<p className="font-sans">Body and UI Copy (Inter)</p>
<code className="font-mono">Code / Badges / Numbers (IBM Plex Mono)</code>
```

- **Sizes**: `text-xs` (12px), `text-sm` (14px), `text-base` (16px), `text-md` (18px), `text-lg` (20px), `text-xl` (24px), `text-2xl` (30px), `text-3xl` (36px), `text-4xl` (48px).
- **Weights**: `font-normal` (400), `font-medium` (500), `font-semibold` (600), `font-bold` (700).

### Borders & Radius

- **Border Widths**:
    - `border-thin`: `1px` (Default borders for cards, inputs, and dividers).
    - `border-regular`: `1.5px` (Active / focused borders).
    - `border-thick`: `2px` (Accent outlines, badges, or callouts).
- **Border Radius**:
    - `rounded-sm`: Small badges or tooltips (4px).
    - `rounded-md`: Buttons and form inputs (8px).
    - `rounded-lg`: Cards and sections (12px).
    - `rounded-xl`: Modals and dropdown dialogs (16px).
    - `rounded-full`: Avatars, pills, and status dots (9999px).

### Icon Sizes & Stroke Width

Icons come from `react-icons/lu`. Always set their size using our token classes and apply the global stroke width:

```jsx
import { LuCalendar } from "react-icons/lu";

<LuCalendar className="size-icon-sm" strokeWidth="var(--icon-stroke-width)" />;
```

| Class          | Pixel Size | Recommended Usage                             |
| -------------- | ---------- | --------------------------------------------- |
| `size-icon-xs` | 12px       | Tags, compact pills, sub-labels               |
| `size-icon-sm` | 16px       | Inline with body text, input left/right icons |
| `size-icon-md` | 20px       | Default for buttons, navigation actions       |
| `size-icon-lg` | 24px       | Section headers, card feature icons           |
| `size-icon-xl` | 32px       | Empty states, hero banners                    |

---

## 2. Component Usage & APIs

All components accept standard props like `className` and spread `...props` to the underlying element.

### Button

Universal button component supporting multiple variants, sizes, icon slots, and loading state.

```jsx
import { Button } from "@/components/ui";
import { LuPlus, LuArrowRight } from "react-icons/lu";

// Standard Primary Button
<Button variant="primary" size="md" onClick={handleClick}>
  Create Event
</Button>

// Button with Icons & Loading State
<Button
  variant="secondary"
  leftIcon={<LuPlus className="size-icon-sm" />}
  loading={isSubmitting}
>
  Add Ticket
</Button>

// Icon-Only Button
<Button variant="outline" size="sm" iconOnly title="Next page">
  <LuArrowRight className="size-icon-sm" />
</Button>
```

> [!IMPORTANT]
> **`<Button>` always renders a native `<button>` element**. Never wrap `<Button>` inside a `<Link>` or vice-versa.
> If you need a navigation link that looks like a button, style a standard React Router `<Link>` directly:
>
> ```jsx
> <Link
> 	to="/events/new"
> 	className="inline-flex h-8 items-center justify-center rounded-md bg-bg-primary px-3 text-sm font-medium text-text-on-primary transition-colors hover:bg-bg-primary-hover"
> >
> 	Explore
> </Link>
> ```

#### Button Props

| Prop        | Type                                                                     | Default     | Description                               |
| ----------- | ------------------------------------------------------------------------ | ----------- | ----------------------------------------- |
| `variant`   | `'primary' \| 'secondary' \| 'outline' \| 'danger' \| 'error' \| 'link'` | `'primary'` | Visual style of the button                |
| `size`      | `'sm' \| 'md' \| 'lg'`                                                   | `'md'`      | Height, padding, and font size            |
| `loading`   | `boolean`                                                                | `false`     | Shows a spinner and disables interaction  |
| `disabled`  | `boolean`                                                                | `false`     | Disables the button                       |
| `iconOnly`  | `boolean`                                                                | `false`     | Square aspect ratio for icon-only buttons |
| `leftIcon`  | `ReactNode`                                                              | -           | Icon placed before label                  |
| `rightIcon` | `ReactNode`                                                              | -           | Icon placed after label                   |
| `type`      | `'button' \| 'submit' \| 'reset'`                                        | `'button'`  | Native HTML button type                   |

---

### Badge

Used for category tags, status labels, and count indicators.

```jsx
import { Badge } from "@/components/ui";

<Badge variant="primary">Technology</Badge>
<Badge variant="success" size="sm" withDot>Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Sold Out</Badge>
<Badge variant="outline" shape="rounded">Free</Badge>
```

#### Badge Props

| Prop                     | Type                                                                                                  | Default     | Description                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------- | ----------- | ---------------------------------- |
| `variant`                | `'primary' \| 'secondary' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'danger' \| 'outline'` | `'primary'` | Color theme                        |
| `size`                   | `'sm' \| 'md' \| 'lg'`                                                                                | `'md'`      | Padding and text size              |
| `shape`                  | `'pill' \| 'rounded'`                                                                                 | `'pill'`    | `'rounded-full'` vs `'rounded-md'` |
| `withDot`                | `boolean`                                                                                             | `false`     | Shows a colored status dot         |
| `leftIcon` / `rightIcon` | `ReactNode`                                                                                           | -           | Optional icon slots                |

---

### Alert

Banner for system feedback, errors, success notifications, and guidance notes.

```jsx
import { Alert } from "@/components/ui";

// Basic Info Alert
<Alert variant="info" title="Early Bird Tickets">
  Registration ends this Friday at midnight.
</Alert>

// Dismissible Success Alert
<Alert
  variant="success"
  title="Application Submitted"
  onClose={() => setSubmitted(false)}
>
  We have received your details and will contact you soon.
</Alert>
```

#### Alert Props

| Prop      | Type                                                                                | Default  | Description                              |
| --------- | ----------------------------------------------------------------------------------- | -------- | ---------------------------------------- |
| `variant` | `'info' \| 'primary' \| 'success' \| 'warning' \| 'error' \| 'danger' \| 'neutral'` | `'info'` | Theme and default icon                   |
| `title`   | `string`                                                                            | -        | Optional bold header                     |
| `icon`    | `boolean \| ReactNode`                                                              | `true`   | Show default variant icon or custom icon |
| `onClose` | `() => void`                                                                        | -        | If provided, displays a close button     |

---

### Avatar

User profile picture with automatic fallback to user initials when no image is available or if the image fails to load.

```jsx
import { Avatar } from "@/components/ui";

// With image URL
<Avatar name="Sarah Connor" src="https://example.com/avatar.jpg" size="md" />

// Fallback to initials "SC"
<Avatar name="Sarah Connor" size="lg" />

// Unnamed fallback "?"
<Avatar size="sm" />
```

#### Avatar Props

| Prop      | Type                           | Default     | Description                                |
| --------- | ------------------------------ | ----------- | ------------------------------------------ |
| `name`    | `string`                       | `""`        | User name (used for initials and alt text) |
| `src`     | `string`                       | -           | Image URL                                  |
| `size`    | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`      | Avatar dimensions                          |
| `variant` | `'primary' \| 'secondary'`     | `'primary'` | Surface and text fallback coloring         |

---

### Modal

Portal-based modal overlay with backdrop click-to-close, escape key support, and compound subcomponents.

```jsx
import { useState } from "react";
import { Modal, Button } from "@/components/ui";

const [isOpen, setIsOpen] = useState(false);

<Modal open={isOpen} onClose={() => setIsOpen(false)} size="md">
	<Modal.Header>
		<h3 className="font-display text-lg font-semibold text-text-default">Confirm Deletion</h3>
	</Modal.Header>

	<Modal.Body>
		<p className="text-sm text-text-secondary">
			Are you sure you want to delete this event? This action cannot be undone.
		</p>
	</Modal.Body>

	<Modal.Footer className="flex justify-end gap-3">
		<Button variant="outline" onClick={() => setIsOpen(false)}>
			Cancel
		</Button>
		<Button variant="danger" onClick={handleDelete}>
			Delete
		</Button>
	</Modal.Footer>
</Modal>;
```

#### Modal Props

| Prop       | Type                           | Default    | Description                                      |
| ---------- | ------------------------------ | ---------- | ------------------------------------------------ |
| `open`     | `boolean`                      | `false`    | Controls modal visibility                        |
| `onClose`  | `() => void`                   | -          | Callback when backdrop clicked or Escape pressed |
| `size`     | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'`     | Max width (`max-w-sm` through `max-w-xl`)        |
| `position` | `'center' \| 'topCenter'`      | `'center'` | Vertical alignment in viewport                   |

---

## 3. Form System: Simple & Clean

Forms are built using `<Field>` as the label/hint/error wrapper, alongside our styled control components: `<Input>` and `<Textarea>`.

### Form Example

```jsx
import { useState } from "react";
import { Field, Input, Textarea, Button } from "@/components/ui";
import { LuMail } from "react-icons/lu";

export const MyForm = () => {
	const [formData, setFormData] = useState({
		title: "",
		email: "",
		bio: "",
	});

	return (
		<form className="flex flex-col gap-4">
			{/* Required Text Input */}
			<Field label="Event Title" required>
				<Input
					placeholder="e.g. Annual Tech Summit"
					value={formData.title}
					onChange={(e) => setFormData({ ...formData, title: e.target.value })}
					required
				/>
			</Field>

			{/* Input with Left Icon and Error State (invalid styling automatically inherited from Field) */}
			<Field label="Contact Email" error={errors.email}>
				<Input
					type="email"
					placeholder="you@company.com"
					leftIcon={<LuMail className="size-icon-sm text-icon-secondary" />}
					value={formData.email}
					onChange={(e) => setFormData({ ...formData, email: e.target.value })}
				/>
			</Field>

			{/* Textarea */}
			<Field label="Description" hint="Max 500 characters">
				<Textarea
					placeholder="Tell attendees what to expect..."
					value={formData.bio}
					onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
				/>
			</Field>

			<Button type="submit">Save Changes</Button>
		</form>
	);
};
```

### Form Component Props

#### `<Field>`

Wraps form controls to provide consistent layout, label, required indicator, helper hint, and validation error message. Automatically connects `htmlFor` to the child control's `id` and passes `invalid` status via context when `error` is present.

- `label` (`string`): Field label text.
- `required` (`boolean`): Adds a red `*` indicator.
- `hint` (`string`): Helper description displayed below the input.
- `error` (`string`): Error message displayed in danger text below the input (automatically triggers invalid styling on child controls).
- `...props`: Forwarded to the container `<div>` (e.g. `data-testid`, `id`).

#### `<Input>`

- `variant` (`'primary' | 'secondary'`): Default is `'primary'` (bordered). `'secondary'` has no border and subtle background.
- `size` (`'sm' | 'md' | 'lg'`): Height and padding (sm: 32px, md: 40px, lg: 48px). Default is `'md'`.
- `focusStyle` (`boolean`): Whether to apply focus border and ring styles. Default is `true`.
- `disabled` (`boolean`): Applies disabled styling and prevents interaction.
- `leftIcon` / `rightIcon` (`ReactNode`): Decorative or action icons.
- All native HTML `<input>` props (`placeholder`, `type`, `value`, `onChange`, `autoFocus`, etc.).

#### `<Textarea>`

- `variant`, `size` (`sm` = min-h-20, `md` = min-h-24, `lg` = min-h-32), `focusStyle` (`boolean`), `disabled`.
- All native HTML `<textarea>` props (`rows`, `value`, `onChange`, etc.).

---

## 4. Team Member Checklist & Best Practices

| ✅ DO                                                                    | ❌ DON'T                                                                          |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Import UI components from `@/components/ui`.                             | Don't import from internal files (e.g. `@/components/ui/Button`).                 |
| Use `bg-bg-primary`, `bg-bg-secondary`, `bg-bg-default`.                 | Don't use `bg-white`, `bg-gray-100`, or arbitrary hex codes.                      |
| Use `text-text-default`, `text-text-secondary`, `text-text-primary`.     | Don't use `text-black` or `text-slate-900`.                                       |
| Use `border-thin border-border-default`.                                 | Don't use generic `border border-gray-200`.                                       |
| Use `size-icon-sm` (16px) or `size-icon-md` (20px).                      | Don't pass arbitrary pixel numbers like `size={18}` or `w-5 h-5`.                 |
| Compose forms with `<Field>` + `<Input>` / `<Textarea>`.                 | Don't manually build `<label>` tags with custom margins.                          |
| Use `<Link className="...">` for navigation, and `<Button>` for actions. | Never wrap a `<Button>` inside a `<Link>`, or put a `<Link>` inside a `<Button>`. |
