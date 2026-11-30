# Seria edukacyjna – Migajmy Razem

## Uruchomienie

W `app/`: `npm run dev`, następnie boczna zakładka **Seria**. Zależności i `package.json` nie zostały zmienione. Moduł używa React 19 / TypeScript, istniejących tokenów z `src/styles.css` i własnego arkusza ograniczonego klasą `.series-module`. Nie zmienia implementacji pozostałych zakładek, i18n ani PWA.

Podgląd zweryfikowany podczas implementacji: http://127.0.0.1:5175/ (wybierz Seria). Fragment `#seria` jest zgodny ze wzorcem istniejącej nawigacji: aplikacja nie odtwarza aktywnej zakładki z hasha po przeładowaniu.

## Dane i źródła

Po rozpoczęciu zadania właściciel dodał rzeczywisty plik `Seria edukacyjna.docx` w katalogu projektu. Odczytano cały dokument. Wszystkie 36 scen, tekstów lektora i oryginalnych opisów „Ruch dłoni” zaimportowano z tego źródła (bez podpisów zewnętrznych ilustracji). Brakujące wartości nadal mogą mieć `null`; wówczas generator odmawia, a statusy pozostają zablokowane. Nie dopisano scen ani lektora z pamięci. Lektor przechowywany jest bez zewnętrznego cudzysłowu z dokumentu; prompt dokłada „…”.

Tablica ma pierwszeństwo przed DOCX: `motion`, flagi i `plate_note` pochodzą ze specyfikacji. Oryginalny opis DOCX jest pokazywany osobno i **nie jest** wklejany jako obowiązująca instrukcja do promptu.

36 istniejących PNG jest referencjami `/alphabet/*.png`; nie cięto ani nie zmieniano obrazów. Obejrzano oba pliki: `z-kreska.png` zawiera **Ź z akcentem ostrym** i oznaczenie krótkiego zygzaka w dół; `z-kropka.png` zawiera **Ż z kropką** i zakrzywioną strzałkę/pętlę. Mapowanie pozostało bez zamiany. Kolejność ostatniego zestawu: U, W, Y, Z, Ź, Ż; scena i lektor są przypisane po literze, nie po pozycji w DOCX.

## Przepływ produkcji

- `draft → prompt_ready → generated → reviewed → published`; można jawnie wrócić do `draft`, co kasuje potwierdzenie zgodności.
- Brak sceny, lektora lub tekstu dłoni z DOCX oraz dowolna flaga przeglądu blokują `prompt_ready` i publikację.
- `generated` wymaga URL wideo; `reviewed` i `published` dodatkowo referencji, zgodności z tablicą i podpisu sprawdzającego.
- Zmiana URL wideo cofa rekord do szkicu i kasuje zgodność. Wycofanie wymaganych danych zatwierdzenia także cofa status.
- Zapis dotyczy wyłącznie nadpisań `video` i `review` w `localStorage` pod `miga.series.v1`. Seed pozostaje niezmieniony. Uszkodzony zapis nie jest usuwany ani automatycznie nadpisywany; UI pokazuje błąd i dane źródłowe.
- `published` to lokalny status redakcyjny, **nie publikacja w Internecie**. Nie ma backendu ani mechanizmu autoryzacji; `checked_by` jest deklaracją redaktora, nie podpisem tożsamości.
- Prompt z flagą można obejrzeć, skopiować i eksportować (oznaczenie podglądu), ale nie oznaczyć jako gotowy.
- Eksport JSON/CSV obejmuje 36 promptów, podgląd zestawu obejmuje 6. Brak danych któregokolwiek rekordu przerywa cały eksport. Grafika jest wskazana ścieżką, trzeba dołączyć ją osobno do ewentualnego przyszłego generatora.
- Nauka przechodzi przez wszystkie zestawy; film po zakończeniu przełącza znak, przy braku filmu działa przycisk „Następny”. Litera/słowo i tekstowa alternatywa ruchu znajdują się poza odtwarzaczem.

## Import DOCX bez zależności

Z katalogu `app/`:

```text
node scripts/import-series.mjs "..\Seria edukacyjna.docx" --inspect
node scripts/import-series.mjs "..\Seria edukacyjna.docx"
```

Druga komenda zapisuje wyłącznie seed po sprawdzeniu dokładnie 36 unikalnych, kompletnych wpisów i zgodnych par litera/słowo. Brak pliku, nieobsługiwany ZIP lub niepełny dokument: kod 1, bez zapisu seedu. ZIP rozpakowywany przez `node:zlib`; obsługiwane zwykłe wpisy stored/deflate, bez ZIP64 i szyfrowania, z limitem wielkości XML. Układ: `A – Auto`, `Ruch dłoni: …`, `Scena: …`, `Głos: „…”`. Zewnętrzne podpisy i dodatki poza kompletnymi wpisami nie stają się treścią scen.

**Parser został przetestowany na rzeczywistym dostarczonym DOCX i użyty do importu wszystkich 36 wpisów.** Nie jest uniwersalnym importerem dowolnego układu Worda; inny format wymaga ponownego sprawdzenia i dostosowania. Przed kolejnym importem zachowaj kopię zmienianego seedu.

## Świadome ograniczenia

- Brak generowania obrazów, wideo i płatnych wywołań; osobna decyzja właściciela jest wymagana.
- Brak edycji `motion` i `plate_note` oraz zdejmowania flag w panelu. Do potwierdzenia przez nauczyciela: ruch **Ź, Ę, K, D, F, G**; kształt **M, N, U, Y**. Zaznaczenie `matches_teacher_plate` nie obchodzi flag. Zatwierdzona korekta danych wymaga osobnej, kontrolowanej zmiany źródła.
- Brak importu DOCX w UI, ręcznego korygowania wycinków i przesyłania plików do serwera. Referencje to istniejące PNG; wideo podpina się adresem HTTP(S) lub lokalną ścieżką `/…`.
- Brak opcjonalnego podglądu głosu. Nie wygenerowano i nie dostarczono filmów; rzeczywiste odtwarzanie, napisy/transkrypcje i zgodność przyszłych filmów wymagają sprawdzenia po ich dostarczeniu. URL może wskazywać niedostępny zasób — zapis nie potwierdza poprawności pliku.
- Moduł ma polskie treści (`lang="pl"`), także po przełączeniu reszty interfejsu na EN; istniejącego systemu i18n nie zmieniano.
- Kontekst `monodisciplinary_practice` istnieje tylko jako jedna pozycja unii; nie zaimplementowano ani nie zarejestrowano fikcyjnego modułu.

## Weryfikacja

- `cd app && npm test`: **207/207**, 0 niepowodzeń, w tym 122 testy serii oraz istniejące testy PWA/i18n.
- `cd app && npm run build`: **OK** (`tsc -b && vite build`, także generowanie service workera).
- `node app/.foxora/scratch/series-e2e.mjs` z głównego katalogu: **13/13 grup sprawdzeń**. Faktyczne filtry, 36 kart, kolejność Ź/Ż, blokady, przejście do `prompt_ready`, zapis notatek i odczyt po reloadzie, pobrania JSON/CSV, 36 kroków nauki bez filmów, klawiatura/fokus, istniejąca nawigacja i PL/EN.
- Chromium, 1280×900 i 390×844: obejrzano zrzuty; w natywnym podglądzie DOM brak poziomego przepełnienia dla siatki i szczegółów. Pięć audytów axe WCAG A/AA (siatka desktop/mobile, szczegóły desktop/mobile, nauka desktop): 0 naruszeń. Nie jest to pełna certyfikacja WCAG.
- E2E: brak wyjątków strony, błędów konsoli i odpowiedzi HTTP ≥400. Testy używają odizolowanego profilu, nie zmieniają danych użytkownika.
- Pierwsze przebiegi E2E zatrzymały się na błędnych założeniach selektorów/oczekiwanej angielskiej etykiety i zachowanym filtrze zestawu. Poprawiono testy według rzeczywistego UI; doprecyzowano stabilne nazwy ARIA kontrolek. Końcowy przebieg przeszedł w całości.
- LSP hosta zgłosił niedostępny serwer TypeScript; nie instalowano niczego. Sprawdzenie typów wykonał pomyślnie rzeczywisty `tsc -b`.

## Pliki implementacji (ścieżki od katalogu projektu)

- `app/src/App.tsx` — jedyny zmieniony istniejący plik aplikacji; integracja zakładki i nagłówka.
- `app/src/modules/contract.ts`
- `app/src/modules/registry.ts`
- `app/src/modules/series/data/series.seed.json`
- `app/src/modules/series/model.ts`
- `app/src/modules/series/motion.ts`
- `app/src/modules/series/status.ts`
- `app/src/modules/series/prompt.ts`
- `app/src/modules/series/filters.ts`
- `app/src/modules/series/store.ts`
- `app/src/modules/series/components/SeriesPage.tsx`
- `app/src/modules/series/components/SignDetail.tsx`
- `app/src/modules/series/components/SignMedia.tsx`
- `app/src/modules/series/components/LearnMode.tsx`
- `app/src/modules/series/components/ProductionPanel.tsx`
- `app/src/modules/series/components/series.css`
- `app/src/modules/series/series.test.ts`
- `app/src/modules/series/README.md`
- `app/scripts/import-series.mjs`

Pomocnicze dowody weryfikacji (nie do archiwum produkcyjnego): `app/.foxora/scratch/series-e2e.mjs`, `series-1280.png`, `series-390.png`, `series-detail-390.png` w tym samym katalogu. `app/dist/` jest wynikiem standardowego buildu.
