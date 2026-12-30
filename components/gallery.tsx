"use client";
import Image from "next/image";
import { useRef, useState, ViewTransition } from "react";
import { GALLERY_IMAGE } from "@/lib/gallery-image";
import type { ProductImage } from "@/lib/types";
import { CloseIcon } from "./icons";

export function Gallery({ images, name, slug }: { images: ProductImage[]; name: string; slug: string }) {
  const [i, setI] = useState(0);
  const zoom = useRef<HTMLDialogElement>(null);
  const image = images[i];
  return (
    <div>
      <ViewTransition name={`product-${slug}`} share="morph" default="none">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-deep">
          {image && <button type="button" className="absolute inset-0 cursor-zoom-in" aria-label="Увеличи снимката" onClick={() => zoom.current?.showModal()}>
            <Image src={image.url} alt={image.alt || name} fill preload={i === 0} {...GALLERY_IMAGE} className="object-cover" />
          </button>}
        </div>
      </ViewTransition>
      {images.length > 1 && <ul className="mt-3 flex gap-3 overflow-x-auto p-1">{images.map((im, n) => (
        <li key={im.id}><button type="button" onClick={() => setI(n)} aria-label={`Снимка ${n + 1} от ${images.length}`} aria-pressed={n === i} className="relative block h-24 w-19 overflow-hidden rounded-xl opacity-65 ring-glow transition-opacity hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2"><Image src={im.url} alt="" fill sizes="76px" className="object-cover" /></button></li>
      ))}</ul>}
      <dialog ref={zoom} aria-label={name} className="fixed inset-0 m-auto h-dvh w-screen bg-transparent" onClick={() => zoom.current?.close()}>
        {image && <Image src={image.url} alt={image.alt || name} width={image.width} height={image.height} quality={85} sizes="100vw" className="absolute inset-0 m-auto h-auto max-h-[92dvh] w-auto max-w-[94vw] rounded-xl" />}
        <button type="button" className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-ink" aria-label="Затвори"><CloseIcon /></button>
      </dialog>
    </div>
  );
}
