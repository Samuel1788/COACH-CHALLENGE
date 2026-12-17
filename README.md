# COACH CHALLENGE – EVERY CALL MATTERS

Webová aplikácia na posudzovanie sporných situácií v ľadovom hokeji (Hockey Edition).

Používateľ scrolluje krátke videoklipy ako na TikToku. Pri každom rozhodne, či išlo o faul: **FOUL** alebo **NO FOUL**. Hneď potom vidí, ako hlasovali ostatní, a hlavne ako sa líši názor **fanúšikov** a **rozhodcov**.

- Časť 1: čo je aplikácia, ako sa používa a z čoho je postavená
- Časť 2: databáza a bezpečnosť
- Časť 3: účty, prihlásenie a profil
- Časť 4: feed, prehrávanie klipov, hlasovanie a štatistika
- Časť 5: administrácia klipov
- Časť 6: nasadenie, prevádzka a limity

---

## Rýchly štart

```bash
npm install        # stiahne knižnice (stačí raz)
npm run dev        # vývojový server → http://localhost:5173
npm run build      # produkčná verzia do priečinka dist
```

Aplikácia potrebuje projekt v Supabase:
1. V Supabase vytvor projekt a v **SQL Editore** spusti `supabase/schema.sql`.
2. Skopíruj `.env.example` do `.env.local`.
3. Vyplň **Project URL** a **Publishable key** (Supabase → Project Settings → API Keys).

Bez týchto kľúčov aplikácia ukáže okienko *Database not connected*.

---

# Časť 1 · Čo je aplikácia a z čoho je postavená

## 1. O ČO IDE

V hokeji je veľa situácií, pri ktorých sa ani skúsení ľudia nezhodnú, či išlo o faul. Aplikácia z takých situácií robí ankety:

1. **Admin** pridá krátky úsek z YouTube videa so spornou situáciou.
2. **Používateľ** si úsek pozrie (prehráva sa dookola, dá sa spomaliť) a rozhodne: **FOUL** alebo **NO FOUL**.
3. Po hlasovaní vidí percentá: ako hlasovali všetci a zvlášť **fanúšikovia** a **rozhodcovia**.

**Správna odpoveď neexistuje.** Každé video je otvorená anketa. Zaujímavé je práve porovnanie, ako situáciu vidí fanúšik a ako profesionálny rozhodca.

| Kto | Čo môže |
|---|---|
| neprihlásený návštevník | pozerať videá |
| Hockey Fan (fanúšik) | pozerať a hlasovať, jeho hlas sa počíta medzi fanúšikov |
| Pro Referee (rozhodca) | pozerať a hlasovať, jeho hlas sa počíta medzi rozhodcov |
| admin | navyše pridávať, upravovať, skrývať a mazať videá |

Hlasovanie je pre fanúšika aj rozhodcu rovnaké. Rozdiel je iba v tom, do ktorej skupiny sa hlas započíta v štatistike.

## 2. HLAVNÉ PRAVIDLÁ APLIKÁCIE

| Pravidlo | Prečo |
|---|---|
| jeden používateľ = jeden hlas na video | štatistika nemá byť skreslená opakovaným hlasovaním |
| hlas sa nedá zmeniť | rozhoduje prvý dojem, ako u rozhodcu na ľade |
| štatistiku vidí iba ten, kto už hlasoval | percentá ostatných nemajú ovplyvniť rozhodnutie |
| zobrazujú sa iba percentá, nie počty hlasov | jednoduchšie a zrozumiteľnejšie na prvý pohľad |
| hlasovať smie iba prihlásený | inak by sa nedalo zabrániť opakovaným hlasom |

## 3. POJMY

| Pojem | Vysvetlenie |
|---|---|
| Klip | Úsek YouTube videa od času START po END. Aplikácia ukladá iba ID videa a tieto dva časy, nie samotné video. |
| Feed | Hlavná obrazovka: videá pod sebou, posúvajú sa prstom ako na TikToku. |
| React | Knižnica na tvorbu používateľského rozhrania z komponentov. |
| Komponent | Samostatný kúsok rozhrania, napr. tlačidlá FOUL / NO FOUL. |
| Vite | Nástroj, ktorý aplikáciu počas vývoja spúšťa a pred zverejnením „postaví“ do priečinka `dist`. |
| Supabase | Služba s databázou (PostgreSQL), prihlasovaním a bezpečnostnými pravidlami. Aplikácia nemá vlastný server. |
| RLS (Row Level Security) | Pravidlá priamo v databáze: kto smie ktoré riadky čítať a meniť. |
| Netlify | Hosting, ktorý zverejní hotové súbory aplikácie na internete. |

## 4. TECHNOLÓGIE

| Časť | Technológia | Prečo práve táto |
|---|---|---|
| rozhranie | React + Vite, JavaScript, čisté CSS | jednoduché, bez zbytočných knižníc |
| databáza a účty | Supabase (bezplatná verzia) | databáza, prihlásenie aj bezpečnosť na jednom mieste |
| videá | YouTube IFrame Player API | videá sa neukladajú ani neposielajú cez náš hosting |
| hosting | Netlify (bezplatná verzia) | zverejní statické súbory z GitHubu |
| písmo | Big Shoulders Display / Text (@fontsource) | hokejový štýl, súčasť aplikácie, bez externých požiadaviek |

**Prečo bez vlastného servera:** všetka logika, ktorá musí byť bezpečná (hlasovanie, štatistiky, práva admina), je v databáze Supabase. Hosting iba rozdáva hotové súbory, takže aplikácia beží na akomkoľvek statickom hostingu.

## 5. ŠTRUKTÚRA PROJEKTU

```
COACH CHALLENGE/
├── index.html                 nastavenia pre mobil, titulok, favicon
├── package.json               zoznam knižníc a príkazov
├── vite.config.js             relatívne cesty (base: './')
├── .env.example               vzor pre kľúče k Supabase
├── public/
│   ├── logo.png               logo v hornom bare
│   ├── favicon.png            ikonka na karte prehliadača (64 px)
│   ├── apple-touch-icon.png   ikona na ploche iPhonu (180 px)
│   └── icon-192/512.png       ikona na ploche Androidu
├── supabase/
│   └── schema.sql             celá databáza: tabuľky, funkcie, pravidlá
└── src/
    ├── main.jsx               štart aplikácie, písma, router
    ├── App.jsx                horný bar + stránky
    ├── styles/global.css      celý dizajn
    ├── lib/                   logika bez vzhľadu
    │   ├── supabase.js        pripojenie k Supabase
    │   ├── AuthContext.jsx    kto je prihlásený
    │   ├── viewerTypes.js     typy účtov (fanúšik, rozhodca)
    │   ├── youtube.js         YouTube API, čítanie ID z odkazu, náhľady
    │   ├── useEditorPlayer.js prehrávač pre admin editor
    │   ├── percents.js        počty hlasov → percentá
    │   └── time.js            72.4 → „1:12.4“
    ├── pages/                 celé obrazovky
    │   ├── Feed.jsx           videá a hlasovanie
    │   ├── Login.jsx          prihlásenie a registrácia
    │   ├── Profile.jsx        profil
    │   └── Admin.jsx          administrácia
    └── components/            menšie časti obrazoviek
        ├── TopBar.jsx         horný modrý bar
        ├── Popup.jsx          okienko v strede obrazovky
        ├── ClipPlayer.jsx     prehrávač klipu vo feede
        ├── PlayerControls.jsx Play / 0.5× / 0.25×
        ├── VoteButtons.jsx    FOUL / NO FOUL
        ├── ResultPopup.jsx    štatistika po hlasovaní
        ├── …                  prihlásenie, typ účtu, heslo, ikony
        └── admin/             zoznam klipov a editor
```

## 6. DIZAJN

| Vlastnosť | Riešenie | Prečo |
|---|---|---|
| farby | modrá, červená a biela z loga na tmavomodrom pozadí | jednotný vzhľad s logom |
| FOUL / NO FOUL | FOUL červené, NO FOUL modré | farby sa dajú rozlíšiť aj bez čítania |
| tvary | ostré hrany, žiadne zaoblené tlačidlá | športový, „hokejový“ vzhľad |
| písmo | Big Shoulders, veľké písmená | pripomína nápisy na dresoch a štadiónoch |
| rozloženie | video zaberá väčšinu obrazovky, tlačidlá sú dole pod palcom | ovládanie jednou rukou na telefóne |
| scrollovanie | posúvajú sa iba videá, obrazovky sú navrhnuté tak, aby sa zmestili | menej hľadania, rýchlejšie ovládanie |
| okienka | jedno spoločné okienko v strede so stmaveným pozadím | upozornenia aj výsledky vyzerajú rovnako |

Na počítači sa aplikácia zobrazí ako stĺpec široký najviac 480 px v strede obrazovky, ako telefón.

**Horný bar:** logo a nápis COACH CHALLENGE vľavo. Vpravo je ikona účtu a pri prihlásenom aj jeho meno malým písmom.

| Ikona | Kto | Kam vedie |
|---|---|---|
| panáčik | neprihlásený | prihlásenie |
| panáčik | fanúšik | profil |
| píšťalka | rozhodca | profil |
| červený štvorec s „A“ | admin | administrácia |

## 7. KĽÚČOVÉ SÚBORY ZÁKLADU

### 7.1 vite.config.js: relatívne cesty

```js
export default defineConfig({
  plugins: [react()],
  base: './',
});
```

**Prečo:** s `base: './'` funguje hotová aplikácia z akéhokoľvek priečinka alebo adresy, bez ďalšieho nastavovania.

### 7.2 index.html: nastavenia pre mobil

`viewport-fit=cover` dovolí aplikácii využiť celú obrazovku aj na iPhone s výrezom. CSS potom pomocou `env(safe-area-inset-*)` odsadí obsah od výrezu a spodnej lišty. Výška aplikácie je `100dvh`, teda skutočná viditeľná výška aj s lištami prehliadača.

| Nastavenie v `index.html` | Čo robí |
|---|---|
| `<html lang="en" translate="no">` a `<meta name="google" content="notranslate">` | prehliadač (napr. Chrome s Google Prekladačom) neponúkne ani nespraví automatický preklad. Aplikácia je zámerne v angličtine. |
| `<title>Coach Challenge</title>` | názov na karte prehliadača aj pod ikonou po pridaní na plochu telefónu |
| `apple-mobile-web-app-title`, `application-name` | rovnaký krátky názov ikony na ploche pre iPhone a Android |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | ikona na ploche iPhonu a Androidu |

**Ikona aplikácie:** biele „CC“ hokejovým písmom na modrom pozadí s červeno-bielym pruhom. Celé logo má veľa malých detailov a v malej ikone by bolo nečitateľné, preto má ikona jednoduchý tvar vo farbách loga. Telefón zaobľuje rohy ikony, preto je dôležitý obsah v strede.

### 7.3 src/lib/supabase.js: pripojenie k databáze

```js
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(url && key);
export const supabase = isSupabaseConfigured ? createClient(url, key, …) : null;
```

Keď kľúče chýbajú, aplikácia nespadne. Ukáže okienko *Database not connected* s vysvetlením, ktoré je pochopiteľné aj pre bežného návštevníka. Technický návod (doplniť `.env.local`) sa ukáže iba vývojárovi pri `npm run dev`.

> **Dobré vedieť:** **Publishable key** (`sb_publishable_…`) smie byť v prehliadači, je na to určený. Údaje chránia pravidlá RLS v databáze (Časť 2). **Secret key** (`sb_secret_…`) obchádza všetky pravidlá a nikdy nesmie byť v kóde aplikácie.

### 7.4 src/main.jsx: štart aplikácie

```jsx
<StrictMode>
  <HashRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </HashRouter>
</StrictMode>
```

**Prečo HashRouter:** adresy podstránok vyzerajú ako `/#/profile`. Časť za `#` spracuje iba prehliadač, server vždy dostane `index.html`. Hosting preto nepotrebuje žiadne presmerovania a nikdy nevráti chybu 404.

`AuthProvider` sleduje, kto je prihlásený, a sprístupní to všetkým stránkam (Časť 3).

### 7.5 App.jsx: stránky

| Adresa | Stránka |
|---|---|
| `#/` | feed s videami |
| `#/login` | prihlásenie a registrácia |
| `#/profile` | profil |
| `#/admin` | administrácia (iba admin) |
| čokoľvek iné | presmerovanie na feed |

Kód administrácie sa načíta až pri otvorení `#/admin` (`React.lazy`). Bežný používateľ ho vôbec nesťahuje, takže sa mu aplikácia načíta rýchlejšie.

---

# Časť 2 · Databáza a bezpečnosť

## 8. AKO JE DATABÁZA POSTAVENÁ

Celá databáza je v jednom súbore `supabase/schema.sql`. Ten sa spúšťa v Supabase SQL Editore a dá sa spustiť aj opakovane bez chyby (`create … if not exists`, `create or replace`).

```
auth.users (Supabase) ── profiles ──► viewer_types
                              │
                              └── votes ──── videos
```

| Tabuľka | Čo obsahuje |
|---|---|
| `viewer_types` | typy účtov: Hockey Fan, Pro Referee |
| `profiles` | meno, typ účtu a príznak admina ku každému účtu |
| `videos` | klipy: YouTube ID, START, END, rámček, stav |
| `votes` | hlasy: kto, ku ktorému videu, FOUL alebo NO FOUL |

## 9. POJMY

| Pojem | Vysvetlenie |
|---|---|
| PostgreSQL | Databáza, na ktorej beží Supabase. |
| Constraint (obmedzenie) | Pravidlo pre údaje, napr. END musí byť väčší ako START. Databáza zlé údaje neuloží. |
| Trigger | Kód, ktorý sa spustí sám pri udalosti, napr. pri registrácii vytvorí profil. |
| Funkcia `security definer` | Funkcia, ktorá v databáze smie viac ako používateľ, ale robí iba presne to, čo je v nej napísané. |
| RLS politika | Pravidlo, ktoré pre každý riadok určí, či ho používateľ smie vidieť alebo meniť. |
| GRANT | Základné povolenie pracovať s tabuľkou alebo funkciou. RLS ho potom zužuje na konkrétne riadky. |

## 10. TABUĽKY

### 10.1 viewer_types: typy účtov

| code | label | stats_group |
|---|---|---|
| `fan` | Hockey Fan | fans |
| `referee` | Pro Referee | referees |

**Prečo samostatná tabuľka:** neskôr sa dajú pridať ďalšie typy (napr. Amateur Referee, Player / Coach) bez zmeny kódu. Stĺpec `stats_group` určuje, do ktorej skupiny sa ich hlasy započítajú.

### 10.2 profiles: profil používateľa

| Stĺpec | Význam |
|---|---|
| `id` | rovnaké ako ID účtu v Supabase Auth |
| `display_name` | meno zobrazené v hornom bare |
| `viewer_type` | fan / referee |
| `is_admin` | `true` iba pre admina, v aplikácii sa nedá nastaviť |

Profil vznikne automaticky pri registrácii (trigger `on_auth_user_created`). Meno a typ účtu si trigger prečíta z údajov zadaných pri registrácii. Neplatný typ účtu zmení na `fan`.

### 10.3 videos: klipy

| Stĺpec | Význam |
|---|---|
| `title` | názov, vidí ho iba admin |
| `youtube_id` | 11-znakové ID YouTube videa (kontrolované vzorom) |
| `start_seconds`, `end_seconds` | úsek klipu na desatiny sekundy, END > START |
| `crop_x` | rámček na výšku: prázdne = celé video, 0 – 1 = pozícia výrezu |
| `status` | `draft` (vidí iba admin) alebo `published` (vidia všetci) |
| `source`, `storage_path` | príprava na budúce nahrávanie vlastných videí |

### 10.4 votes: hlasy

| Stĺpec | Význam |
|---|---|
| `video_id`, `user_id` | kto hlasoval o ktorom videu |
| `decision` | `foul` alebo `no_foul` |
| `viewer_type_at_vote` | typ účtu v čase hlasovania |

`unique (video_id, user_id)` zaručí jeden hlas na video. Zmazaním videa sa zmažú aj jeho hlasy (`on delete cascade`).

**Prečo `viewer_type_at_vote`:** keď si fanúšik neskôr zmení typ účtu na rozhodcu, jeho staré hlasy ostanú medzi fanúšikmi. Štatistiky sa spätne nemenia.

## 11. FUNKCIE: JEDINÁ CESTA K HLASOM A ŠTATISTIKÁM

Do tabuľky `votes` aplikácia priamo nezapisuje a cudzie hlasy z nej nečíta. Všetko ide cez funkcie v databáze:

| Funkcia | Kto | Čo robí |
|---|---|---|
| `cast_vote(video, decision)` | prihlásený | uloží hlas a vráti štatistiku |
| `get_vote_result(video)` | prihlásený | vráti štatistiku, **iba ak už hlasoval** |
| `my_stats()` | prihlásený | počet videí, o ktorých hlasoval (profil) |
| `admin_video_stats()` | admin | počty hlasov pri všetkých videách |
| `is_admin()` | všetci | pomocná funkcia pre pravidlá RLS |

### 11.1 cast_vote: hlasovanie

```sql
insert into public.votes (video_id, user_id, decision, viewer_type_at_vote)
values (p_video_id, auth.uid(), p_decision, v_type)
on conflict (video_id, user_id) do nothing;   -- hlas sa nedá zmeniť
return public.get_vote_result(p_video_id);
```

Funkcia overí prihlásenie, platnosť rozhodnutia a to, že video je zverejnené. Typ účtu si prečíta sama z profilu, takže ho aplikácia nemôže podvrhnúť.

### 11.2 get_vote_result: štatistika

Vráti `null`, ak používateľ o videu ešte nehlasoval. Inak vráti jeho voľbu, jeho skupinu, súčty za všetkých a za každú skupinu. Percentá z nich počíta aplikácia (`src/lib/percents.js`) tak, aby vždy dali spolu 100 %.

**Prečo funkcia a nie priame čítanie tabuľky:** tabuľka obsahuje jednotlivé hlasy konkrétnych ľudí. Funkcia vydá iba súčty a iba tomu, kto už hlasoval.

## 12. RLS POLITIKY A PRÁVA

| Tabuľka | Neprihlásený | Prihlásený | Admin |
|---|---|---|---|
| `viewer_types` | čítať | čítať | čítať |
| `profiles` | nič | čítať a meniť **svoj** (iba meno a typ účtu) | čítať všetky |
| `videos` | čítať zverejnené | čítať zverejnené | čítať, pridávať, meniť, mazať všetko |
| `votes` | nič | čítať **svoje** | čítať svoje |

Pri `profiles` povoľuje GRANT meniť iba stĺpce `display_name` a `viewer_type`. Používateľ sa teda nemôže sám urobiť adminom.

> **Častá chyba:** spoliehať sa na skryté tlačidlá. Keby bolo „admin“ iba skryté tlačidlo, ktokoľvek by mohol poslať požiadavku priamo do databázy. Tu rozhoduje databáza: zápis do `videos` RLS dovolí iba účtu s `is_admin = true`.

## 13. OVERENÉ TESTAMI

Pravidlá boli otestované 41 testami v jednej transakcii, ktorá sa na konci zrušila (rollback), takže v databáze po nich nič neostalo. Testy overili:

| Oblasť | Príklady |
|---|---|
| registrácia | profil vznikne sám, neplatný typ účtu sa zmení na `fan` |
| obmedzenia | END pred START, zlé YouTube ID → odmietnuté |
| neprihlásený | nevidí hlasy ani drafty, nemôže hlasovať |
| fanúšik | hlasuje raz, hlas sa nedá zmeniť, nevidí cudzie hlasy, nemôže sa urobiť adminom |
| rozhodca | jeho hlas patrí do skupiny rozhodcov |
| zmena typu účtu | starý hlas ostane v pôvodnej skupine |
| admin | vidí drafty, pridáva a maže videá, vidí počty hlasov |

## 14. AKO SA NASTAVÍ ADMIN

Admina nemožno vytvoriť v aplikácii. Nastavuje sa priamo v databáze:

1. Zaregistruj sa v aplikácii bežne.
2. Supabase → **Table Editor → profiles** → v riadku svojho účtu nastav `is_admin` na `true`.

Alebo v SQL Editore:

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'tvoj@email.sk');
```

Po novom prihlásení sa v hornom bare objaví červená ikona **A**.

---

# Časť 3 · Účty, prihlásenie a profil

## 15. AKO TO FUNGUJE

| Obrazovka | Čo na nej je |
|---|---|
| **Sign in** | e-mail a heslo |
| **Create account** | typ účtu (Hockey Fan / Pro Referee), meno, e-mail, heslo (aspoň 6 znakov) |
| **Profile** | počet videí, o ktorých používateľ hlasoval, e-mail, typ účtu, meno, zmena hesla, odhlásenie |

Pozerať videá sa dá aj bez účtu. Keď neprihlásený ťukne na FOUL / NO FOUL, ukáže sa okienko **Sign in to vote** s tlačidlami Create account a Sign in. Po prihlásení sa vráti späť na feed.

## 16. POJMY

| Pojem | Vysvetlenie |
|---|---|
| Supabase Auth | Časť Supabase, ktorá spravuje účty, heslá a prihlásenie. |
| Session | Záznam, že je používateľ prihlásený. Ukladá sa v prehliadači, takže po zatvorení stránky ostane prihlásený. |
| Context (React) | Spôsob, ako sprístupniť údaje (napr. kto je prihlásený) všetkým komponentom naraz. |
| Confirm email | Nastavenie Supabase: po registrácii treba kliknúť na odkaz v e-maile. |

## 17. HLAVNÉ SÚBORY

### 17.1 AuthContext.jsx: kto je prihlásený

Pri štarte načíta uloženú session a sleduje zmeny (prihlásenie, odhlásenie). Ku každému účtu načíta profil z tabuľky `profiles`. Všetky stránky potom cez `useAuth()` vedia:

```js
const { user, profile, isAdmin, loading, signOut, refreshProfile } = useAuth();
```

### 17.2 Login.jsx: prihlásenie a registrácia

```js
supabase.auth.signUp({
  email, password,
  options: {
    data: { display_name: name, viewer_type: type },   // prečíta trigger v databáze
    emailRedirectTo: window.location.origin + window.location.pathname,
  },
});
```

Chyby zo Supabase sa prekladajú na zrozumiteľné vety (napr. *Wrong e-mail or password.*).

**Prečo `emailRedirectTo` z aktuálnej adresy:** odkaz v potvrdzovacom e-maile vedie späť na adresu, kde sa človek registroval, či už je to počítač vývojára alebo zverejnená stránka.

### 17.3 Profile.jsx: profil

Zmena typu účtu ovplyvní iba budúce hlasy (pozri `viewer_type_at_vote` v kapitole 10.4). Tlačidlo **Save** je aktívne, iba keď sa niečo zmenilo. Zmenu hesla rieši okienko **Password** (`supabase.auth.updateUser`).

Admin sa na profil dostane cez tlačidlo **Profile** v administrácii, lebo ikona **A** vedie rovno do administrácie.

## 18. NASTAVENIE „CONFIRM EMAIL“

Supabase → **Authentication → Sign In / Providers → Email → Confirm email**

| | Zapnuté | Vypnuté |
|---|---|---|
| po registrácii | treba kliknúť na odkaz v e-maile | používateľ je hneď prihlásený |
| bezplatný Supabase | pošle iba pár e-mailov za hodinu | e-maily netreba |

Aplikácia funguje v oboch prípadoch. Pri zapnutom overovaní ukáže okienko *Check your e-mail*. Pre bezplatnú verziu je odporúčané **vypnuté**, inak by sa pri viacerých registráciách naraz noví ľudia nedostali k potvrdzovaciemu e-mailu.

---

# Časť 4 · Feed, prehrávanie klipov, hlasovanie a štatistika

## 19. AKO VYZERÁ FEED

```
┌──────────────────────────────┐
│ [logo] COACH CHALLENGE  MENO ◻│  horný bar
├──────────────────────────────┤
│                              │
│         video (klip)         │  ← posúva sa iba táto časť
│    hrá dookola START → END   │
│                              │
├──────────────────────────────┤
│  PLAY    0.5×    0.25×       │  pevné, patrí videu na obrazovke
│ [   FOUL   ] [  NO FOUL  ]   │  pevné, veľké tlačidlá pod palcom
└──────────────────────────────┘
```

- Posun nahor = ďalšie video, nadol = predchádzajúce. Video vždy „zacvakne“ na celú obrazovku.
- Ťuknutie do videa = pauza / prehrávanie.
- Ikona reproduktora vo videu zapne zvuk (videá štartujú stlmené).
- 0.5× a 0.25× spomalia video. Druhé ťuknutie vráti normálnu rýchlosť.

## 20. POJMY

| Pojem | Vysvetlenie |
|---|---|
| Scroll-snap | CSS vlastnosť, vďaka ktorej sa posúvanie zastaví vždy presne na jednom videu. |
| IntersectionObserver | Funkcia prehliadača, ktorá oznámi, ktoré video je práve na obrazovke. |
| YouTube IFrame Player API | Spôsob, ako ovládať YouTube video z kódu: spustiť, zastaviť, skočiť na čas. |
| Preload | Načítanie vopred, aby ďalšie video hralo hneď po posune. |

## 21. PREHRÁVANIE KLIPU

### 21.1 Iba vybraný úsek, dookola

YouTube nevie sám prehrávať úsek v slučke. Aplikácia preto každých 150 ms skontroluje čas. Keď prejde END, skočí späť na START:

```js
loopTimer = setInterval(() => {
  const t = player.getCurrentTime();
  if (t >= end || t < start - 0.5) player.seekTo(start, true);
}, 150);
```

Klip sa tak prehráva dookola, kým používateľ neodscrolluje. Tlačidlo „Replay“ preto netreba.

### 21.2 Prečo štartuje stlmené

Prehliadače (hlavne Safari na iPhone) dovolia automatické spustenie iba stlmeného videa. `playsinline` zabezpečí, že sa na iPhone video prehrá priamo v stránke, nie na celú obrazovku. Spoločné nastavenia prehrávača sú vo funkcii `playerVars()` v `src/lib/youtube.js`.

### 21.3 Ďalšie video hrá hneď po posune

| Video | Stav |
|---|---|
| na obrazovke | prehrávač beží |
| predchádzajúce a nasledujúce | prehrávač je načítaný, stlmený a zastavený na START |
| ostatné | iba náhľadový obrázok |

Po posune sa nič nenačítava, iba sa zavolá `playVideo()`. Naraz existujú najviac 3 prehrávače, takže telefón nie je zbytočne zaťažený.

> **Dobré vedieť:** na ešte nespustenom YouTube videe príkaz `seekTo` video rovno pustí. Vopred načítaný prehrávač by tak hral potichu v pozadí. Preto čaká na START vďaka parametru `start` a `seekTo` sa volá až po posune naň.

### 21.4 Prst na videu

YouTube prehrávač nedostáva dotyky (`pointer-events: none`). Nad ním je priehľadné tlačidlo: ťuknutie = pauza / prehrávanie, potiahnutie = posun feedu. Inak by prst na videu ovládal YouTube a z videa by sa nedalo odscrollovať.

Ikona ▶ sa ukáže hneď iba po pauze ťuknutím. Pri prepínaní videí sa nezobrazuje, aby neblikala. Kým sa video naozaj nerozbehne, prekrýva ho náhľadový obrázok, takže nevidno ani tlačidlá YouTube.

### 21.5 Rámček na výšku

Hokejové zábery sú na šírku (16:9), telefón je na výšku. Admin pri každom videu vyberie, ako sa zobrazí:

| | Whole video (`crop_x` prázdne) | Portrait frame (`crop_x` 0 – 1) |
|---|---|---|
| čo vidieť | celé video, hore a dole čierne pásy | výrez na celú výšku obrazovky |
| kedy sa hodí | dôležité je celé ihrisko | situácia na jednom mieste, napr. pri mantineli |

```css
/* 16:9 box vysoký ako obrazovka, posunutý do strany podľa --crop-x */
.is-cropped .video-frame {
  height: 100%;
  aspect-ratio: 16 / 9;
  left: calc(var(--crop-x) * 100%);
  transform: translateX(calc(var(--crop-x) * -100%));
}
```

**Prečo `left` aj `transform`:** `left: 100%` posunie ľavý okraj videa na pravý okraj obrazovky a `translateX(-100%)` ho vráti o celú šírku videa. Pri hodnote 1 tak pravý okraj videa sedí s pravým okrajom obrazovky, pri 0,5 je vidieť stred.

## 22. HLASOVANIE A ŠTATISTIKA

1. Ťuknutie na **FOUL** alebo **NO FOUL** → funkcia `cast_vote` uloží hlas.
2. Hneď sa ukáže okienko so štatistikou:

```
YOUR CALL: FOUL
EVERYONE
[███████████ červená ███████|██ modrá ██]
FOUL 78%                     NO FOUL 22%   ← voľba používateľa je podčiarknutá
┌ 👤 FANS ────────┐ ┌ 🎺 REFEREES ────┐
│ Foul      85%   │ │ Foul      40%   │
│ No foul   15%   │ │ No foul   60%   │
└─────────────────┘ └─────────────────┘   ← skupina používateľa má biely okraj
[▬▬▬▬▬▬▬▬▬▬▬                  ]           ← pásik: o 5 s sa okienko zavrie
```

3. Okienko sa **samo zavrie po 5 sekundách**, skôr sa zavrie ťuknutím mimo neho. Na ďalšie video sa používateľ posunie scrollom.
4. Pri už odhlasovanom videe svieti jeho voľba s nápisom **YOUR CALL** a druhé tlačidlo je stlmené. Ťuknutím na ktorékoľvek sa štatistika ukáže znova (`get_vote_result`). Hlas sa zmeniť nedá.

Keď z niektorej skupiny ešte nikto nehlasoval, namiesto percent je „–“. Zavádzajúce „0 %“ by naznačovalo, že všetci hlasovali opačne.

> **Dobré vedieť:** 5-sekundový časovač je naviazaný iba na nový výsledok (funkcia na zatvorenie je v `useRef`). Feed sa prekresľuje často, napríklad keď sa video rozbehne, a časovač by sa inak stále spúšťal odznova.

## 23. PREČO SA TLAČIDLÁ NEPOSÚVAJÚ S VIDEOM

```jsx
<div className="feed-shell">
  <section className="feed">            {/* posúva sa iba toto */}
    {videos.map((video) => <ClipPlayer … />)}
  </section>
  <PlayerControls ctrl={controller} />  {/* pevné */}
  <VoteButtons … />                     {/* pevné */}
</div>
```

Ovládanie a FOUL / NO FOUL sú mimo posúvanej časti. Vždy patria videu, ktoré je práve na obrazovke: aktívny prehrávač im cez `onController` odovzdá svoje ovládanie.

---

# Časť 5 · Administrácia klipov

## 24. ČO ADMIN VIDÍ

Červená ikona **A** v hornom bare otvorí zoznam klipov:

```
[← FEED]        CLIPS         [+ NEW]
┌────────────────────────────────────┐
│ [náhľad] NÁZOV KLIPU               │
│          PUBLISHED 0:12.0–0:19.5 · frame
│          12 votes · Foul 58% · No foul 42%
│ [EDIT]     [HIDE]      [DELETE]    │
└────────────────────────────────────┘
[PROFILE]                  [SIGN OUT]
```

| Tlačidlo | Čo robí |
|---|---|
| **+ New** | nový klip |
| **Edit** | úprava klipu |
| **Hide / Publish** | prepne Draft (vidí iba admin) ↔ Published (vidia všetci) |
| **Delete** | po potvrdení zmaže klip aj s jeho hlasmi |
| **Profile / Sign out** | profil admina a odhlásenie |

Počty hlasov vidí iba admin (funkcia `admin_video_stats`). Bežní používatelia vidia iba percentá.

## 25. EDITOR KLIPU

Editor sa zmestí na jednu obrazovku telefónu, bez scrollovania. Ovláda sa jednou rukou:

```
[← CLIPS] [https://youtu.be/…              ]
┌──────────── video 16:9 ─────────────┐   svetlý rámček = čo uvidí telefón,
│ ┌──────┐                            │   ťahá sa prstom do strán
│ │  ⟷   │                            │
└─┴──────┴────────────────────────────┘
0:37.8                            22:24.0
                                  [END]
[|███████████████████████████████████|]   ← celé video, červené úchyty sa ťahajú
[START]
[-1S] [-0.1S] [  0:37.8  ] [+0.1S] [+1S]   ← START
[-1S] [-0.1S] [  0:45.0  ] [+0.1S] [+1S]   ← END
[            PLAY / PAUSE           ]
[WHOLE VIDEO | PORTRAIT FRAME]
[Title …                    ] [PUBLISHED]
[             SAVE CLIP              ]
```

1. **Odkaz:** podporované sú `youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/shorts/…`, `…/embed/…` aj samotné 11-znakové ID (`parseYouTubeId` v `youtube.js`).
2. **Os:** jedna os cez celé video. Pri novom klipe je START na začiatku a END na konci videa. Úchyty sa ťahajú priamo na osi, START má štítok dole a END hore, aby sa pri krátkom klipe neprekrývali.
3. **Doladenie:** tlačidlá −1 s, −0,1 s, +0,1 s, +1 s pre START aj END. Horný riadok je START, dolný END. Ťuknutím na červený čas skočí video na to miesto.
4. **Prehrávanie:** video v editore štartuje stlmené (prehliadače inak nedovolia automatické spustenie). Prvé ťuknutie na Play / Pause alebo do videa zapne zvuk.
5. **Rámček:** pri *Portrait frame* sa svetlý rámček ťahá priamo po videu. Ťuknutie do videa ďalej spúšťa a zastavuje prehrávanie.
6. **Názov a stav:** ťuknutím na PUBLISHED / DRAFT sa stav prepne. **Save clip** klip uloží.

Kontroly pred uložením: platný odkaz, vyplnený názov, END aspoň 0,5 s po START a oba časy vo vnútri videa.

### 25.1 Plynulé ťahanie

```js
// ťahanie: video sa zastaví a skočí najviac raz za 200 ms
scrub(t) { … if (Date.now() - last >= 200) player.seekTo(t, true); … }
// prst pustený: jeden presný skok, video ostane stáť na tom obrázku
endScrub(t) { player.seekTo(t, true); }
```

**Prečo:** každý skok núti YouTube načítať nové dáta. Skákanie pri každom pohybe prsta by video sekalo.

> **Dobré vedieť:** po skoku na vzdialený čas YouTube chvíľu načítava a hlási ešte starý čas. Editor preto ukazuje cieľový čas, kým YouTube nedobehne (najviac 3 sekundy). Biela čiara tak neodskočí späť.

### 25.2 Rámček v editore je približný

Svetlý rámček počíta s bežným telefónom, kde má video na šírku asi 0,6 výšky. Na vyššom telefóne bude po stranách vidieť o kúsok menej, na nižšom o kúsok viac.

## 26. BEZPEČNOSŤ ADMINISTRÁCIE

| Ochrana | Kde |
|---|---|
| neprihlásený na `#/admin` → prihlásenie, potom späť do administrácie | aplikácia (pohodlie) |
| prihlásený bez práv admina → *Admins only* | aplikácia (pohodlie) |
| zápis do `videos` iba pre admina | **databáza, RLS** (skutočná ochrana) |
| drafty a počty hlasov iba pre admina | **databáza, RLS a `admin_video_stats`** |

> **Častá chyba:** nechať pre admina jednoduché heslo. Admin môže mazať videá aj s hlasmi. Uhádnuté heslo by RLS nezastavilo, lebo útočník by bol naozaj prihlásený ako admin.

> **Dobré vedieť:** niektoré YouTube videá majú zakázané vkladanie do iných stránok (často zápasy profesionálnych líg). Také video sa neprehrá ani v editore, ani vo feede. Pred uložením stačí overiť, že v editore hrá.

---

# Časť 6 · Nasadenie, prevádzka a limity

## 27. AKO JE APLIKÁCIA ZVEREJNENÁ

```
GitHub (kód)  ──►  Netlify (npm run build → dist)  ──►  prehliadač
                                                          │
                       Supabase (databáza, prihlásenie) ◄─┤
                       YouTube (videá)                  ◄─┘
```

Netlify iba zverejní hotové súbory z priečinka `dist`. Nepoužíva sa nič špecifické pre Netlify (žiadne funkcie, formuláre ani `netlify.toml`), takže aplikácia by rovnako fungovala na GitHub Pages, Verceli alebo inom statickom hostingu.

Každý `git push` do vetvy `main` spustí nové nasadenie automaticky.

## 28. NASADENIE NA NETLIFY

1. Netlify → **Add new project → Import an existing project → GitHub** → vybrať repozitár.
2. Nastavenia buildu:

| Pole | Hodnota |
|---|---|
| Branch to deploy | `main` |
| Build command | `npm run build` |
| Publish directory | `dist` |

3. **Project configuration → Environment variables:**

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | Project URL zo Supabase |
| `VITE_SUPABASE_ANON_KEY` | Publishable key (`sb_publishable_…`) |

4. **Deploy.** Aplikácia dostane adresu `https://<nazov>.netlify.app`.

> **Častá chyba:** zabudnúť na premenné prostredia alebo ich pridať až po builde. Build prejde, ale aplikácia ukáže *Database not connected*. Hodnoty `VITE_…` sa do aplikácie vložia počas buildu, preto treba po ich doplnení spustiť nový deploy (**Deploys → Trigger deploy → Deploy site**).

**Prečo kľúče v Netlify, keď sú v `.env.local`:** `.env.local` je v `.gitignore`, na GitHub sa nedostane. Netlify stavia aplikáciu z GitHubu, takže kľúče mu treba zadať zvlášť.

## 29. NASTAVENIE SUPABASE PO NASADENÍ

**Authentication → URL Configuration:**
- **Site URL:** adresa aplikácie na Netlify
- **Redirect URLs:** tá istá adresa, plus `http://localhost:5173` pre vývoj

**Prečo:** odkazy v e-mailoch od Supabase (potvrdenie účtu, obnova hesla) vedú na Site URL. Bez zmeny by viedli na `localhost`, ktorý ostatným nefunguje.

## 30. LIMITY BEZPLATNÝCH VERZIÍ

| Služba | Limit zadarmo | Spotreba aplikácie |
|---|---|---|
| Netlify | 300 kreditov mesačne, 1 GB prenosu = 20 kreditov (≈ 15 GB), kredity míňa aj každé nasadenie | prvá návšteva ≈ 0,3 MB, videá idú z YouTube |
| Supabase | 50 000 používateľov mesačne, databáza 500 MB, prenos 5 GB | hlas má pár desiatok bajtov, zoznam videí a štatistiky pár KB |

Pre stovky používateľov to stačí s veľkou rezervou.

> **Dobré vedieť:** bezplatný Supabase projekt sa **po týždni bez návštevy uspí**. Údaje ostanú, ale prihlásenie a hlasovanie nefungujú, kým sa projekt v Supabase neobnoví (**Restore project**). Pri bežnom používaní sa to nestane.

Limity sa menia (Netlify ich naposledy zmenil v apríli 2026). Aktuálne sú na netlify.com/pricing a supabase.com/pricing.

## 31. VÝKON

| Opatrenie | Účinok |
|---|---|
| videá sa prehrávajú priamo z YouTube | žiadne video neprechádza cez Netlify ani Supabase |
| administrácia je samostatný súbor (12 kB), načíta sa až pri otvorení | bežný používateľ sťahuje menej |
| logo 168 × 132 px (45 kB), favicon 64 × 64 px (4 kB) | ostré aj na displeji s vysokým rozlíšením, pritom malé |
| písma sú súčasťou aplikácie | žiadne požiadavky na cudzie servery |
| naraz najviac 3 YouTube prehrávače | plynulé posúvanie aj na slabšom telefóne |

Hlavný súbor aplikácie má po kompresii asi 145 kB. Väčšinu tvorí knižnica Supabase a React. `npm run build` pri ňom vypíše upozornenie na veľkosť (nad 500 kB pred kompresiou), ktoré je iba informačné.

## 32. PRED ZVEREJNENÍM

| Kontrola | Prečo |
|---|---|
| silné heslo admina (aspoň 12 znakov) | admin môže mazať videá |
| v kóde ani na GitHube nie je Secret key ani heslo k databáze | repozitár je verejný |
| *Confirm email* vypnuté | bezplatný Supabase pošle iba pár e-mailov za hodinu |
| Site URL v Supabase = adresa na Netlify | odkazy v e-mailoch musia viesť na správnu stránku |
| aspoň jeden zverejnený klip | inak feed ukáže iba *No videos yet* |
