# ProgressBar

A HeroUI ProgressBar wrapper with design system colors and a built-in percentage readout. [HeroUI ProgressBar documentation](https://heroui.com/en/docs/react/components/progress-bar)

## Usage

```tsx
import { ProgressBar } from "@/components/ui";

<ProgressBar value={uploadProgress} label="Uploading image..." />;
```

When `value` is `null` or `undefined`, nothing is rendered. A `value` of `0` displays `0%`.

## Props

| Prop    | Options or purpose                                   | Default   |
| :------ | :--------------------------------------------------- | :-------- |
| `value` | Numeric progress (`0–100`); `null`/`undefined` hides | —         |
| `label` | Optional label shown beside the percentage           | —         |
| `size`  | `sm`, `md`, `lg`                                     | `sm`      |
| `color` | `primary`, `default`, `success`, `warning`, `danger` | `primary` |
