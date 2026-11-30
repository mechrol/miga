# Miga — tłumacz polskiego alfabetu palcowego

Licencja: **MIT OR Apache-2.0** (dwulicencyjnie, zob. `LICENSE-MIT` i `LICENSE-APACHE`).

**Prototyp – rozpoznaje alfabet palcowy po Twojej kalibracji; nie jest tłumaczem PJM.**

Lokalne narzędzie do kalibracji kształtów jednej dłoni, składania tekstu i nauki 36 znaków z dostarczonej tablicy „migowe love”. Bez gotowych danych liter i bez udawanych predykcji. Pojedyncza ilustracja to wzór dla człowieka, nie dane treningowe.

## Język interfejsu / Interface language

Domyślny język to polski. Przyciski **PL / EN** w nagłówku przełączają język (także z klawiatury); wybór jest zapisywany lokalnie pod `miga.language.v1`, niezależnie od kalibracji. Tłumaczone są wszystkie zakładki, komunikaty, opisy dostępności oraz tytuł i opis strony. Litery polskiego alfabetu palcowego i podpisy na tablicy „migowe love” pozostają bez zmian; własny tekst użytkownika również nie jest tłumaczony. Odczyt mowy nadal korzysta wyłącznie z lokalnego polskiego głosu.

Polish is the default. Use **PL / EN** in the header to switch; the choice is saved on this device. The interface and messages are translated, not the Polish fingerspelling alphabet labels, reference images or your own text. This remains an unverified prototype, not a sign language translator.

## Wymagania i uruchomienie

Środowisko developerskie: Windows, cmd.exe, Node.js 26, npm 11. Aplikacja webowa jest przeznaczona dla współczesnych przeglądarek z WebAssembly, Canvas, `getUserMedia` i service workerami. Interfejs sprawdzono w Chromium w rozmiarach desktopowych i mobilnych; ta weryfikacja emulacyjna nie zastępuje testów na fizycznym iPhonie/Androidzie ani w rzeczywistym Safari/Firefox. GPU jest preferowane, CPU stanowi tryb zapasowy. Python nie jest potrzebny.

Z katalogu głównego projektu:

```cmd
cd app
npm install
npm run dev
```

Otwórz **rzeczywisty adres wypisany przez Vite** (domyślnie `http://127.0.0.1:5173`, przy zajętym porcie może być inny). Serwer nasłuchuje tylko na `127.0.0.1`. Kamera wymaga localhost/loopback lub HTTPS i zgody przeglądarki. Zakończenie pracy serwera: `Ctrl+C`.

Zachowano stack z `../.foxora/rules/stack.md`: **Vite + React + TypeScript + Tailwind CSS**, testy **Vitest**, punkty dłoni **@mediapipe/tasks-vision / HandLandmarker**. Nie zmieniano głównych reguł ani obrazu źródłowego.

### Zasoby i praca offline

`npm install` uruchamia `postinstall` → `npm run setup`. To samo można wywołać ręcznie:

```cmd
npm run setup
```

1. `scripts/setup-assets.mjs` kopiuje `node_modules/@mediapipe/tasks-vision/wasm` do `public/mediapipe/wasm`.
2. Pobiera jednorazowo `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task` do `public/models/hand_landmarker.task`. Istniejący niepusty plik jest pomijany. Pobieranie jest atomowe; niekompletny transfer nie zastępuje modelu. Błąd sieci kończy skrypt kodem 1 i polską instrukcją ponowienia. Jeśli istniejący model jest uszkodzony, świadomie usuń wyłącznie ten wygenerowany plik i ponów setup.
3. `scripts/crop-alphabet.mjs` używa `sharp`: odczytuje **bez modyfikacji** `../Image_20261130_0001.jpg`, tworzy 36 plików `public/alphabet/<id>.png`, `src/data/alphabet.ts` oraz arkusz kontrolny `.foxora-check/arkusz-kafelkow.png`. Skorygowano granice i usunięto drobne fragmenty sąsiednich pól w pustych marginesach; zachowano dłonie, podpisy i strzałki. Arkusz obejrzano narzędziem odczytu obrazów.

Pierwsza instalacja i kompilacja wymagają sieci do npm i jednorazowego pobrania modelu. Po uruchomieniu service workera aplikacja zapisuje w cache kod, manifest, ikony, ilustracje, pliki WASM oraz model MediaPipe (łącznie około 30 MB). Dzięki temu jej interfejs i lokalne rozpoznawanie punktów dłoni działają offline po co najmniej jednym pełnym załadowaniu online. Dostęp do kamery nadal wymaga zgody i bezpiecznego kontekstu (HTTPS albo localhost); sam offline nie uruchomi aplikacji, jeśli nie została wcześniej otwarta/zainstalowana i nie ma lokalnego serwera lub dostępnej kopii PWA. Próbki kalibracji pozostają w localStorage danego hosta/przeglądarki, nie są częścią cache.

## PWA: instalacja, offline i aktualizacje

W trybie developerskim service worker jest wyłączony. Sprawdź instalowalny build lokalnie:

```cmd
npm run build
npm run preview
```

Otwórz adres preview wypisany przez Vite. `localhost` jest traktowany jako bezpieczny kontekst. Zainstaluj aplikację z menu przeglądarki/instalatora. Preview na `127.0.0.1` jest dostępny tylko na tym komputerze, nie na telefonie. Na urządzeniu mobilnym serwuj **cały katalog `dist/`** przez hosting HTTPS (albo poprawnie skonfigurowany serwer HTTPS w sieci lokalnej); adres `localhost` na telefonie wskazuje sam telefon. Wymagany jest poprawny typ MIME dla `manifest.webmanifest`; nie używaj `file://`. Bazowy deployment zakłada hosting w katalogu głównym domeny (`/`).

- **Android — Chrome/Edge:** po spełnieniu kryteriów przeglądarka pokaże przycisk „Zainstaluj aplikację” lub pozycję „Zainstaluj aplikację” w menu. Kliknij i zaakceptuj systemowe okno.
- **iPhone/iPad — Safari:** iOS nie udostępnia standardowego przycisku `beforeinstallprompt`; wybierz **Udostępnij → Dodaj do ekranu głównego**. Inne przeglądarki na iOS mogą wymagać przejścia do Safari.
- **Desktop:** Chrome/Edge zwykle oferują instalację w pasku adresu lub menu. Jeśli przeglądarka nie udostępnia promptu, aplikacja nie obiecuje instalacji.
- **Aktualizacja:** nowy service worker czeka na decyzję zamiast po cichu przeładować aplikację. Gdy pojawi się przycisk „Aktualizuj”, użyj go, aby aktywować nową wersję i odświeżyć stronę. Stare cache Workbox są sprzątane po aktualizacji.
- **Offline:** najpierw otwórz aplikację i zaczekaj na pobranie plików, szczególnie modelu i WASM. Po tym interfejs, kafelki i inferencja MediaPipe są lokalne. Instalacja sama w sobie nie omija wymogu HTTPS dla wdrożenia poza localhost ani uprawnień kamery.

Manifest, pliki ikon, service worker i precache generuje `vite-plugin-pwa`/Workbox. Wersja PWA jest sprawdzana w buildzie; `npm run dev` celowo nie rejestruje service workera. W `dist/` nie umieszczamy skryptów ani zrzutów z `.foxora-check/`. Nie sprawdzono instalacji na fizycznych urządzeniach ani rzeczywistych Safari/Firefox; Chromium emulowane nie jest równoważne natywnym testom mobilnym.

## Kalibracja krok po kroku

1. Otwórz **Kalibrację** i naciśnij **Uruchom kamerę**. Zezwól na dostęp. Zaczekaj na `Model MediaPipe: Gotowy · GPU` lub `CPU (tryb zapasowy)`.
2. Wybierz rękę dominującą. Używaj tej samej ręki podczas kalibracji i tłumaczenia. Zmiana ręki usuwa poprzednie próbki dopiero po potwierdzeniu; wcześniej możesz je wyeksportować.
3. Wybierz kafelek litery. Zacznij np. od **A, B, L**, potem dodawaj pozostałe litery statyczne. Kalibruj podobne litery w osobnych nagraniach, aby agent miał z czym je porównać.
4. Ustaw całą dłoń i nadgarstek jak na ilustracji. Zapewnij jednolite tło i rozproszone oświetlenie. Naciśnij **Nagraj próbki**.
5. Odliczanie trwa 3 sekundy. Następnie utrzymaj kształt przez około 3 sekundy. Nagrywane jest do 30 klatek punktów, nie wideo. Przy wolnym urządzeniu liczba może być mniejsza; poniżej 15 próbek nagranie nie jest zapisywane. Powtórz nagranie z niewielką zmianą kąta i odległości.
6. Po zapisie licznik kafelka wzrasta, a próbki trafiają do localStorage. Limit całego zbioru to 3000 próbek. Brak miejsca lub dostępu do pamięci jest zgłaszany, a nie ukrywany.
7. Opcjonalnie uruchom **Oblicz ocenę**. Leave-one-out pokazuje dokładność per litera i najczęstsze pomyłki **na Twoich próbkach, nie ogólną skuteczność**. Klatki z jednego nagrania są podobne, więc ten wynik może być bardzo optymistyczny. Ocena nie jest niezależnym badaniem na innych osobach.
8. Zrób kopię **Eksportuj JSON**. **Importuj JSON** sprawdza schemat i po potwierdzeniu zastępuje całą kalibrację. Usunięcie litery lub całego zbioru także wymaga potwierdzenia.

Litery dynamiczne można kalibrować **wyłącznie jako kształt dłoni**. Interfejs wyświetla ostrzeżenie; próbka nie uczy ruchu. Kalibrowanie litery dynamicznej wraz z jej podobną bazą może zwiększyć liczbę pomyłek.

## Tłumacz i decyzje agenta

Bez kalibracji widoczny jest stan pusty z przyciskiem przejścia do niej. Po kalibracji i uruchomieniu kamery:

- Podgląd i szkielet są lustrzane. HandLandmarker pracuje w trybie **VIDEO**, maksymalnie z **1 dłonią**.
- Bieżący odczyt zawiera literę, udział ważonych głosów oraz do trzech dostępnych kandydatów. Gdy skalibrowano mniej niż trzy klasy, kandydatów jest odpowiednio mniej. Pewność nie jest prawdopodobieństwem poprawności.
- Jawna maszyna stanów: **brak dłoni → wykryto → stabilizacja → zatwierdzenie**, z dodatkowym stanem **odrzucono**. Domyślnie potrzeba 12 kolejnych wyników tej samej litery, pewności co najmniej 75% i przewagi co najmniej 20 punktów procentowych nad drugim kandydatem. Suwaki zmieniają te warunki i czas spacji.
- Zatwierdzony kształt jest blokowany do zmiany na inny wiarygodny kształt lub zabrania dłoni. Chwilowe odrzucenie, zmiana suwaka i przełączenie eksperymentu nie zwalniają blokady. Aby powtórzyć tę samą literę, zabierz dłoń i pokaż ją ponownie.
- Brak dłoni przez domyślnie 1,5 s dopisuje jedną spację, jeśli tekst nie jest pusty i nie kończy się spacją.
- Bufor pozwala kopiować, usuwać ostatni znak, czyścić z potwierdzeniem i wstawiać spację. Jest tymczasowy — przeładowanie strony go zeruje. Zatwierdzenia mają obszar `aria-live`.
- Dziennik przechowuje maksymalnie 60 ostatnich decyzji. Powtarzające się identyczne odrzucenia są scalane. Wyjaśnia np. zbyt małą pewność, niewystarczający margines lub wyjście poza zakres kalibracji.
- Web Speech API używa `pl-PL` i **wyłącznie lokalnego polskiego głosu** (`localService`). Gdy go brak lub przeglądarka nie udostępnia mowy, przycisk jest niedostępny z objaśnieniem. Nie uruchamiamy zdalnego głosu wbrew lokalnemu charakterowi aplikacji.

Przejście do nauki lub ograniczeń zatrzymuje kamerę. W Kalibracji nie są dopisywane litery do tekstu. Interfejs osobno obsługuje odmowę zgody, brak kamery, zajętą kamerę, błędy ładowania modelu oraz analizy klatki.

### Eksperyment ruchu — domyślnie wyłączony

Przełącznik w Tłumaczu włącza **niezweryfikowaną heurystykę**, wyłącznie:

| Kształt bazowy | Kierunek na lustrzanym podglądzie | Wynik |
|---|---|---|
| C | ↓ | Ć |
| N | ↓ | Ń |
| O | ↓ | Ó |
| S | ↓ | Ś |
| L | ← | Ł |
| B | → | SZ |

Wymaga kalibracji litery bazowej. Analizuje nadgarstek z ostatnich 0,8 s: ruch musi trwać co najmniej 250 ms, mieć przemieszczenie co najmniej 0,1 szerokości/wysokości znormalizowanego obrazu, być w większości prostoliniowy i mieć dominującą oś. Poziomy kierunek kamery jest odwracany zgodnie z lustrzanym podglądem. Wynik ruchu jest utrzymywany przez 0,8 s do stabilizacji. Zacznij ruch od razu po pokazaniu kształtu, zanim agent zatwierdzi bazę; jeśli baza została już zatwierdzona, zabierz dłoń i spróbuj ponownie. Nie rozpoznajemy innych trajektorii, rotacji ani ruchów samych palców. Nie przeprowadzono walidacji językowej ani testów prawdziwych gestów.

## Alfabet i nauka

36 kafelków z oryginalnym podpisem i oznaczeniem rodzaju. Zgodnie ze strzałkami tablicy:

- **Statyczne (16):** A B C E I L M N O P R S T U W Y.
- **Dynamiczne (20):** Ą CH CZ Ć D Ę F G H J K Ł Ń Ó RZ SZ Ś Z Ź Ż.
- **Nieobsługiwane:** Q, V, X, cyfry i pozostałe znaki spoza tablicy (interpunkcja również jest oznaczana jako nieobsługiwana).

Tokenizer ignoruje wielkość liter, normalizuje Unicode NFC, zachowuje odstępy i domyślnie wybiera **CH, CZ, RZ, SZ** przed pojedynczymi literami. To świadome uproszczenie, nie analiza językowa: np. „marznąć” wymaga czasem rozdzielenia R i Z. Przełącznik rozbija wszystkie dwuznaki. Sekwencję można odtwarzać jako pokaz slajdów (0,4–3 s/znak), zatrzymać, uruchomić od początku lub wybrać konkretny znak. Statyczna ilustracja z oznaczeniem ruchu nie jest animacją pełnego gestu.

## Architektura

- `src/hooks/useCamera.ts`: zarządzanie zgodą, strumieniem i zasobami MediaPipe; GPU → CPU przy błędzie inicjalizacji; rysowanie punktów i połączeń na Canvas. Wszystkie adresy zasobów są lokalne.
- `src/lib/normalize.ts`: 21 punktów `(x,y,z)` → 63 cechy. Odjęcie nadgarstka, dzielenie przez odległość 3D nadgarstek → MCP palca środkowego (punkt 9), odbicie osi x lewej ręki. Brak niejawnej korekty obrotu.
- `src/lib/classifier.ts`: k-NN, `k=5`, odległość RMS po 63 cechach, głos `1/(odległość+0,0001)²`. Pewność to udział sumy ważonych głosów. Dla klasy próg odrzucenia to większa z wartości: `0,12` albo `2,5 × percentyl 95` odległości do najbliższej innej próbki tej klasy; pojedyncza próbka korzysta z zachowawczego progu `0,18`. Jeśli najbliższa próbka przekracza promień swojej klasy, wynik jest nieznany niezależnie od pewności głosowania. Wygładzanie obejmuje do pięciu klatek, a odrzucenie ma pierwszeństwo przed historią.
- `src/lib/agent.ts`: czysta maszyna stanów, blokada powtórzeń i spacja po przerwie. Domyślne ustawienia są jawne.
- `src/lib/motion.ts`, `tokenizer.ts`, `storage.ts`: testowalne trajektorie, tokenizacja oraz walidacja JSON.
- `src/lib/evaluate.worker.ts`: ocena leave-one-out poza głównym wątkiem UI, bez użycia ocenianej próbki w głosowaniu ani estymacji promienia.
- `src/components/`: Kalibracja, Nauka i Ograniczenia; `src/App.tsx` łączy kamerę, agent, stan i tekst. `src/styles.css` zawiera responsywny styl i import Tailwind.
- `src/data/alphabet.ts`: metadane generowane przez skrypt wycinający, bez ręcznie wymyślonych wzorców liczbowych.

Schemat kalibracji: `{ version: 1, hand: "right" | "left", samples: [{ letter, vector: number[63], session, at }] }`. Walidator sprawdza wersję, zbiór liter, rękę, długość, skończoność i zakres współrzędnych, normalizację nadgarstka/MCP oraz metadane. Limit 12 MB / 3000 próbek; obce pola są usuwane. Klucz localStorage: `miga.kalibracja.v1`. Niepoprawny import nie zmienia obecnego zbioru. Błąd odczytu nie nadpisuje automatycznie starego zapisu.

## Testy i build

```cmd
npm test
npm run build
npm run preview
```

`npm test` = jednorazowe `vitest run`. `npm run build` = `tsc -b && vite build`. `dist/` jest statycznym wynikiem ze skopiowanymi zasobami lokalnymi; serwuj katalog przez lokalny HTTP, nie `file://`.

Testy obejmują normalizację, lewą rękę, k-NN i odrzucenie, wygładzanie, leave-one-out, tokenizację, maszynę stanów, przerwy, brak podwójnych zatwierdzeń, kierunki w lustrze i walidację importu. Syntetyczne dane z `test-fixtures.ts` służą wyłącznie testom i nie trafiają do aplikacji.

Dowody weryfikacji, zrzuty i skrypty QA są w `.foxora-check/` (poza buildem), szczegóły w [WERYFIKACJA.md](.foxora-check/WERYFIKACJA.md). Do ponowienia testów przeglądarkowych:

```cmd
npx playwright install chromium
set MIGA_URL=http://127.0.0.1:5173/
node .foxora-check/browser-check.mjs
node .foxora-check/accessibility-errors.mjs
node .foxora-check/pipeline-check.mjs
```

Najpierw uruchom serwer; `MIGA_URL` ustaw na jego **faktyczny** adres bez końcowej spacji w wartości. Skrypty korzystają z izolowanych profili, nie danych osobistego Chrome. `browser-check` sprawdza prawdziwy model na fałszywej kamerze; `pipeline-check` jawnie podstawia syntetyczne punkty wyłącznie w swoim profilu testowym i nie dowodzi rozpoznawania dłoni. Test CPU wymusza kontrolowaną awarię inicjalizacji GPU i następnie uruchamia prawdziwy detektor CPU.

## Prywatność

Obraz kamery i punkty **nie opuszczają przeglądarki**. Brak backendu, analityki, zewnętrznych fontów, CDN oraz API LLM podczas używania. Nie zapisujemy nagrań. localStorage zawiera cechy kształtu dłoni, więc eksporty należy traktować jako dane użytkownika. Próbki są przypisane do profilu, protokołu, hosta i portu — `localhost` i `127.0.0.1` lub inny port oznaczają inny magazyn. Zalecany regularny eksport. Tekst i dziennik są tylko w pamięci do przeładowania. Mowa używa jedynie głosu oznaczonego przez przeglądarkę jako lokalny.

## Ograniczenia i dalsze kroki

Nie obsługujemy tłumaczenia PJM/SJM, słów migowych, mimiki ani gramatyki przestrzennej. Nie ma potwierdzonej dokładności rozpoznawania ani wbudowanego modelu polskich liter. Jakość k-NN zależy od kalibracji, pozycji, oświetlenia i kamery. Litery dynamiczne poza opisanym eksperymentem **nie są rozpoznawane**. To nie narzędzie do komunikacji krytycznej ani zastępstwo tłumacza.

Aby rozwijać prototyp odpowiedzialnie, potrzebne są:

1. **Nagrania wielu migających osób** z etykietami, licencją na uczenie oraz zgodami i podstawą RODO; inne osoby/sesje powinny stanowić niezależny zbiór testowy.
2. **Głuchy ekspert lub tłumacz PJM** do weryfikacji wariantów tablicy, poprawności gestów i kierunków. Prawa do dostarczonej ilustracji nie są tu rozstrzygane; przed publikacją sprawdź licencję i zgodę właściciela.
3. **Model sekwencyjny** (np. LSTM/Transformer na trajektoriach) dla liter wymagających ruchu, zamiast heurystyk pojedynczych strzałek.
4. **Legalny opisany korpus PJM** i współpraca społeczności do osobnego tłumaczenia leksykalnego.
5. **Opcjonalna korekta LLM** tylko jako odrębna decyzja użytkownika, z kluczem API, jawną zgodą na wysyłanie tekstu i analizą prywatności. Obecnie takiej integracji nie ma.
6. **Testy z użytkownikami**, ręczne sprawdzenie czytników ekranu i badania skuteczności, również dla podobnych liter i nowych osób.
7. **Dobre oświetlenie i kamera**, testy różnych urządzeń, warunków i wydajności. Nie wykonano próby na prawdziwej dłoni ani językowej walidacji eksperymentu.
