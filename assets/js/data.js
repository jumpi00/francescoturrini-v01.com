/* Contenuti del sito. Tutti i testi sono inventati per il concept.
   Per cambiare foto: sostituire i percorsi in `cover` e `gallery`.
   Per il nome dello studio attuale: modificare STUDIO. */

window.SITE = {
  name: "Francesco Turrini",
  studio: "[Studio attuale]",
  email: "hello@turrini.com",
  phone: "+39 000 000 0000",
  city: "Milano",
  instagram: "https://instagram.com/",
};

window.CATEGORIES = {
  residential: { it: "Residenziale", en: "Residential" },
  reuse: { it: "Riuso", en: "Adaptive reuse" },
  interiors: { it: "Interni", en: "Interiors" },
  public: { it: "Pubblico", en: "Public" },
  landscape: { it: "Paesaggio", en: "Landscape" },
};

window.PROJECTS = [
  {
    slug: "casa-sul-lago",
    cat: "residential",
    title: { it: "Casa sul lago", en: "Lake house" },
    tagline: { it: "Una linea d'ombra sull'acqua", en: "A line of shade on the water" },
    place: { it: "Lago di Como", en: "Lake Como" },
    year: "2025",
    area: "240 m²",
    status: { it: "Realizzato", en: "Completed" },
    client: { it: "Privato", en: "Private" },
    cover: "assets/img/ph-01.svg",
    gallery: ["assets/img/ph-02.svg", "assets/img/ph-int-01.svg", "assets/img/ph-05.svg", "assets/img/ph-int-02.svg"],
    text: {
      it: [
        "Una casa unifamiliare costruita su un terreno in forte pendenza, rivolta a ovest verso il lago. Il progetto lavora per sottrazione: un solo volume in calcestruzzo grezzo, una lunga finestra a nastro e una copertura sottile che si allunga fino a diventare portico.",
        "La sfida era portare la luce del tramonto in profondità senza surriscaldare gli ambienti. Lo sbalzo della copertura è stato calibrato sulle ombre estive e invernali: d'estate protegge, d'inverno lascia entrare il sole basso.",
        "All'interno pochi materiali ripetuti: rovere, intonaco a calce, pietra locale. Gli arredi fissi sono disegnati su misura e scompaiono nelle pareti, lasciando al paesaggio il ruolo di protagonista.",
      ],
      en: [
        "A single-family house built on a steep plot, facing west towards the lake. The design works by subtraction: one raw concrete volume, a long ribbon window and a thin roof that stretches out to become a porch.",
        "The challenge was to bring sunset light deep into the rooms without overheating them. The roof overhang was calibrated on summer and winter shadows: it shades in summer and lets the low winter sun in.",
        "Inside, a few materials repeat: oak, lime plaster, local stone. Built-in furniture is custom-designed and disappears into the walls, leaving the landscape as the main character.",
      ],
    },
  },
  {
    slug: "ex-filanda",
    cat: "reuse",
    title: { it: "Ex Filanda", en: "Former Silk Mill" },
    tagline: { it: "Tenere la memoria, cambiare l'uso", en: "Keep the memory, change the use" },
    place: { it: "Bergamo", en: "Bergamo" },
    year: "2024",
    area: "1.800 m²",
    status: { it: "Realizzato", en: "Completed" },
    client: { it: "Fondazione privata", en: "Private foundation" },
    cover: "assets/img/ph-03.svg",
    gallery: ["assets/img/ph-06.svg", "assets/img/ph-int-03.svg", "assets/img/ph-07.svg"],
    text: {
      it: [
        "La trasformazione di una filanda di fine Ottocento in spazi di lavoro condivisi e una sala pubblica. Le capriate in legno e i muri in mattone restano a vista: il nuovo si inserisce come un arredo leggero dentro il vecchio.",
        "Un nuovo solaio in acciaio sospeso raddoppia la superficie utile senza toccare la struttura storica. Gli impianti corrono a pavimento, così le grandi finestre ad arco tornano libere.",
      ],
      en: [
        "Turning a late-19th-century silk mill into shared workspaces and a public hall. The timber trusses and brick walls stay exposed: the new parts sit inside the old like light furniture.",
        "A new suspended steel mezzanine doubles the usable area without touching the historic structure. Services run under the floor, so the large arched windows are free again.",
      ],
    },
  },
  {
    slug: "corte-dei-gelsi",
    cat: "residential",
    title: { it: "Corte dei Gelsi", en: "Mulberry Court" },
    tagline: { it: "Ventiquattro case attorno a un vuoto", en: "Twenty-four homes around a void" },
    place: { it: "Brescia", en: "Brescia" },
    year: "2024",
    area: "3.200 m²",
    status: { it: "In costruzione", en: "Under construction" },
    client: { it: "Cooperativa edilizia", en: "Housing cooperative" },
    cover: "assets/img/ph-04.svg",
    gallery: ["assets/img/ph-08.svg", "assets/img/ph-02.svg", "assets/img/ph-int-01.svg"],
    text: {
      it: [
        "Un piccolo quartiere di edilizia cooperativa organizzato come una corte lombarda contemporanea. I ballatoi diventano luoghi d'incontro, la corte centrale è un giardino comune piantato a gelsi.",
        "Struttura in legno lamellare, facciate in laterizio e tetti verdi: il progetto punta a consumi quasi nulli mantenendo costi accessibili.",
      ],
      en: [
        "A small cooperative housing neighbourhood organised as a contemporary Lombard courtyard. Access galleries become meeting places, the central court is a shared garden planted with mulberries.",
        "Glulam structure, brick facades and green roofs: the project aims for near-zero energy use while keeping costs affordable.",
      ],
    },
  },
  {
    slug: "appartamento-b",
    cat: "interiors",
    title: { it: "Appartamento B", en: "Apartment B" },
    tagline: { it: "Un muro attrezzato al centro della casa", en: "A working wall at the heart of the home" },
    place: { it: "Milano", en: "Milan" },
    year: "2023",
    area: "140 m²",
    status: { it: "Realizzato", en: "Completed" },
    client: { it: "Privato", en: "Private" },
    cover: "assets/img/ph-int-01.svg",
    gallery: ["assets/img/ph-int-02.svg", "assets/img/ph-int-03.svg", "assets/img/ph-05.svg"],
    text: {
      it: [
        "La ristrutturazione di un appartamento anni Sessanta. Tutte le funzioni di servizio sono raccolte in un unico muro attrezzato in legno, che libera il resto della casa in un solo grande spazio luminoso.",
        "Il pavimento originale in graniglia è stato recuperato e completato con lo stesso disegno, dove i vecchi tramezzi lo avevano interrotto.",
      ],
      en: [
        "The renovation of a 1960s apartment. All service functions are gathered into a single timber working wall, which frees the rest of the home into one large bright space.",
        "The original terrazzo floor was restored and completed with the same pattern where old partitions had interrupted it.",
      ],
    },
  },
  {
    slug: "biblioteca-di-quartiere",
    cat: "public",
    title: { it: "Biblioteca di quartiere", en: "Neighbourhood library" },
    tagline: { it: "Una stanza pubblica aperta sulla piazza", en: "A public room open to the square" },
    place: { it: "Cremona", en: "Cremona" },
    year: "2023",
    area: "950 m²",
    status: { it: "Concorso · 2° premio", en: "Competition · 2nd prize" },
    client: { it: "Comune", en: "Municipality" },
    cover: "assets/img/ph-05.svg",
    gallery: ["assets/img/ph-01.svg", "assets/img/ph-int-02.svg"],
    text: {
      it: [
        "Proposta di concorso per una biblioteca in un quartiere periferico. Il piano terra è un'unica sala vetrata che continua lo spazio della piazza: si entra senza accorgersi di entrare.",
        "Ai piani superiori le sale di lettura si affacciano su un vuoto a tutta altezza, illuminato da lucernari zenitali.",
      ],
      en: [
        "Competition entry for a library in a suburban neighbourhood. The ground floor is one glazed hall that continues the square: you enter without noticing you are entering.",
        "On the upper floors, reading rooms look onto a full-height void lit by rooflights.",
      ],
    },
  },
  {
    slug: "padiglione-in-vigna",
    cat: "landscape",
    title: { it: "Padiglione in vigna", en: "Vineyard pavilion" },
    tagline: { it: "Un tetto per guardare i filari", en: "A roof to look at the rows" },
    place: { it: "Franciacorta", en: "Franciacorta" },
    year: "2022",
    area: "120 m²",
    status: { it: "Realizzato", en: "Completed" },
    client: { it: "Azienda vinicola", en: "Winery" },
    cover: "assets/img/ph-06.svg",
    gallery: ["assets/img/ph-03.svg", "assets/img/ph-07.svg"],
    text: {
      it: [
        "Un padiglione per degustazioni in mezzo ai vigneti: una copertura in acciaio corten appoggiata su esili pilastri, aperta su tutti i lati.",
        "Il disegno segue l'orientamento dei filari, così la vista scorre lungo le linee del paesaggio.",
      ],
      en: [
        "A tasting pavilion among the vineyards: a weathering-steel roof resting on slender columns, open on every side.",
        "The layout follows the direction of the vine rows, so the view runs along the lines of the landscape.",
      ],
    },
  },
];
