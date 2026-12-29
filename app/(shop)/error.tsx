"use client";
export default function ErrorPage() {
  return <div className="wrap py-28 text-center"><h1 className="text-4xl">Нещо се разля</h1><p className="mx-auto mt-4 max-w-md text-lg text-mist">Страницата не се зареди заради проблем при нас. Опитай пак.</p><button type="button" onClick={() => location.reload()} className="btn btn-main mt-8">Опитай пак</button></div>;
}
