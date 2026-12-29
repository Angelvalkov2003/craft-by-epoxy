"use client";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/types";

/** Изпраща форма към сървърно действие, без React да изчисти полетата при грешка. */
export function useForm(action: (prev: FormState, data: FormData) => Promise<FormState>) {
  const [state, run, pending] = useActionState(action, null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, onSubmit, run };
}
