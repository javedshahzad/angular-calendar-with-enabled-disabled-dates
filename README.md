# Custom Calendar Component

A reusable Angular/Ionic calendar component that supports:

- ✅ Date selection
- ✅ Previous/Next month navigation
- ✅ Disable specific dates
- ✅ Enable only specific dates
- ✅ Minimum and Maximum date range
- ✅ Disable weekends
- ✅ Highlight today's date
- ✅ Set selected date programmatically
- ✅ Emits selected date to parent component

---

# Selector

```html
<app-custom-calendar></app-custom-calendar>
```

---

# Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `selected_Date` | `string \| Date` | `undefined` | Selected date from parent |
| `disabledDates` | `(string \| Date)[]` | `[]` | List of disabled dates |
| `enabledDates` | `(string \| Date)[]` | `[]` | Only these dates can be selected |
| `minDate` | `string \| Date` | `undefined` | Minimum selectable date |
| `maxDate` | `string \| Date` | `undefined` | Maximum selectable date |
| `disableWeekends` | `boolean` | `false` | Disable Saturday and Sunday |
| `showTodayCircle` | `boolean` | `false` | Highlight today's date |

---

# Outputs

| Output | Type | Description |
|---------|------|-------------|
| `dateSelected` | `EventEmitter<Date>` | Fires whenever user selects a date |

Example

```html
<app-custom-calendar
    (dateSelected)="onDateSelected($event)">
</app-custom-calendar>
```

```ts
onDateSelected(date: Date) {
    console.log(date);
}
```

---

# Basic Usage

```html
<app-custom-calendar
    (dateSelected)="onDateSelected($event)">
</app-custom-calendar>
```

---

# Preselect a Date

```html
<app-custom-calendar
    [selected_Date]="selectedDate">
</app-custom-calendar>
```

```ts
selectedDate = new Date();
```

or

```ts
selectedDate = '2026-07-14';
```

---

# Disable Specific Dates

```html
<app-custom-calendar
    [disabledDates]="disabledDates">
</app-custom-calendar>
```

```ts
disabledDates = [
    '2026-07-20',
    '2026-07-21',
    new Date(2026, 6, 22)
];
```

---

# Enable Only Specific Dates

```html
<app-custom-calendar
    [enabledDates]="enabledDates">
</app-custom-calendar>
```

```ts
enabledDates = [
    '2026-07-10',
    '2026-07-15',
    '2026-07-20'
];
```

Only these dates will be selectable.

---

# Set Minimum Date

```html
<app-custom-calendar
    [minDate]="minDate">
</app-custom-calendar>
```

```ts
minDate = '2026-07-10';
```

Dates before July 10 will be disabled.

---

# Set Maximum Date

```html
<app-custom-calendar
    [maxDate]="maxDate">
</app-custom-calendar>
```

```ts
maxDate = '2026-07-31';
```

Dates after July 31 will be disabled.

---

# Date Range

```html
<app-custom-calendar
    [minDate]="minDate"
    [maxDate]="maxDate">
</app-custom-calendar>
```

```ts
minDate = '2026-07-10';
maxDate = '2026-07-25';
```

---

# Disable Weekends

```html
<app-custom-calendar
    [disableWeekends]="true">
</app-custom-calendar>
```

Saturday and Sunday cannot be selected.

---

# Highlight Today's Date

```html
<app-custom-calendar
    [showTodayCircle]="true">
</app-custom-calendar>
```

---

# Full Example

### HTML

```html
<app-custom-calendar
    [selected_Date]="selectedDate"
    [disabledDates]="disabledDates"
    [minDate]="minDate"
    [maxDate]="maxDate"
    [disableWeekends]="true"
    [showTodayCircle]="true"
    (dateSelected)="onDateSelected($event)">
</app-custom-calendar>
```

### TypeScript

```ts
selectedDate = new Date();

disabledDates = [
    '2026-07-20',
    '2026-07-25'
];

minDate = '2026-07-01';

maxDate = '2026-07-31';

onDateSelected(date: Date) {
    console.log('Selected Date:', date);
}
```

---

# Supported Date Formats

The component accepts:

```ts
new Date()

'2026-07-14'

'2026-07-14T00:00:00'
```

---

# Navigation

The component provides built-in month navigation.

- Previous Month
- Next Month

Navigation automatically respects:

- `minDate`
- `maxDate`

Users cannot navigate outside the allowed date range.

---

# Notes

- Disabled dates cannot be selected.
- When `enabledDates` is provided, all other dates become disabled.
- If both `enabledDates` and `disabledDates` are provided, the disabled dates still remain unselectable.
- Weekend disabling works together with all other restrictions.
- Programmatically changing `selected_Date` updates the calendar without emitting the `dateSelected` event.
- User selections emit the `dateSelected` event.
- Today's date is highlighted only when `showTodayCircle` is set to `true`.

---

# API Summary

| Property | Type |
|-----------|------|
| `selected_Date` | `string \| Date` |
| `disabledDates` | `(string \| Date)[]` |
| `enabledDates` | `(string \| Date)[]` |
| `minDate` | `string \| Date` |
| `maxDate` | `string \| Date` |
| `disableWeekends` | `boolean` |
| `showTodayCircle` | `boolean` |
| `dateSelected` | `EventEmitter<Date>` |

---

# Features

- Month Navigation
- Date Selection
- Programmatic Date Selection
- Disabled Dates
- Enabled Dates
- Date Range Restriction
- Weekend Restriction
- Today Highlight
- Angular Reactive Compatible
- Ionic Compatible
- Lightweight
- Fully Reusable