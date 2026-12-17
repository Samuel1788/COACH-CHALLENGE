# COACH CHALLENGE – dokumentácia projektu

Webová aplikácia na posudzovanie zákrokov v ľadovom hokeji · **EVERY CALL MATTERS.**

- Časť 1: návrh projektu a základ aplikácie (krok 1 a 2)
- Časť 2: databáza v Supabase, `supabase/schema.sql` (krok 3)
- Časť 3: prihlásenie, registrácia a profil (krok 4)
- Časť 4: feed, YouTube klip, hlasovanie a štatistika (krok 5 a 6)
- Časť 5: admin, pridávanie a úprava klipov, rámček na výšku (krok 7)
- Časť 6: nasadenie na Netlify (krok 8)

---

## Rýchly štart

```bash
npm install        # stiahne knižnice (stačí raz)
npm run dev        # vývojový server → http://localhost:5173
npm run build      # produkčný build do priečinka dist
```

Kľúče k Supabase: skopíruj `.env.example` do `.env.local` a vyplň **Project URL** a **Publishable key** (Supabase → Project Settings → API Keys). Databázu vytvoríš spustením `supabase/schema.sql` (Časť 2, kapitola 16).

---

# Časť 1 · Návrh projektu a základ aplikácie

Krok 1 (štruktúra a rozhodnutia) a krok 2 (Vite + React, Supabase klient, `.env.example`)

## 1. O ČO IDE A KDE SME

**COACH CHALLENGE – EVERY CALL MATTERS** je webová aplikácia na posudzovanie sporných situácií v ľadovom hokeji. Používateľ scrolluje krátke videá podobne ako na TikToku a pri každom rozhodne **FOUL** alebo **NO FOUL**. Správna odpoveď neexistuje, každé video je otvorená anketa. Po hlasovaní používateľ uvidí štatistiky, ako hlasovali fanúšikovia a ako profesionálni rozhodcovia.

Na začiatku bol iba priečinok so zadaním a logom. Cieľ tejto časti: dohodnúť sa na štruktúre a dizajne a vytvoriť **prázdnu, ale funkčnú kostru** aplikácie, ktorá sa dá spustiť, zbuildovať a ktorá už vyzerá tak, ako bude vyzerať hotová aplikácia.

## 2. ROZHODNUTIA Z KROKU 1

Pred písaním kódu sme si odsúhlasili tieto body:

| Otázka | Rozhodnutie | Prečo |
|---|---|---|
| Jazyk | JavaScript (nie TypeScript) | Menej konfigurácie, jednoduchšie čítanie kódu. Pri malej aplikácii je výhoda TypeScriptu malá. |
| Štýly | Obyčajné CSS v jednom súbore | Žiadna ďalšia knižnica, všetky farby na jednom mieste (CSS premenné). |
| Farby | modrá, červená, biela na tmavomodrom pozadí | Podľa loga. Zelená zo zadania bola nahradená, lebo novšia požiadavka má prednosť. |
| Tlačidlá | ostré hrany, žiadne zaoblenie | Požiadavka. Vynútené globálne pravidlom `border-radius: 0`. |
| FOUL / NO FOUL | FOUL = červená, NO FOUL = modrá | Ladí s logom a farby sa dajú ľahko rozlíšiť aj palcom pri rýchlom scrollovaní. |
| Font | Big Shoulders Display + Big Shoulders Text | Vlastný font „Hockey St Louis“ nemáme. Big Shoulders je bezplatný (licencia OFL), úzky a hranatý ako písmo na dresoch. |
| Zmena hlasu | nedá sa zmeniť | Po hlasovaní vidíš, ako hlasovali ostatní. Keby sa hlas dal zmeniť, ľudia by sa len pridávali k väčšine a štatistiky by nemali zmysel. |
| Správna odpoveď | žiadna, ani vysvetlenie | Nikto nevie, čo to naozaj malo byť. Podstatou je štatistika: ako to vidia fanúšikovia a ako rozhodcovia. |
| Logo | `images/Coach Challenge_logo.png` | Má priehľadné pozadie, orezal som okraje a zmenšil ho do `public/logo.png`. |
| Fanúšik vs. rozhodca | ponechané (možnosť A) | Pri hlasovaní je to pre všetkých rovnaké. Rozdiel je len v štatistikách po hlasovaní: zvlášť Fans a zvlášť Referees. |
| Bez databázy | okienko „Database not connected“ v strede | Vidí ho každý, ale bez technických slov. Návod s kľúčmi sa ukáže iba vývojárovi pri `npm run dev`. |
| Okienko | jeden spoločný komponent `Popup` | Rovnaké okienko neskôr ukáže aj výsledok a percentá po hlasovaní. |
| Horný bar | celý modrý: logo, nápis COACH CHALLENGE, ikona účtu | Bez sloganu, bez žiary okolo loga a bez čiar pod barom. |
| Ikona účtu | fanúšik = panáčik, rozhodca = píšťalka, admin = červené „A“ | Hneď vidno, ako si prihlásený. Admina ikona zavedie do správy videí. |
| Zástupné video | iba nápis VIDEO CLIP | Logo v strede bolo zbytočné. |
| Číslo videa a obtiažnosť | žiadne, odstránené | Zbytočné. Príde video, rozhodneš sa, ideš ďalej. Pás nad videom zmizol a video je o to väčšie. Levely nebudú ani v databáze. |
| Umiestnenie | koreň priečinka COACH CHALLENGE | Vedľa priečinka `images`. |

## 3. POJMY, KTORÉ K TOMU POTREBUJEŠ

| Pojem | Vysvetlenie |
|---|---|
| React | Knižnica na tvorbu používateľského rozhrania. Obrazovka sa skladá z malých **komponentov** (funkcií, ktoré vracajú HTML), napr. `TopBar`. |
| Vite | Nástroj, ktorý pri vývoji spúšťa lokálny server (`npm run dev`) a pri nasadení zbalí aplikáciu do priečinka `dist` (`npm run build`). |
| statický build | Výsledok buildu sú len súbory HTML, CSS, JS a obrázky. Netreba vlastný server, stačí ich niekde vystaviť (Netlify, Vercel, …). |
| HashRouter | Adresy podstránok majú tvar `…/#/admin`. Časť za `#` sa na server neposiela, takže hosting nepotrebuje žiadne presmerovania. |
| premenné prostredia | Nastavenia mimo kódu. Vite do aplikácie pustí iba premenné začínajúce na `VITE_`. Lokálne sú v súbore `.env.local`, na Netlify v nastaveniach projektu. |
| anon key | Verejný kľúč Supabase. Smie byť vo frontende, lebo čo s ním ide robiť, určujú pravidlá RLS v databáze. |
| service_role key | Tajný kľúč, ktorý obchádza všetky pravidlá. **Nikdy** nesmie byť v kóde ani v `.env.local` aplikácie. |
| `100dvh` | Výška viditeľnej časti obrazovky. Na mobile sa na rozdiel od `100vh` správne prispôsobí, keď sa skryje alebo zobrazí lišta prehliadača. |
| safe-area | Okraje na iPhone (výrez hore, lišta dole). `env(safe-area-inset-bottom)` zabezpečí, aby tlačidlá neboli pod lištou. |

## 4. ŠTRUKTÚRA PROJEKTU

Takto vyzerá projekt po kroku 2. Priečinok `supabase` je zatiaľ prázdny.

```
COACH CHALLENGE/
├── images/                   pôvodné logo
├── public/
│   ├── logo.png              orezané a zmenšené logo
│   └── favicon.png           ikona v záložke prehliadača
├── src/
│   ├── main.jsx              štart aplikácie, fonty, HashRouter
│   ├── App.jsx               rozloženie a routy (podstránky)
│   ├── lib/supabase.js       pripojenie k Supabase
│   ├── components/
│   │   ├── TopBar.jsx        horný bar s logom
│   │   ├── Popup.jsx         spoločné okienko v strede obrazovky
│   │   └── SetupNotice.jsx   okienko „Database not connected“
│   ├── pages/
│   │   ├── Feed.jsx          náhľad karty s videom (krok 5 ho nahradí)
│   │   └── Placeholder.jsx   dočasná stránka pre login/profil/admin
│   └── styles/global.css     všetky štýly a farby
├── supabase/                 sem príde schema.sql (krok 3)
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── .gitignore
└── README.md                 táto dokumentácia
```

## 5. SÚBORY JEDEN PO DRUHOM

### 5.1 package.json: zoznam knižníc

```json
"dependencies": {
  "@fontsource/big-shoulders-display": "^5.3.1",
  "@fontsource/big-shoulders-text": "^5.3.1",
  "@supabase/supabase-js": "^2.120.1",
  "react": "^19.3.1",
  "react-dom": "^19.3.1",
  "react-router-dom": "^7.18.8"
}
```

**Prečo práve tieto:** React na rozhranie, react-router-dom na podstránky (HashRouter), supabase-js na databázu a prihlásenie a dva balíky s fontom. Fonty sú priamo v aplikácii, takže sa nenačítavajú z Google serverov a fungujú aj pri pomalom pripojení. Nič iné zatiaľ nepotrebujeme.

### 5.2 vite.config.js: relatívne cesty

```js
export default defineConfig({
  plugins: [react()],
  base: './',
});
```

**Prečo `base: './'`:** súbory v `dist` sa odkazujú relatívne. Ten istý build tak funguje na Netlify aj napr. na GitHub Pages v podpriečinku, presne ako žiada zadanie.

### 5.3 index.html: nastavenia pre mobil

```html
<meta name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#050B1F" />
```

`viewport-fit=cover` roztiahne aplikáciu až do výrezu iPhonu a my potom sami odsadíme obsah cez safe-area. `theme-color` zafarbí lištu prehliadača na Androide tmavomodrou.

### 5.4 .env.example a src/lib/supabase.js: pripojenie k databáze

**.env.example**

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

**src/lib/supabase.js**

```js
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;
```

**Prečo `null` namiesto chyby:** kým nemáš Supabase projekt, aplikácia by inak pri štarte spadla a videl by si bielu obrazovku. Takto sa spustí a komponent `SetupNotice` ukáže okienko „Database not connected“. `persistSession` znamená, že používateľ zostane prihlásený aj po zatvorení prehliadača.

> **Častá chyba (v porozumení):** kľúče **nemá** každý používateľ. Nastavuješ ich **raz ty**, ako majiteľ aplikácie: lokálne v `.env.local` a na Netlify v nastaveniach projektu. Pri builde sa „zapečú“ do aplikácie a každý návštevník sa cez ne automaticky pripojí k databáze. Bežný používateľ o nich nevie a len sa zaregistruje e-mailom a heslom.

> **Dobré vedieť:** `.env.local` je v `.gitignore`, takže sa tvoje kľúče nedostanú na GitHub. Na GitHub ide iba `.env.example` s vymyslenými hodnotami.

### 5.5 Popup.jsx a SetupNotice.jsx: okienko v strede

```jsx
// Popup.jsx – spoločné okienko, tone = 'red' | 'blue'
export default function Popup({ title, tone = 'red', onClose, children }) {
  return (
    <div className="popup-backdrop" onClick={onClose}>
      <div className={`popup popup-${tone}`} role="dialog" onClick={(e) => e.stopPropagation()}>
        {title && <h2 className="popup-title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
```

```jsx
// SetupNotice.jsx
<Popup title="Database not connected" onClose={close}>
  <p className="popup-text">Voting is not available right now. Please try again later.</p>
  {import.meta.env.DEV && (
    <p className="popup-hint">Dev: copy .env.example to .env.local and fill in the Supabase keys.</p>
  )}
  <button className="btn btn-blue" onClick={close}>OK</button>
</Popup>
```

| | prvá verzia | teraz |
|---|---|---|
| vzhľad | červený pás cez celú šírku pod barom | okienko s farebným okrajom v strede obrazovky, pozadie stmavne |
| rozloženie | pás posunul feed nižšie | `position: absolute`, pláva nad obsahom, nič sa neposúva |
| text | technický návod o kľúčoch | bežný používateľ: „Voting is not available right now“; návod iba pri `npm run dev` |
| zavretie | nedalo sa | tlačidlo OK alebo klik na stmavnuté pozadie |
| použitie | iba toto upozornenie | `Popup` je spoločný, v kroku 6 v ňom bude výsledok a percentá |

**Prečo `import.meta.env.DEV`:** Vite ho nastaví na `true` iba pri `npm run dev`. V produkčnom builde (Netlify) je `false`, takže riadok s návodom sa návštevníkom nikdy nezobrazí.

**Prečo `position: absolute`:** prvok mimo bežného toku stránky nezaberá miesto, takže video a tlačidlá zostanú presne tam, kde sú. Kotvou je `.app` (`position: relative`). Stmavnuté pozadie (`.popup-backdrop`) prekryje celú aplikáciu a cez `display: grid; place-items: center` dá okienko do stredu.

**Prečo `e.stopPropagation()`:** klik na pozadie okienko zavrie. Bez tohto riadku by sa klik vo vnútri okienka „prebublal“ až na pozadie a okienko by sa zavrelo pri každom kliknutí.

### 5.6 src/main.jsx: štart aplikácie

```jsx
import '@fontsource/big-shoulders-display/700';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/big-shoulders-text/500';
import '@fontsource/big-shoulders-text/700';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
```

Načítajú sa len hrúbky písma, ktoré naozaj používame (700 a 900 na nadpisy a tlačidlá, 500 a 700 na bežný text). Celá aplikácia je zabalená v `HashRouter`.

> **Chyba, na ktorú sme narazili:** Prvá verzia mala `import '@fontsource/big-shoulders-display/700.css'` a `npm run build` hlásil *Rolldown failed to resolve import*. Dôvod: balík fontu v `package.json` sám pridáva príponu (`"./*": "./*.css"`), takže hľadal súbor `700.css.css`. Riešením je importovať bez prípony: `.../700`.
> **Ponaučenie:** keď import zlyhá, hoci súbor v `node_modules` existuje, pozri sa do `package.json` balíka na pole `exports`.

### 5.7 App.jsx, TopBar.jsx, Placeholder.jsx: rozloženie

```jsx
<div className="app">
  <TopBar />
  <SetupNotice />
  <main className="app-main">
    <Routes>
      <Route path="/" element={<Feed />} />
      <Route path="/login" element={<Placeholder title="Sign in" />} />
      <Route path="/profile" element={<Placeholder title="Profile" />} />
      <Route path="/admin" element={<Placeholder title="Admin" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </main>
</div>
```

| Adresa | Stránka | Kedy bude hotová |
|---|---|---|
| `#/` | feed videí (zatiaľ náhľad dizajnu) | krok 5 a 6 |
| `#/login` | prihlásenie a registrácia | krok 4 |
| `#/profile` | profil, typ účtu, počet hlasov | krok 4 |
| `#/admin` | správa videí | krok 7 |
| iná adresa | presmeruje na feed | hotové |

Horný bar (`TopBar`) je celý modrý a vysoký iba 56 px: logo, nápis COACH CHALLENGE a vpravo ikona účtu. Všetko ostatné miesto dostane video.

```jsx
<TopBar role="fan" />      // panáčik → profil
<TopBar role="referee" />  // píšťalka → profil
<TopBar role="admin" />    // červené „A“ → správa videí
```

| Kto | Ikona | Kam vedie |
|---|---|---|
| neprihlásený / fanúšik | panáčik | `#/profile` |
| rozhodca | píšťalka | `#/profile` |
| admin | červený štvorec s písmenom A | `#/admin` |

Rolu zatiaľ nikto neposiela, takže sa ukazuje panáčik. V kroku 4 sa `role` naplní z profilu prihláseného používateľa.

## 6. DIZAJN

Všetky farby sú v `src/styles/global.css` ako CSS premenné. Keď budeš chcieť odtieň zmeniť, stačí to urobiť na jednom mieste.

| Premenná | Hodnota | Použitie |
|---|---|---|
| `--navy-950` | `#050B1F` | pozadie aplikácie |
| `--navy-800` | `#11204D` | tlačidlá ovládania, polia formulárov |
| `--blue` | `#1E4FD8` | horný bar, NO FOUL, hlavné tlačidlá |
| `--red` | `#E01E2B` | FOUL, okraj okienka, ikona admina |
| `--white` | `#F4F7FF` | text |
| `--silver` | `#A9B4CC` | vedľajší text (ako striebro v logu) |

Rozloženie obrazovky feedu, zhora nadol:

| Časť | Výška | Poznámka |
|---|---|---|
| horný bar | 56 px + výrez iPhonu | logo a profil |
| video | **všetok zvyšok** | `flex: 1`, na iPhone 13 asi 70 % výšky |
| ovládanie | 40 px | PLAY, 0.5×, 0.25× |
| FOUL / NO FOUL | 64 px + spodná lišta | veľké, na dosah palca |

Celá aplikácia má výšku presne `100dvh` a nič sa v nej neposúva. Na počítači je to stĺpec široký max. 480 px v strede obrazovky.

## 7. AKO SI TO OVERÍŠ

1. Otvor terminál v priečinku **COACH CHALLENGE** (vo VS Code: Terminal → New Terminal).
2. `npm install`: stiahne knižnice do `node_modules` (stačí raz).
3. `npm run dev`: spustí vývojový server. Otvor adresu, ktorú vypíše (zvyčajne `http://localhost:5173`).
4. V prehliadači stlač F12 → ikona mobilu (Toggle device toolbar) a vyber napr. iPhone 12 Pro.
5. V strede vyskočí okienko **DATABASE NOT CONNECTED** a pozadie stmavne. Pri `npm run dev` je v ňom aj riadok „Dev: …“, v produkčnom builde nie. Video a tlačidlá sa nesmú posunúť. Tlačidlom OK ho zavrieš.
6. Klikni na ikonu profilu vpravo hore: otvorí sa stránka PROFILE s tlačidlom BACK TO FEED.
7. `npm run build`: musí skončiť riadkom „✓ built in …“ a vytvoriť priečinok `dist`.

## 8. ČO MÁŠ SPRAVIŤ TY

| Úloha | Kedy | Poznámka |
|---|---|---|
| Skontrolovať dizajn (bod 7) | teraz | Ak chceš iný odtieň alebo veľkosť, povedz to teraz, neskôr to bude prácnejšie. |
| Vytvoriť účet na supabase.com | pred krokom 3 | Prihlásenie cez GitHub je najrýchlejšie. Projekt zatiaľ nevytváraj, návod príde so `schema.sql`. |
| Účet na GitHub a Netlify | až pri nasadení | Postup pribudne v tomto README (krok 8). |

## 9. ČO PRÍDE ĎALEJ: KROK 3, DATABÁZA

Súbor `supabase/schema.sql`, ktorý spustíš v Supabase SQL Editore:

| Tabuľka / funkcia | Na čo |
|---|---|
| `profiles` | meno, typ účtu (fan / referee / …), `is_admin` |
| `videos` | YouTube ID, začiatok a koniec klipu, názov (len pre admina), stav |
| `votes` | hlasy, jeden používateľ = jeden hlas na video |
| SQL funkcie | výsledok a štatistiky vrátia až po hlasovaní |
| RLS politiky | kto smie čo čítať a meniť |
| trigger | po registrácii automaticky vytvorí profil |

## 10. OTÁZKY NA KONTROLU POROZUMENIA

**1. Prečo používame HashRouter, a nie obyčajný BrowserRouter?**
*Odpoveď:* Pri BrowserRouter by adresa `/admin` išla na server, ktorý taký súbor nemá, a vrátil by chybu 404. Netlify by potreboval presmerovanie (`_redirects` alebo `netlify.toml`), čo zadanie zakazuje. Pri HashRouter sa časť za `#` na server neposiela.

**2. Musí mať každý používateľ svoje kľúče?**
*Odpoveď:* Nie. Kľúče nastaví raz majiteľ aplikácie (lokálne `.env.local`, na Netlify v nastaveniach). Sú súčasťou buildu a každý návštevník sa cez ne pripojí automaticky. Používateľ sa len zaregistruje e-mailom a heslom.

**3. Smie byť anon key vo frontende? A service_role key?**
*Odpoveď:* Anon key áno. Je verejný a čo s ním ide robiť, obmedzujú pravidlá RLS v databáze. Service_role key nie, lebo obchádza všetky pravidlá a ktokoľvek by s ním mohol napr. čítať cudzie hlasy alebo zmazať videá.

**4. Prečo `100dvh`, a nie `100vh`?**
*Odpoveď:* Na mobile `100vh` počíta aj s plochou pod lištou prehliadača, takže spodok stránky (tlačidlá FOUL / NO FOUL) by bol schovaný. `100dvh` je vždy výška, ktorú naozaj vidíš.

**5. Čo sa stane, keď spustíš aplikáciu bez súboru `.env.local`?**
*Odpoveď:* Spustí sa, `supabase` bude `null` a v strede vyskočí okienko „Database not connected“. Prihlásenie a hlasovanie zatiaľ nebudú fungovať.

**6. Prečo okienko so správou neposunie video nižšie?**
*Odpoveď:* Má `position: absolute`, takže je mimo bežného toku stránky a nezaberá miesto. Pláva nad obsahom.

**7. Prečo nad videom nie je číslo ani obtiažnosť?**
*Odpoveď:* Používateľovi nič nehovoria a len berú miesto videu. Feed má fungovať ako TikTok: video, rozhodnutie, ďalšie video.

**8. Prečo sa import fontu písal bez `.css`?**
*Odpoveď:* Balík má v `exports` pravidlo, ktoré príponu `.css` pridá sám. S príponou by hľadal `700.css.css` a build by zlyhal.

---

# Časť 2 · Databáza v Supabase

Krok 3: `supabase/schema.sql`, tabuľky, bezpečnostné pravidlá (RLS), funkcie na hlasovanie a štatistiky

> **Zmena počas kroku:** prvá verzia mala aj tabuľku `video_answers` so správnou odpoveďou a vysvetlením od admina. Dohodli sme sa, že **správna odpoveď nebude**: nikto nevie, čo to naozaj malo byť. Každé video je anketa a podstatou je štatistika. Skript tabuľku `video_answers` zmaže, ak by existovala zo staršej verzie.

## 11. KDE SME A ČO CHCEME DOSIAHNUŤ

Aplikácia z Časti 1 vyzerá hotovo, ale nemá kam ukladať videá ani hlasy. Supabase projekt je vytvorený a pripojený (`.env.local`), no databáza v ňom je prázdna.

V tomto kroku vznikne celá databáza jedným súborom `supabase/schema.sql`. Najdôležitejšia je **bezpečnosť**: aplikácia beží v prehliadači a ktokoľvek si môže otvoriť nástroje pre vývojárov (F12) a posielať do databázy vlastné požiadavky s tým istým publishable kľúčom. Preto nestačí tlačidlá skryť. Čo kto smie, musí strážiť **samotná databáza**.

| Čo musí platiť | Ako to databáza zabezpečí |
|---|---|
| Pred hlasovaním nikto nevidí štatistiku (aby ho neovplyvnila) | percentá vráti funkcia iba tomu, kto už hlasoval |
| Hlasovať smie iba prihlásený | funkcia `cast_vote` odmietne požiadavku bez prihlásenia |
| Jeden používateľ = jeden hlas, hlas sa nedá zmeniť | `UNIQUE (video_id, user_id)` + žiadne právo na úpravu ani mazanie |
| Hlasy iných ľudí nie sú verejné | používateľ číta len svoje hlasy, štatistiky dostane iba ako súčty |
| Videá pridáva a mení iba admin | RLS politiky kontrolujú `is_admin` |
| Admina si nikto nenastaví sám | používateľ smie meniť iba stĺpce `display_name` a `viewer_type` |

## 12. POJMY, KTORÉ K TOMU POTREBUJEŠ

| Pojem | Vysvetlenie |
|---|---|
| tabuľka | Ako hárok v Exceli: stĺpce sú pevne dané (napr. `title`, `status`), každý riadok je jeden záznam (jedno video). |
| `uuid` | Dlhý náhodný identifikátor, napr. `3f2b…`. Nedá sa uhádnuť, takže sa podľa neho nedá „prechádzať“ videami po poradí. |
| primárny kľúč (`primary key`) | Stĺpec, ktorý jednoznačne určuje riadok (napr. `id`). |
| cudzí kľúč (`references`) | Odkaz na riadok v inej tabuľke. `on delete cascade` znamená: keď sa zmaže video, zmažú sa aj jeho hlasy. |
| `check` | Pravidlo pre hodnotu, napr. `end_seconds > start_seconds` alebo `decision in ('foul','no_foul')`. Zlú hodnotu databáza neuloží. |
| RLS (Row Level Security) | Pravidlá **ktoré riadky** smie používateľ vidieť alebo meniť. Bez pravidla nevidí nič. |
| politika (`policy`) | Jedno RLS pravidlo, napr. „videá so stavom published smie čítať každý“. |
| `GRANT` | Právo na tabuľku alebo stĺpec ako celok (čítať, vkladať, meniť). RLS potom rozhoduje o jednotlivých riadkoch. Treba oboje. |
| `anon` / `authenticated` | Dve roly v Supabase: neprihlásený návštevník a prihlásený používateľ. |
| `auth.uid()` | Funkcia, ktorá vráti `id` práve prihláseného používateľa (alebo `NULL`). |
| `security definer` | Funkcia beží s právami svojho autora, nie volajúceho. Vďaka tomu môže spočítať hlasy všetkých ľudí, ale **iba za podmienok, ktoré má napísané v sebe** (napr. že volajúci už hlasoval). |
| trigger | Kód, ktorý sa spustí automaticky pri udalosti, napr. po registrácii nového používateľa. |
| RPC | Volanie SQL funkcie z aplikácie: `supabase.rpc('cast_vote', {...})`. |

## 13. TABUĽKY

```
viewer_types ──┐
               ├── profiles  (1 riadok na používateľa)
auth.users ────┤
               └── votes ──── videos
```

### 13.1 viewer_types: typy účtov (rozšíriteľný zoznam)

| Stĺpec | Význam |
|---|---|
| `code` | `fan`, `referee` (neskôr napr. `amateur_referee`) |
| `label` | text vo formulári: *Hockey Fan*, *Pro Referee* |
| `stats_group` | do ktorého pruhu v štatistikách patrí: `fans` alebo `referees` |
| `selectable` | či si ho používateľ smie vybrať |

**Prečo tabuľka a nie pevný zoznam v kóde:** keď neskôr pridáme *Amateur Referee* alebo *Player / Coach*, stačí jeden nový riadok. Kód aplikácie ani štatistiky sa meniť nemusia, lebo `stats_group` povie, kam sa nový typ započíta.

### 13.2 profiles: profil používateľa

| Stĺpec | Význam |
|---|---|
| `id` | rovnaké ako `auth.users.id` (účet v Supabase Auth) |
| `display_name` | meno; ak ho nezadá, použije sa časť e-mailu pred `@` |
| `viewer_type` | `fan` alebo `referee`, dá sa zmeniť v profile |
| `is_admin` | `false`; **nastavuje sa iba ručne** v Supabase (kapitola 15) |

### 13.3 videos: verejná časť videa

| Stĺpec | Význam |
|---|---|
| `title` | názov pre admina (v appke sa nezobrazuje) |
| `source` | `youtube` (teraz) alebo `upload` (neskôr vlastné videá) |
| `youtube_id` | 11 znakov, napr. `dQw4w9WgXcQ`; `check` overí formát |
| `storage_path` | pre budúce nahrané videá, teraz prázdne |
| `start_seconds`, `end_seconds` | úsek klipu, napr. 12.50 až 19.00; `check`: koniec > začiatok |
| `status` | `draft` (skryté) alebo `published` (vo feede) |

Nie je tu žiadne číslo videa, obtiažnosť ani správna odpoveď (rozhodnutia z Časti 1 a 2).

### 13.4 votes: hlasy

| Stĺpec | Význam |
|---|---|
| `video_id`, `user_id` | kto hlasoval o ktorom videu; `UNIQUE` = len raz |
| `decision` | `foul` / `no_foul` |
| `viewer_type_at_vote` | typ účtu **v čase hlasovania** |

**Prečo `viewer_type_at_vote`:** keď si fanúšik neskôr zmení typ na rozhodcu, jeho staré hlasy zostanú medzi fanúšikmi. Štatistiky sa tak spätne nemenia. Hodnotu dopĺňa databáza sama z profilu, aplikácia ju poslať nemôže (inak by sa každý mohol vydávať za rozhodcu).

## 14. FUNKCIE: JEDINÁ CESTA K ŠTATISTIKÁM

| Funkcia | Kto smie | Čo robí |
|---|---|---|
| `cast_vote(video, decision)` | prihlásený | uloží hlas a hneď vráti štatistiku |
| `get_vote_result(video)` | prihlásený | štatistika videa, ale **iba ak už hlasoval**, inak `NULL` |
| `my_stats()` | prihlásený | počet odhlasovaných videí (profil) |
| `admin_video_stats()` | admin | počet hlasov pri každom videu (zoznam v admine) |
| `is_admin()` | všetci | pomocná funkcia pre RLS politiky |
| `handle_new_user()` | trigger | po registrácii vytvorí profil |

### 14.1 cast_vote: hlasovanie

```sql
if v_uid is null then raise exception 'You must be signed in to vote.'; end if;
if p_decision not in ('foul', 'no_foul') then raise exception ...; end if;
if not exists (select 1 from public.videos where id = p_video_id and status = 'published') then ...

select p.viewer_type into v_type from public.profiles p where p.id = v_uid;

insert into public.votes (video_id, user_id, decision, viewer_type_at_vote)
values (p_video_id, v_uid, p_decision, v_type)
on conflict (video_id, user_id) do nothing;

return public.get_vote_result(p_video_id);
```

**Prečo `on conflict do nothing`:** keď niekto klikne dvakrát rýchlo za sebou alebo stratí signál a klikne znova, druhý hlas sa ticho ignoruje a vráti sa výsledok prvého. Prvý hlas sa nikdy neprepíše.

**Prečo hlas aj štatistika naraz:** po kliknutí na FOUL / NO FOUL stačí jedna požiadavka a okienko so štatistikou sa môže hneď ukázať.

### 14.2 get_vote_result: štatistika po hlasovaní

```json
{
  "my_decision": "foul",
  "my_group": "fans",
  "overall": { "total": 120, "foul": 70, "no_foul": 50 },
  "groups": [
    { "group": "fans",     "total": 100, "foul": 65, "no_foul": 35 },
    { "group": "referees", "total": 20,  "foul": 5,  "no_foul": 15 }
  ]
}
```

Databáza vráti iba **počty**, percentá si dopočíta aplikácia (napr. 65 / 100 = 65 % fanúšikov dalo FOUL). V okienku po hlasovaní bude: celkovo 58 % FOUL / 42 % NO FOUL (120 hlasov), vedľa seba Fans 65 % / 35 % a Referees 25 % / 75 %, a zvýraznené, čo si dal ty. Skupina sa zobrazí aj vtedy, keď v nej ešte nikto nehlasoval (`total: 0`).

> **Častá chyba:** dať tejto funkcii označenie `stable`. Postgres potom môže funkciu vyhodnotiť so „starým pohľadom“ na dáta. Keby ju `cast_vote` zavolal hneď po vložení hlasu, nemusela by nový hlas vidieť a vrátila by `NULL`. Preto je `volatile`.

## 15. RLS POLITIKY A PRÁVA

| Tabuľka | neprihlásený (`anon`) | prihlásený (`authenticated`) | admin |
|---|---|---|---|
| `viewer_types` | čítať | čítať | čítať |
| `profiles` | nič | čítať a meniť **svoj** (iba meno a typ) | čítať všetky |
| `videos` | čítať `published` | čítať `published` | všetko |
| `votes` | nič | čítať **svoje** | čítať svoje |

Ukážka politiky:

```sql
create policy "videos: read published" on public.videos
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());
```

A práva na stĺpce, vďaka ktorým si nikto nenastaví admina:

```sql
grant select on public.profiles to authenticated;
grant update (display_name, viewer_type) on public.profiles to authenticated;
```

**Prečo explicitné `GRANT`:** pri vytváraní projektu sme nechali vypnuté *Grant API access to new tables automatically*. Nové tabuľky sú preto pre aplikáciu zamknuté, kým im práva nedáme sami. Dávame len tie, ktoré treba.

> **Dobré vedieť:** Skript sa dá spustiť **opakovane**. Používa `create table if not exists`, `create or replace function` a `drop policy if exists`, takže pri ďalšom spustení nič nezmaže ani nezdvojí. Hodí sa to, keď schému neskôr rozšírime.

## 16. AKO SPUSTIŤ SCHEMA.SQL

1. Otvor [supabase.com/dashboard](https://supabase.com/dashboard) a svoj projekt **coach-challenge**.
2. Vľavo klikni na **SQL Editor** (ikona `>_`).
3. Klikni na **+ New query** (alebo *Create a new snippet*).
4. Vo VS Code otvor `supabase/schema.sql`, stlač **Ctrl+A** a **Ctrl+C**.
5. V SQL Editore klikni do prázdneho poľa a stlač **Ctrl+V**.
6. Vpravo dole klikni na **Run** (alebo Ctrl+Enter).
7. Supabase sa môže opýtať *„This query has destructive operations“*. To kvôli riadkom `drop policy if exists` a `drop trigger if exists`, ktoré iba zabezpečujú opakované spustenie. Potvrď **Run this query**.
8. Dole má byť **Success. No rows returned**.
9. Kontrola: vľavo **Table Editor**. Musíš vidieť 4 tabuľky: `profiles`, `videos`, `viewer_types`, `votes`. V `viewer_types` sú 2 riadky (fan, referee).

### 16.1 Výsledok: schéma nasadená a otestovaná

Schému som spustil priamo cez pripojenie k databáze (projekt beží v regióne **eu-west-1, Írsko**). Potom som v jednej transakcii vytvoril testovacích používateľov (fanúšik, rozhodca, admin) a testovacie videá, vyskúšal pravidlá a transakciu **zrušil (rollback)**. V databáze preto nezostali žiadne testovacie dáta.

| Test | Výsledok |
|---|---|
| po registrácii vznikne profil, neplatný typ účtu → `fan` | ✔ |
| `end_seconds > start_seconds`, formát YouTube ID | ✔ zlé hodnoty odmietnuté |
| neprihlásený: vidí len published videá a typy účtov | ✔ |
| neprihlásený: nečíta hlasy ani profily, nehlasuje | ✔ *permission denied* |
| fanúšik: pred hlasovaním štatistika `NULL` | ✔ |
| fanúšik: hlas vráti štatistiku, druhý hlas sa ignoruje | ✔ |
| fanúšik: nemôže vložiť, zmeniť ani zmazať hlas priamo | ✔ *permission denied* |
| fanúšik: nemôže si nastaviť `is_admin` ani neplatný typ | ✔ |
| fanúšik: nepridá ani nezmení video, nevidí štatistiky admina | ✔ |
| fanúšik + rozhodca: skupiny Fans 1× FOUL, Referees 1× NO FOUL | ✔ |
| zmena typu účtu nepresunie starý hlas do inej skupiny | ✔ |
| admin: vidí drafty, pridá, zverejní, zmaže video, vidí počty hlasov | ✔ |
| skript spustený druhýkrát bez chyby | ✔ |
| verejné API s publishable kľúčom: `votes` a `cast_vote` zamknuté | ✔ `42501` |

**Spolu 41 / 41 testov prešlo.**

## 17. NASTAVENIE ADMINA

Admin sa v aplikácii vybrať nedá. Nastavíš ho ručne raz:

1. **Vytvor si účet.** Kým nie je hotová registrácia v aplikácii (krok 4), urob to v Supabase: **Authentication → Users → Add user → Create new user**, vyplň e-mail a heslo a nechaj zaškrtnuté **Auto Confirm User**.
2. Trigger ti automaticky vytvorí riadok v `profiles` (overíš v **Table Editor → profiles**).
3. **Nastav admina** jednou z dvoch možností:
   - **Table Editor → profiles**, v riadku so svojím účtom dvakrát klikni na `is_admin`, zmeň na **TRUE** a ulož.
   - alebo v **SQL Editore**:
     ```sql
     update public.profiles
        set is_admin = true
      where id = (select id from auth.users where email = 'tvoj@email.sk');
     ```
4. Po prihlásení v aplikácii (krok 4) uvidíš hore červenú ikonu **A**.

### 17.1 Stav: admin vytvorený

Admin účet **admin@gmail.com** je vytvorený priamo v databáze (s potvrdeným e-mailom) a má `is_admin = true`. Prihlásenie cez API je overené. Heslo nie je v tomto súbore, lebo README pôjde na GitHub.

> **Častá chyba:** nechať jednoduché testovacie heslo admina aj po zverejnení aplikácie. Adresa aj heslo sa dajú uhádnuť a ktokoľvek by mohol mazať videá. **Pred nasadením na Netlify heslo zmeň** (Supabase → Authentication → Users → … → Reset password, alebo cez SQL).

## 18. ČO MÁŠ SPRAVIŤ TY

| Úloha | Kapitola |
|---|---|
| ~~Spustiť `schema.sql` v SQL Editore~~ hotové (16.1) | 16 |
| ~~Skontrolovať tabuľky~~ hotové (16.1) | 16, bod 9 |
| ~~Overiť pravidlá~~ hotové (16.1) | |
| Nastaviť sa ako admin: zaregistruješ sa v aplikácii (krok 4) a `is_admin` sa prepne cez SQL | 17 |

## 19. ČO PRÍDE ĎALEJ: KROK 4, PRIHLÁSENIE

Obrazovka **Sign in / Sign up** (e-mail + heslo, pri registrácii výber *Fan* alebo *Referee* z tabuľky `viewer_types`), profil so zmenou typu a počtom hlasov (`my_stats`) a napojenie ikony v hornom bare (panáčik / píšťalka / červené A).

## 20. OTÁZKY NA KONTROLU POROZUMENIA

**1. Prečo si používateľ nemôže prečítať tabuľku `votes` a spočítať hlasy sám?**
*Odpoveď:* Videl by tak, ako hlasovali konkrétni ľudia, a štatistiku aj pred vlastným hlasovaním. RLS mu dovolí čítať iba vlastné hlasy.

**2. Ako sa teda dostane k štatistike?**
*Odpoveď:* Iba cez funkciu `get_vote_result` (alebo `cast_vote`). Je `security definer`, takže hlasy všetkých spočítať môže, ale najprv overí, že volajúci už o videu hlasoval. Inak vráti `NULL`. A vráti len súčty, nie mená.

**3. Prečo nestačí skryť tlačidlá admina vo frontende?**
*Odpoveď:* Publishable kľúč je verejný a požiadavky do databázy sa dajú posielať aj mimo aplikácie. Ochranu musí robiť databáza (RLS + GRANT), frontend je len pohodlie.

**4. Čo sa stane, keď si používateľ skúsi cez API nastaviť `is_admin = true`?**
*Odpoveď:* Databáza to odmietne (*permission denied*), lebo `authenticated` má právo meniť iba stĺpce `display_name` a `viewer_type`.

**5. Prečo sa ukladá `viewer_type_at_vote` a nie iba `user_id`?**
*Odpoveď:* Aby sa štatistiky spätne nemenili, keď si niekto zmení typ účtu, a aby si typ v hlase nemohol podvrhnúť (dopĺňa ho databáza z profilu).

**6. Čo vráti `cast_vote`, keď kliknem na FOUL druhýkrát?**
*Odpoveď:* Ten istý výsledok ako prvýkrát. `on conflict do nothing` druhý hlas ignoruje, takže prvý zostáva.

**7. Prečo sa dá skript spustiť viackrát bez chyby?**
*Odpoveď:* Každý príkaz je napísaný tak, aby existujúce veci preskočil alebo nahradil (`if not exists`, `or replace`, `drop … if exists`).

---

# Časť 3 · Prihlásenie, registrácia a profil

Krok 4: obrazovka Sign in / Create account, výber Fan / Referee, profil, ikona účtu v hornom bare

## 21. KDE SME A ČO CHCEME DOSIAHNUŤ

Databáza z Časti 2 vie, kto je fanúšik a kto rozhodca, ale aplikácia zatiaľ nevie nikoho prihlásiť. Hlasovať smie iba prihlásený používateľ, preto tento krok pridáva:

| Čo | Kde |
|---|---|
| prihlásenie a registrácia e-mailom a heslom, pri registrácii výber typu účtu | `#/login` |
| profil: meno, zmena typu, počet hlasov, odhlásenie | `#/profile` |
| ikona v hornom bare podľa toho, kto je prihlásený | `TopBar` |
| informácia o prihlásenom používateľovi pre celú aplikáciu | `AuthContext` |

## 22. POJMY, KTORÉ K TOMU POTREBUJEŠ

| Pojem | Vysvetlenie |
|---|---|
| session | „Preukaz“ prihláseného používateľa. Supabase ho uloží do prehliadača, takže po zatvorení a otvorení stránky zostaneš prihlásený. |
| `signUp` / `signInWithPassword` | Funkcie Supabase Auth na registráciu a prihlásenie. |
| user metadata | Údaje, ktoré aplikácia pošle pri registrácii (`display_name`, `viewer_type`). Prečíta ich trigger `handle_new_user` a vytvorí z nich profil. |
| Context (React) | Spôsob, ako sprístupniť údaje všetkým komponentom naraz bez posielania cez každý komponent. Tu: kto je prihlásený a jeho profil. |
| hook | Funkcia, ktorá začína na `use…` (napr. `useAuth()`, `useState()`). Komponent cez ňu číta alebo si pamätá údaje. |
| Confirm email | Nastavenie Supabase: po registrácii príde e-mail s odkazom a až po kliknutí sa dá prihlásiť. |

## 23. NOVÉ SÚBORY

```
src/
├── lib/
│   ├── AuthContext.jsx     kto je prihlásený + jeho profil (useAuth)
│   └── viewerTypes.js      zoznam typov účtov z tabuľky viewer_types
├── components/
│   ├── icons.jsx           ikony panáčik a píšťalka (zdieľané)
│   └── TypePicker.jsx      dve dlaždice: Hockey Fan, Pro Referee
└── pages/
    ├── Login.jsx           Sign in / Create account
    └── Profile.jsx         profil
```

### 23.1 AuthContext.jsx: kto je prihlásený

```jsx
// 1) session uložená v prehliadači z minulej návštevy
supabase.auth.getSession().then(async ({ data }) => {
  setSession(data.session);
  await loadProfile(data.session?.user.id);
  setLoading(false);
});

// 2) prihlásenie / odhlásenie počas behu aplikácie
supabase.auth.onAuthStateChange((_event, newSession) => {
  setSession(newSession);
  setTimeout(() => loadProfile(newSession?.user.id), 0);
});
```

Každý komponent potom zavolá `const { user, profile, isAdmin } = useAuth();`.

**Prečo `setTimeout` v `onAuthStateChange`:** Supabase odporúča vo vnútri tejto funkcie nečakať (`await`) na ďalšie požiadavky do databázy, inak sa prihlásenie môže zaseknúť. `setTimeout(…, 0)` načíta profil hneď potom, mimo nej.

### 23.2 Login.jsx: registrácia

```jsx
await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { display_name: name.trim(), viewer_type: viewerType },
    emailRedirectTo: window.location.origin + window.location.pathname,
  },
});
```

**Prečo `data`:** to sú user metadata. Trigger `handle_new_user` z Časti 2 si z nich vezme meno a typ účtu a vytvorí profil. Ak by niekto poslal neexistujúci typ (napr. cez F12), trigger ho zmení na `fan`.

Chybové hlášky Supabase sa prekladajú na krátke a zrozumiteľné:

| Supabase | Aplikácia |
|---|---|
| *Invalid login credentials* | Wrong e-mail or password. |
| *User already registered* | This e-mail already has an account. Sign in instead. |
| *Email not confirmed* | Please confirm your e-mail first (check your inbox). |
| *rate limit* | Too many attempts. Please wait a minute and try again. |

Ak je v Supabase zapnuté **Confirm email**, registrácia nevráti session a aplikácia ukáže okienko **Check your e-mail** (rovnaký `Popup` ako v Časti 1).

### 23.3 Profile.jsx: profil

| Časť | Čo robí |
|---|---|
| číslo vpravo hore | počet odhlasovaných videí (`my_stats`) |
| dlaždice Fan / Referee | zmena typu účtu; poznámka: *ovplyvní iba budúce hlasy* |
| Name | meno |
| Save | aktívne iba keď niečo zmeníš |
| Admin | červené tlačidlo, iba pre admina |
| Password | okienko na zmenu hesla (nové heslo 2×), `supabase.auth.updateUser({ password })` |
| Sign out | odhlásenie |

Neprihláseného `#/profile` presmeruje na `#/login`.

### 23.4 TopBar.jsx: ikona účtu

| Kto | Ikona | Kam vedie |
|---|---|---|
| neprihlásený | panáčik | `#/login` |
| fanúšik | panáčik | `#/profile` |
| rozhodca | píšťalka | `#/profile` |
| admin | červené **A** | `#/admin` (odtiaľ tlačidlo Profile) |

Či je typ „rozhodcovský“, sa určuje podľa `stats_group` v tabuľke `viewer_types`. Keď neskôr pribudne *Amateur Referee* so skupinou `referees`, automaticky dostane píšťalku.

> **Dobré vedieť:** Zoznam typov účtov sa načítava z databázy (`useViewerTypes`). Nový typ stačí pridať do tabuľky `viewer_types` a hneď sa objaví v registrácii aj v profile, bez zmeny kódu.

## 24. NASTAVENIE V SUPABASE: VYPNÚŤ „CONFIRM EMAIL“

Supabase má po vytvorení projektu zapnuté potvrdzovanie e-mailu (overené: `mailer_autoconfirm: false`). Zabudovaný e-mailový server Supabase je však len na skúšanie: posiela iba pár e-mailov za hodinu a **iba adresám členov tímu projektu**. Bežný používateľ by potvrdzovací e-mail nedostal a nemohol by sa prihlásiť.

1. Supabase → vľavo **Authentication**.
2. **Sign In / Providers** (v starších verziách *Providers*) → **Email**.
3. Vypni **Confirm email** a klikni na **Save**.

> **Častá chyba:** nechať Confirm email zapnuté bez vlastného SMTP servera. Registrácia „prejde“, ale e-mail nepríde a používateľ sa nikdy neprihlási. Keď bude aplikácia verejná, dá sa neskôr pripojiť vlastný e-mailový server (napr. Resend, Brevo) a potvrdzovanie znova zapnúť.

## 25. AKO SI TO OVERÍŠ

1. `npm run dev` a otvor aplikáciu.
2. Klikni na panáčika vpravo hore → otvorí sa **Sign in**.
3. Prepni na **Create account**, vyber **Hockey Fan**, zadaj e-mail a heslo (min. 6 znakov) → **Create account**.
4. Aplikácia ťa vráti na feed a si prihlásený.
5. Klikni na panáčika → **Profile**: tvoj e-mail, *Videos voted 0*.
6. Prepni na **Pro Referee** → **Save** → ikona hore sa zmení na **píšťalku**.
7. **Sign out** → ikona vedie znova na Sign in.
8. V Supabase → **Table Editor → profiles** uvidíš svoj riadok.

## 26. ČO MÁŠ SPRAVIŤ TY

| Úloha | Kapitola |
|---|---|
| Vypnúť **Confirm email** | 24 |
| Zaregistrovať sa v aplikácii (body 1–4) | 25 |
| ~~Nastaviť admina~~ hotové: admin@gmail.com (17.1) | 17 |

## 27. ČO PRÍDE ĎALEJ: KROK 5, FEED

Skutočný feed: zoznam zverejnených videí, vertikálne posúvanie (scroll-snap) ako TikTok, YouTube prehrávač, ktorý prehrá iba úsek start → end v slučke, Play / 0.5× / 0.25× a tlačidlá FOUL / NO FOUL napojené na `cast_vote`.

## 28. OTÁZKY NA KONTROLU POROZUMENIA

**1. Ako sa typ účtu (Fan / Referee) dostane z formulára do databázy?**
*Odpoveď:* Aplikácia ho pošle v `signUp` ako user metadata (`options.data`). Trigger `handle_new_user` ho po vytvorení účtu prečíta a zapíše do `profiles.viewer_type`.

**2. Prečo zostanem prihlásený aj po zatvorení prehliadača?**
*Odpoveď:* Supabase uloží session do úložiska prehliadača (`persistSession: true`) a `getSession()` ju pri ďalšej návšteve načíta.

**3. Prečo sa po zmene typu účtu nezmenia moje staré hlasy v štatistikách?**
*Odpoveď:* Každý hlas má uložený `viewer_type_at_vote`, teda typ v čase hlasovania. Zmena profilu ovplyvní iba nové hlasy.

**4. Prečo je potrebné vypnúť Confirm email?**
*Odpoveď:* Zabudovaný e-mailový server Supabase posiela e-maily iba členom tímu projektu a len pár za hodinu. Bežní používatelia by potvrdenie nedostali a nemohli by sa prihlásiť.

**5. Ako aplikácia vie, či ukázať píšťalku?**
*Odpoveď:* Pozrie sa, do akej `stats_group` patrí typ účtu v profile. Ak do `referees`, ukáže píšťalku.

---

# Časť 4 · Feed, YouTube klip, hlasovanie a štatistika

Krok 5 a 6: posúvanie ako TikTok, prehrávanie iba vybraného úseku, FOUL / NO FOUL a okienko so štatistikou

## 29. KDE SME A ČO CHCEME DOSIAHNUŤ

Doteraz bol feed iba náhľad dizajnu. Teraz je to skutočná hlavná obrazovka:

| Čo | Ako |
|---|---|
| jedno video na celú plochu, potiahnutie hore = ďalšie; **posúva sa iba video**, tlačidlá stoja dole | CSS scroll-snap |
| prehrá sa iba úsek start → end, stále dokola | YouTube IFrame Player API + kontrola času |
| Play / Pause, 0.5×, 0.25×, zvuk | tlačidlá pod videom, ikona reproduktora vo videu |
| FOUL / NO FOUL | `cast_vote` z Časti 2 |
| po hlasovaní okienko so štatistikou | `ResultPopup` v rovnakom štýle ako ostatné okienka |
| neprihlásený → výzva na prihlásenie | `LoginPrompt` |

Kroky 5 a 6 sú spojené, lebo databáza vracia štatistiku rovno pri hlasovaní (`cast_vote`). Feed bez štatistiky by nemal zmysel.

## 30. POJMY, KTORÉ K TOMU POTREBUJEŠ

| Pojem | Vysvetlenie |
|---|---|
| scroll-snap | CSS vlastnosť: po potiahnutí sa obsah „zacvakne“ presne na ďalšie video. `scroll-snap-stop: always` = jedno potiahnutie posunie vždy len o jedno video. |
| YouTube IFrame Player API | Skript od YouTube, ktorým aplikácia ovláda vložené video: spustiť, zastaviť, skočiť na čas, spomaliť. |
| IntersectionObserver | Funkcia prehliadača, ktorá oznámi, ktorý prvok je práve viditeľný. Podľa nej vieme, ktoré video hrá. |
| `playsinline` | Na iPhone sa video prehrá v stránke, nie na celú obrazovku. |
| autoplay muted | Prehliadače (hlavne iOS Safari) dovolia spustiť video samé iba bez zvuku. Zvuk si používateľ zapne ikonou. |
| thumbnail | Náhľadový obrázok videa z YouTube (`i.ytimg.com/vi/ID/hqdefault.jpg`). |

## 31. NOVÉ SÚBORY

```
src/
├── lib/youtube.js              načítanie YouTube API, ID z URL, náhľad
├── components/
│   ├── ClipPlayer.jsx          prehrávač úseku (iba plocha videa)
│   ├── PlayerControls.jsx      pevný riadok PLAY / 0.5× / 0.25×
│   ├── VoteButtons.jsx         FOUL / NO FOUL, po hlasovaní „Your call“
│   ├── ResultPopup.jsx         okienko so štatistikou
│   ├── LoginPrompt.jsx         „Sign in to vote“
│   └── ChangePassword.jsx      zmena hesla v profile
└── pages/Feed.jsx              feed (prepísaný)
```

### 31.1 Feed.jsx: posúva sa iba video, tlačidlá stoja

```
┌──────────────────────┐
│ TOP BAR              │  pevné
├──────────────────────┤
│ ▲                    │
│   VIDEO 1 / 2 / 3…   │  ← posúva sa (scroll-snap)
│ ▼                    │
├──────────────────────┤
│ PLAY  0.5×  0.25×    │  pevné, patrí videu na obrazovke
│ [ FOUL ] [ NO FOUL ] │  pevné, patrí videu na obrazovke
└──────────────────────┘
```

```jsx
<div className="feed-shell">
  <section className="feed">                     {/* iba toto sa posúva */}
    {videos.map((v, i) => (
      <div className="slide"><ClipPlayer active={i === active} onController={setController} /></div>
    ))}
  </section>
  <PlayerControls ctrl={controller} />           {/* pevné */}
  <VoteButtons myVote={myVotes[current.id]} … /> {/* pevné */}
</div>
```

```css
.feed  { overflow-y: auto; scroll-snap-type: y mandatory; }
.slide { height: 100%; scroll-snap-align: start; scroll-snap-stop: always; }
```

> **Zmena počas kroku:** v prvej verzii bolo ovládanie aj FOUL / NO FOUL súčasťou každej karty, takže sa posúvali spolu s videom. To pôsobilo rušivo. Teraz sa posúva iba video a tlačidlá stoja na mieste.

**Ako pevné tlačidlá vedia, ktoré video ovládajú:** aktívny `ClipPlayer` pošle feedu cez `onController` svoj stav (pripravený, hrá, rýchlosť) a funkcie (`togglePlay`, `replay`, `setSpeed`). Feed ich odovzdá `PlayerControls`. Hlasovacie tlačidlá dostanú video `videos[active]`. Po posunutí sa obe automaticky prepnú na nové video.

```jsx
const observer = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) setActive(Number(e.target.dataset.index));
  }),
  { root, threshold: 0.6 },   // aspoň 60 % karty na obrazovke
);
```

**Prečo hrá iba jedno video:** každý YouTube prehrávač je samostatná malá webstránka (iframe). Desať naraz by telefón spomalilo a vybíjalo. Ostatné karty ukazujú len náhľadový obrázok a prehrávač sa vytvorí, až keď na kartu prídeš.

Feed načíta zverejnené videá (najnovšie prvé) a tvoje hlasy (`votes`, RLS vráti iba tvoje), aby pri už odhlasovaných videách svietilo **YOUR CALL**.

### 31.2 ClipPlayer.jsx: iba vybraný úsek v slučke

```jsx
new YT.Player(target, {
  videoId: youtubeId,
  playerVars: { autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, start: Math.floor(start) },
  events: { onReady: (e) => { e.target.seekTo(start, true); e.target.playVideo(); } },
});

// každých 150 ms: keď čas prejde END, skoč späť na START
loopTimer = setInterval(() => {
  const t = player.getCurrentTime();
  if (t >= end || t < start - 0.5) player.seekTo(start, true);
}, 150);
```

| Tlačidlo | Čo robí |
|---|---|
| ťuknutie do videa / PLAY–PAUSE | spustí / zastaví |
| 0.5× / 0.25× | spomalenie; druhé ťuknutie = normálna rýchlosť; ak video spomalenie nedovolí, tlačidlo je sivé |
| 🔇 / 🔊 vpravo dole vo videu | zapne / vypne zvuk |

> **Častá chyba:** nechať YouTube iframe prijímať dotyky. Prst na videu by potom ovládal YouTube namiesto posúvania feedu a z videa by sa nedalo „odscrollovať“. Preto má iframe `pointer-events: none` a nad ním je priehľadné tlačidlo `.video-tap`: ťuknutie = play/pause, potiahnutie = posun feedu.

### 31.3 VoteButtons.jsx a ResultPopup.jsx: hlasovanie a štatistika

1. Neprihlásený ťukne na FOUL → okienko **Sign in to vote** (Create account / Sign in). Prihlasovacia stránka sa otvorí rovno v správnej záložke a po prihlásení ťa vráti na feed.
2. Prihlásený ťukne na FOUL / NO FOUL → `cast_vote` → okienko:

```
YOUR CALL: NO FOUL
EVERYONE
[██████ červená ██████|██████ modrá ██████]
FOUL 50%                   NO FOUL 50%  ← tvoja voľba podčiarknutá
┌ 👤 FANS ────────┐ ┌ 🎺 REFEREES ────┐
│ Foul      50%   │ │ Foul       –    │  ← „–“ = z rozhodcov ešte
│ No foul   50%   │ │ No foul    –    │     nikto nehlasoval
└─────────────────┘ └─────────────────┘  ← tvoja skupina má biely okraj
[▬▬▬▬▬▬▬▬▬▬▬▬▬            ]  ← ubúdajúci pásik: o 5 s sa okienko zavrie
```

3. Okienko sa **samo zavrie po 5 sekundách** (pásik dole ukazuje, koľko zostáva), skôr ho zavrieš ťuknutím mimo neho. Na ďalšie video sa posunieš scrollom.
4. Pri odhlasovanom videe svieti tvoja voľba s nápisom **YOUR CALL**, druhé tlačidlo je stlmené. Ťuknutím na ktorékoľvek sa štatistika ukáže znova (`get_vote_result`).

Percentá sa počítajú v aplikácii z počtov a vždy dajú spolu 100 % (`NO FOUL = 100 − FOUL`). Keď v skupine ešte nikto nehlasoval, namiesto percent je „–“.

> **Zmena počas kroku:** tlačidlo **NEXT VIDEO** je preč. Okienko sa po 5 sekundách zavrie samo a ďalej sa posúva scrollom. Opätovným ťuknutím na FOUL / NO FOUL sa okienko ukáže znova. Hlas sa zmeniť nedá, tak sme sa dohodli.

> **Chyba, na ktorú sme narazili:** časovač 5 s bol najprv naviazaný na `onClose`. Feed sa prekresľuje často (napr. keď sa video rozbehne) a vtedy vzniká nová funkcia `onClose`, takže by sa časovač stále spúšťal odznova. Teraz je `onClose` v `useRef` a časovač sa spustí iba pri novom výsledku.

> **Zmena počas kroku:** okienko pôvodne ukazovalo aj počty hlasov (*6 votes*, *1 vote · you*, *0 votes*) a štítok *Your group*. Bolo to nezrozumiteľné, preto sú preč. Ostali iba percentá. Počty hlasov vidí admin v zozname klipov.

> **Zmena počas kroku:** v hornom bare je vedľa ikony účtu malým písmom **meno** prihláseného (z profilu, inak časť e-mailu pred @). Dlhé meno sa skráti s „…“, aby nenarazilo do nápisu COACH CHALLENGE.

### 31.4 Susedné videá sa načítajú vopred: po posune hrajú hneď

Načítanie YouTube prehrávača trvá zhruba 1–2 sekundy. Keby sa prehrávač vytváral až po doscrollovaní, používateľ by po každom posune chvíľu pozeral na čierny obraz.

| | Pred | Po |
|---|---|---|
| aktívne video | prehrávač, hrá | prehrávač, hrá |
| predchádzajúce a ďalšie video | iba náhľad | prehrávač **načítaný, stlmený, zastavený na START** |
| ostatné videá | náhľad | náhľad |
| po posune | čakanie na načítanie | video sa **len spustí**, hneď |

```jsx
// Feed.jsx
<ClipPlayer active={index === active} preload={Math.abs(index - active) === 1} … />

// ClipPlayer.jsx – prehrávač existuje, keď je video aktívne alebo susedné
const mounted = active || preload;

// po posune na video: skoč na START a hraj; po odchode: zastav a pretoč na START
useEffect(() => {
  if (active) { p.seekTo(start, true); p.playVideo(); }
  else        { p.pauseVideo(); p.seekTo(start, true); p.setPlaybackRate(1); }
}, [active, ready, start]);
```

**Prečo:** naraz existujú najviac 3 prehrávače (predchádzajúci, aktuálny, ďalší). Je to rýchle a zároveň to nezaťaží telefón ako 20 prehrávačov naraz.

> **Chyba, na ktorú sme narazili:** keď sa na ešte nespustenom YouTube videe zavolá `seekTo`, YouTube ho rovno pustí. Vopred načítané video by tak hralo potichu v pozadí. Preto sa pri vopred načítanom videe `seekTo` nevolá. Na START ho nastaví parameter `start` v `playerVars`. `seekTo` na **pozastavenom** videe ho nepustí, a to využívame pri odchode z videa.

> **Zmena počas kroku:** pri prepínaní videí na chvíľu blikla ikonka ▶. Teraz sa ukáže hneď iba vtedy, keď video zastavíš ťuknutím. Inak (napr. keď prehliadač nedovolí automatické spustenie) sa ukáže až po 1,5 s, takže pri posune nikdy nebliká. Kým sa video naozaj nerozbehne, prekrýva ho náhľad, preto nevidno ani play tlačidlo z YouTube.

> **Zmena počas kroku:** po teste si chcel, aby sa video po posune spustilo hneď. Pôvodne sa prehrávač vytváral až po doscrollovaní.

## 32. OTESTOVANÉ V SKUTOČNOM PREHLIADAČI

Test bežal automaticky v Chrome (Playwright, obrazovka 390 × 844 ako iPhone) proti tvojej databáze. Testovacie hlasy a používatelia boli potom zmazaní.

| Krok | Výsledok |
|---|---|
| feed načíta 2 zverejnené videá, aktívne má YouTube prehrávač | ✔ |
| neprihlásený: FOUL → okienko *Sign in to vote* | ✔ |
| prihlásenie admina → ikona **A** | ✔ |
| NO FOUL → *YOUR CALL: NO FOUL*, Everyone 50 % / 50 % (6 hlasov), Fans 50 / 50 (4, you), Referees 50 / 50 (2) | ✔ čísla sedia s databázou |
| okienko sa samo zavrie po 5,0 s; ťuknutie mimo neho ho zavrie skôr | ✔ |
| po hlasovaní FOUL ťuknutie na NO FOUL → znova okienko *Your call: Foul*, hlas sa nezmenil | ✔ |
| návrat na 1. video → NO FOUL označené *YOUR CALL* | ✔ |
| po posune na ďalšie video sa ovládanie ani FOUL / NO FOUL nepohnú (rovnaká poloha) | ✔ |
| pevné tlačidlá ovládajú video na obrazovke (PAUSE → PLAY) a hlas patrí jemu | ✔ |
| ďalšie video je vopred načítané (2 prehrávače: aktívny + ďalší) | ✔ |
| po posune na 2. video hrá do 0,3 s, po návrate na 1. tiež | ✔ |
| pri posune ani pri návrate nebliká ▶ ani náhľad; po PAUSE sa ▶ ukáže hneď | ✔ |
| chyby v konzole prehliadača | žiadne |

> **Dobré vedieť:** Na screenshotoch z testov s dvojnásobným rozlíšením bol obraz YouTube zmenšený v rohu. Je to chyba vykresľovania v testovacom (headless) Chrome: iframe mal správnu veľkosť 390 × 650 a pri bežnom rozlíšení video vyplnilo celú šírku.

V databáze sú teraz **2 testovacie videá** (*TEST clip 1*, *TEST clip 2*, ukážkové video YouTube API), aby si si feed mohol vyskúšať. Zmažeš ich v admine (krok 7).

## 33. AKO SI TO OVERÍŠ

1. `npm run dev` a otvor aplikáciu (najlepšie aj na mobile, pozri nižšie).
2. Video sa spustí samé bez zvuku, ikonou 🔇 vpravo dole zapneš zvuk.
3. Vyskúšaj PAUSE, 0.5×, 0.25×. Video sa po 8 sekundách vráti na začiatok úseku.
4. Ťukni na FOUL bez prihlásenia → výzva na prihlásenie.
5. Prihlás sa, zahlasuj → okienko so štatistikou → o 5 s samo zmizne.
6. Potiahni prstom / kolieskom hore a dole medzi videami.

**Na mobile v tej istej Wi-Fi:** spusti `npm run dev -- --host`. Vite vypíše aj adresu typu `http://192.168.x.x:5173`. Tú otvor v telefóne.

## 34. ČO MÁŠ SPRAVIŤ TY

| Úloha | Poznámka |
|---|---|
| Vyskúšať feed (kapitola 33), ideálne na telefóne | povedz, čo by si zmenil |
| Vypnúť **Confirm email** (kapitola 24), ak ešte nie je | inak sa noví používatelia neprihlásia |

## 35. ČO PRÍDE ĎALEJ: KROK 7, ADMIN

Pridanie videa: vložíš YouTube odkaz, video sa prehrá priamo v admine, úchytmi START a END vyberieš úsek (aj tlačidlá ±1 s / ±0,1 s), stav Published / Draft a uložíš. Zoznam videí s počtom hlasov, úpravou, skrytím a zmazaním.

## 36. OTÁZKY NA KONTROLU POROZUMENIA

**1. Ako aplikácia zariadi, že sa prehrá iba úsek videa?**
*Odpoveď:* Pri štarte skočí na START (`seekTo`) a každých 150 ms kontroluje čas prehrávania. Keď prejde END, skočí späť na START. YouTube samé „koniec úseku so slučkou“ nevie.

**2. Prečo sa video spúšťa bez zvuku?**
*Odpoveď:* Prehliadače (hlavne Safari na iPhone) dovolia automatické spustenie iba stlmeného videa. Zvuk sa dá zapnúť až dotykom používateľa.

**3. Prečo sa feed posúva aj keď mám prst na videu?**
*Odpoveď:* YouTube iframe má `pointer-events: none`, takže dotyky dostáva stránka. Ťuknutie zachytí priehľadné tlačidlo nad videom (play/pause), potiahnutie posunie feed.

**4. Prečo nehrajú všetky videá naraz?**
*Odpoveď:* IntersectionObserver určí jedinú kartu, ktorá je na obrazovke aspoň zo 60 %. Iba tá hrá. Jej susedia majú prehrávač načítaný, ale zastavený, a ostatné videá majú len náhľad. Šetrí to výkon aj batériu.

**5. Prečo sa tlačidlá neposúvajú s videom?**
*Odpoveď:* Posúva sa iba `section.feed` so samotnými videami. Ovládanie a FOUL / NO FOUL sú mimo nej, v `feed-shell`. Vždy patria videu, ktoré je práve na obrazovke (`active`).

**6. Odkiaľ feed vie, že som o videu už hlasoval?**
*Odpoveď:* Po prihlásení načíta tabuľku `votes`. RLS vráti iba moje hlasy, takže vidím, ktoré videá som už odhlasoval a čo som dal.

**7. Prečo sa ďalšie video po posune spustí hneď?**
*Odpoveď:* Predchádzajúce a ďalšie video majú prehrávač vytvorený vopred (`preload`), stlmený a zastavený na START. Po posune sa nič nenačítava, zavolá sa iba `playVideo()`.

---

# Časť 5 · Admin: pridávanie a úprava klipov

Krok 7: zoznam klipov s hlasmi, editor klipu (YouTube odkaz, START / END, náhľad), voliteľný rámček na výšku, Published / Draft

## 37. KDE SME A ČO CHCEME DOSIAHNUŤ

Doteraz sa videá dali pridať iba priamo v databáze. Teraz ich admin pridáva v aplikácii, aj na telefóne jednou rukou:

1. Ťukne na červenú ikonu **A** v hornom bare → **Clips** (zoznam).
2. **+ New clip** → vloží YouTube odkaz → video sa prehrá priamo v editore.
3. Na jednej osi (celé video) potiahne červené úchyty **START** (na začiatku) a **END** (na konci) a doladí ich tlačidlami po sekundách.
4. Ak chce, zapne **Portrait frame** a rámček potiahne priamo po videu.
5. Napíše názov, zvolí **Published / Draft** → **Save clip**.

> **Zmena počas kroku (po tvojom teste):**
> - **Preview clip** zrušený, nebol potrebný.
> - **Jedna os cez celé video**: START je na začiatku, END na konci, ťahajú sa priamo na osi. Pod osou sú dva riadky tlačidiel −1 s / −0,1 s / +0,1 s / +1 s pre START a END. Nič viac (zrušené okno okolo klipu, *Start = now*, *Fine tune*).
> - Editor sa **zmestí na jednu obrazovku** bez scrollovania (menšie tlačidlá, názov a stav v jednom riadku, na nízkych obrazovkách menšie video).
> - Ťahanie už **neseká video**: počas ťahania sa video zastaví a skáče najviac 5× za sekundu.
> - Rámček sa ťahá **priamo po videu**, posuvník aj tlačidlá Left / Center / Right zmizli.
> - V zozname klipov pribudlo tlačidlo **← Feed** na návrat.

> **Zmena počas kroku:** rámček na výšku sme pôvodne zvažovali ako povinnú súčasť. Dohodli sme sa, že bude **voliteľný pre každé video**: admin si vyberie *Whole video* alebo *Portrait frame*.

## 38. POJMY, KTORÉ K TOMU POTREBUJEŠ

| Pojem | Vysvetlenie |
|---|---|
| Admin | Používateľ s `is_admin = true` v tabuľke `profiles`. V aplikácii sa ním stať nedá, nastavuje sa v databáze. |
| Draft / Published | Draft vidí iba admin, Published vidia všetci vo feede. **Hide** v zozname = prepnúť na Draft. |
| START / END | Začiatok a koniec úseku v sekundách s presnosťou na desatinu. Vo feede sa hrá iba tento úsek v slučke. |
| Úchyt (handle) | Červená čiara so štítkom START (dole) alebo END (hore) na časovej osi. Ťahá sa prstom. |
| Throttling (obmedzenie) | Pri ťahaní sa video posúva najviac 5× za sekundu, nie pri každom pohybe prsta. |
| Portrait frame (rámček na výšku) | Video vyplní celú výšku telefónu (je teda širšie ako obrazovka) a admin vyberie, ktorá časť zostane vidieť. |
| `crop_x` | Nový stĺpec v `videos`. Prázdny (`null`) = celé video. 0 = ľavý okraj, 0,5 = stred, 1 = pravý okraj. |

## 39. ZMENA V DATABÁZE: STĹPEC `crop_x`

```sql
alter table public.videos add column if not exists crop_x numeric(4, 3);
alter table public.videos add constraint videos_crop_x_range
  check (crop_x is null or (crop_x >= 0 and crop_x <= 1));
```

**Prečo `null` a nie ďalší stĺpec „rámček áno / nie“:** jedna hodnota povie oboje. Keď `crop_x` chýba, rámček nie je. Keď je vyplnený, hovorí, kde rámček je. Nemôže sa stať, že rámček je „vypnutý“, ale pozícia je vyplnená.

`schema.sql` som doplnil a spustil na tvojej databáze. Príkaz `add column if not exists` sa dá spustiť znova bez chyby, rovnako ako celý skript.

> **Dobré vedieť:** pre `crop_x` netreba nové RLS pravidlá ani GRANT. Pravidlá platia pre celý riadok tabuľky `videos`: čítať zverejnené videá smie každý, meniť iba admin.

## 40. NOVÉ SÚBORY

| Súbor | Čo robí |
|---|---|
| `src/pages/Admin.jsx` | stránka `/admin`: neprihláseného pošle na prihlásenie, nie-admin uvidí *Admins only*, admin zoznam alebo editor |
| `src/components/admin/AdminList.jsx` | zoznam všetkých klipov s počtom hlasov, Edit / Hide / Publish / Delete |
| `src/components/admin/ClipEditor.jsx` | editor jedného klipu: odkaz, START / END, náhľad, rámček, názov, stav, uloženie |
| `src/components/admin/Timeline.jsx` | jedna os = celé video, červené úchyty START / END, biela čiara = aktuálny čas |
| `src/components/admin/FramePicker.jsx` | prepínač *Whole video / Portrait frame* (rámček sa ťahá po videu) |
| `src/lib/useEditorPlayer.js` | YouTube prehrávač pre editor: celé video, aktuálny čas, dĺžka, plynulé ťahanie (`scrub`) |
| `src/lib/time.js` | `72.4` → `1:12.4` a zaokrúhlenie na desatiny |

`src/pages/Placeholder.jsx` som zmazal, už ho nič nepoužíva.

### 40.1 Editor klipu

```
[← CLIPS] [https://youtu.be/…              ]
┌──────────── video 16:9 ─────────────┐   svetlý rámček = čo uvidí telefón,
│ ┌──────┐                            │   ťahá sa prstom do strán
│ │  ⟷   │                            │
└─┴──────┴────────────────────────────┘
0:37.8                            22:24.0
                                  [END]
[|███████████████████████████████████|]   ← celé video, červené úchyty ťaháš
[START]
[-1S] [-0.1S] [START 0:37.8] [+0.1S] [+1S]
[-1S] [-0.1S] [ END 0:45.0 ] [+0.1S] [+1S]
[PLAY] [0.5×] [SOUND]               7.2 s
[WHOLE VIDEO | PORTRAIT FRAME]
[Title …                    ] [PUBLISHED]
[             SAVE CLIP              ]
```

**Prečo takto:** jedna os, dva úchyty a tlačidlá po sekundách. Pri novom klipe je START na začiatku videa a END na konci, takže vždy vidíš, kde čo je. Úchyty potiahneš zhruba na miesto a tlačidlami doladíš presne. Ťuknutím na červené políčko s časom (START / END) skočí video na ten čas.

**Prečo START dole a END hore:** pri krátkom klipe sú úchyty blízko seba. Keby boli na rovnakej strane, prekrývali by sa. Štítok START smeruje doprava a END doľava, takže ani na kraji osi nevytŕčajú.

**Jedna obrazovka:** editor nemá scrollovanie. Tlačidlá sú nižšie (38 px), názov a stav sú v jednom riadku (ťuknutím na PUBLISHED / DRAFT sa stav prepne) a *Save clip* je vždy dole. Na nízkych obrazovkách (`max-height: 720px`) sú medzery menšie a video zaberie najviac 30 % výšky.

```js
// ťahanie: video sa zastaví a skočí najviac raz za 200 ms
scrub(t) {
  if (!s.active) { s.active = true; player.pauseVideo(); }
  if (Date.now() - s.last >= 200) { s.last = Date.now(); player.seekTo(t, true); }
  else /* posledná poloha sa dobehne časovačom */ ...
},
// prst pustený: presný skok, video ostane stáť na tom obrázku
endScrub(t) { player.seekTo(t, true); }
```

> **Chyba, na ktorú sme narazili:** prvá verzia volala `seekTo` pri každom pohybe posuvníka, teda desiatky ráz za sekundu. Každý skok núti YouTube načítať nové dáta, preto video sekalo. Teraz skáče najviac 5× za sekundu a počas ťahania stojí.

> **Chyba, na ktorú sme narazili:** úchyt END na samom konci osi presahoval dotykovou plochou (44 px) cez okraj obrazovky. Objavil sa vodorovný posuvník a štítok START bol na začiatku odrezaný („TART“). Riešenie: os má z oboch strán 10 px voľného miesta a editor má `overflow-x: hidden`.

> **Dobré vedieť:** po skoku na vzdialený čas YouTube chvíľu načítava a hlási ešte starý čas. Biela čiara by preto na moment odskočila späť. Editor preto ukazuje cieľový čas, kým YouTube nedobehne (najviac 3 sekundy).

> **Zmena počas kroku:** vo feede zmizlo tlačidlo **REPLAY**. Klip sa prehráva sám dookola, kým nescrollneš, takže nebolo potrebné. Ovládanie má teraz 3 tlačidlá: PLAY / PAUSE, 0.5×, 0.25×.

### 40.2 Rámček na výšku vo feede

Hokejové zápisy sú na šírku (16:9), telefón je na výšku.

V editore: ťuknutie do videa = play / pause, **ťahanie do strán = posun rámčeka** (rámček sa posunie pod prst).

| | Whole video (`crop_x = null`) | Portrait frame (`crop_x` 0 – 1) |
|---|---|---|
| čo vidieť | celé video, hore a dole čierne pásy | výrez na celú výšku obrazovky |
| veľkosť videa | šírka obrazovky | výška obrazovky, približne 3× širšie ako obrazovka |
| kedy sa hodí | dôležité je celé ihrisko | súboj na jednom mieste (napr. pri mantineli) |

```css
/* 16:9 box vysoký ako karta, posunutý do strany podľa --crop-x */
.is-cropped .video-frame {
  height: 100%;
  aspect-ratio: 16 / 9;
  left: calc(var(--crop-x) * 100%);
  transform: translateX(calc(var(--crop-x) * -100%));
}
```

**Prečo `left` aj `transform`:** `left: 100%` by posunul ľavý okraj videa na pravý okraj obrazovky. `translateX(-100%)` ho vráti späť o celú šírku videa, takže pravý okraj videa sedí s pravým okrajom obrazovky. Pri 0,5 sa obe posunutia stretnú v strede.

Náhľad (obrázok z YouTube) má formát 4:3 s čiernymi pásmi. V rámčeku má `object-fit: cover`, takže pásy sa odrežú.

> **Dobré vedieť:** svetlý rámček v editore je približný. Počíta s bežným telefónom (karta s videom má asi 0,6 : 1). Na vyššom telefóne bude vidieť o kúsok menej po stranách, na nižšom o kúsok viac.

### 40.3 Zoznam klipov

Každý klip ukazuje náhľad, názov, stav (PUBLISHED / DRAFT), úsek, poznámku *frame* a hlasy, napríklad *12 votes · Foul 58% · No foul 42%*. Počty dodá funkcia `admin_video_stats` z Časti 2, ktorá funguje iba pre admina.

**Delete** sa najprv opýta v okienku *Delete clip?*. Zmazaním klipu sa zmažú aj všetky jeho hlasy (`on delete cascade`).

### 40.4 Odhlásenie admina

Ikona **A** vedie rovno do adminu, takže admin by sa inak k profilu a odhláseniu nedostal. Pod zoznamom klipov sú preto tlačidlá **Profile** a **Sign out**. Po odhlásení sa aplikácia vráti na feed.

> **Chyba, na ktorú sme narazili:** keby sa po *Sign out* ostalo na `/admin`, stránka by neprihláseného hneď poslala na prihlásenie. Preto najprv `navigate('/')` a potom `signOut()`.

## 41. BEZPEČNOSŤ: SKRYTÉ TLAČIDLO NESTAČÍ

| Ochrana | Kde |
|---|---|
| neprihlásený na `/admin` → prihlásenie, potom späť na `/admin` | aplikácia (pohodlie) |
| prihlásený nie-admin → *Admins only* | aplikácia (pohodlie) |
| zápis do `videos` iba pre admina | **databáza, RLS** (skutočná ochrana) |
| drafty a hlasy ostatných vidí iba admin | **databáza, RLS a `admin_video_stats`** |

Aj keby si niekto stránku admina „odomkol“ v prehliadači, databáza mu zápis nedovolí. Overili to testy RLS v Časti 2 (kapitola 16.1).

## 42. OTESTOVANÉ V SKUTOČNOM PREHLIADAČI

Chrome (Playwright), obrazovka 390 × 844, tvoja databáza. Testovací klip bol na konci zmazaný. V databáze sú opäť 2 testovacie videá a 0 hlasov.

| Krok | Výsledok |
|---|---|
| neprihlásený `/admin` → prihlásenie → po prihlásení späť na `/admin` | ✔ |
| zoznam: 2 klipy, PUBLISHED, úsek, *No votes yet*, tlačidlo **← Feed** vráti na feed | ✔ |
| vloženie odkazu `youtube.com/watch?v=…&t=5s` → video sa načíta, dĺžka 22:24, návrh START 0:00 / END 0:10 | ✔ |
| Save clip s rámčekom → klip je v zozname prvý, s poznámkou *frame*; vo feede vyplní výšku (1156 × 650 px) | ✔ |
| Hide → DRAFT; Edit → načíta uložené časy a rámček; Delete → okienko → klip zmizol | ✔ |
| nový klip: START 0:00.0, END na konci videa (22:24.0) | ✔ |
| potiahnutie úchytov START a END priamo na osi | ✔ |
| +1 s pri START a −0,1 s pri END → presne o toľko | ✔ |
| ťuknutie do videa → PLAY ↔ PAUSE | ✔ |
| Portrait frame, ťahanie po videu doprava → rámček pri pravom okraji | ✔ |
| Save bez názvu → *Give the clip a title.*; PUBLISHED ↔ DRAFT jedným ťuknutím | ✔ |
| úchyty úplne na krajoch → štítky vnútri osi, žiadne bočné scrollovanie | ✔ |
| bez scrollovania: 390 × 844 (bežný telefón), 375 × 667 (iPhone SE), 750 × 642 (počítač) | ✔ |
| feed: ovládanie PLAY / 0.5× / 0.25× (bez REPLAY); klip 30–36 s sa 15 s sám opakoval: 30.8 → 35.9 → 30.8 → … | ✔ |
| admin: Sign out → feed, ikona panáčika (neprihlásený) | ✔ |
| chyby v konzole | žiadne |

## 43. AKO SI TO OVERÍŠ

1. `npm run dev` → prihlás sa ako admin → ťukni na **A**.
2. **+ New clip** → vlož odkaz na hokejové video z YouTube.
3. Potiahni červené úchyty START / END na osi a dolaď ich tlačidlami −1 s … +1 s.
4. Skús **Portrait frame** a potiahni rámček prstom po videu.
5. **Save clip** → choď na feed (logo vľavo hore) → nový klip je prvý.

> **Častá chyba:** niektoré YouTube videá majú vložené prehrávanie zakázané (napríklad zápasy NHL od niektorých vysielateľov). Také video sa v editore ani vo feede neprehrá. Pred uložením si vždy over, že v editore hrá.

## 44. ČO MÁŠ SPRAVIŤ TY

| Úloha | Poznámka |
|---|---|
| Pridať niekoľko skutočných hokejových klipov | testovacie *TEST clip 1 / 2* potom zmaž cez **Delete** |
| Vyskúšať rámček na výšku na telefóne | povedz, či sedí, čo vidíš |
| Vypnúť **Confirm email** (kapitola 24), ak ešte nie je | inak sa noví používatelia neprihlásia |

## 45. ČO PRÍDE ĎALEJ: KROK 8, NASADENIE

Návod na spustenie a zverejnenie: GitHub (už prepojený) → Netlify (build `npm run build`, priečinok `dist`, premenné prostredia) → nastavenie adries v Supabase Auth. **Predtým zmeníme heslo admina.**

## 46. OTÁZKY NA KONTROLU POROZUMENIA

**1. Prečo admin vidí aj drafty, ale bežný používateľ nie, keď obaja volajú rovnaký dotaz `from('videos').select('*')`?**
*Odpoveď:* Filter robí databáza cez RLS. Pravidlo dovolí čítať riadky so stavom `published` každému a všetky riadky iba adminovi (`is_admin()`). Aplikácia nič neskrýva.

**2. Čo znamená `crop_x = null` a čo `crop_x = 0.5`?**
*Odpoveď:* `null` = rámček nie je, vidieť celé video. `0.5` = video vyplní výšku telefónu a vidieť jeho stred.

**3. Prečo editor nemá scrollovanie?**
*Odpoveď:* Admin má vidieť video, os aj tlačidlá naraz a ovládať ich jednou rukou. Preto sú tlačidlá menšie, názov a stav sú v jednom riadku a na nízkych obrazovkách je menšie video.

**4. Prečo sa po zmazaní klipu zmažú aj jeho hlasy?**
*Odpoveď:* Stĺpec `votes.video_id` má `on delete cascade`. Hlasy k neexistujúcemu videu by nemali zmysel.

**5. Stačí skryť tlačidlo A pred bežným používateľom?**
*Odpoveď:* Nie. Je to iba pohodlie. Skutočnú ochranu robia RLS pravidlá v databáze, ktoré zápis do `videos` dovolia iba adminovi.

**6. Prečo pri ťahaní úchytu video nesekalo až po úprave?**
*Odpoveď:* Každý `seekTo` núti YouTube načítať dáta. Prvá verzia ho volala pri každom pohybe prsta. Teraz sa video počas ťahania zastaví a skáče najviac 5× za sekundu. Po pustení prsta príde jeden presný skok.

---

# Časť 6 · Nasadenie na Netlify

Krok 8: GitHub → Netlify → nastavenie Supabase → bezpečnosť pred zverejnením

## 47. KDE SME A ČO CHCEME DOSIAHNUŤ

Aplikácia zatiaľ beží iba na tvojom počítači (`npm run dev`). Po tomto kroku bude mať verejnú adresu, napríklad `https://coach-challenge.netlify.app`, ktorú otvorí ktokoľvek na telefóne.

```
GitHub (kód)  ──►  Netlify (postaví a zverejní dist)  ──►  prehliadač
                                                             │
                                Supabase (databáza, prihlásenie) ◄┘
                                YouTube (videá)                ◄┘
```

**Prečo nič špecifické pre Netlify:** Netlify iba zverejní hotové súbory z priečinka `dist`. Všetka logika je v Supabase. Aplikáciu by si rovnako mohol dať na GitHub Pages, Vercel alebo akýkoľvek hosting.

## 48. POJMY, KTORÉ K TOMU POTREBUJEŠ

| Pojem | Vysvetlenie |
|---|---|
| Deploy (nasadenie) | Netlify stiahne kód z GitHubu, spustí `npm run build` a zverejní priečinok `dist`. |
| Build command | Príkaz, ktorým sa aplikácia postaví: `npm run build`. |
| Publish directory | Priečinok s hotovou stránkou: `dist`. |
| Environment variables (premenné prostredia) | Kľúče k Supabase. Netlify ich vloží do aplikácie pri builde, lebo `.env.local` na GitHube nie je. |
| Site URL (Supabase) | Hlavná adresa aplikácie. Supabase na ňu posiela ľudí z odkazov v e-mailoch. |
| Automatické nasadenie | Každý `git push` do `main` spustí nový deploy. |

## 49. POSTUP NA NETLIFY

1. Netlify → **Add new project** → **Import an existing project** → **GitHub**.
2. Povoľ Netlify prístup k repozitáru **Samuel1788/COACH-CHALLENGE** a vyber ho.
3. Nastavenia buildu (Netlify ich väčšinou vyplní sám, len skontroluj):

| Pole | Hodnota |
|---|---|
| Branch to deploy | `main` |
| Base directory | *(prázdne)* |
| Build command | `npm run build` |
| Publish directory | `dist` |

4. **Add environment variables** → pridaj dve premenné (hodnoty skopíruj zo súboru `.env.local` na svojom počítači):

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://gyeyeokavmsktijnqsxu.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | tvoj **Publishable key** (`sb_publishable_…`) |

5. **Deploy**. Po chvíli (asi 1 minúta) dostaneš adresu `https://<nazov>.netlify.app`. Názov zmeníš v **Project configuration → Change project name**.

> **Častá chyba:** zabudnúť na premenné prostredia. Build prejde, ale aplikácia ukáže okienko *Database not connected*. Riešenie: doplň premenné a v **Deploys** daj **Trigger deploy → Deploy site**. Premenné sa do aplikácie dostanú iba pri novom builde.

> **Dobré vedieť:** Publishable key smie byť verejný, je navrhnutý pre prehliadač. Aplikáciu chránia RLS pravidlá v databáze (Časť 2). **Secret key** (`sb_secret_…`) do Netlify **nikdy** nedávaj.

**Prečo netreba nastavenie pre podstránky (redirects):** aplikácia používa `HashRouter`, adresy vyzerajú ako `/#/admin`. Server vždy dostane iba `/`, takže nikdy nevráti chybu 404.

## 50. NASTAVENIE V SUPABASE PO NASADENÍ

1. **Authentication → URL Configuration**
   - **Site URL:** tvoja Netlify adresa, napr. `https://coach-challenge.netlify.app`
   - **Redirect URLs → Add URL:** tá istá adresa, plus `http://localhost:5173` pre vývoj na počítači
2. **Authentication → Sign In / Providers → Email → Confirm email: vypnuté** (kapitola 24), ak ešte nie je.

**Prečo:** odkazy v e-mailoch od Supabase (potvrdenie účtu, obnova hesla) vedú na *Site URL*. Bez zmeny by viedli na `localhost`, ktorý ostatným ľuďom nefunguje.

> **Častá chyba:** nechať *Confirm email* zapnuté. Bezplatný Supabase pošle iba pár e-mailov za hodinu. Pri viacerých registráciách naraz by noví ľudia nedostali e-mail a nevedeli by sa prihlásiť.

## 51. PRED ZVEREJNENÍM: HESLO ADMINA

Admin má zatiaľ jednoduché testovacie heslo. Kto pozná e-mail admina, mohol by ho uhádnuť a mazať videá.

1. Otvor aplikáciu a prihlás sa ako admin.
2. **A → Profile → Password** → nové silné heslo (aspoň 12 znakov) → Save.
3. Odhlás sa a skús sa prihlásiť novým heslom.

Až potom pošli odkaz ďalším ľuďom.

## 52. LIMITY ZADARMO

| Služba | Limit zadarmo | Pre 100 používateľov |
|---|---|---|
| Netlify | 300 kreditov mesačne, 1 GB prenosu = 20 kreditov (≈ 15 GB), kredity míňa aj každý deploy | prvá návšteva ≈ 0,3 MB, videá idú z YouTube → stačí s rezervou |
| Supabase | 50 000 používateľov mesačne, databáza 500 MB, prenos 5 GB | hlasy a zoznam videí majú pár KB → stačí s rezervou |

> **Dobré vedieť:** bezplatný Supabase projekt sa **po týždni bez návštevy uspí**. Dáta ostanú, ale aplikácia nefunguje, kým v Supabase neklikneš **Restore project**. Pri bežnom používaní sa to nestane.

> **Dobré vedieť:** každý `git push` je nový deploy a míňa kredity Netlify. Menšie zmeny preto radšej nahrávaj naraz.

Limity sa menia (Netlify ich naposledy zmenil v apríli 2026). Aktuálne sú na netlify.com/pricing a supabase.com/pricing.

## 53. OPTIMALIZÁCIA A UPRATANIE PRED NASADENÍM

| Zmena | Pred | Po | Prečo |
|---|---|---|---|
| `public/logo.png` | 640 × 503 px, 447 kB | 168 × 132 px, 45 kB | zobrazuje sa vo výške 44 px; 132 px stačí aj na ostrý displej (3×) |
| `public/favicon.png` | 256 × 256 px, 91 kB | 64 × 64 px, 9 kB | ikonka na karte prehliadača je malá |
| admin (`Admin.jsx` + editor) | v hlavnom balíku pre všetkých | samostatný súbor 12 kB, stiahne sa až po otvorení `/admin` | fanúšik nepotrebuje kód editora |
| nastavenia YouTube prehrávača | skopírované vo feede aj v editore | jedna funkcia `playerVars()` v `youtube.js` | zmena na jednom mieste platí všade |
| výpočet percent | v okienku aj v zozname adminu | `src/lib/percents.js` | rovnaké zaokrúhlenie všade |
| adresa náhľadu v admine | napísaná ručne | `thumbnailUrl(id, 'mq')` | jedna funkcia na náhľady |
| CSS `.stats-count` | nepoužívaný štýl | zmazaný | po odstránení počtov hlasov |

```jsx
// App.jsx – admin sa stiahne až keď ho niekto otvorí
const Admin = lazy(() => import('./pages/Admin.jsx'));
<Suspense fallback={…Loading…}><Admin /></Suspense>
```

> **Dobré vedieť:** `npm run build` stále hlási, že hlavný súbor má cez 500 kB. Väčšinu tvorí knižnica Supabase a React. Po kompresii, ktorú Netlify robí sám, je to 145 kB, preto to nie je problém.

Testovacie Python skripty (Playwright, databázové testy) boli iba v dočasnom priečinku mimo projektu a sú zmazané. V projekte nie je žiadny Python.

## 54. ČO MÁŠ SPRAVIŤ TY

| Úloha | Kapitola |
|---|---|
| Netlify: import z GitHubu, `npm run build`, `dist`, 2 premenné, Deploy | 49 |
| Supabase: Site URL a Redirect URLs | 50 |
| Supabase: vypnúť Confirm email | 50, 24 |
| Zmeniť heslo admina | 51 |
| Zmazať *TEST clip 1 / 2* a pridať skutočné klipy | 44 |
| Vyskúšať registráciu nového účtu na telefóne | — |

## 55. OTÁZKY NA KONTROLU POROZUMENIA

**1. Prečo musia byť kľúče k Supabase v nastaveniach Netlify, keď ich mám v `.env.local`?**
*Odpoveď:* `.env.local` je v `.gitignore`, na GitHub sa nedostane. Netlify stavia aplikáciu z GitHubu, takže kľúče mu treba dať zvlášť.

**2. Prečo sa zmena premennej prostredia neprejaví hneď?**
*Odpoveď:* Vite vloží hodnoty `VITE_…` do kódu počas `npm run build`. Hotová stránka ich už nečíta, preto treba nový deploy.

**3. Prečo netreba na Netlify nastavovať presmerovanie podstránok?**
*Odpoveď:* Vďaka `HashRouter` je časť za `#` iba v prehliadači. Server vždy dostane požiadavku na `index.html`.

**4. Čo sa stane, keď aplikáciu týždeň nikto neotvorí?**
*Odpoveď:* Bezplatný Supabase projekt sa uspí. Dáta ostanú, ale prihlásenie a hlasovanie nefungujú, kým projekt v Supabase neobnovíš.

**5. Prečo meniť heslo admina pred zverejnením?**
*Odpoveď:* Admin môže pridávať a mazať videá. Jednoduché heslo sa dá uhádnuť, a keby ho niekto uhádol, RLS by ho pustilo, lebo by bol naozaj prihlásený ako admin.

**6. Prečo sa kód adminu nesťahuje hneď pri otvorení aplikácie?**
*Odpoveď:* `React.lazy` a dynamický `import()` z neho spravia samostatný súbor. Prehliadač ho stiahne až pri otvorení `/admin`, takže fanúšik načíta menej dát.

