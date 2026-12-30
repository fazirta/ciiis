import { SelectField, TextField } from "@/components/ui/fields";
import type { Field } from "@/lib/frames";

export function FrameField({
  field,
  value,
  placeholder,
  onChange,
}: {
  field: Field;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  if (field.choices)
    return (
      <SelectField
        label={field.label}
        choices={field.choices}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  return (
    <TextField
      label={field.label}
      value={value}
      maxLength={field.max}
      placeholder={placeholder}
      autoComplete="off"
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
