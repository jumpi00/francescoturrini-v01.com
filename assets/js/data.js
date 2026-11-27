/* Contenuti del sito.
   Progetti e foto: weberbrunner architekten (weberbrunner.ch), dove Francesco lavora dal 2023.
   I testi sono riassunti scritti per il concept; luoghi, anni, committenti e crediti vengono dalle pagine dello studio.
   Per cambiare foto: sostituire i percorsi in `cover` e `gallery`. */

window.SITE = {
  name: "Francesco Turrini",
  studio: "weberbrunner architekten",
  studioUrl: "https://weberbrunner.ch/",
  email: "francescoturrini@gmail.com",
  phone: "+41 78 261 97 90",
  city: { it: "Zurigo", en: "Zurich" },
};

window.CATEGORIES = {
  residential: { it: "Abitare", en: "Housing" },
  reuse: { it: "Riuso", en: "Adaptive reuse" },
  interiors: { it: "Interni", en: "Interiors" },
  public: { it: "Pubblico", en: "Public" },
};

const IMG = "assets/img/projects/";

window.PROJECTS = [
  {
    slug: "wohnhaus-h",
    cat: "residential",
    title: { it: "Wohnhaus H", en: "Wohnhaus H" },
    tagline: { it: "Una casa in legno dentro il budget di 1,5 °C", en: "A timber house within the 1.5 °C budget" },
    place: { it: "Weiningen (ZH)", en: "Weiningen (ZH)" },
    year: "2024",
    status: { it: "Realizzato", en: "Completed" },
    client: { it: "Privato", en: "Private" },
    photo: "Beat Bühler",
    cover: IMG + "wohnhaus-h-01.webp",
    gallery: [IMG + "wohnhaus-h-02.webp", IMG + "wohnhaus-h-03.webp", IMG + "wohnhaus-h-04.webp", IMG + "wohnhaus-h-05.webp"],
    text: {
      it: [
        "Una casa unifamiliare progettata a partire dalla sua impronta di carbonio. Le diverse soluzioni costruttive sono state confrontate una per una, con un obiettivo preciso: restare dentro il budget di emissioni compatibile con 1,5 °C.",
        "Sopra terra la casa è costruita con elementi prefabbricati in legno. Il piano interrato, che da solo pesava quasi metà delle emissioni, è stato ripensato senza cemento, con muri a secco in pietra naturale.",
        "Il risultato è una casa che emette quasi la metà rispetto a una costruzione convenzionale, senza rinunciare a spazi luminosi e a un rapporto diretto con il giardino.",
      ],
      en: [
        "A single-family house designed starting from its carbon footprint. Construction options were compared one by one with a clear goal: stay within the emissions budget compatible with 1.5 °C.",
        "Above ground the house is built from prefabricated timber elements. The basement, which alone accounted for almost half of the emissions, was rethought without cement, using dry-stone walls in natural stone.",
        "The result is a home that emits almost half as much as a conventional building, while keeping bright rooms and a direct link to the garden.",
      ],
    },
  },
  {
    slug: "heizkraftwerk-aubrugg",
    cat: "reuse",
    title: { it: "Centrale termica Aubrugg", en: "Aubrugg Heating Plant" },
    tagline: { it: "Una facciata storica in alluminio, nuovi uffici dentro", en: "A listed aluminium facade, new offices inside" },
    place: { it: "Wallisellen (ZH)", en: "Wallisellen (ZH)" },
    year: "2022 — 2028",
    status: { it: "In progettazione", en: "In planning" },
    client: { it: "Città di Zurigo, ewz", en: "City of Zurich, ewz" },
    photo: "Volker Schopp",
    cover: IMG + "aubrugg-01.webp",
    gallery: [IMG + "aubrugg-02.webp", IMG + "aubrugg-03.webp", IMG + "aubrugg-04.webp", IMG + "aubrugg-05.webp"],
    text: {
      it: [
        "La trasformazione di una centrale termica con una facciata in alluminio tutelata. L'edificio industriale diventa un luogo di lavoro, senza perdere il carattere che lo rende riconoscibile da lontano.",
        "Il progetto parte da un'analisi accurata dello stato di fatto e punta sul riuso di elementi costruttivi esistenti. Gli interventi sono misurati: dove possibile si conserva, dove serve si aggiunge con materiali leggeri.",
      ],
      en: [
        "The conversion of a heating plant with a listed aluminium facade. The industrial building becomes a workplace without losing the character that makes it recognisable from afar.",
        "The project starts from a careful survey of the existing building and relies on reusing building components. Interventions are measured: keep where possible, add lightly where needed.",
      ],
    },
  },
  {
    slug: "thurgauerstrasse",
    cat: "residential",
    title: { it: "Thurgauerstrasse", en: "Thurgauerstrasse" },
    tagline: { it: "Dal locale alla città: abitare a partire da ciò che è comune", en: "From room to city: living starting from what is shared" },
    place: { it: "Zurigo", en: "Zurich" },
    year: "2026",
    status: { it: "Concorso", en: "Competition" },
    client: { it: "WOGENO Zürich e Stiftung Familienwohnungen", en: "WOGENO Zürich and Stiftung Familienwohnungen" },
    photo: "KAL A (visualizzazioni)",
    cover: IMG + "thurgauerstrasse-01.webp",
    gallery: [IMG + "thurgauerstrasse-02.webp", IMG + "thurgauerstrasse-03.webp", IMG + "thurgauerstrasse-04.webp", IMG + "thurgauerstrasse-05.webp"],
    text: {
      it: [
        "Una proposta di concorso per abitazioni cooperative, sviluppata con KAL A. Cinque corpi lineari si susseguono e scalano dai volumi alti sulla Thurgauerstrasse alle case più minute verso il quartiere.",
        "I ballatoi diventano strade sociali che collegano nuclei comuni, alloggi e spazi aperti. Le corti interne si legano una all'altra attraverso passaggi, così che il progetto funzioni come un pezzo di città.",
      ],
      en: [
        "A competition entry for cooperative housing, developed with KAL A. Five linear blocks follow one another, stepping down from the tall volumes on Thurgauerstrasse to smaller houses towards the neighbourhood.",
        "Access galleries become social streets linking shared cores, homes and open spaces. The inner courtyards connect through passages, so the scheme works as a piece of city.",
      ],
    },
  },
  {
    slug: "haus-der-statistik",
    cat: "interiors",
    title: { it: "Haus der Statistik", en: "Haus der Statistik" },
    tagline: { it: "Interni circolari, costruiti anche da chi li userà", en: "Circular interiors, partly built by their users" },
    place: { it: "Berlino", en: "Berlin" },
    year: "2026 — 2027",
    status: { it: "In realizzazione", en: "Under construction" },
    client: { it: "AndersBauen gGmbH", en: "AndersBauen gGmbH" },
    photo: "Sophie Ziemer",
    cover: IMG + "haus-der-statistik-01.webp",
    gallery: [IMG + "haus-der-statistik-02.webp", IMG + "haus-der-statistik-03.webp", IMG + "haus-der-statistik-04.webp", IMG + "haus-der-statistik-05.webp"],
    text: {
      it: [
        "Un grande edificio a Alexanderplatz, salvato dalla demolizione grazie a un'iniziativa di cittadini, torna a vivere come progetto modello. Qui si progettano gli interni secondo principi circolari.",
        "Elementi recuperati, materiali rinnovabili e montaggi a secco, pensati per essere smontati. Una parte dei lavori viene realizzata dagli stessi futuri utenti, accompagnati dai progettisti.",
      ],
      en: [
        "A large building on Alexanderplatz, saved from demolition by a citizens' initiative, comes back to life as a model project. Here the interiors are designed on circular principles.",
        "Reclaimed components, renewable materials and dry assemblies designed to be taken apart. Part of the fit-out is built by the future users themselves, guided by the designers.",
      ],
    },
  },
  {
    slug: "schulanlage-hellwies",
    cat: "public",
    title: { it: "Scuola Hellwies", en: "Hellwies School" },
    tagline: { it: "Crescere in altezza per lasciare spazio agli alberi", en: "Growing upwards to leave room for the trees" },
    place: { it: "Volketswil (ZH)", en: "Volketswil (ZH)" },
    year: "2020",
    status: { it: "Realizzato · concorso, 1° premio", en: "Completed · competition, 1st prize" },
    client: { it: "Comune scolastico di Volketswil", en: "Volketswil school authority" },
    photo: "Beat Bühler, Volker Schopp",
    cover: IMG + "hellwies-01.webp",
    gallery: [IMG + "hellwies-02.webp", IMG + "hellwies-03.webp", IMG + "hellwies-04.webp", IMG + "hellwies-05.webp"],
    text: {
      it: [
        "Un campus scolastico degli anni Settanta, molto amato per i suoi spazi aperti, viene ampliato senza consumare suolo: il blocco delle aule cresce in altezza con una sopraelevazione in legno.",
        "Una nuova palestra e un \"viale dell'apprendimento\", ricavato sulla vecchia strada, definiscono il cortile. Una pensilina con gradinate in rovere diventa luogo di sosta e aula all'aperto, mentre gli alberi esistenti restano dove sono.",
      ],
      en: [
        "A 1970s school campus, much loved for its open spaces, is extended without using more land: the classroom block grows upwards with a timber storey.",
        "A new gym and a \"learning boulevard\" on the former street frame the schoolyard. A canopy with oak seating steps becomes a place to linger and an outdoor classroom, while the existing trees stay where they are.",
      ],
    },
  },
  {
    slug: "hagmannareal",
    cat: "residential",
    title: { it: "Hagmannareal", en: "Hagmannareal" },
    tagline: { it: "Abitare accanto alle botteghe artigiane", en: "Living next to the craft workshops" },
    place: { it: "Winterthur", en: "Winterthur" },
    year: "2018",
    status: { it: "Realizzato · best architects 2019 Gold", en: "Completed · best architects 2019 Gold" },
    client: { it: "Fritz Hagmann", en: "Fritz Hagmann" },
    photo: "Andrea Helbling, Georg Aerni, Volker Schopp",
    cover: IMG + "hagmannareal-01.webp",
    gallery: [IMG + "hagmannareal-02.webp", IMG + "hagmannareal-03.webp", IMG + "hagmannareal-04.webp", IMG + "hagmannareal-05.webp"],
    text: {
      it: [
        "Un edificio artigianale esistente, pieno di botteghe, viene affiancato da nuove abitazioni: nasce un luogo dove si vive e si lavora insieme, con un'identità propria.",
        "Verso la corte, una profonda veranda fa da filtro tra casa e giardino; le cucine guardano lo spazio comune e gli orti sono degli abitanti. Il progetto è stato premiato tra gli altri con il best architects 2019 Gold.",
      ],
      en: [
        "An existing craft building full of workshops is joined by new homes: a place where people live and work side by side, with its own identity.",
        "Towards the courtyard, a deep veranda filters between home and garden; kitchens face the shared space and the vegetable gardens belong to the residents. Among other awards, the project received best architects 2019 Gold.",
      ],
    },
  },
];
