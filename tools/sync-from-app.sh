#!/usr/bin/env bash
# Sincronizează vitrina publică din ../electricalvpf.app (sursa) în acest repo.
#
# electricalvpf.eu = doar site-ul de prezentare. Aplicația (login, register,
# pagini legale, planuri, oferte) și backend-ul rămân exclusiv pe
# electricalvpf.app, deci toate linkurile relative spre frontend/ devin absolute
# spre https://electricalvpf.app/frontend/.
#
# Se copiază doar starea COMMIT-uită din .app (git archive HEAD) — modificările
# necommit-uite din .app nu ajung aici. Sursa este doar citită, niciodată scrisă.
#
# Utilizare (din rădăcina electricalvpf.eu):  bash tools/sync-from-app.sh
set -euo pipefail

cd "$(dirname "$0")/.."
SRC="${SRC:-../electricalvpf.app}"
APP_URL="https://electricalvpf.app"

# Ce intră în vitrină. .eu e o dublură curată a front-end-ului .app — toate
# paginile publice trebuie să existe fizic aici, nu doar ca linkuri spre .app.
# Singura excepție (impusă de arhitectură, nu de alegere): Login și Register,
# care duc mereu spre .app, fiindcă acolo e backend-ul/contul.
# Singurele fișiere din aplicație încărcate efectiv de pagină:
#   frontend/js/config.js        — CONFIG.API_BASE_URL, AuthSession
#   frontend/js/calculator-core.js — import ES module din calculator-jt-widget.js
#   frontend/js/earthing-core.js — import ES module din earth-widget.js (Priză de pământ rapidă)
#   frontend/locales/*.json      — site/module-previews.js (previzualizările din
#                                   „Explorează”) le citește cu fetch same-origin
#   ro/index.html                 — pagina omoloagă lui index.html, generată tot
#                                    de site/tools/build-home-pages.js pe .app;
#                                    paritate completă: window.SITE_PAGE_URLS
#                                    (vezi mai jos) navighează spre ea, deci
#                                    trebuie să existe și pe .eu, nu doar pe .app.
#   electrical-quote-template/index.html,
#   ro/model-deviz-instalatii-electrice/index.html
#                                — paginile de reclamă (model ofertă UK / deviz RO)
#                                  legate din nav/help-menu prin updateResourceLinks();
#                                  pagini reale pe .eu, vizitatorul rămâne pe .eu.
PATHS=(
  index.html
  site
  frontend/js/config.js
  frontend/js/calculator-core.js
  frontend/js/earthing-core.js
  frontend/locales
  ro
  electrical-quote-template
  no
  nl
  it
  pl
  uk
  ru
  sv
  tr
  de
  LICENSE.txt
  READ-ME.txt
)
# Unelte de build ale .app (citesc frontend/locales/*.json) — nu au sens aici.
# Pagina Contact și paginile newsletterului stau doar pe .app (API-ul lor acceptă doar originea .app).
EXCLUDE=(site/tools site/contact.js site/contact.css site/newsletter-pages.css)
for l in ro no nl it pl uk ru sv tr de; do EXCLUDE+=("$l/contact"); done

git -C "$SRC" rev-parse --verify HEAD >/dev/null
echo "Sursă: $SRC @ $(git -C "$SRC" log -1 --format='%h %s')"

rm -rf index.html site frontend ro electrical-quote-template no nl it pl uk ru sv tr de
git -C "$SRC" archive --format=tar HEAD "${PATHS[@]}" | tar -x -f -
for p in "${EXCLUDE[@]}"; do rm -rf "$p"; done

printf 'electricalvpf.eu\n' > CNAME

# Paginile "home" ale vitrinei (root + variantele de limbă cu pagină proprie,
# ex. ro/index.html — vezi window.SITE_PAGE_URLS mai jos). Orice sed/verificare
# care se aplică lui index.html trebuie să se aplice identic și acestora.
HOME_PAGES=(index.html)
for lang in ro no nl it pl sv tr uk ru de; do
  [ -f "$lang/index.html" ] && HOME_PAGES+=("$lang/index.html")
done

# Paginile de reclamă (model ofertă UK / deviz RO): pagini reale pe .eu, cu
# aceleași tipare de linkuri (frontend/login, frontend/register, frontend/legal,
# frontend/js/return-site.js) ca paginile home — intră în același tratament.
RESOURCE_PAGES=()
[ -f electrical-quote-template/index.html ] && RESOURCE_PAGES+=(electrical-quote-template/index.html)
[ -f ro/model-deviz-instalatii-electrice/index.html ] && RESOURCE_PAGES+=(ro/model-deviz-instalatii-electrice/index.html)
# Modelele de ofertă NO / NL / IT / PL / UK / RU / SV / TR (pe .app din 2026-10): pagini reale și pe .eu, aceeași rescriere.
for page in no/*/index.html nl/*/index.html it/*/index.html pl/*/index.html uk/*/index.html ru/*/index.html sv/*/index.html tr/*/index.html de/*/index.html; do
  [ -f "$page" ] && RESOURCE_PAGES+=("$page")
done
PAGES=("${HOME_PAGES[@]}" "${RESOURCE_PAGES[@]}")

# Linkuri spre "frontend/..." (relative) sau "/frontend/..." (absolute pe
# același domeniu) -> absolute pe .app. Nu atinge src="frontend/js/config.js"
# (copie locală), importul "../frontend/js/calculator-core.js", fetch-ul
# same-origin "frontend/locales/..." / "/frontend/locales/..." (module-previews.js,
# merge neschimbat pe .eu fiindcă locale-urile sunt copiate local) și verificările
# gen pathname.includes("/frontend/") sau href.indexOf("/frontend/...") care
# citesc o valoare existentă, nu scriu un link.
sed -i \
  -e "s#href=\"frontend/#href=\"$APP_URL/frontend/#g" \
  -e "s#href=\"/frontend/#href=\"$APP_URL/frontend/#g" \
  -e "s#'frontend/legal/'#'$APP_URL/frontend/legal/'#g" \
  -e "s#'/frontend/legal/'#'$APP_URL/frontend/legal/'#g" \
  "${PAGES[@]}"

# Scripturi încărcate din /frontend/js/ cu <script src="...">, altele decât
# config.js și calculator-core.js (copii locale) — ex. return-site.js, folosit
# pe paginile de reclamă la fel ca pe Login/Register/legal pe .app.
sed -i \
  -e "/frontend\/js\/\(config\|calculator-core\|earthing-core\)\.js/!s#src=\"frontend/#src=\"$APP_URL/frontend/#g" \
  -e "/frontend\/js\/\(config\|calculator-core\|earthing-core\)\.js/!s#src=\"/frontend/#src=\"$APP_URL/frontend/#g" \
  "${PAGES[@]}"
sed -i \
  -e "s#href=\"frontend/#href=\"$APP_URL/frontend/#g" \
  -e "s#href=\"/frontend/#href=\"$APP_URL/frontend/#g" \
  -e "s#\`frontend/\${page}\`#\`$APP_URL/frontend/\${page}\`#g" \
  -e "s#\`/frontend/\${page}\`#\`$APP_URL/frontend/\${page}\`#g" \
  -e "s#= \"frontend/#= \"$APP_URL/frontend/#g" \
  -e "s#= \"/frontend/#= \"$APP_URL/frontend/#g" \
  -e "s#return \"frontend/#return \"$APP_URL/frontend/#g" \
  -e "s#return \"/frontend/#return \"$APP_URL/frontend/#g" \
  -e "s#\"frontend/\" +#\"$APP_URL/frontend/\" +#g" \
  -e "s#\"/frontend/\" +#\"$APP_URL/frontend/\" +#g" \
  -e "s#'/frontend/legal/'#'$APP_URL/frontend/legal/'#g" \
  site/*.js

# Tutorialele video (/demo/, din 2026-10-11) rămân găzduite pe .app (videouri în 10 limbi — nu se dublează aici):
# meniul („Vezi tutorialele”) și „▶ Vezi acum” trimit la .app/demo/ (din 2026-10-22: /demo/v/<limbă>/, fără subtitrări).
sed -i -e "s#href=\"/demo/#href=\"$APP_URL/demo/#g" "${PAGES[@]}"
sed -i -e "s#\"/demo/#\"$APP_URL/demo/#g" site/watch-now.js site/demo-videos.js

# Pagina Contact (din 2026-10-21) există doar pe .app: formularul trimite la API-ul .app, care acceptă
# cereri doar de pe .app (CORS). Linkurile „Contact” (meniu, subsol, harta din site-header.js) duc acolo.
# Fereastra de abonare (site/newsletter-popup.js) se oprește singură pe alt domeniu decât .app.
sed -i -E -e "s#href=\"((/[a-z]{2})?/contact/)\"#href=\"$APP_URL\1\"#g" "${PAGES[@]}"
sed -i -E -e "s#'((/[a-z]{2})?/contact/)'#'$APP_URL\1'#g" site/site-header.js

# Login/Register pe .app: ?returnSite=eu face ca „Back to website” să revină
# aici (frontend/js/return-site.js din .app, listă fixă de destinații).
sed -i -E \
  -e "s#($APP_URL/frontend/(login|register)\.html)\?#\1?returnSite=eu\&#g" \
  -e "s#($APP_URL/frontend/(login|register)\.html)([\"'\`])#\1?returnSite=eu\3#g" \
  "${PAGES[@]}" site/*.js

# Resursele gratuite (modelul de ofertă UK, modelul de deviz RO): de la 2026-10
# sunt pagini reale pe .eu (vezi PATHS mai sus), NU mai sunt linkuri spre .app —
# href-urile root-relative ("/electrical-quote-template/",
# "/ro/model-deviz-instalatii-electrice/") rămân neschimbate, fiindcă paginile
# există local la aceeași cale. Verificare: updateResourceLinks() din index.html
# trebuie să trimită la căi care au un index.html local, altfel vizitatorul ar
# ajunge pe un 404 (ex. dacă .app adaugă o resursă nouă și uităm să o copiem).
while IFS= read -r url_path; do
  local_file="${url_path#/}index.html"
  if [ ! -s "$local_file" ]; then
    echo "ATENȚIE: updateResourceLinks() trimite la '$url_path' dar '$local_file' nu există local — adaugă resursa în PATHS." >&2
    exit 1
  fi
done < <({ grep -oE "setAttribute\('href', ro \? '[^']*' : '[^']*'\)" index.html || true;
            grep -oE "const urls = \{[^}]*\}" site/site-header.js || true;
            grep -oE 'RESOURCE_URLS[^;]*' index.html || true; } \
          | grep -oE "['\"]/[a-z-]+(/[a-z-]+)?/['\"]" | tr -d "'\"" | sort -u)

# Harta resurselor stă din 2026-10-12 în site/site-header.js (antetul comun al .app), nu în index.html.
if ! grep -qE "const urls = \{[^}]*pl: '/pl/" site/site-header.js; then
  echo "ATENȚIE: nu găsesc harta resurselor (const urls = {…}) în site/site-header.js — verifică updateResourceLinks() din .app." >&2
  exit 1
fi

# window.SITE_PAGE_URLS: pe .app, fiecare intrare (ex. ro: "/ro/") e o pagină
# statică separată generată de site/tools/build-home-pages.js. .eu ține
# paritate completă — copiem și acele pagini (vezi PATHS/HOME_PAGES mai sus) —
# deci harta rămâne neschimbată. Verificare: fiecare URL din
# SITE_PAGE_URLS trebuie să aibă un index.html local, altfel alegerea limbii
# din dropdown ar duce la 404 (ex. dacă .app adaugă o limbă nouă cu pagină
# proprie și uităm să o adăugăm în PATHS).
while IFS= read -r url_path; do
  local_file="${url_path#/}index.html"
  if [ ! -s "$local_file" ]; then
    echo "ATENȚIE: window.SITE_PAGE_URLS trimite la '$url_path' dar '$local_file' nu există local — adaugă pagina în PATHS (și, dacă e cazul, exclude resursele ei de download)." >&2
    exit 1
  fi
done < <(grep -oE 'window\.SITE_PAGE_URLS = \{[^}]*\}' index.html | grep -oE ':[[:space:]]*"[^"]*"' | grep -oE '"[^"]*"' | tr -d '"')

# Paginile legale pe .app: același ?returnSite=eu, ca „Back to website” de acolo
# să revină aici (return-site.js îl păstrează și la schimbarea limbii/documentului).
sed -i -E '/frontend\/legal\//s#\.html(["'"'"'`])#.html?returnSite=eu\1#g' "${PAGES[@]}" site/*.js
# …și cele cu ancoră (ex. privacy.html#newsletter din fereastra de abonare, #contact-form din Contact).
sed -i -E '/frontend\/legal\//s#\.html\##.html?returnSite=eu\##g' "${PAGES[@]}" site/*.js
if grep -nE "frontend/legal/" "${PAGES[@]}" site/*.js | grep -v "returnSite=eu" | grep -q .; then
  echo "ATENȚIE: linkuri legale fără returnSite=eu." >&2
  exit 1
fi

# Fără butonul „Salvează în ofertă” pe .eu: calculul nu poate trece din .eu în
# .app (localStorage nu se partajează între domenii). Listener-ul lui folosește
# ?. , deci fără buton calculatorul funcționează neschimbat.
sed -i -e '/id="saveJTCalculation"/d' site/calculator-jt-widget.js
if grep -q 'id="saveJTCalculation"' site/calculator-jt-widget.js; then
  echo "ATENȚIE: butonul „Salvează în ofertă” nu a putut fi eliminat." >&2
  exit 1
fi

# Verificare: nu trebuie să mai rămână nicio legătură relativă spre frontend/
# în afară de fișierele copiate local.
leftover=$(grep -nE "[\"'\`]/?frontend/" "${PAGES[@]}" site/*.js \
  | grep -vE 'frontend/js/(config|calculator-core|earthing-core)\.js|frontend/locales/|includes\("/frontend/"\)|indexOf\("/frontend/' || true)
if [ -n "$leftover" ]; then
  echo "ATENȚIE: linkuri relative rămase spre frontend/:" >&2
  echo "$leftover" >&2
  exit 1
fi
missing=$(grep -nE "$APP_URL/frontend/(login|register)\.html" "${PAGES[@]}" site/*.js | grep -v 'returnSite=eu' || true)
if [ -n "$missing" ]; then
  echo "ATENȚIE: linkuri Login/Register fără returnSite=eu:" >&2
  echo "$missing" >&2
  exit 1
fi
# Fiecare limbă din LOCALES (site/module-previews.js) trebuie să aibă dicționarul
# local, altfel previzualizările din „Explorează” rămân fără texte.
for lc in $(grep -oE 'var LOCALES = \[[^]]*\]' site/module-previews.js | grep -oE '"[a-z]{2}"' | tr -d '"'); do
  if [ ! -s "frontend/locales/$lc.json" ]; then
    echo "ATENȚIE: lipsește frontend/locales/$lc.json (necesar pentru site/module-previews.js)." >&2
    exit 1
  fi
done
# ---------------------------------------------------------------------------
# SEO (decizie PO, 17 octombrie 2026 — înlocuiește decizia din 5 octombrie): originalul fiecărei pagini e pe
# .app. Canonical, hreflang, og:url, og:image și JSON-LD rămân EXACT ca pe .app (adresele absolute .app din
# pagini sunt doar aceste metadate, nu linkuri de navigare). Google adună toată puterea SEO pe .app; .eu rămâne
# o copie funcțională pentru cine intră direct. Fără sitemap pe .eu (n-ar trebui să listeze pagini al căror
# original e pe .app). Paginile nu au noindex: Google citește canonical-ul și îl urmează.
APP_URL="https://electricalvpf.app"
rm -f sitemap.xml
cat > robots.txt <<'ROBOTS'
# electricalvpf.eu — copie a vitrinei electricalvpf.app (generat de tools/sync-from-app.sh).
# Originalul fiecărei pagini e pe .app (canonical); sitemap-ul e pe https://electricalvpf.app/sitemap.xml.
User-agent: *
Allow: /
ROBOTS

# Verificări SEO — orice abatere oprește sincronizarea.
[ ! -e sitemap.xml ] || { echo "ATENȚIE: sitemap.xml nu trebuie să existe pe .eu." >&2; exit 1; }
for page in "${PAGES[@]}"; do
  url="$APP_URL/${page%index.html}"
  grep -q "<link rel=\"canonical\" href=\"$url\">" "$page" || { echo "ATENȚIE: $page nu are canonical către $url (originalul de pe .app)." >&2; exit 1; }
  if grep -qiE '<meta[^>]+name="robots"[^>]+noindex' "$page"; then echo "ATENȚIE: $page are noindex." >&2; exit 1; fi
  if grep -qE '(rel="canonical"|hreflang=|property="og:url")[^>]*electricalvpf\.eu' "$page"; then echo "ATENȚIE: $page are metadate SEO spre .eu." >&2; exit 1; fi
done

echo "OK — vitrina sincronizată. Verifică: git status && git diff"
