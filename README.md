# craft.by.epoxy

Онлайн магазин за ръчно изработени изделия от епоксидна смола. Next.js 16, Supabase, Cloudinary, Resend.

## Пробвай веднага, без ключове

```bash
npm install
npm run dev:local
```

Отвори http://localhost:3000. Сайтът ползва локална база с примерни данни в папка `.local/` (изтрий я, за да започнеш отначало). Админът е на `/admin`, а паролата за този режим е `local-demo`. Имейлите не се изпращат, а се виждат на http://localhost:54330/emails.

## Истинските услуги

Копирай `.env.example` като `.env.local` и попълни стойностите. Файлът не влиза в Git.

1. **Supabase.** Създай нов проект. В SQL Editor пусни целия файл [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). От Project Settings → API Keys вземи адреса, publishable ключа и secret ключа (`SUPABASE_SERVICE_ROLE_KEY`).
2. **Cloudinary.** От API Keys копирай `CLOUDINARY_URL`. `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` е частта след `@` в него.
3. **Resend.** Създай API ключ. `CONTACT_EMAIL` получава новите поръчки и запитвания. С `onboarding@resend.dev` писмата стигат само до собственика на Resend акаунта. За писма до клиенти добави домейна си в Resend → Domains, въведи показаните DNS записи и смени `RESEND_FROM_EMAIL` с адрес от него.
4. **Админ.** `ADMIN_PASSWORD` да е дълга и да не се ползва другаде. `ADMIN_SESSION_SECRET` е случаен текст от поне 32 знака:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```

После:

```bash
npm run seed   # по желание: примерни продукти и поръчки
npm run dev
```

Примерните данни се трият с бутон в таблото на админа. Повторен `npm run seed` ги връща в началното им състояние.

## Vercel

1. Vercel → Add New → Project → избери репото.
2. В Environment Variables добави всичко от `.env.local`. Ако имаш домейн, добави и `NEXT_PUBLIC_SITE_URL=https://твоят-домейн`.
3. Deploy. След промяна на променлива е нужен нов deploy.

## Преди пускане

- Изтрий примерните данни от таблото.
- Попълни маркираните места `[...]` в `app/(shop)/terms`, `privacy` и `delivery` и дай текстовете за преглед от юрист.
- Задай цени за доставка и контакти в `/admin/settings`.
- Направи една истинска пробна поръчка и провери имейлите.

## Команди

| Команда | Какво прави |
|---|---|
| `npm run dev:local` | Сайтът с локална база |
| `npm run start:local` | Същото с продукционната версия, след `npm run build` |
| `npm run seed` | Примерни данни в Supabase |
| `npm run test:db` | Проверява миграцията, правата и поръчките във временна база |
| `npm run lint`, `npm run typecheck`, `npm run build` | Проверки на кода |

## Как е подредено

- `app/(shop)` е магазинът, `app/admin` е админът, `app/actions` са сървърните действия.
- `create_order` в миграцията смята цените и намалява наличността в една транзакция. Сума от браузъра служи само за сравнение.
- Каталогът се пази в кеш до 5 минути. Промяна от админа го обновява веднага, а промяна направо в Supabase се вижда след изтичането му.
