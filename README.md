# RPN-räknare – gemensam webbplats

En landningssida med tre avdelningar, byggd för GitHub Pages. Ren HTML och CSS, inget byggsteg.

```
index.html     Landningssidan
rpn1xc/        RPN 1xC (iPhone, iPad, Mac)
RPN112C/       RPN 112C (Apple Watch)
RPN116C/       RPN 116C (Apple Watch)
assets/        Landningssidans filer och den gemensamma toppraden
404.html       Gemensam felsida, rättar även fel versaler i adressen
```

Mappnamnens versaler ska vara exakt som ovan.

## Publicera

Med repot `JonasHedberg.github.io` får avdelningarna samma adresser som idag, så länkarna i App Store Connect behöver inte ändras.

1. Skapa ett publikt repo som heter **JonasHedberg.github.io**.
2. Lägg **innehållet** i denna mapp i roten på `main`. Ta med den dolda filen `.nojekyll`
   (visa dolda filer i Finder med Cmd+Shift+punkt).
3. **Settings → Pages:** *Deploy from a branch*, `main`, `/ (root)`.
4. Kontrollera att https://jonashedberg.github.io/ visar landningssidan.
5. I vart och ett av de gamla repona (`RPN1xC`, `RPN112C`, `RPN116C`): **Settings → Pages → Unpublish site**.
   Så länge de gamla sidorna är publicerade går de före mapparna i det nya repot.
6. Vänta några minuter och kontrollera hjälp-, support- och integritetssidorna för alla tre apparna.

**Ta inte bort de gamla repona.** Supportsidornas länkar till GitHub Issues pekar fortfarande dit.

## Annat reponamn eller egen domän

Interna länkar är relativa, men `404.html`, `sitemap.xml`, `robots.txt` och taggarna
`canonical` / `og:` förutsätter att sidan ligger på https://jonashedberg.github.io/.
Ändra dem om du väljer en annan adress.
