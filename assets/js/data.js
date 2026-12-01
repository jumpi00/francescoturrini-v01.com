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
    alt: {"it": ["Casa con facciata in doghe di legno verde scuro e tetto sporgente, con un percorso in legno lungo il lato.", "La casa in legno scuro tra gli alberi, vista dal giardino.", "Angolo della casa con la gronda in legno e il giardino.", "Dettaglio della facciata a doghe verticali con una finestra a tutta altezza.", "Plastico di studio della casa in legno, in sezione, accanto a un ramo in fiore."], "en": ["House with a dark green timber board facade and deep roof overhang, with a timber walkway along the side.", "The dark timber house among the trees, seen from the garden.", "Corner of the house with the timber eaves and the garden.", "Detail of the vertical board facade with a full-height window.", "Study model of the timber house in section, next to a blossoming branch."]},   // testo alternativo: [copertina, galleria 1-4]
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
    alt: {"it": ["Facciata della centrale termica rivestita di pannelli metallici forati, con file regolari di aperture.", "Ingresso della centrale: facciata a griglia metallica e piazzale con un furgone parcheggiato.", "Sala ristrutturata con pareti in legno, pavimento rosso e lunghi tavoli.", "Spazio di lavoro con soffitto a vista, pavimento rosso e scrivanie bianche.", "Foto storica in bianco e nero della centrale con la ciminiera, accanto allo svincolo autostradale."], "en": ["Facade of the heating plant clad in perforated metal panels, with regular rows of openings.", "Plant entrance: metal grid facade and forecourt with a parked van.", "Refurbished hall with timber walls, red floor and long tables.", "Workspace with exposed ceiling, red floor and white desks.", "Historic black-and-white photo of the plant and its chimney next to the motorway junction."]},   // testo alternativo: [copertina, galleria 1-4]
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
    alt: {"it": ["Edifici residenziali alti con balconi e un cortile verde con tavoli all'aperto.", "Ballatoio coperto in legno che collega gli appartamenti, con vista sul cortile.", "Serra vetrata sul tetto con orti, e gli edifici residenziali sullo sfondo.", "Facciata con balconi in legno tra gli alberi.", "Assonometria esplosa della struttura in legno degli edifici."], "en": ["Tall housing blocks with balconies and a green courtyard with outdoor tables.", "Covered timber access gallery linking the flats, overlooking the courtyard.", "Glazed rooftop greenhouse with vegetable beds, housing blocks in the background.", "Facade with timber balconies among the trees.", "Exploded axonometric drawing of the buildings' timber structure."]},   // testo alternativo: [copertina, galleria 1-4]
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
    alt: {"it": ["Piano vuoto dell'edificio in cemento con grandi vetrate e persone sedute a un tavolo.", "Terrazza sul tetto con persone e vista su Berlino e sulla torre della televisione.", "Grande spazio interno grezzo con pilastri, visitatori e materiali da cantiere.", "Due persone scrivono su grandi fogli gialli appesi alla parete durante un laboratorio.", "Plastico in cartone dell'isolato e mani che spostano i volumi."], "en": ["Empty concrete floor of the building with large windows and people sitting at a table.", "Rooftop terrace with people and a view over Berlin and the TV tower.", "Large raw interior with columns, visitors and building materials.", "Two people writing on large yellow sheets pinned to the wall during a workshop.", "Cardboard model of the block and hands moving the volumes."]},   // testo alternativo: [copertina, galleria 1-4]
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
    alt: {"it": ["Nuova scuola con facciata bianca e piazzale pieno di bambini.", "Portico con pilastri e travi in legno davanti all'ingresso, con persone sedute.", "Edificio scolastico lungo con facciata a fasce rosse e vetro, visto dal prato.", "La scuola vista da lontano, oltre un ampio prato verde.", "La scuola bianca dietro un grande albero, tra le case del quartiere."], "en": ["New school with a white facade and a forecourt full of children.", "Timber portico with columns and beams in front of the entrance, with people sitting.", "Long school building with red bands and glass, seen from the lawn.", "The school seen from afar, across a wide green meadow.", "The white school behind a large tree, among the houses of the neighbourhood."]},   // testo alternativo: [copertina, galleria 1-4]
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
    alt: {"it": ["Edifici residenziali in legno scuro su più piani, in un prato con alberi da frutto.", "Facciata in legno scuro con ballatoi, vista dal giardino con un albero in fiore.", "Dettaglio della facciata: logge in legno e foglie autunnali in primo piano.", "Complesso residenziale con giardino comune, alberi giovani e un piccolo padiglione rosso.", "Ballatoio in legno chiaro con piante, sedie e bandierine colorate."], "en": ["Multi-storey dark timber housing blocks in a meadow with fruit trees.", "Dark timber facade with access galleries, seen from the garden with a tree in blossom.", "Facade detail: timber loggias with autumn leaves in the foreground.", "Housing complex with a shared garden, young trees and a small red pavilion.", "Light timber access gallery with plants, chairs and colourful bunting."]},   // testo alternativo: [copertina, galleria 1-4]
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
