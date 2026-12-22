type FieldProps = {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number;
  placeholder?: string;
  required?: boolean;
  step?: string;
  min?: number;
};

export function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  required,
  step,
  min,
}: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      {label}
      <input
        className="field font-normal"
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        step={step}
        min={min}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  name,
  placeholder,
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      {label}
      <textarea className="field min-h-28 font-normal" name={name} placeholder={placeholder} defaultValue={defaultValue} />
    </label>
  );
}
