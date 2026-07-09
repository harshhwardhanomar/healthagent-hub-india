export type IndianBrandAlias = {
  brandName: string;
  aliases: string[];
  saltQuery: string;
  form: "tablet" | "syrup" | "capsule" | "cream" | "gel" | "drops" | "inhaler" | "injection" | "other";
};

export function normalizeMedicineSearch(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export const INDIAN_BRAND_ALIASES: IndianBrandAlias[] = [
  { brandName: "Dolo 650", aliases: ["dolo", "dolo650"], saltQuery: "paracetamol 650 mg", form: "tablet" },
  { brandName: "Crocin", aliases: ["crocine", "crocin advance"], saltQuery: "paracetamol", form: "tablet" },
  { brandName: "Calpol", aliases: ["calpol syrup"], saltQuery: "paracetamol", form: "syrup" },
  { brandName: "Pacimol", aliases: ["paci mol"], saltQuery: "paracetamol", form: "tablet" },
  { brandName: "Combiflam", aliases: ["combiflam tablet"], saltQuery: "ibuprofen + paracetamol", form: "tablet" },
  { brandName: "Brufen", aliases: ["brufen 400"], saltQuery: "ibuprofen", form: "tablet" },
  { brandName: "Ibugesic Plus", aliases: ["ibugesic plus"], saltQuery: "ibuprofen + paracetamol", form: "syrup" },
  { brandName: "Zerodol", aliases: ["zerodol"], saltQuery: "aceclofenac", form: "tablet" },
  { brandName: "Zerodol-P", aliases: ["zerodol p", "zerodolp"], saltQuery: "aceclofenac + paracetamol", form: "tablet" },
  { brandName: "Zerodol-SP", aliases: ["zerodol sp"], saltQuery: "aceclofenac + paracetamol + serratiopeptidase", form: "tablet" },
  { brandName: "Hifenac", aliases: ["hifenac p"], saltQuery: "aceclofenac", form: "tablet" },
  { brandName: "Voveran", aliases: ["voveran sr"], saltQuery: "diclofenac", form: "tablet" },
  { brandName: "Dynapar", aliases: ["dynapar aq"], saltQuery: "diclofenac", form: "injection" },
  { brandName: "Meftal Spas", aliases: ["meftal spas"], saltQuery: "mefenamic acid + dicyclomine", form: "tablet" },
  { brandName: "Meftal P", aliases: ["meftal p"], saltQuery: "mefenamic acid", form: "syrup" },
  { brandName: "Flexon", aliases: ["flexon tablet"], saltQuery: "ibuprofen + paracetamol", form: "tablet" },
  { brandName: "Nise", aliases: ["nise tablet"], saltQuery: "nimesulide", form: "tablet" },
  { brandName: "Nucoxia", aliases: ["nucoxia"], saltQuery: "etoricoxib", form: "tablet" },
  { brandName: "Signoflam", aliases: ["signoflam"], saltQuery: "aceclofenac + paracetamol + serratiopeptidase", form: "tablet" },
  { brandName: "Augmentin 625", aliases: ["augmentin", "augmentin 625 duo"], saltQuery: "amoxicillin + clavulanic acid", form: "tablet" },
  { brandName: "Moxikind-CV", aliases: ["moxikind cv"], saltQuery: "amoxicillin + clavulanic acid", form: "tablet" },
  { brandName: "Clavam", aliases: ["clavam 625"], saltQuery: "amoxicillin + clavulanic acid", form: "tablet" },
  { brandName: "Azithral 500", aliases: ["azithral", "azithral500"], saltQuery: "azithromycin", form: "tablet" },
  { brandName: "Azee", aliases: ["azee 500"], saltQuery: "azithromycin", form: "tablet" },
  { brandName: "Zifi", aliases: ["zifi 200"], saltQuery: "cefixime", form: "tablet" },
  { brandName: "Taxim-O", aliases: ["taxim o"], saltQuery: "cefixime", form: "tablet" },
  { brandName: "Ceftum", aliases: ["ceftum 500"], saltQuery: "cefuroxime", form: "tablet" },
  { brandName: "Cepodem", aliases: ["cepodem 200"], saltQuery: "cefpodoxime", form: "tablet" },
  { brandName: "Ciplox", aliases: ["ciplox 500"], saltQuery: "ciprofloxacin", form: "tablet" },
  { brandName: "Oflox", aliases: ["oflox 200"], saltQuery: "ofloxacin", form: "tablet" },
  { brandName: "Levoflox", aliases: ["levoflox 500"], saltQuery: "levofloxacin", form: "tablet" },
  { brandName: "Metrogyl", aliases: ["metrogyl 400"], saltQuery: "metronidazole", form: "tablet" },
  { brandName: "Tiniba", aliases: ["tiniba"], saltQuery: "tinidazole", form: "tablet" },
  { brandName: "Doxy-1 L-DR Forte", aliases: ["doxy 1", "doxycycline"], saltQuery: "doxycycline", form: "capsule" },
  { brandName: "Allegra", aliases: ["allegra 120", "allegra 180"], saltQuery: "fexofenadine", form: "tablet" },
  { brandName: "Cetzine", aliases: ["cetzine"], saltQuery: "cetirizine", form: "tablet" },
  { brandName: "Okacet", aliases: ["okacet"], saltQuery: "cetirizine", form: "tablet" },
  { brandName: "Levocet", aliases: ["levocet"], saltQuery: "levocetirizine", form: "tablet" },
  { brandName: "Xyzal", aliases: ["xyzal"], saltQuery: "levocetirizine", form: "tablet" },
  { brandName: "Avil", aliases: ["avil"], saltQuery: "pheniramine", form: "tablet" },
  { brandName: "Atarax", aliases: ["atarax"], saltQuery: "hydroxyzine", form: "tablet" },
  { brandName: "Montek LC", aliases: ["montek lc", "montek-lc"], saltQuery: "montelukast + levocetirizine", form: "tablet" },
  { brandName: "Montair LC", aliases: ["montair lc"], saltQuery: "montelukast + levocetirizine", form: "tablet" },
  { brandName: "Telekast-L", aliases: ["telekast l"], saltQuery: "montelukast + levocetirizine", form: "tablet" },
  { brandName: "Alerid", aliases: ["alerid"], saltQuery: "cetirizine", form: "tablet" },
  { brandName: "Pan-D", aliases: ["pan d", "pand"], saltQuery: "pantoprazole + domperidone", form: "capsule" },
  { brandName: "Pan 40", aliases: ["pan40"], saltQuery: "pantoprazole", form: "tablet" },
  { brandName: "Pantocid", aliases: ["pantocid d", "pantocid dsr"], saltQuery: "pantoprazole", form: "tablet" },
  { brandName: "Omez", aliases: ["omez d", "omez dsr"], saltQuery: "omeprazole", form: "capsule" },
  { brandName: "Razo", aliases: ["razo d", "razo dsr"], saltQuery: "rabeprazole", form: "tablet" },
  { brandName: "Rantac", aliases: ["rantac 150"], saltQuery: "ranitidine", form: "tablet" },
  { brandName: "Sompraz", aliases: ["sompraz d"], saltQuery: "esomeprazole", form: "tablet" },
  { brandName: "Nexpro", aliases: ["nexpro rd"], saltQuery: "esomeprazole", form: "tablet" },
  { brandName: "Ganaton", aliases: ["ganaton"], saltQuery: "itopride", form: "tablet" },
  { brandName: "Domstal", aliases: ["domstal"], saltQuery: "domperidone", form: "tablet" },
  { brandName: "Emeset", aliases: ["emeset"], saltQuery: "ondansetron", form: "tablet" },
  { brandName: "Cyclopam", aliases: ["cyclopam"], saltQuery: "dicyclomine + paracetamol", form: "tablet" },
  { brandName: "Digene", aliases: ["digene gel"], saltQuery: "aluminium hydroxide + magnesium hydroxide + simethicone", form: "other" },
  { brandName: "Gelusil", aliases: ["gelusil"], saltQuery: "aluminium hydroxide + magnesium hydroxide + simethicone", form: "other" },
  { brandName: "Telma 40", aliases: ["telma", "telma40"], saltQuery: "telmisartan", form: "tablet" },
  { brandName: "Telma-AM", aliases: ["telma am"], saltQuery: "telmisartan + amlodipine", form: "tablet" },
  { brandName: "Tazloc", aliases: ["tazloc"], saltQuery: "telmisartan", form: "tablet" },
  { brandName: "Amlokind", aliases: ["amlokind"], saltQuery: "amlodipine", form: "tablet" },
  { brandName: "Amlong", aliases: ["amlong"], saltQuery: "amlodipine", form: "tablet" },
  { brandName: "Stamlo", aliases: ["stamlo"], saltQuery: "amlodipine", form: "tablet" },
  { brandName: "Losar", aliases: ["losar"], saltQuery: "losartan", form: "tablet" },
  { brandName: "Repace", aliases: ["repace"], saltQuery: "losartan", form: "tablet" },
  { brandName: "Olmezest", aliases: ["olmezest"], saltQuery: "olmesartan", form: "tablet" },
  { brandName: "Cresar", aliases: ["cresar"], saltQuery: "telmisartan", form: "tablet" },
  { brandName: "Cardace", aliases: ["cardace"], saltQuery: "ramipril", form: "tablet" },
  { brandName: "Envas", aliases: ["envas"], saltQuery: "enalapril", form: "tablet" },
  { brandName: "Concor", aliases: ["concor"], saltQuery: "bisoprolol", form: "tablet" },
  { brandName: "Metolar", aliases: ["metolar"], saltQuery: "metoprolol", form: "tablet" },
  { brandName: "Aten", aliases: ["aten"], saltQuery: "atenolol", form: "tablet" },
  { brandName: "Lasix", aliases: ["lasix"], saltQuery: "furosemide", form: "tablet" },
  { brandName: "Glycomet", aliases: ["glycomet 500"], saltQuery: "metformin", form: "tablet" },
  { brandName: "Glyciphage", aliases: ["glyciphage"], saltQuery: "metformin", form: "tablet" },
  { brandName: "Istamet", aliases: ["istamet"], saltQuery: "sitagliptin + metformin", form: "tablet" },
  { brandName: "Janumet", aliases: ["janumet"], saltQuery: "sitagliptin + metformin", form: "tablet" },
  { brandName: "Januvia", aliases: ["januvia"], saltQuery: "sitagliptin", form: "tablet" },
  { brandName: "Galvus", aliases: ["galvus"], saltQuery: "vildagliptin", form: "tablet" },
  { brandName: "Galvus Met", aliases: ["galvusmet"], saltQuery: "vildagliptin + metformin", form: "tablet" },
  { brandName: "Amaryl", aliases: ["amaryl"], saltQuery: "glimepiride", form: "tablet" },
  { brandName: "Glimestar", aliases: ["glimestar"], saltQuery: "glimepiride", form: "tablet" },
  { brandName: "Diamicron", aliases: ["diamicron"], saltQuery: "gliclazide", form: "tablet" },
  { brandName: "Forxiga", aliases: ["forxiga"], saltQuery: "dapagliflozin", form: "tablet" },
  { brandName: "Jardiance", aliases: ["jardiance"], saltQuery: "empagliflozin", form: "tablet" },
  { brandName: "Thyronorm", aliases: ["thyronorm 25", "thyronorm 50"], saltQuery: "levothyroxine", form: "tablet" },
  { brandName: "Eltroxin", aliases: ["eltroxin"], saltQuery: "levothyroxine", form: "tablet" },
  { brandName: "Ecosprin", aliases: ["ecosprin 75", "ecosprin av"], saltQuery: "aspirin low dose", form: "tablet" },
  { brandName: "Clopilet", aliases: ["clopilet"], saltQuery: "clopidogrel", form: "tablet" },
  { brandName: "Deplatt", aliases: ["deplatt"], saltQuery: "clopidogrel", form: "tablet" },
  { brandName: "Atorva", aliases: ["atorva"], saltQuery: "atorvastatin", form: "tablet" },
  { brandName: "Storvas", aliases: ["storvas"], saltQuery: "atorvastatin", form: "tablet" },
  { brandName: "Rozavel", aliases: ["rozavel"], saltQuery: "rosuvastatin", form: "tablet" },
  { brandName: "Rosuvas", aliases: ["rosuvas"], saltQuery: "rosuvastatin", form: "tablet" },
  { brandName: "Shelcal", aliases: ["shelcal 500"], saltQuery: "calcium carbonate + vitamin D3", form: "tablet" },
  { brandName: "Supradyn", aliases: ["supradyn"], saltQuery: "multivitamin", form: "tablet" },
  { brandName: "Becosules", aliases: ["becosules"], saltQuery: "vitamin B complex", form: "capsule" },
  { brandName: "Neurobion Forte", aliases: ["neurobion"], saltQuery: "vitamin B complex", form: "tablet" },
  { brandName: "Calcirol", aliases: ["calcirol sachet"], saltQuery: "cholecalciferol", form: "other" },
  { brandName: "Uprise D3", aliases: ["uprise d3"], saltQuery: "cholecalciferol", form: "capsule" },
  { brandName: "Evion", aliases: ["evion 400"], saltQuery: "vitamin E", form: "capsule" },
  { brandName: "Orofer XT", aliases: ["orofer"], saltQuery: "ferrous ascorbate + folic acid", form: "tablet" },
  { brandName: "Livogen", aliases: ["livogen"], saltQuery: "ferrous fumarate + folic acid", form: "tablet" },
  { brandName: "Zincovit", aliases: ["zincovit"], saltQuery: "multivitamin + zinc", form: "tablet" },
  { brandName: "Betadine", aliases: ["betadine ointment"], saltQuery: "povidone iodine", form: "cream" },
  { brandName: "Volini", aliases: ["volini gel", "volini spray"], saltQuery: "diclofenac topical", form: "gel" },
  { brandName: "Moov", aliases: ["moov pain relief"], saltQuery: "diclofenac topical", form: "cream" },
  { brandName: "Candid", aliases: ["candid cream"], saltQuery: "clotrimazole", form: "cream" },
  { brandName: "Candid-B", aliases: ["candid b"], saltQuery: "clotrimazole + beclomethasone", form: "cream" },
  { brandName: "Quadriderm", aliases: ["quadriderm"], saltQuery: "beclomethasone + clotrimazole + gentamicin", form: "cream" },
  { brandName: "Soframycin", aliases: ["soframycin"], saltQuery: "framycetin", form: "cream" },
  { brandName: "T-Bact", aliases: ["t bact", "tbact"], saltQuery: "mupirocin", form: "cream" },
  { brandName: "Fucidin", aliases: ["fucidin"], saltQuery: "fusidic acid", form: "cream" },
  { brandName: "Lulifin", aliases: ["lulifin"], saltQuery: "luliconazole", form: "cream" },
  { brandName: "Onabet", aliases: ["onabet"], saltQuery: "sertaconazole", form: "cream" },
  { brandName: "Ketostar", aliases: ["ketostar"], saltQuery: "ketoconazole", form: "other" },
  { brandName: "Derobin", aliases: ["derobin"], saltQuery: "dithranol + salicylic acid + coal tar", form: "cream" },
  { brandName: "Teczine", aliases: ["teczine"], saltQuery: "levocetirizine", form: "tablet" },
  { brandName: "Ambrodil", aliases: ["ambrodil"], saltQuery: "ambroxol", form: "syrup" },
  { brandName: "Ascoril", aliases: ["ascoril ls"], saltQuery: "salbutamol + ambroxol + guaifenesin", form: "syrup" },
  { brandName: "Benadryl", aliases: ["benadryl cough"], saltQuery: "diphenhydramine", form: "syrup" },
  { brandName: "Corex DX", aliases: ["corex dx"], saltQuery: "chlorpheniramine + dextromethorphan", form: "syrup" },
  { brandName: "Grilinctus", aliases: ["grilinctus"], saltQuery: "dextromethorphan + chlorpheniramine", form: "syrup" },
  { brandName: "Asthalin", aliases: ["asthalin inhaler"], saltQuery: "salbutamol", form: "inhaler" },
  { brandName: "Duolin", aliases: ["duolin inhaler"], saltQuery: "levosalbutamol + ipratropium", form: "inhaler" },
  { brandName: "Budecort", aliases: ["budecort"], saltQuery: "budesonide", form: "inhaler" },
  { brandName: "Foracort", aliases: ["foracort"], saltQuery: "budesonide + formoterol", form: "inhaler" },
  { brandName: "Nasivion", aliases: ["nasivion"], saltQuery: "oxymetazoline", form: "drops" },
  { brandName: "Otrivin", aliases: ["otrivin"], saltQuery: "xylometazoline", form: "drops" },
  { brandName: "Tobradex", aliases: ["tobradex"], saltQuery: "tobramycin + dexamethasone", form: "drops" },
  { brandName: "Refresh Tears", aliases: ["refresh tears"], saltQuery: "carboxymethylcellulose", form: "drops" },
  { brandName: "Lubrex", aliases: ["lubrex"], saltQuery: "carboxymethylcellulose", form: "drops" },
  { brandName: "ORS-L", aliases: ["orsl", "ors l"], saltQuery: "oral rehydration salts", form: "other" },
];

export function searchIndianBrands(query: string, limit = 12) {
  const q = normalizeMedicineSearch(query);
  if (q.length < 2) return [];
  return INDIAN_BRAND_ALIASES.filter((entry) => {
    const haystack = normalizeMedicineSearch(
      [entry.brandName, entry.saltQuery, entry.form, ...entry.aliases].join(" ")
    );
    return haystack.includes(q);
  }).slice(0, limit);
}

export function resolveIndianBrand(name: string) {
  const q = normalizeMedicineSearch(name);
  if (!q) return null;
  return (
    INDIAN_BRAND_ALIASES.find((entry) => {
      const names = [entry.brandName, ...entry.aliases].map(normalizeMedicineSearch);
      return names.some((n) => q.includes(n) || n.includes(q));
    }) ?? null
  );
}
