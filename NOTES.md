# Notes

## Feature 1

### Prompt

Створи сторінку-каталог Botanika з 12 картками ботанічних фото. На кожній картці покажи фото, короткий підпис та ім’я фотографа. Використовуй назву рослини в підписі, якщо вона явно вказана в даних фото. Якщо назва невідома, покажи опис або нейтральний підпис. Додай посилання на фотографа й Unsplash.

Дані бери з Unsplash Search Photos API. Для початкової добірки використай запит `botanical plants`.
Документація API: https://unsplash.com/documentation#search-photos

Стек: React 19, JavaScript (JSX), Vite з @vitejs/plugin-react-swc, звичайний CSS і modern-normalize. У плані запропонуй простий серверний ендпойнт для запитів до Unsplash, щоб Access Key залишався на сервері. Зараз реалізуй лише картки та стани запиту. Пошук, теми й деталі картки додаватимемо в наступних фічах.

Готово, коли після успішного запиту видно 12 карток, під час очікування видно індикатор завантаження, а при невдалому запиті видно повідомлення про помилку. У плані опиши, як відтвориш і перевіриш усі три стани.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
Перед налаштуванням ключа додай .env до .gitignore та створи .env.example із порожнім UNSPLASH_ACCESS_KEY=. У плані вкажи точний шлях до локального .env і як сервер завантажуватиме цей файл. Зберігай ключ лише на сервері, без префікса VITE_. Коли все буде готово, скажи мені, куди самостійно вставити ключ. Не відкривай і не друкуй вміст .env.

### Plan changes

- Якщо словник знаходить у підписі кілька різних назв рослин, показувати опис Unsplash. Додати тест на цей випадок.
- Під час перевірки в Chrome прокрутити каталог і дочекатися завантаження всіх 12 фото перед перевіркою `naturalWidth`.
- Перед тим як користувач створить `.env` із ключем, виконати `git check-ignore -v .env` і підтвердити, що файл ігнорується.

### Plan

#### Feature 1: Photo cards with loading and error states

##### Context

The repo has only `NOTES.md` and one commit. Feature 1 creates the Botanika app: a catalog page with 12 botanical photo cards from the Unsplash Search Photos API (query `botanical plants`). Each card shows the photo, a short caption, and the photographer's name, with links to the photographer and Unsplash. The page also shows a loading indicator and an error message. The Unsplash Access Key stays on the server. Search, themes, and card details are out of scope.

Decisions from the questions before this plan:
- Server: a separate `node:http` server, Vite proxies `/api` to it.
- UI text: English.
- Loading and error states: reproduced with dev-only server env flags.
- Caption: match plant names from a fixed dictionary.

##### Steps

###### 1. NOTES.md

Add a `Feature 1` section with `Prompt` (the prompt verbatim), `Plan changes` (in Ukrainian: the three refinements requested before approval — several different plant names → Unsplash description plus a test; scroll and wait for all 12 images before `naturalWidth`; `git check-ignore -v .env` before you create `.env`), and `Plan` (this plan verbatim, every heading three levels lower).

###### 2. Secrets setup (before any key exists)

- `.gitignore`: `node_modules`, `dist`, `.env`, `.env.*`, `!.env.example`.
- `.env.example`: one line, `UNSPLASH_ACCESS_KEY=`.
- Local key file: `/Users/marynanazina/Documents/botanika/.env`. You create it and paste the key. I do not open or print it.
- The server loads it with Node's built-in flag: `node --env-file-if-exists=.env server/index.js`, run from the project root (Node v24.11.1 is installed). No `VITE_` prefix, so Vite never puts the key in the bundle.

###### 3. Project scaffold (hand-written, no generator)

- `package.json` (`"type": "module"`), dependencies: `react@19`, `react-dom@19`, `modern-normalize`; dev dependencies: `vite`, `@vitejs/plugin-react-swc`. I check that the installed Vite and plugin versions are compatible before writing config.
- Scripts:
  - `dev`: `vite`
  - `dev:api`: `node --env-file-if-exists=.env --watch server/index.js`
  - `build`: `vite build`, `preview`: `vite preview`
  - `test`: `node --test` (built-in runner, no new dependency)
- `vite.config.js`: `react()` plugin, `server.proxy['/api'] = 'http://localhost:3001'`.
- `index.html`, `src/main.jsx` (imports `modern-normalize` and `src/index.css`).
- No ESLint for now.

###### 4. Server endpoint: `server/index.js`

- `GET /api/photos?query=...` (default `botanical plants`), port from `PORT` or 3001.
- Calls `https://api.unsplash.com/search/photos?query=…&per_page=12` with headers `Authorization: Client-ID <key>` and `Accept-Version: v1`.
- Returns a reduced JSON: `{ photos: [{ id, description, altDescription, width, height, color, urls: { small, regular }, photographer: { name, profileUrl }, photoUrl }] }`. Image URLs are used as returned (keeps `ixid`).
- Errors (JSON `{ error }`, no key or Unsplash details in the body):
  - key missing → 500;
  - Unsplash non-OK or network failure → 502; the server logs status and Unsplash `errors` array to its console.
- Dev-only flags, ignored when `NODE_ENV=production`:
  - `API_DELAY_MS=<ms>` → waits before answering;
  - `API_FORCE_ERROR=1` → answers 502 without calling Unsplash.
- Other paths → 404.

###### 5. Frontend

- `src/api/fetchPhotos.js`: `fetch('/api/photos', { signal })`, throws on non-OK.
- `src/hooks/usePhotos.js`: state `{ status: 'loading' | 'success' | 'error', photos, error }`; `AbortController` in `useEffect` (safe with StrictMode double run).
- `src/lib/caption.js`: `getCaption(photo)`:
  1. Find plant names from a fixed dictionary (about 40 common names: monstera, fern, rose, tulip, sunflower, succulent, cactus, lavender, orchid, snake plant, …) in `description` and `altDescription`. Match as a whole word, case-insensitive, optional plural `s`/`es`. Multi-word names are checked first, and their words are not counted again (`snake plant` is one name). Generic words (plant, flower, leaf, tree) are not in the list.
  2. Exactly one distinct name found → that name, title-cased, e.g. `Monstera`.
  3. Two or more distinct names found, or none → `description`, else `altDescription` (sentence case).
  4. Else `Botanical photo`.
- `src/lib/caption.test.js`: cases for each branch, plural, whole-word match (`rosebud` is not `Rose`), the same name twice (still one name), and two or more different names (→ Unsplash description).
- `src/components/PhotoCard.jsx`: `<article>` with `<img>` (`src=urls.small`, `srcSet` small/regular, `sizes`, `width`/`height`, `loading="lazy"`, `alt` = altDescription or caption, background = `color`), caption `<h2>` clamped to 2 lines, credit: `Photo by <a>Name</a> on <a>Unsplash</a>`. Both links get `?utm_source=botanika&utm_medium=referral`, open in a new tab with `rel="noopener noreferrer"`.
- `src/App.jsx`: header `Botanika`; loading → `role="status"` spinner + `Loading photos…`; error → `role="alert"` `Could not load photos. Please try again later.`; success → grid of cards.
- `src/index.css`: plain CSS, responsive grid (`repeat(auto-fill, minmax(240px, 1fr))`), spinner animation with `prefers-reduced-motion` fallback.

###### 6. Key handoff

Before you create `.env`, I run `git check-ignore -v .env` and confirm that the output names the `.gitignore` rule for `.env`. When the code is ready, I tell you where to paste the key (`/Users/marynanazina/Documents/botanika/.env`) and wait for you to confirm before the success-state check.

##### Verification

Automated:
1. `npm test`: caption tests pass.
2. `npm run build`: build succeeds; `grep -r "UNSPLASH\|Client-ID" dist` finds nothing.
3. `git status`: `.env` is not listed.

In Chrome (Claude in Chrome, new tab, `http://localhost:5173`), I start each server in the background myself:
1. Success: `npm run dev:api` + `npm run dev`. Check: 12 `article` cards (count with a page script). Scroll through the whole catalog to the end, because images use `loading="lazy"`. Wait until all 12 images report `complete === true`, then check every image loaded (`naturalWidth > 0`), captions present, both credit links have the right `href` with UTM params. Screenshot.
2. Loading: restart API with `API_DELAY_MS=5000`, reload, screenshot within 5 s: the spinner and `Loading photos…` are visible; then the cards appear.
3. Error: restart API with `API_FORCE_ERROR=1`, reload: the alert text is visible, no cards. Also stop the API server and reload: the same alert.
4. Console: read console messages for each state and quote any errors. A failed `/api/photos` request (502/500) in the error state is expected and will be reported as such.

Not covered: other browsers, real mobile devices, Unsplash rate limit (50 req/h in demo mode), production deployment of the server.

### Code review

1. `src/components/PhotoCard/PhotoCard.jsx`: у рядку авторства немає слова «on», рядок читається як «Photo by Name Unsplash», а план і формат атрибуції Unsplash передбачають «Photo by Name on Unsplash». Рішення: залишити як є — `Photo by [Name]` ліворуч, `Unsplash` праворуч, без `on`, крапки чи стрілки, обидва посилання зберегти.
2. `src/lib/caption.js`: `\b` вважає дефіс межею слова, тому «Rose-gold vase» давав підпис «Rose». Рішення: виправити, щоб «Rose-gold vase» залишався описом, додати тест і перевірити, що «ZZ Plant» зберігає написання. Виправлено: замість `\b` назва не може межувати з літерою, цифрою чи дефісом; додано тести для «Rose-gold vase with green leaves» і «Yoga in lotus-position».
3. `src/components/App/App.jsx`: якщо API повертає 0 фото, сторінка показує лише шапку без повідомлення. Рішення: відкласти до Feature 2, повідомлення про відсутність результатів додати разом із пошуком.
4. `src/api/fetchPhotos.js`: відповідь 200 без масиву `photos` ламала рендер (`photos.map`). Рішення: виправити, показувати стан помилки й додати тест. Виправлено: `fetchPhotos` кидає помилку, якщо `photos` не масив; додано `src/api/fetchPhotos.test.js`.
5. `server/index.js`: один неповний запис Unsplash давав 500 і прибирав усі картки. Рішення: виправити — один непридатний запис не прибирає решту; якщо бракує лише опису, картка лишається з підписом `Botanical photo`; якщо всі записи непридатні — стан помилки. Виправлено: нормалізацію винесено в `server/photos.js`, непридатні записи відкидаються й записуються в лог, якщо всі непридатні — 502; додано `server/photos.test.js`.
6. `server/index.js` (безпека): будь-хто міг передати свій `query` і витратити ліміт Unsplash, сервер слухав усі інтерфейси. Рішення: виправити — фіксований запит `botanical plants`, API лише на `127.0.0.1`, перевірити, що Vite проксіює на цю адресу. Виправлено: параметр `query` ігнорується, `server.listen(PORT, '127.0.0.1')`, у `vite.config.js` проксі на `http://127.0.0.1:3001`.

### After review

- Дизайнерські правки, погоджені після затвердження плану: CSS Modules і спільні стилі за зразком PipeLights (`src/shared/styles/` з `variables.css`, `base.css`, `typography.css`, `src/shared/components/Container/`); світла кремово-зелена палітра (фон `#F8F4EB`, картки `#FFFCF5`, текст `#173C2A`, акцент `#2F6147`, авторство `#4D6356`, помилка `#A23B2A`); Instrument Serif для заголовка й назв рослин, DM Sans для решти тексту, локальні WOFF2; сітка 1/2/3 колонки (від 744 і 1440 px); фінальний рядок авторства — `Photo by [Name]` ліворуч з підкресленим ім’ям, `Unsplash` праворуч без підкреслення, з підкресленням при наведенні й видимим фокусом при Tab.
- Виправити підпис «Zz Plant» на «ZZ Plant», зберігши правильний регістр у словнику, і перевірити підпис після правки. Підтвердити, що в каталозі завантажилися всі 12 фото, бо на скриншоті було видно лише перші шість.
- Замінити `Photo by [Name] on Unsplash` на `Photo by [Name] · Unsplash` на всіх картках, зберегти обидва посилання, UTM-параметри, постійне підкреслення й видимий фокус.
- Вирівняти `Photo by [Name]` ліворуч, а посилання `Unsplash` праворуч, прибрати крапку-розділювач, дозволити рядку переноситися на вузьких картках, якщо ім’я довге.
- На картці з фото Pawel Czerwinski досі видно «Zz Plant»: перевірити, що повертає `getCaption` для цього фото і чи компонент або CSS змінює регістр, виправити причину зі збереженням пошуку без урахування регістру, додати тест і перевірити в Chrome після перезавантаження.
- Залишити ім’я фотографа підкресленим, а для посилання `Unsplash` прибрати постійне підкреслення, додати стрілку ↗, показувати підкреслення при наведенні й контур при навігації клавішею Tab.
- Прибрати стрілку ↗ після `Unsplash`, залишивши слово клікабельним, з підкресленням при наведенні та видимим фокусом при натисканні Tab.
- Після правок за `/code-review` запустити тести й збірку, перевірити в Chrome завантаження 12 карток і показати diff.
- `settings.json`: створено `.claude/settings.json` у проєкті з наданим вмістом без змін (`deny`: `Read(.env)`, `Read(.env.*)`, `Read(!.env.example)`; `ask`: `Bash(git push *)`). Я попередив, що `Read(.env.*)` забороняє і `.env.example`, а `Read(!.env.example)` у `deny`, ймовірно, нічого не дозволяє; рішення щодо цього не ухвалювали, файл залишено як є.

### Browser check

- API з `API_DELAY_MS=5000 API_FORCE_ERROR=1`, відкрив `http://localhost:5173`: видно «Could not load photos. Please try again later.», карток 0; індикатор завантаження не встиг зняти, бо скриншот зробився після затримки.
- Зупинив API-сервер і перезавантажив сторінку: те саме повідомлення про помилку, запит `/api/photos` повертає 502 від проксі Vite.
- API з `API_DELAY_MS=15000`, перезавантажив сторінку скриптом і одразу зробив скриншот: видно спінер з анімацією і «Loading photos…», карток немає.
- Дочекався кінця затримки без ключа: з’явилося повідомлення про помилку, сервер записав `UNSPLASH_ACCESS_KEY is not set.`.
- Перевірив `document.fonts` і обчислені шрифти: Instrument Serif і DM Sans мають статус `loaded`, заголовок — Instrument Serif, текст — DM Sans.
- Перезавантажив сторінку в стані помилки й прочитав консоль: лише `[vite] connecting…` і `[vite] connected.`, помилок немає; запит із 502 у консолі не з’явився.
- Після додавання ключа перезапустив API без тестових параметрів і відкрив сторінку: 12 карток, у всіх два посилання на `unsplash.com` з `utm_source=botanika&utm_medium=referral`, обидва підкреслені, `target="_blank"`.
- Спробував змінити розмір вікна на 1440 і 375 px: ширина лишилася 1373 px, тому ширини перевіряв в iframe на тій самій сторінці.
- iframe 375 px, прокрутив галерею й дочекався зображень: 1 колонка, 12 із 12 фото завантажені, заголовок 40 px, назва рослини 24 px, горизонтальної прокрутки немає; помітив підпис «Zz Plant».
- iframe 744 px, прокрутив галерею: 2 колонки, 12 із 12 фото завантажені, заголовок 56 px, підзаголовок 18 px.
- iframe 1440 px, прокрутив галерею: 3 колонки по 368 px, 12 із 12 фото завантажені, заголовок 72 px, назва рослини 28 px.
- Клікнув на порожнє місце в шапці й натиснув Tab, потім ще раз Tab: фокус на «Linh Le», потім на «Unsplash», видно контур `2px solid rgb(47, 97, 71)`.
- Після виправлення «ZZ Plant» відкрив сторінку в новій вкладці, прокрутив до кінця: на картці Pawel Czerwinski «ZZ Plant» шрифтом Instrument Serif, 12 із 12 фото завантажені (усі завантажилися ще до прокрутки), помилок у консолі немає.
- Після заміни на `·` перезавантажив сторінку: у 12 із 12 карток рядок `Photo by … · Unsplash`, посилання й UTM збережені; натиснув Tab і Shift+Tab: фокус видно на обох посиланнях, але контур закриває крапку.
- Після вирівнювання перезавантажив сторінку на десктопі: у 12 із 12 карток «Photo by [Name]» біля лівого краю, «Unsplash» біля правого, крапки немає; натиснув Tab і Shift+Tab: фокус видно на обох посиланнях.
- iframe 375 px: у 12 із 12 карток рядок авторства в один рядок і вирівняний ліворуч і праворуч; клікнув на підпис першої картки й натиснув Tab двічі: фокус видно на обох посиланнях.
- В iframe 375 px замінив у DOM ім’я на довге «Maximiliana Alexandrovna Konstantinopolskaya-Wittgenstein» без перезавантаження: ім’я перенеслося на 2 рядки, «Unsplash» перейшов на третій рядок і лишився праворуч.
- Повторно перезавантажив сторінку після повідомлення про «Zz Plant»: на картці Pawel Czerwinski у DOM і на екрані «ZZ Plant», `text-transform: none`, `font-variant-caps: normal`.
- Після додавання стрілки перезавантажив сторінку: «Unsplash↗» без підкреслення, ім’я фотографа підкреслене, посилання й UTM збережені; навів курсор на «Unsplash»: з’явилося підкреслення.
- Після видалення стрілки перезавантажив сторінку: у 12 із 12 карток «Unsplash» без стрілки й без підкреслення, ім’я фотографа підкреслене; навів курсор на «Unsplash»: з’явилося підкреслення.
- Клікнув на порожнє місце в шапці й натиснув Tab двічі: фокус на «Unsplash», видно контур `2px solid rgb(47, 97, 71)`, підкреслення немає; помилок у консолі немає.
- Після правок за `/code-review` відкрив сторінку в новій вкладці й прокрутив до кінця: 12 карток, 12 із 12 фото завантажені, «ZZ Plant» на картці Pawel Czerwinski, усі рядки авторства «Photo by <ім’я> Unsplash», помилок у консолі немає.

## Deployment

Продакшн: https://botanika-pi.vercel.app/

Перевірено 2026-12-13 після коміту `ffe8fda` (fix: enable photo API on Vercel):

- На Vercel `GET /api/photos` повернув 200 і список фото.
- У Chrome головна сторінка завантажила галерею з фото, підписами та кредитами.
