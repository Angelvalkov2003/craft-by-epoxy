type Props = { label: string; name: string; error?: string; hint?: string; as?: "input" | "textarea" } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name"> & { rows?: number };

export function Field({ label, name, error, hint, as = "input", rows, className = "", ...rest }: Props) {
  const id = rest.id ?? `f-${name}`;
  const described = [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined;
  const common = { ...rest, id, name, className: "field", "aria-invalid": error ? true : undefined, "aria-describedby": described };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[0.95rem] font-medium">{label}</label>
      {as === "textarea" ? <textarea {...(common as unknown as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} rows={rows ?? 4} /> : <input {...common} />}
      {hint && <p id={`${id}-h`} className="mt-1.5 text-sm text-mist">{hint}</p>}
      {error && <p id={`${id}-e`} className="mt-1.5 text-sm text-alarm">{error}</p>}
    </div>
  );
}
