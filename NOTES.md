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

## Feature 2

### Prompt

Додай до Botanika пошук і фільтри над наявною сіткою карток. Інтерфейс і пошукові запити мають бути англійською.

Додай три елементи керування:
- Поле пошуку за назвою або коротким описом рослини. Запускай текстовий пошук через Enter або кнопку Search.
- Категорії: All, Flowers, Herbs, Foliage.
- Кольори: Any color, White, Yellow, Pink, Purple, Burgundy, Green. Покажи їх як зразки кольорів із текстовими підписами й видимим станом вибору.

Пошук і фільтри мають працювати разом. Кольори й категорії повинні працювати, навіть якщо поле пошуку порожнє. Наприклад, Pink + Flowers формує запит `pink flowers`. Якщо додати `peony`, запит має враховувати і назву, і вибрані фільтри. Якщо поле порожнє й активних фільтрів немає, поверни початкову добірку `botanical plants`.

Шукай через Unsplash Search Photos API. Перед планом прочитай наявну функцію запиту у `src/api/fetchPhotos.js` і спільну серверну логіку в `server/unsplash.js`. Перевикористай їх, щоб пошук однаково працював локально через Node і на Vercel через `/api/photos`. Access Key має залишатися на сервері. Передавай назви кольорів як частину текстового запиту, оскільки ми шукаємо колір рослини в описі фото. У плані поясни, як нормалізуєш запит і як запобігатимеш тому, щоб застаріла відповідь замінила нові результати.

Збережи поточний вигляд карток, авторство та наявні стани завантаження й помилки. Якщо запит успішний, але результатів немає, покажи `No photos found.`. Помилка запиту має й далі показувати наявне повідомлення про помилку. Темну тему й модальне вікно залиш для наступних фіч.

Готово, коли в Chrome можна:
1. Ввести `lavender`, натиснути Search і побачити результати.
2. Очистити поле й вибрати Pink та Flowers. Перевірити, що надсилається запит `pink flowers` і сітка оновлюється.
3. Ввести запит без збігів і побачити `No photos found.`.
4. Очистити запит і повернути фільтри до All та Any color. Перевірити, що повернулася початкова добірка.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Якщо після видалення дубліката від запиту залишився лише вибраний колір, додавати `plants`: фільтр Pink і текст `pink` дають `pink plants`. Додати цей випадок до тестів.
- Після помилки повторне натискання Search або Enter з тим самим запитом повторює запит.

### Plan

#### Feature 2: Search and filters

##### Context

Feature 1 shows 12 cards for the fixed query `botanical plants`. The server ignores any client `query` (Feature 1 review, item 6: protect the Unsplash quota). Feature 2 adds a text search, a category filter and a color filter above the grid. They work together and also with an empty search field. The UI and the queries are in English. Card look, credits, loading and error states stay as they are. A successful empty result shows `No photos found.`. Dark theme and modal are out of scope.

Decisions from the questions before this plan:
- A color or category click sends a new request with the text that is in the field now. Typing alone sends nothing. Text is sent with Enter or the Search button.
- Color with category All and empty text gets the word `plants` (`pink plants`). Text without a category stays as typed.
- The server accepts only structured params (`text`, `color`, `category`), checks color and category against fixed lists, and builds the Unsplash query itself. Text is limited to 80 characters.

##### Steps

###### 1. NOTES.md

Add a `Feature 2` section after `Feature 1` (before `Deployment`) with `Prompt` (the prompt verbatim), `Plan changes`, and `Plan` (this plan verbatim, every heading three levels lower).

`Plan changes` (in Ukrainian), the two refinements requested before approval:
- Якщо після видалення дубліката від запиту залишився лише вибраний колір, додавати `plants`: фільтр Pink і текст `pink` дають `pink plants`. Додати цей випадок до тестів.
- Після помилки повторне натискання Search або Enter з тим самим запитом повторює запит.

###### 2. Server: query building — new `server/query.js`

- `COLORS = ['white', 'yellow', 'pink', 'purple', 'burgundy', 'green']`, `CATEGORIES = ['flowers', 'herbs', 'foliage']`, `DEFAULT_QUERY = 'botanical plants'`, `MAX_TEXT_LENGTH = 80`.
- `normalizeText(text)`: `String(text ?? '')`, Unicode NFC, trim, collapse whitespace to one space, lowercase.
- `buildQuery({ text, color, category })` returns `{ ok: true, query }` or `{ ok: false, error }`:
  - text after normalization: at most 80 characters; only letters (`\p{L}`), digits, spaces, `-` and `'`. Otherwise error.
  - color: empty or missing = any color; else must be in `COLORS`. Category: empty or missing = all; else must be in `CATEGORIES`. Values are compared after trim + lowercase. Otherwise error.
  - Composition, in this order: color, text, category. Then duplicate words are removed (first one kept).
  - After duplicate removal: if the only word left is the selected color (category all), add `plants`. This covers both Pink with empty text and Pink with text `pink`.
  - Everything empty → `botanical plants`.
  - Examples: `{}` → `botanical plants`; Pink + Flowers → `pink flowers`; Pink + Flowers + `Peony` → `pink peony flowers`; `  Lavender ` → `lavender`; Pink → `pink plants`; Pink + `pink` → `pink plants`; Pink + `lavender` → `pink lavender`; Herbs → `herbs`; Pink + Flowers + `pink` → `pink flowers`.

###### 3. Server: reuse in `server/unsplash.js`, `server/index.js`, `api/photos.js`

- `getPhotosResponse({ accessKey, params, fetchImpl })`: `params` is a `URLSearchParams` (or missing). First `buildQuery` from `text`, `color`, `category`; on error → `{ status: 400, body: { error: 'Invalid search parameters.' } }` without calling Unsplash. Then the existing key check, request and normalization, with the built query instead of the fixed one. Other params (including the old `query`) are ignored.
- Success body adds the built query: `{ photos, query }`. This lets the browser check see the exact Unsplash query in the network response.
- Replace the comment "Feature 1 uses a fixed query; clients cannot change it." with one that describes the whitelist.
- `server/index.js`: pass `url.searchParams` to `getPhotosResponse`. Dev flags `API_DELAY_MS` and `API_FORCE_ERROR` stay.
- `api/photos.js` (Vercel): `GET(request)` passes `new URL(request.url).searchParams`. So local Node and Vercel use the same validation and query.

###### 4. Frontend data

- `src/api/fetchPhotos.js`: `fetchPhotos({ text, color, category, signal } = {})` builds `/api/photos?…` with `URLSearchParams`, only for non-empty values (text is trimmed first). No params → `/api/photos`, same as now. Error and shape checks stay.
- `src/lib/search.js` (pure, tested): `searchKey({ text, color, category })` (normalized text + color + category) and `getNextSearch(current, next, status)`:
  - different key → `{ ...next, attempt: 0 }` (new request);
  - same key and `status === 'error'` → `{ ...current, attempt: current.attempt + 1 }` (retry);
  - same key, other status → `current` unchanged (no new request).
- `src/hooks/usePhotos.js`: `usePhotos(search)`, where `search = { text, color, category, attempt }`. The effect depends on `searchKey(search)` and `attempt`. On each run it sets `loading`, starts the request with a new `AbortController`, and the cleanup aborts it.
- Stale responses: when the search changes, the cleanup aborts the previous request. Both `.then` and `.catch` return early if `controller.signal.aborted`. So only the response of the current search can update the state, even if an old response arrives later.
- Retry after an error: Search or Enter with the same query after an error increases `attempt`, so the effect runs again. After a success, the same query does not start a new request.

###### 5. Frontend UI

- `src/lib/searchOptions.js`: UI lists with ids and labels: categories `All` (`''`), `Flowers`, `Herbs`, `Foliage`; colors `Any color` (`''`), `White`, `Yellow`, `Pink`, `Purple`, `Burgundy`, `Green`, each with a swatch color (White `#FFFFFF` with a border, Yellow `#E8C547`, Pink `#E89AB5`, Purple `#8B5FA8`, Burgundy `#7A1F3D`, Green `#4F8A4B`; Any color is a conic gradient of these).
- New `src/components/SearchPanel/SearchPanel.jsx` + `SearchPanel.module.css`, placed in `<main>` above the status messages and the grid:
  - `<form role="search">`: `<label>` "Search plants" (visually hidden), `<input type="search" maxLength={80} placeholder="Search by name or description">`, `<button type="submit">Search</button>`. Submit (Enter or button) sends the current field text with the current filters.
  - Category: `<fieldset>` with `<legend>Category</legend>` and native radio inputs styled as pill buttons. The checked one has a filled accent background.
  - Color: `<fieldset>` with `<legend>Color</legend>` and native radio inputs, each a round swatch plus a text label. Checked state: accent ring around the swatch and medium-weight label. Visible `:focus-visible` ring for keyboard.
  - A category or color change calls `onSearch` with the current field text and the new filter.
- `App.jsx`: state `search` (initial `{ text: '', color: '', category: '', attempt: 0 }`), passed to `usePhotos`. `onSearch(next)` sets `getNextSearch(search, next, status)`. `SearchPanel` gets the current values and `onSearch`. The field text is local state in `SearchPanel`.
- `StatusMessage.jsx`: add `EmptyMessage` → `<p role="status">No photos found.</p>` with the existing `statusText` style. `App` shows it when `status === 'success'` and `photos.length === 0`.
- Styles use the existing variables from `src/shared/styles/variables.css`. The card, grid and credit styles do not change.

###### 6. Tests (`node --test`, no new dependencies)

- `server/query.test.js`: every example in step 2; normalization (spaces, case); duplicates, including Pink + `pink` → `pink plants` and Pink + `Pink ` → `pink plants`; text over 80 chars, forbidden characters (`<`, `&`, `/`), unknown color and category → error; empty strings = no filter.
- `server/unsplash.test.js`: the existing "fixed query" test becomes "default query"; new: params → built query in the Unsplash URL and in the body; invalid params → 400 and `fetchImpl` not called.
- `server/api-photos.test.js`: update for `GET(request)`; add invalid `color` → 400 JSON.
- `src/api/fetchPhotos.test.js`: the request URL contains only non-empty params; no params → `/api/photos`.
- `src/lib/search.test.js`: new key → `attempt: 0`; same key after error → `attempt + 1`; same key after success or loading → unchanged; text `Lavender ` and `lavender` have the same key.
- `src/lib/searchOptions.test.js`: non-empty UI color and category ids equal `COLORS` and `CATEGORIES` from `server/query.js`, so the lists cannot drift.

##### Verification

Automated:
1. `npm test`: all tests pass.
2. `npm run build`: succeeds; `grep -r "UNSPLASH\|Client-ID" dist` finds nothing.

In Chrome (new tab, `http://localhost:5173`), I start `npm run dev:api` and `npm run dev` in the background. I keep the number of requests low (Unsplash demo limit is 50 per hour).
1. Type `lavender`, press Search: network request `/api/photos?text=lavender`, response `query: "lavender"`, cards appear. Then repeat with Enter.
2. Clear the field, pick Pink and Flowers: last request `/api/photos?color=pink&category=flowers`, response `query: "pink flowers"`, the grid changes. Check the visible selected state of Pink and Flowers (screenshot).
3. Type a query with no matches (for example `qzxwvplk`), press Search: `No photos found.`, no cards.
4. Clear the field, pick All and Any color: request `/api/photos` without params, response `query: "botanical plants"`, 12 cards.
5. Stale response: restart the API with `API_DELAY_MS=3000`, click two filters quickly: the first request is canceled in the network list, the grid shows the result of the last click.
6. Error state: restart the API with `API_FORCE_ERROR=1`, run a search: the existing error message. Also `/api/photos?color=red` directly → 400 JSON.
7. Retry: while the error is shown, restart the API without flags. Press Search with the same text: a new `/api/photos` request, cards appear. Repeat the error, then press Enter: the same result. Then press Search again after the success: no new request.
8. Duplicate color: pick Pink, category All, type `pink`, press Search: response `query: "pink plants"`.
9. Keyboard: Tab to the field, the filters and the swatches, change them with arrow keys, focus ring visible.
10. Console: read messages after each step and quote any errors.

Not covered: Vercel (no deploy without your request to push), other browsers, real mobile devices, Unsplash rate limit behavior.

### Code review

1. `server/query.js`: `TEXT_PATTERN` дозволяв лише літери, цифри, пробіли, `-` і `'`, тому `St. John's wort`, `rose, peony` і `Queen Anne’s lace` (типографський апостроф) давали 400 і повідомлення «Could not load photos. Please try again later.». Рішення: виправити, як запропоновано. Виправлено: `normalizeText` замінює `’`, `‘`, `ʼ` на `'`, а інші розділові знаки й символи — на пробіли; додано тести.
2. `server/query.js`: шаблон не дозволяв комбіновані знаки (`\p{M}`), тому `गुलाब` і `İris` (після `toLowerCase` — `i` + U+0307) давали 400, хоча коментар обіцяв «Letters (any script)». Рішення: виправити, як запропоновано. Виправлено: `\p{M}` додано до шаблону, `toLowerCase` виконується до видалення символів; додано тести.
3. `src/components/App/App.jsx`: 400 через сам запит показував те саме повідомлення, що й збій сервера, а повтор із тим самим запитом не міг допомогти. Рішення: виправити, як запропоновано. Виправлено: `fetchPhotos` додає `status` до помилки, `usePhotos` для 400 ставить стан `invalid`, `App` показує `This search cannot be used. Please shorten it or try other words.`, `getNextSearch` не повторює такий запит; додано тести. Текст повідомлення відрізняється від запропонованого («Please use letters, numbers, spaces, hyphens or apostrophes.»), бо після виправлення 1 розділові знаки вже не дають 400, а 400 з інтерфейсу можливий лише для тексту довшого за 80 символів.

### After review

- Виправити всі три знахідки `/code-review` так, як я запропонував.

### Browser check

- Запущений API-сервер працював зі старим кодом без `--watch`, тому я зупинив його й запустив `npm run dev:api`; Vite на 5173 вже працював. Відкрив `http://localhost:5173` у новій вкладці: над сіткою видно поле пошуку, кнопку Search, категорії All/Flowers/Herbs/Foliage і кольори-зразки з підписами, вибрані All та Any color, 12 карток початкової добірки.
- Ввів `lavender` і натиснув Search: запит `/api/photos?text=lavender`, відповідь 200 з `query: "lavender"`, 12 карток із підписом «Lavender».
- Очистив поле й вибрав Pink: запит `/api/photos?color=pink`, `query: "pink plants"`, 12 карток.
- Потім вибрав Flowers (поле порожнє): запит `/api/photos?color=pink&category=flowers`, `query: "pink flowers"`, добірка змінилася на рожеві квіти (Rose, «Pink and white flowers under white sky during daytime»); у Pink видно обведення, Flowers залитий акцентним кольором.
- Ввів `qzxwvplk` з Pink і Flowers та натиснув Enter: запит `/api/photos?text=qzxwvplk&color=pink&category=flowers`, `query: "pink qzxwvplk flowers"`, відповідь 200 з 0 фото, видно «No photos found.», карток 0.
- Очистив поле, вибрав All, потім Any color: запити `/api/photos?color=pink` (`pink plants`) і `/api/photos` (`botanical plants`), повернулися ті самі 12 карток початкової добірки (перша — «Green foliage with wooden vases home decor piece»).
- API з `API_DELAY_MS=3000`, швидко клікнув Herbs, потім Foliage: видно «Loading photos…», запит `?category=herbs` скасовано (`net::ERR_ABORTED`), сітка показала результат `foliage` (12 карток), вибрано Foliage.
- API з `API_FORCE_ERROR=1`, ввів `fern` і натиснув Search: відповідь 502, видно «Could not load photos. Please try again later.», карток 0.
- Перезапустив API без прапорців і знову натиснув Search з тим самим `fern`: новий запит, `query: "fern foliage"`, 12 карток. Ще раз натиснув Search після успіху: нового запиту немає.
- API з `API_FORCE_ERROR=1`, ввів `moss` і натиснув Enter: 502 і повідомлення про помилку. Перезапустив API без прапорців і натиснув Enter: `query: "moss foliage"`, 12 карток.
- Очистив поле, вибрав All і Pink, ввів `pink` і натиснув Search: `query: "pink plants"`, 12 карток.
- Скриптом на сторінці запитав `/api/photos?color=red`: відповідь 400 `{"error":"Invalid search parameters."}`.
- Клікнув на шапку, тричі натиснув Tab і ArrowRight: вибрано Flowers, надіслано запит `pink flowers`, навколо Flowers видно контур фокусу; ще один Tab переводить фокус на Pink з видимим контуром.
- Прочитав консоль: лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Помітив: коли карток немає, смуга прокрутки зникає й сторінка зсувається приблизно на 4 px по горизонталі.
- Після виправлень за `/code-review` перезапустив API й відкрив сторінку в новій вкладці. Ввів `Queen Anne’s lace` з типографським апострофом і натиснув Enter: `query: "queen anne's lace"`, 12 карток, серед підписів — «Queen Anne's lace is a common name for a number of plants in the family Apiaceae.».
- Ввів `St. John's wort` і натиснув Enter: `query: "st john's wort"`, 12 карток.
- Ввів `İris` і натиснув Enter: відповідь 200, 12 карток.
- Скриптом вставив у поле 81 символ `a` (в обхід `maxLength`) і натиснув Search: відповідь 400, видно «This search cannot be used. Please shorten it or try other words.», карток 0. Ще раз натиснув Search: нового запиту немає.
- Прочитав помилки в консолі: помилок немає.

## Feature 3

### Prompt

Додай до Botanika перемикач світлої й темної теми. Розмісти його праворуч у шапці поруч із назвою Botanika. Інтерфейс залиш англійською. Перемикач має бути доступним із клавіатури, мати видимий фокус і чітко показувати вибрану тему.

Перед планом прочитай наявні CSS-змінні в `src/shared/styles/variables.css` і стилі шапки, карток, пошуку, фільтрів та повідомлень. Перевикористай наявні змінні й CSS Modules.

Збережи поточну світлу палітру Botanika: фон `#F8F4EB`, поверхня карток `#FFFCF5`, текст і заголовки `#173C2A`, акцент `#2F6147`.

Для темної теми використай палітру на основі PipeLights: графітовий фон `#2B2928`, поверхня карток `#1A1A1A`, світлий текст `#F0F0F0` і золотий акцент `#F2C94C`. У плані запропонуй, як застосувати кольори до поля пошуку, вибраних фільтрів, посилань, рамок фокусу й повідомлень. Перевір читабельність тексту, зокрема тексту на золотих кнопках. Залиши фотографії та їхнє кадрування як є.

За замовчуванням показуй світлу тему, якщо користувач ще нічого не вибирав. Зберігай вибір у `localStorage`, щоб він залишався після перезавантаження. Пошук, фільтри й картки мають працювати в обох темах. Перемикання теми не повинно скидати поточний пошук або запускати новий запит до API.

Готово, коли в Chrome можна:
1. Відкрити Botanika без збереженого вибору та побачити світлу тему.
2. Увімкнути темну тему й побачити, що шапка, пошук, фільтри, картки та посилання змінили оформлення.
3. Перезавантажити сторінку й побачити, що темна тема збереглася.
4. Перемкнутися назад на світлу тему, перезавантажити сторінку й побачити, що світла тема збереглася.
5. Перейти до перемикача клавішею Tab і змінити тему з клавіатури.
6. Виконати пошук, перемкнути тему та перевірити, що запит, вибрані фільтри й результати залишилися на місці.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив. Покажи обидві теми з фото.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Feature 3: Light and dark themes

##### Context

Botanika has one light palette in `src/shared/styles/variables.css`. Feature 3 adds a light/dark theme switch on the right side of the header, next to the `Botanika` title. The light palette stays as it is. The dark palette is based on PipeLights: background `#2B2928`, card surface `#1A1A1A`, text `#F0F0F0`, gold accent `#F2C94C`. The default is light when nothing is saved. The choice is saved in `localStorage` and survives a reload. A theme change must not reset the search or start a new API request. Photos and their cropping do not change. The UI stays in English.

Decisions from the questions before this plan:
- The switch is one button with `role="switch"`, a track with sun and moon icons, and the visible label `Dark theme`. Tab focuses it, Enter or Space toggles it.
- Dark headings use the text color `#F0F0F0`. Gold is only for accents: links, selected filters, the Search button, focus rings, the spinner.

##### Steps

###### 1. NOTES.md

Add a `Feature 3` section after `Feature 2` (before `Deployment`) with `Prompt` (the prompt verbatim), `Plan changes` (in Ukrainian; `None` if you approve without changes), and `Plan` (this plan verbatim, every heading three levels lower).

###### 2. Theme variables: `src/shared/styles/variables.css`

Replace the hard-coded colors in component CSS with new variables. Light values are the current ones, so the light theme looks the same.

| Variable | Light (current) | Dark |
|---|---|---|
| `--color-page-bg` | `#f8f4eb` | `#2b2928` |
| `--color-surface` | `#fffcf5` | `#1a1a1a` |
| `--color-text` | `#173c2a` | `#f0f0f0` |
| `--color-heading` | `#173c2a` | `#f0f0f0` |
| `--color-accent` | `#2f6147` | `#f2c94c` |
| `--color-text-muted` | `#4d6356` | `#b8b2ab` |
| `--color-error` | `#a23b2a` | `#ff8a7a` |
| new `--color-on-accent` (text on accent fill) | `#fffcf5` | `#1a1a1a` |
| new `--color-accent-hover` (Search button hover) | `#173c2a` | `#f7da80` |
| new `--color-accent-tint` (hover background) | `rgb(47 97 71 / 0.08)` | `rgb(242 201 76 / 0.12)` |
| new `--color-border` (input, swatch) | `rgb(23 60 42 / 0.3)` | `#8c8680` |
| new `--color-card-border` | `transparent` | `rgb(240 240 240 / 0.08)` |
| new `--color-spinner-track` | `rgb(47 97 71 / 0.2)` | `rgb(242 201 76 / 0.25)` |
| `--shadow-card` | current | `0 1px 3px rgb(0 0 0 / 0.4), 0 4px 12px rgb(0 0 0 / 0.3)` |

- Dark values go in `:root[data-theme='dark'] { … }`. `--focus-ring` stays `2px solid var(--color-accent)`, so it becomes gold in dark.
- `color-scheme: light` in `:root`, `color-scheme: dark` in the dark block, so the native search clear button and scrollbars match.
- The card gets a subtle border in dark because the card surface (`#1A1A1A`) is darker than the page and the shadow is weak there.

Contrast (WCAG ratios, computed before the plan):
- Dark: text on page 12.7:1, on card 15.3:1; gold links on card 11.0:1, on page 9.1:1; muted text 6.9:1 / 8.3:1; error 6.3:1 / 7.6:1; input border on page 4.0:1.
- Text on gold buttons and the selected category: `#1A1A1A` on `#F2C94C` 11.0:1; on hover `#F7DA80` 12.7:1. Light text on gold would fail, so dark text is used.
- Light stays: text 11.2:1, `#FFFCF5` on accent 7.0:1.

###### 3. Apply variables in component CSS (CSS Modules only, no layout change)

- `SearchPanel.module.css`:
  - search field: surface background, text color, `--color-border` border, muted placeholder, gold/green focus ring;
  - Search button: accent fill, `--color-on-accent` text, hover `--color-accent-hover`;
  - category pills: accent outline and text; selected = accent fill + `--color-on-accent` text; hover `--color-accent-tint`;
  - color swatches: `--color-border` border; selected = accent ring and surface background with accent border (as now).
- `PhotoCard.module.css`: `border: 1px solid var(--color-card-border)`. Links keep `var(--color-accent)` (gold in dark).
- `StatusMessage.module.css`: spinner track `--color-spinner-track`. Messages already use `--color-text` and `--color-error`.
- `base.css`, `typography.css`: already use variables; no change.
- Image styles and `object-fit` do not change.

###### 4. Theme logic

- New `src/lib/theme.js` (pure, tested): `THEME_STORAGE_KEY = 'botanika-theme'`, `parseTheme(value)` → `'dark'` only for `'dark'`, else `'light'`; `readStoredTheme(storage)` and `saveTheme(storage, theme)` with `try/catch` (blocked storage → light, no crash).
- New `src/hooks/useTheme.js`: state initialized from `document.documentElement.dataset.theme`. `toggleTheme()` sets the state, sets `data-theme` on `<html>`, and saves to `localStorage`. Nothing is saved until the user toggles, so "no saved choice" stays empty.
- `index.html`: a small inline script in `<head>` reads `localStorage['botanika-theme']` (in `try/catch`) and sets `data-theme` on `<html>` before the first paint. This prevents a light flash on reload in dark.

###### 5. Switch UI

- New `src/components/ThemeToggle/ThemeToggle.jsx` + `ThemeToggle.module.css`:
  - `<button type="button" role="switch" aria-checked={isDark}>` with a visible text `Dark theme` and a track with inline SVG sun and moon icons (`aria-hidden`). The thumb (accent fill) sits on the sun in light and on the moon in dark; the active icon is in `--color-on-accent`.
  - Visible `:focus-visible` ring via `--focus-ring`; hover uses `--color-accent-tint`.
- `Header.jsx` / `Header.module.css`: a flex row with the `h1` on the left and `ThemeToggle` on the right, vertically centered. The subtitle stays below.
- The theme state lives in `ThemeToggle` (via `useTheme`). `App` does not re-render on toggle, so `search`, the field text in `SearchPanel`, and `usePhotos` are not touched, and no request starts.

###### 6. Tests (`node --test`, no new dependencies)

- `src/lib/theme.test.js`: `parseTheme` for `'dark'`, `'light'`, `null`, other strings; `readStoredTheme` with a fake storage, an empty one, and one that throws; `saveTheme` writes the key and does not throw when storage throws.

##### Verification

Automated:
1. `npm test`: all tests pass.
2. `npm run build`: succeeds.

In Chrome (new tab, `http://localhost:5173`, with `npm run dev:api` and `npm run dev`). I keep requests low because of the Unsplash limit.
1. Remove `botanika-theme` from `localStorage`, reload: light theme, `data-theme` is `light`, switch `aria-checked="false"`. Screenshot with photos.
2. Click the switch: header, search field, Search button, filters, cards and links change to the dark palette. Check computed colors of body, card, link, Search button, selected pill. Screenshot with photos.
3. Reload: dark theme stays, `localStorage['botanika-theme'] === 'dark'`, no light flash visible.
4. Switch to light, reload: light stays, stored value `light`.
5. Keyboard: Tab from the page start to the switch, focus ring visible (screenshot), Space and Enter change the theme.
6. Type `lavender`, pick Pink and Flowers, wait for results. Toggle the theme twice: field text, selected filters and cards stay; the network list shows no new `/api/photos` request.
7. Check loading and error messages in dark (API with `API_DELAY_MS=3000`, then `API_FORCE_ERROR=1`): readable spinner and error text.
8. Console: read messages and quote any errors.

Not covered: other browsers, real mobile devices, Vercel (no deploy without your request), automated contrast audit tools (ratios are computed by formula).

### Code review

1. `src/components/Header/Header.module.css`: рядок `.top` не має `flex-wrap`, а `ThemeToggle` має `flex-shrink: 0`, тому на ширині 320 px назва Botanika разом із перемикачем (підпис `Dark theme` і повзунок) не вміщуються: сторінка прокручується вбік або перемикач обрізається. Рішення: варіант 1 — до 743 px приховати підпис `Dark theme` лише візуально, зберегти доступну назву, видимий фокус і керування з клавіатури; спершу відтворити проблему на 320 px. Виправлено в `src/components/ThemeToggle/ThemeToggle.module.css`: `.label` прихований тими самими правилами, що й `.visuallyHidden`, від 744 px підпис знову видно; відступ кнопки на мобільних — 4 px, від 744 px лівий відступ — 12 px; кнопка має `position: relative`.

### After review

- Виправити знахідку `/code-review` за варіантом 1: до 743 px приховати підпис `Dark theme` лише візуально, зберігши доступну назву, видимий фокус і керування з клавіатури.
- Перед виправленням перевірити, чи відтворюється горизонтальна прокрутка або обрізання на 320 px.
- Після виправлення перевірити на 320 і 375 px, що перемикач повністю видно, він стоїть праворуч і сторінка не прокручується вбік, а на 744 px — що підпис знову видно.

### Browser check

- Відкрив `http://localhost:5173` у новій вкладці, видалив `botanika-theme` з `localStorage` і перезавантажив сторінку: світла тема, `data-theme="light"`, фон `rgb(248, 244, 235)`, у перемикача `aria-checked="false"`, 12 карток, завантажено 12 з 12 фото.
- Клікнув перемикач: темна тема. Фон сторінки `#2B2928`, картки й поле пошуку `#1A1A1A`, текст і заголовок `#F0F0F0`, посилання золоті `#F2C94C`, кнопка Search золота з текстом `#1A1A1A`, вибрана категорія — текст `#1A1A1A` на золотому фоні, рамка поля `#8C8680`, `color-scheme: dark`. У `localStorage` записано `dark`. Фото мають `object-fit: cover`, як і раніше. Запитів `/api/photos` після кліку не було.
- Перезавантажив сторінку: темна тема збереглася, `data-theme="dark"`, `aria-checked="true"`. Окремо блимання світлої теми під час перезавантаження не перевіряв — бачив лише кінцевий стан.
- Клікнув по шапці й натиснув Tab: фокус на перемикачі, навколо нього видно золоту рамку фокусу. Space перемкнув на світлу тему, Enter — на темну, ще раз Space — на світлу; фокус лишався на перемикачі.
- Перезавантажив сторінку: світла тема збереглася, у `localStorage` — `light`.
- Ввів `lavender`, вибрав Pink і Flowers, дочекався результатів. Двічі перемкнув тему кліком (на темну й назад на світлу): текст у полі, вибрані фільтри та 12 підписів карток не змінилися, кількість запитів `/api/photos` лишилася 4.
- Завантаження й помилку в темній темі перевірив із підміненою відповіддю в браузері, без перезапуску API-сервера: замінив `fetch` для `/api/photos` на відповідь 502 із затримкою 5 с і запустив пошук `fern`. Видно «Loading photos…» із золотим спінером, потім «Could not load photos. Please try again later.» кольором `#FF8A7A`; текст читається. Після перевірки повернув оригінальний `fetch`.
- Прочитав консоль після останнього завантаження сторінки: лише `[vite] connecting...` і `[vite] connected.`, помилок немає.
- `npm test`: 68 з 68 тестів пройшли; `npm run build`: збірка успішна.
- Після `/code-review` відтворив проблему: Chrome не звужує вікно до 320 px, тому завантажив сторінку в `iframe` шириною 320 і 375 px. На 320 px `scrollWidth` 317 при `clientWidth` 305 — горизонтальна прокрутка, правий край перемикача на 318 px — обрізаний. На 375 px переповнення не було.
- Після виправлення: на 320 px `scrollWidth` 305 = `clientWidth` 305, перемикач 219–289 px, його правий край збігається з краєм контейнера; на 375 px 360 = 360, перемикач 274–344 px; в обох випадках підпис має розмір 1×1 px, у кнопки `role="switch"` і текстовий вміст `Dark theme`. На 744 px підпис видно (77×20 px), прокрутки вбік немає.
- На 320 px клікнув по шапці й натиснув Tab: фокус на перемикачі з видимою рамкою. Space перемкнув на світлу тему, Enter — на темну.
- Помилок у консолі немає. `npm test`: 68 з 68; `npm run build`: успішно.
- Не перевіряв: справжній телефон і режим емуляції пристроїв у DevTools, озвучення назви скринрідером, інші браузери, Vercel.

## Feature 4

### Prompt

Додай до Botanika модальне вікно з деталями фото. Клік по фото або підпису картки має відкривати деталі саме цієї картки. Перед планом прочитай `src/components/PhotoCard/PhotoCard.jsx` і `src/components/PhotoCard/PhotoCard.module.css`. Використай наявну картку як приклад оформлення та збережи окремі посилання на фотографа й Unsplash.

У модальному вікні покажи збільшене фото, назву рослини або короткий підпис, повний опис за наявності й авторство з посиланнями. Якщо повний опис дублює заголовок, покажи його один раз. Використай дані, які вже є в картці. Текст інтерфейсу має бути англійською, а вікно має використовувати поточну світлу або темну палітру Botanika.

Готово, коли в Chrome можна:
1. Натиснути на картку й побачити деталі саме вибраного фото. Відкрити іншу картку й переконатися, що вікно показує її дані.
2. Закрити вікно кнопкою Close, клавішею Esc і кліком по фону поза вікном. Перед кожною перевіркою відкрити його знову. Клік усередині вікна не закриває його.
3. Відкрити картку без опису й перевірити, що у вікні немає undefined, null або порожніх полів.
4. Відкрити й закрити вікно з клавіатури. Після закриття фокус повертається до елемента картки, який відкрив вікно.
5. Перевірити вікно у світлій і темній темах та на вузькому екрані. Після закриття пошуковий запит, фільтри й результати залишаються на місці.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив. Якщо в консолі є помилки, наведи їх.

Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Додати до перевірки вузький екран із невеликою висотою та фото з довгим описом: переконатися, що кнопка Close лишається доступною, опис і посилання авторства можна дочитати прокруткою, а клік усередині вікна не закриває його.

### Plan

#### Feature 4: Card details modal

##### Context

Visitors see only a small photo and a short caption on a card. Feature 4 opens a modal with the details of the selected card: a larger photo, the name or caption, the full description when it exists, and the credits. It uses the data that the card already has. No new API fields. The modal uses the current light or dark palette. UI text is English.

##### Steps

###### 1. NOTES.md

- Add `## Feature 4` after Feature 3 and before `## Deployment`, with `### Prompt` (the prompt unchanged), `### Plan changes` (Ukrainian, or `None`) and `### Plan` (this plan unchanged; headings three levels lower).

###### 2. Details data: new `src/lib/details.js` (pure, tested)

- `getDetails(photo)` returns `{ title, titleKind, description }`.
  - `title` and `titleKind` come from `getCaption(photo)` (`src/lib/caption.js`), the same as the card.
  - `description`: `photo.description`, else `photo.altDescription`, trimmed, in sentence case. It is `null` when both are empty, or when it matches the title (compare without case, extra spaces and a final period). So a repeated text shows once.
- New `src/lib/details.test.js` (`node --test`): plant name + description; description equal to the title; only `altDescription`; both null; whitespace-only texts; trailing period difference.

###### 3. Shared credit links

- Move `UTM`, `UNSPLASH_URL` and `withUtm()` from `PhotoCard.jsx` to new `src/lib/unsplashLinks.js`. `PhotoCard` and the modal import them. Card output does not change.

###### 4. Card trigger: `PhotoCard.jsx` + `PhotoCard.module.css`

- New prop `onOpen(photo, triggerElement)`.
- Inside the existing `h2`, the caption text becomes `<button type="button" class="trigger">`. The `h2`, its typography classes and the 2-line clamp stay.
- `.card` gets `position: relative`. `.trigger::after` is `position: absolute; inset: 0`, so it covers the photo and the card body. A click on the photo or the caption presses the button.
- Credit links get `position: relative; z-index: 1`, so they stay above the layer and open their own pages.
- Button reset: no background, no border, no padding, `font: inherit`, `color: inherit`, `text-align: left`, `cursor: pointer`. Visible `:focus-visible` ring via `--focus-ring`. Hover: caption underline.
- One Tab stop per card for the trigger, plus the two credit links as now.

###### 5. Modal: new `src/components/PhotoDetails/PhotoDetails.jsx` + `PhotoDetails.module.css`

- Native `<dialog>`, opened with `showModal()` in `useEffect` on mount. This gives the top layer, a focus trap inside the page, `inert` background and Esc. No new dependency.
- `aria-labelledby` points to the title. The `Close` button gets focus first (`autoFocus`).
- Closing: `Close` button and Esc call `dialog.close()`; the `close` event calls `onClose()`. Click outside: a click whose target is the `<dialog>` itself (the backdrop area). The dialog has no padding; an inner wrapper holds all content, so clicks inside never target the dialog. The click must also start on the backdrop (`pointerdown` check), so a text selection dragged outside does not close it.
- Content order: `Close` button (top right) → photo → title (`captionName` or `captionText`, as on the card) → description (only if not `null`) → credits ("Photo by [Name]" and a separate "Unsplash" link, same markup and `rel`/`target` as the card).
- Photo: `urls.regular`, `width`/`height` from the data, `alt` as on the card, `background-color: photo.color` while loading. `object-fit: contain`, `width: auto`, `max-width: 100%`, `max-height: 60dvh`, centered: the whole photo with its proportions, no crop. No zoom.
- Layout: dialog `width: min(960px, 100% - 32px)`, `max-height: calc(100dvh - 32px)`, flex column. The `Close` row stays at the top, outside the scroll area, so it is always visible. The photo does not shrink below its fitted size; the text block (title, description, credits) has `overflow-y: auto` and `min-height: 0`, so a long description and the credit links can be read by scrolling. On a narrow screen the dialog fits the width.
- Short screens: below 600px of height the photo limit drops to `40dvh`, so the text block keeps space to scroll.
- Palette: `--color-surface` background, `--color-text`/`--color-heading` text, `--color-card-border` border, `--radius-card`, `--shadow-card`, links `--color-accent`. `::backdrop` is a fixed `rgb(0 0 0 / 0.6)` in both themes.
- Page scroll lock while open: `:global(html:has(dialog[open])) { overflow: hidden; }` in the module CSS.

###### 6. State and focus return: `PhotoGrid.jsx`

- `PhotoGrid` keeps `selectedPhoto` in state and the trigger element in a ref. It passes `onOpen` to each card and renders `<PhotoDetails>` while a photo is selected.
- `onClose`: clear the state, then focus the saved trigger button (Chrome does this for a native dialog too; the explicit call makes it reliable).
- The state lives in `PhotoGrid`, not `App`, so `search`, `SearchPanel` text and `usePhotos` are not touched. Opening and closing starts no request.

###### Decisions you did not specify

- Description = `description`, else `altDescription` (you did not answer that question; I used the recommended option). Reason: `description` is often empty, and `alt_description` is the only full text for many photos.
- Native `<dialog>` instead of a custom portal. Reason: Esc, focus trap and top layer come from the browser.
- Page scroll is locked while the modal is open. Reason: the background should not move under the modal.
- Credit helpers move to `src/lib/unsplashLinks.js`. Reason: the card and the modal must build the same links.
- The photo keeps at most 60% of the screen height, the text block scrolls. Reason: the title and credits stay visible with a tall photo.

##### Verification

Automated:
1. `npm test`: all tests pass.
2. `npm run build`: succeeds.

In Chrome (new tab, `http://localhost:5173`, with `npm run dev:api` and `npm run dev`). I keep requests low because of the Unsplash limit.
1. Click the photo of card 1: the modal shows its photo, title, description, credits. Close. Click the caption of card 2: the modal shows card 2 data. Compare titles and the photographer with the cards.
2. Open, click `Close` → closed. Open, press Esc → closed. Open, click the dark backdrop → closed. Open, click the photo, the title and the text inside → stays open.
3. Find a card without description and alt (or check texts in the DOM): the modal has no `undefined`, `null`, or empty elements. If no such card exists in the results, I check the case with a mocked `fetch` response and say so.
4. Keyboard: Tab to a card trigger, focus ring visible, Enter opens, focus on `Close`, Tab stays inside the modal, Esc closes, `document.activeElement` is the same trigger. Repeat with Space and the `Close` button.
5. Light and dark themes: screenshots of the open modal; computed background and text colors match the palette.
6. Narrow screen (320 and 375 px via an `iframe`, as in Feature 3): the modal fits the width, the photo is not cropped, a long description scrolls, no horizontal page scroll.
7. Narrow and short screen (`iframe` 320 × 480 px) with a photo that has a long description (a real one, or a mocked long text if none is long enough; I say which): `Close` is visible and clickable without scrolling; the text block scrolls to the end of the description and both credit links; scrolling and clicking inside the modal (text, photo, scroll area) do not close it; `Close` then closes it.
8. Enter a search with a color and a category, open and close the modal: field text, filters and cards stay; no new `/api/photos` request.
9. Console: read messages and quote any errors.

Not covered: other browsers, real mobile devices, screen reader output, Vercel.

### Code review

1. `src/lib/details.js`: якщо `description` повторює заголовок, опис ставав `null`, і `altDescription` не перевірявся. Тому вікно могло не показати єдиний повний текст фото: наприклад, `description: 'Morning light'` і `altDescription: 'close-up of green leaves with water drops'` давали лише заголовок «Morning light». Рішення: виправити. Якщо `description` порожній або повторює заголовок, перевірити `altDescription`; показати перший непорожній опис, що відрізняється від заголовка, або пропустити блок опису. Додати тест, де `description` дублює заголовок, а `altDescription` містить додатковий текст.
2. `src/components/PhotoDetails/PhotoDetails.module.css`: у фото `width: auto` і `height: auto`, тому до завантаження воно, імовірно, не має розміру. Тоді не видно кольорового фону `photo.color`, а вікно збільшується, коли фото з'являється. Рішення: спершу відтворити в Chrome із затриманим завантаженням великого фото. Якщо проблема підтвердиться, зарезервувати місце за пропорціями фото, коли відомі ширина й висота, і перевірити, що фото видно цілком, а Close доступна на невисокому екрані. Якщо не відтвориться — залишити CSS і описати перевірку.

### After review

- Знахідка 1: `getDetails` перевіряє `description`, потім `altDescription` і бере перший непорожній текст, що відрізняється від заголовка; якщо такого немає, `description` = `null`. Додано 2 тести в `src/lib/details.test.js`: `description` повторює заголовок, а `altDescription` інший (показується `altDescription`); обидва тексти повторюють заголовок (блоку опису немає). Перший тест падає на старій логіці й проходить із виправленням.
- Знахідка 2: проблему відтворено (див. Browser check). Якщо `width` і `height` фото більші за 0, `<img>` отримує клас `.sized` і змінну `--ratio` = ширина / висота: `width: min(100%, var(--photo-max-height) * var(--ratio))` і `aspect-ratio: var(--ratio)`. Ліміт висоти фото тепер у змінній `--photo-max-height` на `.media`: 60dvh, на екранах нижче 600 px — 40dvh. Без розмірів діють попередні правила.
- `npm test`: 77 з 77; `npm run build`: успішно.

### Browser check

- Відкрив `http://localhost:5173` у новій вкладці Chrome. Клік по фото картки 1 відкрив вікно з її фото, підписом «Green foliage with wooden vases home decor piece» і автором Linh Le; фокус на Close. Клік по підпису картки 2 відкрив її дані: «Shallow photography of leaves», Bart Zimny. Опис, що збігається з підписом, не дублюється. Картка ZZ Plant показує назву й окремий опис.
- Закриття, перед кожним способом вікно відкривав знову: кнопка Close — закрилося; Esc — закрилося; клік по темному фону — закрилося. Кліки по фото, заголовку, порожньому місцю в рядку авторства й поруч із фото вікно не закривають.
- Посилання на автора в картці лишається над шаром кліку картки (`elementFromPoint` у центрі посилання повертає саме посилання).
- Картки без обох описів у видачі не було. Перевірив її з підміненою відповіддю `fetch` у тестовому `iframe` (`description` і `altDescription` = `null`): у вікні лише Close, фото, «Botanical photo» й авторство «Test Author» / Unsplash; немає `undefined`, `null` і порожніх елементів.
- Клавіатура: Tab довів до картки 1, навколо всієї картки видно рамку фокусу. Enter відкрив вікно, фокус на Close. Tab: Close → автор → Unsplash → інтерфейс браузера → знову Close; елементи сторінки за вікном фокус не отримують. Esc закрив вікно, фокус повернувся на кнопку картки 1. Space на картці 2 відкрив її дані, Enter на Close закрив, фокус повернувся на кнопку картки 2.
- Двічі скрипт одразу після Esc ще бачив `<dialog>` у DOM. Повторна перевірка одразу після Esc показала 0 вікон і фокус на картці. Гіпотеза: React ще не встиг оновити сторінку; доказів немає.
- Темна тема: фон вікна `#1A1A1A`, заголовок `#F0F0F0`, посилання й Close `#F2C94C`, автор `#B8B2AB`, фон за вікном `rgb(0 0 0 / 0.6)`. Світла тема: фон `#FFFCF5`, заголовок `#173C2A` шрифтом Instrument Serif для назви рослини, посилання `#2F6147`. Поки вікно відкрите, `html` має `overflow: hidden`.
- У `iframe` 320 × 480 знайшов помилку: довгий підпис картки не обрізався до двох рядків, картка ставала високою (кнопка 312 px). Перемістив обрізання з `h2` на `<span>` усередині кнопки; після цього підпис займає 2 рядки (48 px) із трьома крапками.
- 320 × 480, фото з довгим описом: вікно 284 px завширшки, Close видно без прокрутки. Фото 250 × 167 при оригіналі 1080 × 720, не обрізане. Текст прокручується (372 px вмісту в 225 px), прокрутив до кінця — видно обидва посилання авторства. Три кліки всередині вікна його не закрили, Close закрила, фокус повернувся на картку. Горизонтальної прокрутки немає.
- 375 × 667: вікно 339 px завширшки, фото 305 × 203, горизонтальної прокрутки немає.
- Пошук `lavender` + Pink + Flowers, відкрив і закрив вікно: текст у полі, фільтри й 12 підписів не змінилися, запитів `/api/photos` — 4 до й 4 після.
- Консоль: лише повідомлення Vite, помилок немає.

Після `/code-review`:

- Затримане фото: тимчасовий локальний сервер чекав 6 або 25 с і перенаправляв на справжнє фото Unsplash; у сторінці підмінив `fetch`, щоб `urls.regular` ішов через цей сервер. Після перевірки сервер зупинив.
- До виправлення, вікно 1449 × 1070: поки фото вантажилося, воно мало розмір 0×0, кольорового фону не видно, вікно 188 px заввишки з верхнім краєм на 441 px. Після завантаження фото 910 × 607, вікно 795 px, верхній край на 138 px. Проблему підтверджено.
- Після виправлення, 1449 × 1070: до й після завантаження фото 910 × 607 (пропорції 1,5), вікно 795 px, верхній край на 138 px, Close на 147–181 px, фон фото — колір `rgb(12, 38, 38)`. Знімок до завантаження зробився вже після появи фото, тож тут кольоровий фон підтверджують лише виміри.
- Після виправлення, 320 × 480, вертикальне фото 3:4: до й після завантаження рамка фото 144 × 192 (пропорції 0,75), вікно 364 px, верхній край на 58 px, Close на 67–101 px. На знімку до завантаження видно сірий фон `#F3F3F3`, після — фото цілком, без обрізання. Close закрила вікно, фокус повернувся на картку. Горизонтальної прокрутки немає.
- Консоль після перезавантаження, відкриття й закриття вікна: лише повідомлення Vite, помилок немає.
- `npm test`: 77 з 77; `npm run build`: успішно.
- Не перевіряв: фото без `width`/`height` у браузері, інші браузери, справжній телефон, озвучення скринрідером, Vercel.

## Deployment

Продакшн: https://botanika-pi.vercel.app/

Перевірено 2026-12-13 після коміту `ffe8fda` (fix: enable photo API on Vercel):

- На Vercel `GET /api/photos` повернув 200 і список фото.
- У Chrome головна сторінка завантажила галерею з фото, підписами та кредитами.
