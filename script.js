/* ============================================================
   immobilien contor hasbargen – Rendite-Rechner
   Berechnungslogik – unverändert gegenüber Originalversion
   ============================================================ */

var typ = 'tragen';

// Typ-Karten
document.querySelectorAll('.typ').forEach(function(karte) {
  karte.addEventListener('click', function() {
    document.querySelectorAll('.typ').forEach(function(k) { k.classList.remove('aktiv'); });
    karte.classList.add('aktiv');
    typ = karte.dataset.typ;

    // Rechner freischalten
    var rechner = document.getElementById('rechner');
    var hinweis = document.getElementById('sperr-hinweis');
    var warGesperrt = rechner.classList.contains('gesperrt');
    rechner.classList.remove('gesperrt');
    if (hinweis) hinweis.style.display = 'none';
    if (warGesperrt) rechner.scrollIntoView({ behavior: 'smooth', block: 'start' });

    rechnen();
  });
});

function euro(x) { return Math.round(x).toLocaleString('de-DE') + ' €'; }
function prozent(x) { return (Math.round(x * 10) / 10).toLocaleString('de-DE') + ' %'; }
function num(id) { return parseFloat(document.getElementById(id).value) || 0; }

function rechnen() {
  var kaufpreis  = num('kaufpreis');
  var nk         = num('nk');
  var moebel     = num('moebel');
  var nachtpreis = num('nachtpreis');
  var naechte    = num('naechte');
  var eigen      = num('eigen');
  var service    = num('service');
  var hausgeld   = num('hausgeld');
  var sonstiges  = num('sonstiges');
  var ruecklage  = num('ruecklage');

  // Anzeige der Reglerwerte
  document.getElementById('w-nk').textContent      = prozent(nk);
  document.getElementById('w-nacht').textContent   = euro(nachtpreis);
  document.getElementById('w-eigen').textContent   = eigen + (eigen === 1 ? ' Woche' : ' Wochen');
  document.getElementById('w-service').textContent = prozent(service);

  // Eigennutzung deckelt die vermietbaren Nächte
  var maxNaechte = 365 - eigen * 7;
  if (naechte > maxNaechte) { naechte = maxNaechte; document.getElementById('naechte').value = naechte; }
  document.getElementById('w-naechte').textContent = naechte;

  var einnahmen   = naechte * nachtpreis;
  var kosten      = einnahmen * service / 100 + hausgeld * 12 + sonstiges + ruecklage;
  var ueberschuss = einnahmen - kosten;
  var invest      = kaufpreis * (1 + nk / 100) + moebel;

  var brutto = invest > 0 ? einnahmen / invest * 100 : 0;
  var netto  = invest > 0 ? ueberschuss / invest * 100 : 0;

  document.getElementById('e-invest').textContent    = euro(invest);
  document.getElementById('e-einnahmen').textContent = euro(einnahmen);
  document.getElementById('e-kosten').textContent    = euro(kosten);
  document.getElementById('e-haupt').textContent     = (ueberschuss >= 0 ? '+' : '−') + ' ' + euro(Math.abs(ueberschuss));
  document.getElementById('e-brutto').textContent    = prozent(brutto);
  document.getElementById('e-netto').textContent     = prozent(netto);

  // Break-even-Nächte
  var nettoNacht = nachtpreis * (1 - service / 100);
  var fixkosten  = hausgeld * 12 + sonstiges + ruecklage;
  var breakEven  = nettoNacht > 0 ? Math.ceil(fixkosten / nettoNacht) : 0;

  // Typ-abhängiges Fazit
  var fazit   = '';
  var ctaText = 'Zeig mir passende Objekte. ★';

  if (typ === 'urlaub') {
    if (eigen === 0) {
      fazit = 'Du willst selbst nutzen, hast aber 0 eigene Wochen eingestellt. Schieb den Regler hoch – sonst rechnen wir am Leben vorbei.';
    } else if (ueberschuss >= 0) {
      fazit = 'Deine ' + eigen + (eigen === 1 ? ' Urlaubswoche kostet' : ' Urlaubswochen kosten') + ' dich: nichts. Die Gäste zahlen deinen Urlaub – und es bleiben sogar ' + euro(ueberschuss) + ' im Jahr übrig.';
      ctaText = 'Läuft. Zeig mir passende Objekte. ★';
    } else {
      var proWoche = Math.abs(ueberschuss) / eigen;
      fazit = 'Deine eigene Urlaubswoche kostet dich effektiv ' + euro(proWoche) + '. Zum Vergleich: Dafür bekommst du in den Kaiserbädern kaum eine Hotelwoche in erster Reihe – und die Wohnung gehört dir trotzdem.';
      ctaText = 'Zeig mir Objekte, die das noch besser können. ★';
    }
  } else if (typ === 'tragen') {
    if (ueberschuss >= 0) {
      fazit = 'Sie trägt sich. Ab ' + breakEven + ' vermieteten Nächten bist du bei null – du planst mit ' + naechte + '. Alles darüber ist Puffer. Passt.';
      ctaText = 'Trägt sich. Jetzt fehlt nur das Objekt. ★';
    } else {
      var fehlen = Math.max(0, breakEven - naechte);
      fazit = 'Noch trägt sie sich nicht: Es fehlen rund ' + fehlen + ' Nächte bis zur schwarzen Null (Break-even bei ' + breakEven + ' Nächten). Stellschrauben: Nachtpreis, Auslastung oder weniger eigene Wochen in der Hochsaison.';
      ctaText = 'Da geht mehr. Zeig uns, was du suchst. ★';
    }
  } else {
    if (netto >= 4) {
      fazit = 'Netto ' + prozent(netto) + ' – das ist für eine Ferienimmobilie am Wasser eine starke Nummer. Aber Vorsicht: So gute Zahlen verdienen einen zweiten Blick auf die Annahmen.';
      ctaText = 'Starke Zahlen. Sichern wir sie mit dem richtigen Objekt. ★';
    } else if (netto >= 2.5) {
      fazit = 'Netto ' + prozent(netto) + ' – solide für die Kaiserbäder. Ferienimmobilien am Meer kaufst du nie nur wegen der Rendite, sondern wegen Lage, Wertstabilität und Nachfrage. Und die stimmt hier.';
      ctaText = 'Solide gerechnet. Jetzt fehlt nur das Objekt. ★';
    } else if (netto >= 0) {
      fazit = 'Netto ' + prozent(netto) + ' – ehrlich gesagt: mager. Entweder die Annahmen sind zu vorsichtig, der Kaufpreis ist zu sportlich, oder das Objekt ist nichts für einen reinen Rendite-Käufer.';
      ctaText = prozent(netto) + '? Da geht mehr. Zeig uns, was du suchst. ★';
    } else {
      fazit = 'Das Ding kostet dich jedes Jahr Geld. Als reines Investment: Finger weg – oder Kaufpreis neu verhandeln. Genau dafür gibt es uns.';
      ctaText = 'Lass uns besser rechnen – mit dem richtigen Objekt. ★';
    }
  }

  document.getElementById('e-fazit').textContent = fazit;
  document.getElementById('cta-mail').textContent = ctaText;

  // Lead-Mail dynamisch befüllen
  var typText = typ === 'urlaub' ? 'Selbst nutzen + vermieten' : (typ === 'tragen' ? 'Sie soll sich tragen' : 'Rendite im Blick');
  var body = 'Moin,%0A%0Aich habe den Rendite-Rechner genutzt. Mein Ergebnis:%0A%0A'
    + '- Ich bin der Typ: ' + encodeURIComponent(typText) + '%0A'
    + '- Kaufpreis: ' + encodeURIComponent(euro(kaufpreis)) + '%0A'
    + '- Gesamtinvestition: ' + encodeURIComponent(euro(invest)) + '%0A'
    + '- Mieteinnahmen/Jahr: ' + encodeURIComponent(euro(einnahmen)) + ' (' + naechte + ' N\u00e4chte \u00e0 ' + encodeURIComponent(euro(nachtpreis)) + ')%0A'
    + '- \u00dcberschuss/Jahr: ' + encodeURIComponent((ueberschuss >= 0 ? '+' : '-') + ' ' + euro(Math.abs(ueberschuss))) + '%0A'
    + '- Nettorendite: ' + encodeURIComponent(prozent(netto)) + '%0A'
    + '%0AWelche Objekte passen aktuell dazu?%0A%0AMeine Telefonnummer: %0A%0AViele Gruesse';
  var subject = encodeURIComponent('Rendite-Rechner \u2013 ' + euro(kaufpreis) + ' / netto ' + prozent(netto));
  document.getElementById('cta-mail').href = 'mailto:anfragen@immobilien-kaiserbaeder.de?subject=' + subject + '&body=' + body;
}

// Live-Update auf alle Eingaben
['kaufpreis','nk','moebel','nachtpreis','naechte','eigen','service','hausgeld','sonstiges','ruecklage'].forEach(function(id) {
  document.getElementById(id).addEventListener('input', rechnen);
});

rechnen();

// PDF / Druck
function drucken() {
  var typNamen = { urlaub: 'Typ: Hauptsache Urlaub', tragen: 'Typ: Soll sich tragen', rendite: 'Typ: Muss sich rechnen' };
  var heute = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  var t = function(id) { return document.getElementById(id).textContent; };
  var v = function(id) { return num(id).toLocaleString('de-DE'); };

  document.getElementById('druck').innerHTML =
    '<div class="d-kopf">' +
      '<div class="d-logo">immobilien contor <span>hasbargen</span></div>' +
      '<div class="d-datum">Kaiserbäder · Usedom · ' + heute + '</div>' +
    '</div>' +
    '<h1>Deine Musterberechnung: Ferienwohnung auf Usedom</h1>' +
    '<div class="d-typ">' + typNamen[typ] + '</div>' +
    '<table>' +
      '<tr><th colspan="2">Deine Annahmen</th></tr>' +
      '<tr><td>Kaufpreis</td><td>' + v('kaufpreis') + ' €</td></tr>' +
      '<tr><td>Kaufnebenkosten (inkl. Makler)</td><td>' + t('w-nk') + '</td></tr>' +
      '<tr><td>Möblierung &amp; Erstausstattung</td><td>' + v('moebel') + ' €</td></tr>' +
      '<tr><td>Preis pro Nacht</td><td>' + t('w-nacht') + '</td></tr>' +
      '<tr><td>Vermietete Nächte pro Jahr</td><td>' + t('w-naechte') + '</td></tr>' +
      '<tr><td>Eigene Nutzung</td><td>' + t('w-eigen') + '</td></tr>' +
      '<tr><td>Vermietservice / Agentur</td><td>' + t('w-service') + '</td></tr>' +
      '<tr><td>Hausgeld pro Monat</td><td>' + v('hausgeld') + ' €</td></tr>' +
      '<tr><td>Sonstiges pro Jahr</td><td>' + v('sonstiges') + ' €</td></tr>' +
      '<tr><td>Rücklage Instandhaltung &amp; Möbel pro Jahr</td><td>' + v('ruecklage') + ' €</td></tr>' +
      '<tr><th colspan="2">Das Ergebnis</th></tr>' +
      '<tr><td>Gesamtinvestition</td><td>' + t('e-invest') + '</td></tr>' +
      '<tr><td>Mieteinnahmen pro Jahr</td><td>' + t('e-einnahmen') + '</td></tr>' +
      '<tr><td>Laufende Kosten pro Jahr</td><td>' + t('e-kosten') + '</td></tr>' +
      '<tr class="d-haupt"><td>Überschuss pro Jahr</td><td>' + t('e-haupt') + '</td></tr>' +
      '<tr><td>Bruttomietrendite</td><td>' + t('e-brutto') + '</td></tr>' +
      '<tr><td>Nettorendite</td><td>' + t('e-netto') + '</td></tr>' +
    '</table>' +
    '<div class="d-fazit">' + document.getElementById('e-fazit').textContent + '</div>' +
    '<div class="d-fuss">' +
      'Alle Werte vor Steuern und ohne Finanzierung. Unverbindliche Modellrechnung auf Basis deiner Annahmen – ohne Gewähr, mit Verstand. ' +
      'Die echten Zahlen für dein Wunschobjekt: immobilien contor hasbargen · Seestraße 16 · 17429 Ostseebad Heringsdorf / OT Bansin · ' +
      '+49 38378 80888 · info@immobilien-kaiserbaeder.de · www.immobilien-kaiserbaeder.de · Drei Jahrzehnte Usedom. Lokal. Direkt. Und anders.' +
    '</div>';

  window.print();
}
