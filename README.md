# Sito microcredito · Job Academy

Sito statico (HTML, CSS, poco JavaScript), senza dipendenze.

- `src/` sorgenti, con `{{SITE_URL}}` al posto dell'indirizzo pubblico.
- `node build.mjs https://microcredito.jobacademysrl.com` crea `docs/` (con il file `CNAME`), la cartella che GitHub Pages pubblica.
- Il modulo salva dati e allegati nel database Supabase della piattaforma MIA (lo stesso di agenti.jobacademysrl.com, funzione `submit_client`, bucket `documenti-clienti`) e chiama la funzione `notifica-cliente`, che manda l'email a info@jobacademyilma.com e al cliente. Le richieste compaiono nell'area Amministrazione di agenti.jobacademysrl.com. Con `?ref=CODICE` nell'indirizzo la richiesta va all'agente con quel codice.
- `src/supabase.js` è la libreria ufficiale `@supabase/supabase-js` (licenza MIT, `src/supabase-LICENSE.txt`), copiata qui per non dipendere da CDN.
- SEO/GEO: titolo e descrizione, canonical, Open Graph (`og.png`), JSON-LD (Organization, WebSite, Service, FAQPage),
  `sitemap.xml`, `robots.txt` aperto anche ai crawler AI, `llms.txt` con i fatti chiave.
- Stile: token derivati dalle misure di reverse-brand (palette neutra, bottoni a pillola, card con raggio 20px, base 4px, bande chiare/scure). Nessun logo, font o immagine di terzi.

Pubblicato su https://microcredito.jobacademysrl.com (GitHub Pages, repository JobAcademysrl/microcredito, cartella `docs/`).
DNS su IONOS: CNAME `microcredito` → `jobacademysrl.github.io`.

## Second brain

`second-brain/` contiene il canon e le note del microcredito (network agenti a 4 livelli, punti informativi, percorso cliente, documenti, normative). Non viene pubblicato dal sito (il build copia solo `src/`). I dati di clienti e agenti stanno solo nel cruscotto Notion: vedi `second-brain/README.md`.
