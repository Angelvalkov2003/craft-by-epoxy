"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

type Result = { error?: string };
export function useAction() {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const router = useRouter();
  const run = (job: () => Promise<Result | void>, done?: string, then?: () => void) => {
    setMessage(null);
    start(async () => {
      try {
        const r = await job();
        if (r?.error) return setMessage({ text: r.error, bad: true });
        if (done) setMessage({ text: done, bad: false });
        if (then) then(); else router.refresh();
      } catch { setMessage({ text: "Няма връзка със сървъра. Опитай пак.", bad: true }); }
    });
  };
  return { pending, message, run };
}
export function Message({ value }: { value: { text: string; bad: boolean } | null }) {
  return <p role="status" className={value ? `rounded-xl px-4 py-3 ${value.bad ? "bg-[#3a1015] text-[#ffd3d3]" : "bg-[#06281c] text-[#b8f0d6]"}` : "sr-only"}>{value?.text}</p>;
}

/** Бутон, който пита преди необратимо действие. */
export function Confirm({ label, title, text, action, className = "btn btn-line btn-sm", then }: { label: string; title: string; text: string; action: () => Promise<Result>; className?: string; then?: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { pending, message, run } = useAction();
  return (
    <>
      <button type="button" className={className} onClick={() => box.current?.showModal()}>{label}</button>
      <dialog ref={box} className="panel m-auto w-[min(92vw,440px)] p-7 text-left" aria-label={title}>
        <h2 className="text-xl">{title}</h2><p className="my-4 text-mist">{text}</p><Message value={message} />
        <div className="mt-5 flex justify-end gap-3"><button type="button" className="btn btn-line btn-sm" onClick={() => box.current?.close()}>Назад</button>
          <button type="button" className="btn btn-sm bg-[#b3202f] text-white" disabled={pending} onClick={() => run(action, undefined, () => { box.current?.close(); if (then) router.push(then); router.refresh(); })}>{pending ? "Момент…" : label}</button></div>
      </dialog>
    </>
  );
}

export function StatusSelect({ id, value, options, action, label }: { id: string; value: string; options: Record<string, string>; action: (id: string, s: string) => Promise<Result>; label: string }) {
  const { pending, message, run } = useAction();
  return <div className="space-y-2"><label className="block"><span className="mb-1.5 block text-sm text-mist">{label}</span>
    <select className="field" key={value} defaultValue={value} disabled={pending} onChange={(e) => { const el = e.currentTarget, next = el.value; if (next === "cancelled" && !confirm("Да откажем ли поръчката? Наличността се връща и това е окончателно.")) { el.value = value; return; } run(async () => { const r = await action(id, next); if (r.error) el.value = value; return r; }, "Статусът е сменен."); }}>
      {Object.entries(options).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label><Message value={message} /></div>;
}
export function NoteForm({ id, value, action }: { id: string; value: string; action: (id: string, n: string) => Promise<Result> }) {
  const { pending, message, run } = useAction();
  return <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const n = String(new FormData(e.currentTarget).get("note")); run(() => action(id, n), "Бележката е записана."); }}><label className="block"><span className="mb-1.5 block text-sm text-mist">Вътрешна бележка (клиентът не я вижда)</span><textarea name="note" rows={4} defaultValue={value} className="field" /></label><button className="btn btn-line btn-sm" disabled={pending}>Запази бележката</button><Message value={message} /></form>;
}
export function Toggle({ on, action, label }: { on: boolean; action: (next: boolean) => Promise<Result>; label: string }) {
  const { pending, message, run } = useAction();
  return <><button type="button" role="switch" aria-checked={on} aria-label={label} disabled={pending} onClick={() => run(() => action(!on))} className="grid size-11 place-items-center"><span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${on ? "bg-resin" : "bg-edge"}`}><span className={`size-5 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} /></span></button>{message?.bad && <span role="alert" className="text-sm text-alarm">{message.text}</span>}</>;
}
