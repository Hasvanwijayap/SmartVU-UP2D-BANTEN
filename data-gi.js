// Master 32 Gardu Induk (GI) & 199 Penyulang Asli dari Sheet 2210 Excel Anda (Koordinat Terverifikasi)
const DEFAULT_GI_DATA = {
  "GI CIKUPA": {
    lat: -6.2055, lng: 106.5228, area: "UP3 Cikupa",
    feeders: ["HELM", "OPAS", "MAGANG", "SAJADAH", "PERMAISURI", "RATU", "KOPIAH", "TANDON"]
  },
  "GI PASAR KEMIS": {
    lat: -6.1836, lng: 106.5299, area: "UP3 Cikupa",
    feeders: ["ADVOKAT", "PELUKIS", "MAKELAR", "PERANTARA", "PENGAWAS", "HONORER", "ASISTAN", "SAUDAGAR", "WIRASWASTA", "PENGACARA", "SUVARNA", "JURNALIS"]
  },
  "GI CURUG": {
    lat: -6.2610, lng: 106.5572, area: "UP3 Cikupa",
    feeders: ["JABUNG", "MUNTILAN", "SEPILO", "HARAU", "CANGKUANG", "MENDUT", "SINGOSARI", "PANATARAN", "ARCA", "DIENG", "KARTANEGARA", "PRAMBANAN", "STUPA", "JAGO"]
  },
  "GI ALAM SUTERA": {
    lat: -6.2257, lng: 106.6379, area: "UP3 Serpong",
    feeders: ["LAIKAS", "DAIRI", "SONAK"]
  },
  "GI LENGKONG": {
    lat: -6.3050, lng: 106.6583, area: "UP3 Serpong",
    feeders: ["BIOLOGI", "FILOSOFI", "SASTRA", "STENO", "BOTANI", "FILSAFAT", "IMLA", "PELURU", "HUKUM", "GIZI", "KIMIA", "SOSPOL", "BRAILE", "ARKEOLOGI", "SADUR"]
  },
  "GI CITRA HABITAT": {
    lat: -6.2568, lng: 106.5245, area: "UP3 Cikupa",
    feeders: ["DAWET", "KLEPON", "FISKAL", "TIKET", "SEMUT", "LOKET", "KUWUT", "KETAN", "SUMSUM"]
  },
  "GI BALARAJA": {
    lat: -6.1722, lng: 106.4433, area: "UP3 Cikupa",
    feeders: ["PATIH", "CIAWI", "ALGOJO", "PANGLIMA", "CIBULUG", "CIMANGGIS"]
  },
  "GI CILEDUG": {
    lat: -6.2116, lng: 106.6804, area: "UP3 Bintaro",
    feeders: ["BIMBING", "PUSTAKA", "KALASAN", "SENIOR", "USTAD", "MENTOR", "REAKSI", "SARJANA", "PELAJAR", "NASEHAT", "WISUDA"]
  },
  "GI SERPONG": {
    lat: -6.3528, lng: 106.6728, area: "UP3 Serpong",
    feeders: ["MATEMATIKA", "SIRTU", "MOLEKUL", "ATOM"]
  },
  "GI LAUTAN STEEL IND": {
    lat: -6.2050, lng: 106.4750, area: "UP3 Cikupa",
    feeders: ["KONTINGEN", "DUTA", "UTUSAN", "DIPLOMAT", "VISA", "MINISTER", "DUBES", "EMBASI"]
  },
  "GI MILENIUM": {
    lat: -6.2583, lng: 106.4895, area: "UP3 Cikupa",
    feeders: ["KENARI"]
  },
  "GI LEGOK": {
    lat: -6.3190, lng: 106.6438, area: "UP3 Serpong",
    feeders: ["BEBET", "TOKO"]
  },
  "GI NEW TANGERANG": {
    lat: -6.1478, lng: 106.4832, area: "UP3 Tangerang",
    feeders: ["MARATHON", "IMAJINASI", "INTELEGENSI", "BINGKAI", "KHAYAL", "WANGSIT", "JALAN", "SABLON", "ALAMI", "KREATIF", "PIGURA", "ANIMASI", "KOLASE", "LAMUNAN", "NALURI", "FATANAH", "CERDIK", "MAHARDIKA", "CERDAS", "MUKJIZAT", "KABARET", "KARIKATUR", "SILUET"]
  },
  "GI JATAKE": {
    lat: -6.2208, lng: 106.6100, area: "UP3 Cikokol",
    feeders: ["SAMSUNG", "TANGKI", "DAHI", "POLAROID", "SAMBA", "SERUNAI", "SERULING", "PECEL", "SUSUK", "RANJANG", "TUMIT", "PUNDAK", "GT5", "TIKAR", "BIBIR", "LUTUT", "KERETA", "TANGAN", "KASUR", "KAKI", "TREM", "LAMPIT", "SANYO"]
  },
  "GI NEW BALARAJA": {
    lat: -6.1745, lng: 106.4455, area: "UP3 Cikupa",
    feeders: ["BENSIN", "MAGNESIT", "ASPAL"]
  },
  "GI SURVANA SUTERA": {
    lat: -6.1852, lng: 106.4985, area: "UP3 Cikupa",
    feeders: ["TOBA"]
  },
  "GI MILLENIUM": {
    lat: -6.2595, lng: 106.4912, area: "UP3 Cikupa",
    feeders: ["PERKUTUT", "GAGAK", "WALET", "ELANG"]
  },
  "GI TELUK NAGA": {
    lat: -6.0912, lng: 106.6388, area: "UP3 Teluk Naga",
    feeders: ["WINSTON", "CAMEL", "DUNHILL"]
  },
  "GI MAXIMANGANDO": {
    lat: -6.2108, lng: 106.5885, area: "UP3 Cikokol",
    feeders: ["TANUR", "TURBIN", "GURINDA", "CEROBONG", "ANALIS", "DEKRUP", "KOLAHER", "KAMPAS", "JETPUMP"]
  },
  "GI SAKETI": {
    lat: -6.4178, lng: 106.0118, area: "UP3 Banten Selatan",
    feeders: ["BAWANG", "KANGKUNG", "WORTEL", "PARAKAN"]
  },
  "GI SUMMARECON": {
    lat: -6.2458, lng: 106.6289, area: "UP3 Serpong",
    feeders: ["SUDIRMAN", "GIRI", "KALIJAGA"]
  },
  "GI TANGERANG": {
    lat: -6.1718, lng: 106.6379, area: "UP3 Tangerang",
    feeders: ["LURIK", "ROMPI", "DENIM", "TETRA", "NILON", "BLAZER", "ANGLO", "BRUKAT", "BATIK", "KAPAS", "MANTEL", "PARKA", "JUBAH", "SADO", "SINGLET", "TUTER", "KOMPOR"]
  },
  "GI SEPATAN": {
    lat: -6.1185, lng: 106.5784, area: "UP3 Teluk Naga",
    feeders: ["BETUTU"]
  },
  "GI SINAR SAHABAT": {
    lat: -6.2860, lng: 106.5492, area: "UP3 Serpong",
    feeders: ["HAINAN"]
  },
  "GI CENGKARENG": {
    lat: -6.1696, lng: 106.7256, area: "UP3 Cengkareng",
    feeders: ["SAKE", "BRONZER", "SAUNA"]
  },
  "GI TIGA RAKSA": {
    lat: -6.2317, lng: 106.4979, area: "UP3 Cikupa",
    feeders: ["BELIA", "CARAKA"]
  },
  "GI SERANG": {
    lat: -6.0912, lng: 106.1539, area: "UP3 Banten Utara",
    feeders: ["PALIMA", "SEMPU", "CIOMAS"]
  },
  "GI SPIN MALL": {
    lat: -6.2715, lng: 106.5082, area: "UP3 Cikupa",
    feeders: ["KALINGGA"]
  },
  "GI BSD 1": {
    lat: -6.3174, lng: 106.6322, area: "UP3 Serpong",
    feeders: ["TOKYO", "TAIPEI"]
  },
  "GI LENGKONG 2": {
    lat: -6.3065, lng: 106.6602, area: "UP3 Serpong",
    feeders: ["PERSIPURA"]
  },
  "GI GAJAH TUNGGAL": {
    lat: -6.1782, lng: 106.5645, area: "UP3 Cikupa",
    feeders: ["HULK"]
  },
  "GI JATAKE BARU": {
    lat: -6.2297, lng: 106.5965, area: "UP3 Cikokol",
    feeders: ["MARDER"]
  }
};

const GI_COORDINATES = DEFAULT_GI_DATA;