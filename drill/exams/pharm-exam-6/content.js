/* Pharm Exam 6 — content file for the Recall Drill engine.
 * Every fact here comes from the four uploaded files. Nothing from general knowledge.
 * Where slides and study guide differ, the slides win (see `conflicts`).
 *
 * Question shapes
 *   mc    : o:[{t, ok:true} | {t, w:"why wrong", m:"mistakeId"}]  (exactly one ok)
 *   sata  : o:[{t, ok:true, w:"why it belongs"} | {t, w:"why wrong", m}]
 *   tf    : a:true|false, w:"why the other answer is wrong", m
 *   order : items:[{t, w:"why it sits here"}] in the CORRECT order, m
 *   match : pairs:[{l, r, w}], m
 *   calc  : a:number, unit, tol, steps:[...], traps:[{v, w, m}]
 * Every question: id, topic, c (concept id), stem, key (the key idea), src (file + slide/section), hy (last-pass source)
 */
(function (root) {
  var GI = "GI_drugs_2026_-_Tagged.pdf";
  var AU = "anitulcer_drugs.ppt";
  var NU = "nutrition_meds.ppt";
  var SG = "GI_Pharmacology_Study_Guide.html";

  var content = {
    exam: { id: "pharm-exam-6", title: "Pharm Exam 6", date: "2026-12-07", course: "NURS 310 Pharmacology" },

    sources: [
      { id: "GI", file: GI, kind: "Slides", note: "Dr. Watties-Daniels, Medications for GI Tract Disorders (July 2026), 54 slides" },
      { id: "AU", file: AU, kind: "Slides", note: "Antiulcer Drugs, NURS 310, 18 slides" },
      { id: "NU", file: NU, kind: "Slides", note: "Ch. 17 Nutritional Support, 14 slides" },
      { id: "SG", file: SG, kind: "Study guide", note: "Drug-class cards, cheat sheet, 25-question practice exam" }
    ],

    lastPassSources: "Last pass = your study guide's 25-question practice exam (it already includes all 9 slide practice questions).",

    conflicts: [
      { topic: "sucral", slides: "Sucralfate: 30 minutes before meals and at bedtime (" + AU + ", slides 12 and 18)", guide: "\"30 min (1 h) before meals\"", used: "30 minutes before meals and at bedtime" },
      { topic: "lax", slides: "Bulk-forming results: 8 to 12 hours (" + GI + ", slide 36)", guide: "\"8–12 h (up to 3 days)\" / \"May take 1–3 days\"", used: "8 to 12 hours" },
      { topic: "emesis", slides: "Metoclopramide side effects: sedation, diarrhea (" + GI + ", slide 9)", guide: "Adds tardive dyskinesia boxed warning", used: "Slides' list first; tardive dyskinesia used only where tagged to the study guide" }
    ],

    frequentTopics: [],

    thin: {
      tranq: "Slides give about 4 facts plus the anticholinergic diagram",
      ppi: "Slides give mechanism and side effects only; timing and long-term risks come from the study guide",
      miso: "Slides give mechanism and 2 side effects; pregnancy rules come from the study guide",
      emetic: "Two slides (18–19); questions cover all of it",
      ibd: "5-ASA is one diagram (routes and pericarditis); immunomodulators and steroids are fuller"
    },

    settings: { thinkSeconds: 12, theme: "colorful", confetti: true },

    mistakes: {
      timing: "Mixed up timing (before, with, or after meals)",
      classSwap: "Confused one drug class with another",
      seSwap: "Gave a side effect that belongs to a different drug",
      priority: "Skipped the priority assessment or safety action",
      contra: "Missed a contraindication",
      mechanism: "Wrong mechanism or site of action",
      outcome: "Picked the wrong therapeutic outcome",
      badTeaching: "Accepted incorrect client teaching",
      exceptTrap: "Missed the EXCEPT / \"needs more teaching\" twist",
      expected: "Mixed up an expected effect and one to report",
      interaction: "Missed a drug or food interaction",
      calcStep: "Skipped a step in the dilution math",
      underSelect: "Left out a correct choice (select all)",
      sequence: "Put the steps in the wrong order",
      pairing: "Mismatched the pairs"
    },

    topics: [
      { id: "pud", color: "#e4572e", name: "Peptic ulcer, GERD & H. pylori" },
      { id: "tranq", color: "#8e44ad", name: "Tranquilizers & anticholinergics" },
      { id: "antacid", color: "#f2a541", name: "Antacids" },
      { id: "h2", color: "#2e86de", name: "H2 blockers" },
      { id: "ppi", color: "#16a085", name: "Proton pump inhibitors" },
      { id: "sucral", color: "#c0392b", name: "Sucralfate (pepsin inhibitor)" },
      { id: "miso", color: "#d63384", name: "Misoprostol (PGE1 analog)" },
      { id: "emesis", color: "#27ae60", name: "Antiemetics" },
      { id: "emetic", color: "#6c5ce7", name: "Emetics (ipecac)" },
      { id: "diarr", color: "#0097a7", name: "Antidiarrheals" },
      { id: "ibd", color: "#e67e22", name: "IBD drugs" },
      { id: "lax", color: "#1abc9c", name: "Laxatives" },
      { id: "enteral", color: "#3867d6", name: "Enteral nutrition & dilution math" },
      { id: "tpn", color: "#b33771", name: "TPN" }
    ],

    concepts: [
      // ---------- pud
      { id: "pud-basics", topic: "pud", title: "What causes a peptic ulcer", src: AU + ", slides 3–4",
        card: ["Erosion of the mucosal lining: esophageal, gastric, or duodenal", "Caused by hypersecretion of HCl and pepsin (gastric pH 2 to 5)", "Predisposing factors: H. pylori, mechanical, genetic, environmental, drugs (NSAIDs, aspirin, glucocorticoids)", "Symptom: aching pain", "GERD is treated with the same drugs"] },
      { id: "pud-nonpharm", visual: {"kind": "tiles", "title": "Ulcer self-care", "items": [{"label": "No tobacco or alcohol", "tone": 1}, {"label": "No hot, spicy, greasy food", "tone": 2}, {"label": "NSAIDs with food", "tone": 3}, {"label": "Sit upright", "tone": 4}, {"label": "Nothing before bed", "tone": 5}, {"label": "Loose clothing", "tone": 6}]}, topic: "pud", title: "Nonpharmacologic ulcer teaching", src: AU + ", slide 5",
        card: ["Avoid tobacco and alcohol", "Avoid hot, spicy, and greasy foods", "Take NSAIDs, aspirin, and oral glucocorticoids with food or in decreased dosage", "Sit upright; do not eat before bedtime", "Wear loose-fitting clothing"] },
      { id: "pud-hpylori", visual: {"kind": "tiles", "title": "H. pylori regimens", "items": [{"label": "Dual", "note": "PPI + clarithromycin", "tone": 1}, {"label": "Triple", "note": "PPI + clarithromycin + amoxicillin (or metronidazole)", "tone": 2}, {"label": "Quadruple", "note": "PPI + bismuth + metronidazole + tetracycline", "tone": 3}, {"label": "10 to 14 days", "note": "Finish the whole course", "tone": 4}]}, topic: "pud", title: "H. pylori combination therapy", src: AU + ", slides 14–16; " + SG + ", H. pylori therapy",
        card: ["Dual: PPI (omeprazole) + clarithromycin (lecture practice question)", "Triple: PPI + clarithromycin + amoxicillin (or metronidazole)", "Quadruple: PPI + bismuth subsalicylate + metronidazole + tetracycline", "Two or more drugs raise the cure rate, shorten treatment, and lower antibiotic resistance", "The PPI raises gastric pH so antibiotics work better and the ulcer heals", "Usually 10 to 14 days. Finish the entire course even if pain resolves"] },
      { id: "pud-sites", visual: {"kind": "flow", "title": "Where each antiulcer group acts", "steps": [{"label": "Vagus nerve", "tag": "Tranquilizers"}, {"label": "Acetylcholine", "tag": "Anticholinergics"}, {"label": "H2 receptor", "tag": "H2 blockers"}, {"label": "Proton pump", "tag": "PPIs"}, {"label": "HCl", "tag": "Antacids · misoprostol"}, {"label": "Ulcer", "tag": "Sucralfate coats it"}]}, topic: "pud", title: "Where the seven antiulcer groups act", src: AU + ", slide 6; " + SG + ", lecture diagram",
        card: ["Vagus nerve: tranquilizers reduce vagal stimulation", "Acetylcholine (activates histamine release): anticholinergics decrease ACh", "Histamine2 receptor: H2 blockers block it", "Proton pump (H+/K+ ATPase): PPIs suppress acid secretion", "Hydrochloric acid: antacids neutralize it; PGE1 analog inhibits it", "Ulcer: pepsin inhibitor (sucralfate) coats it"] },
      // ---------- tranq
      { id: "tranq-agents", topic: "tranq", title: "Librax, glycopyrrolate, propantheline", src: AU + ", slide 7",
        card: ["Librax = chlordiazepoxide + clidinium: an anxiolytic/anticholinergic combination", "Glycopyrrolate (Robinul)", "Tranquilizers reduce vagal stimulation and decrease anxiety", "Propantheline (Pro-Banthine) inhibits HCl release by blocking acetylcholine and histamine", "Propantheline: take WITH meals to decrease acid secretion"] },
      { id: "tranq-effects", visual: {"kind": "tiles", "title": "Anticholinergic effects: can't see, spit, pee, poop", "items": [{"label": "Can't see", "note": "Blurred vision, dry eyes", "tone": 1}, {"label": "Can't spit", "note": "Dry mouth", "tone": 2}, {"label": "Can't pee", "note": "Urine retention", "tone": 3}, {"label": "Can't poop", "note": "Constipation", "tone": 4}, {"label": "Fast heart", "note": "Rapid heart rate", "tone": 5}, {"label": "Can't sweat", "note": "Flushing, overheating", "tone": 6}]}, topic: "tranq", title: "Anticholinergic effects and who must avoid them", src: GI + ", slide 7; " + SG + ", anticholinergic cards",
        card: ["Blurred vision, dry eyes; dry mouth", "Drowsiness, dizziness, confusion", "Rapid heart rate", "Skin flushing, overheating, unable to sweat", "Urine retention; constipation", "Avoid in narrow-angle glaucoma, BPH/urinary retention, GI obstruction or paralytic ileus", "Monitor I&O and bladder distention"] },
      // ---------- antacid
      { id: "antacid-action", topic: "antacid", title: "How antacids work", src: AU + ", slides 8–9; " + SG + ", Antacids",
        card: ["Neutralize gastric acid and reduce pepsin activity", "They do NOT decrease acid production", "Aluminum hydroxide (Amphojel), Mg/Al hydroxide (Maalox), calcium carbonate (Tums), sodium bicarbonate (Alka-Seltzer, systemic)", "Separate other oral drugs by 1 to 2 hours"] },
      { id: "antacid-se", visual: {"kind": "tiles", "title": "Which antacid does what", "items": [{"label": "Mg", "note": "Diarrhea. Avoid in renal failure", "tone": 1}, {"label": "Al", "note": "Constipation", "tone": 2}, {"label": "Mg + Al (Maalox)", "note": "Balanced", "tone": 3}, {"label": "Sodium bicarbonate", "note": "Na + water retention, alkalosis. Avoid in HF/HTN", "tone": 4}, {"label": "Calcium carbonate", "note": "Acid rebound, high calcium, stones", "tone": 5}]}, topic: "antacid", title: "Which antacid does what", src: AU + ", slide 9; " + SG + ", \"Which antacid?\"",
        card: ["Mg: diarrhea. Al: constipation. Combination (Maalox): none (balanced)", "Systemic (sodium bicarbonate): sodium excess, water retention, metabolic alkalosis, acid rebound", "Avoid sodium bicarbonate in heart failure and hypertension", "Avoid magnesium in renal failure (hypermagnesemia)", "Calcium carbonate: acid rebound, hypercalcemia, kidney stones"] },
      // ---------- h2
      { id: "h2-action", visual: {"kind": "flow", "title": "H2 blocker at work", "steps": [{"label": "Histamine"}, {"label": "H2 receptor on parietal cell", "tag": "Blocked"}, {"label": "Less acid"}, {"label": "Ulcer heals"}]}, topic: "h2", title: "H2 blockers: action and side effects", src: AU + ", slide 10",
        card: ["Cimetidine (Tagamet), ranitidine (Zantac), famotidine (Pepcid), nizatidine (Axid)", "Reduce gastric acid by blocking H2 receptors of parietal cells", "Promote ulcer healing by eliminating the cause", "Side effects: headache, dizziness, diarrhea, constipation, reversible impotence, gynecomastia"] },
      { id: "h2-cimetidine", topic: "h2", title: "Cimetidine cautions", src: SG + ", H2 blockers",
        card: ["Confusion, especially older adults and renal impairment", "Many drug interactions (raises warfarin, phenytoin, theophylline levels)", "Monitor INR if on warfarin; monitor mental status in older adults", "Separate from antacids by 1 hour"] },
      // ---------- ppi
      { id: "ppi-action", visual: {"kind": "flow", "title": "PPI at work", "steps": [{"label": "Parietal cell"}, {"label": "H+/K+ ATPase (proton pump)", "tag": "Inhibited"}, {"label": "Final step of acid secretion stops"}]}, topic: "ppi", title: "PPIs: action and side effects", src: AU + ", slide 11",
        card: ["Esomeprazole (Nexium), pantoprazole (Protonix), omeprazole (Prilosec), lansoprazole (Prevacid)", "Reduce gastric acid by inhibiting hydrogen/potassium ATPase (the proton pump)", "Side effects: headache, insomnia, dizziness, dry mouth, flatulence, abdominal pain"] },
      { id: "ppi-admin", topic: "ppi", title: "Giving PPIs safely", src: SG + ", PPIs",
        card: ["Give 30 to 60 minutes before breakfast", "Swallow whole; do not crush delayed-release capsules", "Long-term use: C. diff diarrhea, osteoporosis, low magnesium, B12 deficiency", "Report severe or watery diarrhea"] },
      // ---------- sucral
      { id: "sucral-action", topic: "sucral", title: "Sucralfate: the protective paste", src: AU + ", slide 12",
        card: ["Pepsin inhibitor: sucralfate (Carafate)", "Combines with protein to form a thick paste covering the ulcer", "Protects the ulcer from acid and pepsin", "Side effect: constipation"] },
      { id: "sucral-timing", visual: {"kind": "flow", "title": "A sucralfate day", "steps": [{"label": "0730", "tag": "Sucralfate"}, {"label": "0800", "tag": "Breakfast"}, {"label": "1130", "tag": "Sucralfate"}, {"label": "1200", "tag": "Lunch"}, {"label": "1730", "tag": "Sucralfate"}, {"label": "1800", "tag": "Dinner"}, {"label": "Bedtime", "tag": "Sucralfate"}]}, topic: "sucral", title: "Sucralfate timing and teaching", src: AU + ", slides 12, 17–18",
        card: ["Give 30 minutes BEFORE meals and at bedtime (slides win over the study guide's 1 hour)", "Antacids (Maalox) 30 minutes before or after sucralfate", "Increase fluids to prevent constipation and dry mouth", "Report pain or vomiting of blood"] },
      // ---------- miso
      { id: "miso-action", topic: "miso", title: "Misoprostol: action and use", src: AU + ", slide 13; " + SG + ", PGE1 analog",
        card: ["Misoprostol (Cytotec), a prostaglandin E1 analog", "Inhibits gastric acid secretion and protects the mucosa", "Used to prevent NSAID-induced gastric ulcers", "Side effects: GI distress, constipation (lecture); diarrhea (study guide). Take with food"] },
      { id: "miso-preg", visual: {"kind": "tiles", "title": "Misoprostol safety", "items": [{"label": "Category X", "note": "Can cause miscarriage", "tone": 1}, {"label": "Negative pregnancy test", "note": "Before starting", "tone": 2}, {"label": "Contraception", "note": "Use effective birth control", "tone": 3}, {"label": "Never share", "tone": 4}]}, topic: "miso", title: "Misoprostol and pregnancy", src: SG + ", PGE1 analog",
        card: ["Pregnancy Category X: causes uterine contractions and can cause miscarriage", "Verify a negative pregnancy test before starting", "Use effective contraception; do not share the medication"] },
      // ---------- emesis
      { id: "ae-basics", visual: {"kind": "converge", "title": "What triggers vomiting", "inputs": [{"label": "CTZ", "note": "D2, 5-HT3"}, {"label": "Vestibular system", "note": "H1, ACh"}, {"label": "GI tract", "note": "Vagal 5-HT3"}], "target": {"label": "Vomiting center (medulla)"}}, topic: "emesis", title: "Vomiting basics and nonpharm care", src: GI + ", slides 4, 15–17; " + SG + ", Vomiting overview",
        card: ["Vomiting center (VC) in the medulla gets input from the CTZ, vestibular system, and GI tract", "Most antiemetics block H1, ACh, D2, or 5-HT3 receptors", "Nonpharm: weak tea, flat soda, gelatin, Pedialyte (children), Gatorade, crackers, dry toast", "Goal: the patient will retain small amounts of fluid", "Prolonged nausea: dehydration, hypokalemia/hyponatremia, metabolic alkalosis, weight loss"] },
      { id: "ae-cjm", topic: "emesis", title: "Clinical judgment: antiemetics", src: GI + ", slides 16–17",
        card: ["Recognize cues: onset, frequency, amount, contents of vomitus; assess for dehydration", "Take action: check vital signs, mouth care after vomiting", "Warn: no alcohol; avoid driving or dangerous activities (drowsiness)", "Monitor bowel sounds for hypo- or hyperactivity", "Evaluate: nausea subsided; safety maintained"] },
      { id: "ae-antihist", visual: {"kind": "tiles", "title": "Antihistamine and anticholinergic antiemetics", "items": [{"label": "Dimenhydrinate, diphenhydramine", "note": "OTC; drowsy, dry mouth", "tone": 1}, {"label": "Promethazine", "note": "EPS; not under age 2", "tone": 2}, {"label": "Scopolamine patch", "note": "Behind ear 4 h before travel", "tone": 3}, {"label": "Hydroxyzine", "note": "Acts on VC and CTZ", "tone": 4}]}, topic: "emesis", title: "Antihistamine and anticholinergic antiemetics", src: GI + ", slides 5–8; " + SG + ", antiemetic cards",
        card: ["OTC: dimenhydrinate (Dramamine), diphenhydramine (Benadryl): drowsiness, dry mouth, constipation", "Promethazine (Phenergan), hydroxyzine (Vistaril): act on VC, decrease CTZ stimulation", "Promethazine: inhibits CTZ, blocks H1; EPS (tardive dyskinesia, acute dystonia, akathisia), photosensitivity", "Promethazine: contraindicated under 2 years (fatal respiratory depression)", "Scopolamine patch: behind the ear about 4 hours before travel; wash hands after"] },
      { id: "ae-dopamine", topic: "emesis", title: "Dopamine antagonists", src: GI + ", slide 9; " + SG + ", metoclopramide",
        card: ["Butyrophenones: haloperidol (Haldol), droperidol (Inapsine) block D2 in the CTZ", "Use: postop N/V, chemotherapy, radiation sickness", "Side effects: moderate sedation, hypotension, photosensitivity, EPS, CNS effects, mild anticholinergic symptoms", "Metoclopramide (Reglan): blocks D2 in CTZ; side effects sedation, diarrhea", "Metoclopramide increases GI motility: contraindicated in GI obstruction"] },
      { id: "ae-chemo", visual: {"kind": "flow", "title": "Chemo antiemetic timing", "steps": [{"label": "Night before", "tag": "Give"}, {"label": "Day of chemo", "tag": "Give"}, {"label": "24 hours after", "tag": "Give"}]}, topic: "emesis", title: "Antiemetics for chemotherapy", src: GI + ", slides 10–12, 42–48",
        card: ["Ondansetron (Zofran): blocks serotonin in CTZ and afferent vagal nerve terminals", "Ondansetron side effects: headache, diarrhea, dizziness, fatigue", "Lorazepam: with a glucocorticoid and a 5-HT3 antagonist", "Dexamethasone, methylprednisolone: chemotherapy use, give IV", "Best timing: night before, day of, and 24 hours after treatment"] },
      { id: "ae-misc", topic: "emesis", title: "Dronabinol and trimethobenzamide", src: GI + ", slides 12–14",
        card: ["Dronabinol (Marinol): vomiting with chemo", "Contraindications: sesame oil sensitivity, older adults with CV disease, history of substance abuse", "Effects: euphoria, dry mouth, sedation, tachycardia; teach: do not operate machinery", "Trimethobenzamide (Tigan): suppresses impulses to the CTZ; postop, chemo, radiation"] },
      // ---------- emetic
      { id: "emetic-use", topic: "emetic", title: "Ipecac: when and when not", src: GI + ", slide 18",
        card: ["Ipecac (OTC) stimulates the CTZ and acts directly on gastric mucosa", "Use: induce vomiting after a toxic substance", "Do not induce vomiting if the substance is caustic or petroleum", "If vomiting is contraindicated, activated charcoal is given"] },
      { id: "emetic-admin", visual: {"kind": "flow", "title": "Giving ipecac", "steps": [{"label": "Not caustic or petroleum?"}, {"label": "Syrup + glass of water"}, {"label": "Wait 15 to 30 min"}, {"label": "No vomiting: activated charcoal"}, {"label": "Lavage if needed"}]}, topic: "emetic", title: "Giving ipecac", src: GI + ", slide 19",
        card: ["Use ipecac syrup, not ipecac fluid extract", "Take with a glass of water, not milk or a carbonated beverage", "Vomiting occurs in 15 to 30 minutes", "If no vomiting: give activated charcoal; gastric lavage may be needed"] },
      // ---------- diarr
      { id: "diarr-rules", visual: {"kind": "tiles", "title": "Antidiarrheal stop signs", "items": [{"label": "2 days max", "tone": 1}, {"label": "No fever", "note": "Fever = hold and notify", "tone": 2}, {"label": "BP drop >10 to 15 mm Hg", "note": "Dehydration", "tone": 3}, {"label": "Still going at 48 h", "note": "Call the provider", "tone": 4}]}, topic: "diarr", title: "Antidiarrheal ground rules", src: GI + ", slides 20–22",
        card: ["Purpose: decrease hypermotility", "Do not use more than 2 days or if fever is present", "Causes include spoiled/spicy food, bacteria, viruses, toxins, drug reactions, laxative abuse, IBD", "Nonpharm: clear liquids, Gatorade, Pedialyte, IV electrolyte solutions"] },
      { id: "diarr-agents", topic: "diarr", title: "Opiates, octreotide, adsorbents", src: GI + ", slides 23–24",
        card: ["Opiates: paregoric, diphenoxylate with atropine (Lomotil), loperamide (Imodium) decrease GI motility", "Opiates: respiratory depression (children, older adults), physical dependence, avoid in liver failure", "Atropine (in Lomotil) is contraindicated in glaucoma", "Octreotide (Sandostatin): severe diarrhea from cancer", "Adsorbents (bismuth, kaolin-pectin) coat the GI tract and absorb bacteria or toxins", "Parepectolin = paregoric + kaolin-pectin"] },
      { id: "diarr-cjm", topic: "diarr", title: "Clinical judgment: antidiarrheals", src: GI + ", slides 25–26",
        card: ["Cues: history of infection, drugs taken, foods eaten; frequency and consistency of stools", "Problems: dehydration, hypokalemia, discomfort", "Check for dehydration: more than a 10 to 15 mm Hg drop in BP", "Caution: pregnancy, glaucoma, liver disorders, ulcerative colitis", "Clear liquids; avoid fried foods and milk products", "Diarrhea after 48 hours: notify the provider"] },
      // ---------- ibd
      { id: "ibd-immuno", visual: {"kind": "tiles", "title": "Immunomodulator red flags", "items": [{"label": "Neutropenia", "note": "Fever, sore throat", "tone": 1}, {"label": "Thrombocytopenia", "note": "Bruising, bleeding", "tone": 2}, {"label": "Anemia", "tone": 3}, {"label": "Infection", "note": "Avoid sick contacts", "tone": 4}]}, topic: "ibd", title: "Immunomodulators", src: GI + ", slide 27",
        card: ["Methotrexate, azathioprine: decrease inflammation", "Contraindications: active infection, malignancy", "Side effects: N/V/D, loss of appetite", "Adverse effects: neutropenia, infection, thrombocytopenia, anemia", "Report fever, sore throat, unusual bruising or bleeding (study guide)"] },
      { id: "ibd-5asa", visual: {"kind": "flow", "title": "How far each 5-ASA form reaches", "steps": [{"label": "Suppository", "tag": "Rectum + 15 cm"}, {"label": "Foam", "tag": "Sigmoid colon"}, {"label": "Enema", "tag": "Splenic flexure"}, {"label": "Oral", "tag": "Local mesalamine release"}]}, topic: "ibd", title: "5-aminosalicylates: routes and pericarditis", src: GI + ", slide 28",
        card: ["Orally given: local release of mesalamine", "Enemas: reach the splenic flexure", "Foams: reach the sigmoid colon", "Suppositories: rectum and 15 cm beyond the anal verge", "Pericarditis: a rare adverse effect of mesalamine (report chest pain)"] },
      { id: "ibd-steroids", topic: "ibd", title: "Corticosteroids for IBD", src: GI + ", slides 29–30",
        card: ["Anti-inflammatory; indication: inflammation", "Contraindications: active infection, osteoporosis, uncontrolled DM", "Side effects: immunosuppression, N/V, increased blood sugar, muscle weakness", "Adverse effect: Cushing's", "Client education: wean the medication (abrupt stop risks adrenal crisis)", "Adherence matters: inconsistent use causes flares and more steroid exposure"] },
      // ---------- lax
      { id: "lax-ci", visual: {"kind": "tiles", "title": "No laxative if…", "items": [{"label": "Undiagnosed abdominal pain", "tone": 1}, {"label": "Appendicitis", "tone": 2}, {"label": "Diverticulitis", "tone": 3}, {"label": "Ulcerative colitis", "tone": 4}, {"label": "Bowel obstruction", "tone": 5}, {"label": "Spastic colon", "tone": 6}]}, topic: "lax", title: "When NOT to give any laxative", src: GI + ", slides 33, 49–50",
        card: ["Undiagnosed abdominal pain", "Inflammatory GI disorders: appendicitis, diverticulitis, ulcerative colitis", "Spastic colon; bowel obstruction; pregnancy", "Before bisacodyl, the most important assessment is for appendicitis"] },
      { id: "lax-types", visual: {"kind": "flow", "title": "Mildest to strongest", "steps": [{"label": "Laxative", "tag": "Soft stool"}, {"label": "Cathartic", "tag": "Soft to watery + cramps"}, {"label": "Purgative", "tag": "Watery + cramps"}]}, topic: "lax", title: "Strength terms and the laxative types", src: GI + ", slides 31–32, 34",
        card: ["Laxative: soft stool. Cathartic: soft to watery stool with cramping. Purgative: watery stool with cramping", "Types: osmotic (saline), stimulant (irritant), bulk-forming, emollient (stool softener), plus chloride channel activators", "Osmotic (PEG/GoLYTELY, lactulose): pull water into the colon, bulk stimulates peristalsis", "Osmotic use: bowel prep; lactulose lowers ammonia in hepatic failure", "Osmotic side effects: fluid and electrolyte imbalance, hypotension, weakness"] },
      { id: "lax-stimulant", visual: {"kind": "bars", "title": "How fast they work", "items": [{"label": "Bisacodyl suppository", "text": "15 to 60 min", "v": 60}, {"label": "PEG bowel prep", "text": "About 1 h", "v": 60}, {"label": "Bisacodyl by mouth", "text": "6 to 12 h", "v": 720}, {"label": "Psyllium", "text": "8 to 12 h", "v": 720}, {"label": "Docusate", "text": "1 to 3 days", "v": 4320}]}, topic: "lax", title: "Bisacodyl (stimulant)", src: GI + ", slides 35, 45–46; " + SG + ", stimulant",
        card: ["Increases peristalsis by irritating sensory nerve endings in the intestinal mucosa", "Use: simple constipation", "Results: orally 6 to 12 hours; suppository 15 to 60 minutes", "Side effects: abdominal cramps, weakness, reddish-brown urine, diarrhea", "Not within 1 hour of milk or antacids (study guide)"] },
      { id: "lax-bulk", topic: "lax", title: "Bulk-forming laxatives", src: GI + ", slides 36–37",
        card: ["Psyllium (Metamucil), calcium polycarbophil (FiberCon)", "Absorb water into the intestines, increase bulk and peristalsis", "Results: 8 to 12 hours (slides win over the guide's \"up to 3 days\")", "Mix in a glass of water or juice, stir, drink immediately, follow with 1 glass of water", "Side effects: abdominal cramps; excess: N/V, gas, diarrhea"] },
      { id: "lax-soft", topic: "lax", title: "Stool softeners and chloride channel activators", src: GI + ", slides 38–39; " + SG + ", laxative comparison",
        card: ["Docusate (Colace): lowers surface tension, water accumulates, lubricates feces", "Use: prevent constipation; reduce straining after surgery or MI", "A stool softener prevents constipation without stimulating the bowel; a laxative treats it", "Lubiprostone, linaclotide: activate chloride channels in the small intestine", "Used for idiopathic constipation in adults and IBS-C"] },
      { id: "lax-cjm", topic: "lax", title: "Clinical judgment: laxatives", src: GI + ", slides 40–41",
        card: ["Concept: elimination", "Cues: history and causes of constipation; stool frequency and consistency; electrolytes in frequent users", "Take action: monitor I&O; watch for F&E imbalance from watery stools", "Increase water; avoid overuse; not for long-term use; eat high-fiber foods"] },
      // ---------- enteral
      { id: "ent-basics", visual: {"kind": "tiles", "title": "Tube-feeding complications", "items": [{"label": "Aspiration", "note": "HOB at least 30°", "tone": 1}, {"label": "Diarrhea", "tone": 2}, {"label": "Dehydration", "tone": 3}, {"label": "Not urinary retention", "tone": 4}]}, topic: "enteral", title: "Enteral nutrition basics", src: NU + ", slides 2–4",
        card: ["Used when the patient cannot eat but has a functional GI tract", "Solutions: blenderized; polymeric (milk-based or lactose-free); elemental (monomeric)", "Delivery: bolus; infusion (intermittent drip, continuous drip, cyclic)", "Complications: aspiration, diarrhea (and dehydration per practice question); NOT urinary retention", "Verify placement; keep HOB at least 30 degrees (study guide)"] },
      { id: "ent-calc", visual: {"kind": "formula", "title": "Dilution in 3 steps", "steps": [{"label": "1. Drug volume", "note": "Work out the mL ordered"}, {"label": "2. Total volume", "note": "(known mOsm × drug mL) ÷ 500"}, {"label": "3. Water to add", "note": "Total volume − drug mL"}]}, topic: "enteral", title: "Diluting enteral medications", src: NU + ", slides 5–7; " + SG + ", dilution math",
        card: ["Hyperosmolar liquid meds through a tube cause cramping and diarrhea, so water is added", "Step 1: calculate the drug order (volume of drug)", "Step 2: total volume = (known mOsm x volume of drug) / 500 mOsm", "Step 3: water for dilution = total volume - volume of drug", "Example: 10 mL at 4,000 mOsm: total 80 mL, add 70 mL water"] },
      // ---------- tpn
      { id: "tpn-basics", topic: "tpn", title: "What TPN is and how it goes in", src: NU + ", slides 8, 10; " + SG + ", TPN",
        card: ["Nutrients: hyperosmolar glucose, amino acids, vitamins, electrolytes, minerals, trace elements", "Hyperosmolar, so it goes into a central vein", "Infuse on a pump at the prescribed rate; never speed up to catch up", "Do not stop abruptly; if the bag is unavailable, hang D10W at the same rate", "Monitor blood glucose every 4 to 6 hours"] },
      { id: "tpn-comp", visual: {"kind": "tiles", "title": "TPN complications", "items": [{"label": "Air embolism", "note": "Valsalva on line changes", "tone": 1}, {"label": "Pneumo/hemothorax", "tone": 2}, {"label": "High or low glucose", "tone": 3}, {"label": "Infection", "tone": 4}, {"label": "Fluid overload", "tone": 5}]}, topic: "tpn", title: "TPN complications", src: NU + ", slides 9, 13–14",
        card: ["Air embolism (prevent with the Valsalva maneuver)", "Pneumothorax, hemothorax", "Hyperglycemia or hypoglycemia", "Infection; fluid overload", "Hyperglycemia risk: insufficient insulin coverage, infusing too rapidly, prediabetic client (NOT vomiting)"] }
    ],

    questions: [
      /* =================== PUD =================== */
      { id: "pud-1", topic: "pud", c: "pud-hpylori", type: "mc", hy: "guide", src: AU + ", slides 15–16 (Practice Question #1); also in " + SG + " practice exam",
        stem: "Which of the following are most likely to be included in a dual drug therapy program for peptic ulcer disease from H. pylori?",
        o: [
          { t: "Omeprazole and clarithromycin", ok: true },
          { t: "Tetracycline and metronidazole", w: "Two antibiotics with no acid suppression. Dual therapy pairs a PPI with an antibiotic.", m: "classSwap" },
          { t: "Ranitidine and amoxicillin", w: "Ranitidine is an H2 blocker. The lecture's dual program uses a PPI (omeprazole) with clarithromycin.", m: "classSwap" },
          { t: "Ciprofloxacin and sucralfate", w: "Sucralfate only coats the ulcer and ciprofloxacin is not in any lecture regimen. Not a standard regimen.", m: "classSwap" }
        ],
        key: "Dual therapy = PPI (omeprazole) + clarithromycin. The PPI raises gastric pH so the antibiotic works." },
      { id: "pud-2", topic: "pud", c: "pud-nonpharm", type: "sata", src: AU + ", slide 5",
        stem: "A client newly diagnosed with a duodenal ulcer asks what to do at home besides taking medication. Which instructions should the nurse include? Select all that apply.",
        o: [
          { t: "Avoid tobacco and alcohol.", ok: true, w: "Both are on the lecture's nonpharmacologic list." },
          { t: "Avoid hot, spicy, and greasy foods.", ok: true, w: "Listed on the lecture's nonpharmacologic list." },
          { t: "Wear loose-fitting clothing and sit upright.", ok: true, w: "Both are lecture measures that reduce pressure and reflux." },
          { t: "Eat a small snack at bedtime to coat the stomach.", w: "The lecture says do NOT eat before bedtime.", m: "badTeaching" },
          { t: "Take ibuprofen on an empty stomach so it works faster.", w: "NSAIDs and aspirin must be taken with food or in decreased dosage.", m: "badTeaching" }
        ],
        key: "Ulcer self-care: no tobacco, alcohol, or hot/spicy/greasy food; NSAIDs with food; sit upright; nothing before bed; loose clothing." },
      { id: "pud-3", topic: "pud", c: "pud-hpylori", type: "mc", src: AU + ", slide 14 (Case Study); " + SG + ", H. pylori case",
        stem: "A client with peptic ulcer disease from H. pylori asks why the provider ordered an antibiotic AND a proton pump inhibitor instead of just one drug. What is the nurse's best response?",
        o: [
          { t: "\"Using two or more drugs together raises the cure rate, shortens treatment, and lowers the chance of antibiotic resistance.\"", ok: true },
          { t: "\"The PPI kills the bacteria and the antibiotic heals the ulcer.\"", w: "Reversed. The antibiotic eradicates H. pylori; the PPI raises gastric pH so the antibiotic works and the ulcer heals.", m: "mechanism" },
          { t: "\"One drug is for the pain and the other is for nausea.\"", w: "Neither drug is ordered for pain or nausea. The pair is for eradicating the bacteria.", m: "mechanism" },
          { t: "\"Two drugs let you stop as soon as the pain goes away.\"", w: "The client must finish the entire course even if pain resolves.", m: "badTeaching" }
        ],
        key: "Combination therapy: higher cure rate, shorter treatment, less resistance. Finish the whole course." },
      { id: "pud-4", topic: "pud", c: "pud-sites", type: "order", src: AU + ", slide 6; " + SG + ", lecture diagram",
        stem: "Put the steps of gastric acid production in order, from the first signal to the acid that damages the ulcer.",
        items: [
          { t: "Vagus nerve stimulation", w: "The starting signal. Tranquilizers act here." },
          { t: "Acetylcholine released (activates histamine release)", w: "Second. Anticholinergics decrease ACh." },
          { t: "Histamine2 receptor stimulated", w: "Third. H2 blockers block this receptor." },
          { t: "Proton pump (H+/K+ ATPase) secretes acid", w: "Fourth, the final step of secretion. PPIs act here." },
          { t: "Hydrochloric acid in the stomach", w: "Last. Antacids neutralize it; misoprostol inhibits it." }
        ], m: "sequence",
        key: "Vagus → ACh → H2 receptor → proton pump → HCl. Each drug group blocks one step." },
      { id: "pud-5", topic: "pud", c: "pud-sites", type: "match", src: AU + ", slides 6–13; " + SG + ", lecture diagram",
        stem: "Match each antiulcer drug to its class.",
        pairs: [
          { l: "Omeprazole", r: "Proton pump inhibitor", w: "Omeprazole (Prilosec) inhibits H+/K+ ATPase." },
          { l: "Famotidine", r: "H2 blocker", w: "Famotidine (Pepcid) blocks H2 receptors on parietal cells." },
          { l: "Sucralfate", r: "Pepsin inhibitor", w: "Sucralfate (Carafate) forms a paste over the ulcer." },
          { l: "Misoprostol", r: "Prostaglandin E1 analog", w: "Misoprostol (Cytotec) inhibits acid and protects mucosa." },
          { l: "Calcium carbonate", r: "Antacid", w: "Calcium carbonate (Tums) neutralizes acid." }
        ], m: "classSwap",
        key: "-prazole = PPI, -tidine = H2 blocker, sucralfate = pepsin inhibitor, misoprostol = PGE1 analog." },
      { id: "pud-6", topic: "pud", c: "pud-basics", type: "tf", src: AU + ", slide 3",
        stem: "True or false: Peptic ulcers are caused by hypersecretion of hydrochloric acid and pepsin.",
        a: true, w: "False is wrong: the lecture defines peptic ulceration as mucosal erosion from hypersecretion of HCl and pepsin (pH 2 to 5).", m: "mechanism",
        key: "Ulcer = mucosal erosion from too much HCl and pepsin." },
      { id: "pud-7", topic: "pud", c: "pud-basics", type: "mc", src: AU + ", slide 4",
        stem: "A client with a new gastric ulcer reports aching epigastric pain. Which item in the client's history should the nurse recognize as a predisposing factor?",
        o: [
          { t: "Takes ibuprofen (an NSAID) daily for back pain", ok: true },
          { t: "Wears loose-fitting clothing", w: "Loose clothing is protective teaching, not a cause.", m: "badTeaching" },
          { t: "Sits upright after meals", w: "Sitting upright is a recommended nonpharmacologic measure.", m: "badTeaching" },
          { t: "Uses calcium carbonate (Tums) for heartburn", w: "Calcium carbonate is an antacid that treats ulcer symptoms. Drugs that predispose are NSAIDs, aspirin, and glucocorticoids.", m: "classSwap" }
        ],
        key: "Predisposing drugs: NSAIDs, aspirin, glucocorticoids. Plus H. pylori, mechanical, genetic, environmental." },
      { id: "pud-8", topic: "pud", c: "pud-hpylori", type: "mc", src: SG + ", H. pylori regimen table",
        stem: "The provider orders quadruple therapy for H. pylori. Which combination should the nurse expect?",
        o: [
          { t: "PPI + bismuth subsalicylate + metronidazole + tetracycline", ok: true },
          { t: "PPI + clarithromycin", w: "That is dual therapy.", m: "classSwap" },
          { t: "PPI + clarithromycin + amoxicillin", w: "That is triple therapy.", m: "classSwap" },
          { t: "H2 blocker + sucralfate + antacid + misoprostol", w: "No antibiotic at all, so it cannot eradicate H. pylori.", m: "classSwap" }
        ],
        key: "Quadruple = PPI + bismuth + metronidazole + tetracycline. Dual = PPI + clarithromycin. Triple adds amoxicillin." },
      { id: "pud-9", topic: "pud", c: "pud-hpylori", type: "tf", src: SG + ", H. pylori therapy",
        stem: "True or false: A client on H. pylori therapy may stop the antibiotics once the ulcer pain goes away.",
        a: false, w: "True is wrong: H. pylori therapy runs 10 to 14 days and the client must finish the entire course even if pain resolves.", m: "badTeaching",
        key: "Finish the full 10 to 14 day course even when the pain stops." },
      { id: "pud-10", topic: "pud", c: "pud-hpylori", type: "mc", src: SG + ", H. pylori case",
        stem: "A client on omeprazole plus clarithromycin asks what the omeprazole does in the regimen. Which response is accurate?",
        o: [
          { t: "\"It raises the stomach's pH so the antibiotic works better and the ulcer heals.\"", ok: true },
          { t: "\"It kills the H. pylori bacteria directly.\"", w: "Clarithromycin is the antibiotic. The PPI changes the stomach environment.", m: "mechanism" },
          { t: "\"It coats the ulcer with a protective paste.\"", w: "That describes sucralfate.", m: "classSwap" },
          { t: "\"It blocks histamine receptors on the parietal cells.\"", w: "That describes H2 blockers. PPIs inhibit H+/K+ ATPase.", m: "classSwap" }
        ],
        key: "In H. pylori therapy the PPI raises gastric pH so the antibiotic works and the ulcer heals." },

      { id: "pud-11", topic: "pud", c: "pud-nonpharm", type: "mc", src: AU + ", slide 5",
        stem: "A client with GERD says the burning is worst when lying down after a late dinner. Which teaching should the nurse give?",
        o: [
          { t: "\"Do not eat before bedtime, and sit upright after eating.\"", ok: true },
          { t: "\"A spicy snack before bed will settle the acid.\"", w: "Avoid hot, spicy, and greasy foods, and do not eat before bedtime.", m: "badTeaching" },
          { t: "\"Wear a snug belt to support the stomach.\"", w: "The lecture says wear loose-fitting clothing.", m: "badTeaching" },
          { t: "\"A glass of wine at dinner helps digestion.\"", w: "The lecture says avoid alcohol.", m: "badTeaching" }
        ],
        key: "GERD and ulcers: nothing before bed, sit upright, loose clothing, no alcohol or spicy food." },

      /* =================== TRANQ / ANTICHOLINERGICS =================== */
      { id: "tq-1", topic: "tranq", c: "tranq-agents", type: "mc", src: AU + ", slide 7",
        stem: "A client with peptic ulcer disease is prescribed chlordiazepoxide and clidinium (Librax). The nurse explains that this drug is a combination of which two types of agents?",
        o: [
          { t: "An anxiolytic and an anticholinergic", ok: true },
          { t: "An H2 blocker and an antacid", w: "Librax contains no H2 blocker or antacid.", m: "classSwap" },
          { t: "A PPI and an antibiotic", w: "That is H. pylori dual therapy, not Librax.", m: "classSwap" },
          { t: "A prostaglandin and a pepsin inhibitor", w: "Those are misoprostol and sucralfate, separate drugs.", m: "classSwap" }
        ],
        key: "Librax = anxiolytic (chlordiazepoxide) + anticholinergic (clidinium). Reduces vagal stimulation and anxiety." },
      { id: "tq-2", topic: "tranq", c: "tranq-agents", type: "mc", src: AU + ", slide 7",
        stem: "The nurse is scheduling propantheline (Pro-Banthine) for a client with a peptic ulcer. When should the drug be given?",
        o: [
          { t: "With meals, to decrease acid secretion", ok: true },
          { t: "30 minutes before meals and at bedtime", w: "That is the sucralfate schedule.", m: "timing" },
          { t: "1 to 2 hours apart from all other oral drugs", w: "That is the antacid separation rule.", m: "timing" },
          { t: "30 to 60 minutes before breakfast only", w: "That is the PPI timing.", m: "timing" }
        ],
        key: "Propantheline: take WITH meals (per lecture). It blocks ACh and histamine to inhibit HCl." },
      { id: "tq-3", topic: "tranq", c: "tranq-effects", type: "sata", src: GI + ", slide 7 (anticholinergic diagram)",
        stem: "A client is started on glycopyrrolate (Robinul). Which anticholinergic effects should the nurse monitor for? Select all that apply.",
        o: [
          { t: "Dry mouth", ok: true, w: "On the lecture's anticholinergic diagram." },
          { t: "Urine retention", ok: true, w: "On the diagram (\"can't pee\")." },
          { t: "Rapid heart rate", ok: true, w: "On the diagram." },
          { t: "Constipation", ok: true, w: "On the diagram (\"can't poop\")." },
          { t: "Diarrhea", w: "Anticholinergics slow the gut and cause constipation.", m: "seSwap" },
          { t: "Excessive sweating", w: "The diagram shows the opposite: flushing, overheating, unable to sweat.", m: "seSwap" }
        ],
        key: "Can't see, can't spit, can't pee, can't poop. Plus fast heart rate, drowsiness, can't sweat." },
      { id: "tq-4", topic: "tranq", c: "tranq-effects", type: "mc", src: SG + ", tranquilizer and anticholinergic cards",
        stem: "The nurse should question an order for glycopyrrolate (Robinul) in which client?",
        o: [
          { t: "A client with narrow-angle glaucoma", ok: true },
          { t: "A client with a peptic ulcer", w: "Peptic ulcer disease is what the drug treats.", m: "contra" },
          { t: "A client with anxiety that worsens ulcer pain", w: "Tranquilizers reduce vagal stimulation and anxiety, so this is an expected use.", m: "contra" },
          { t: "A client with GERD", w: "GERD is treated with the same antiulcer drugs.", m: "contra" }
        ],
        key: "Glaucoma = avoid anticholinergics (also BPH/urinary retention, paralytic ileus)." },
      { id: "tq-5", topic: "tranq", c: "tranq-agents", type: "tf", src: AU + ", slide 7",
        stem: "True or false: Glycopyrrolate reduces vagal stimulation and decreases anxiety.",
        a: true, w: "False is wrong: the lecture lists Librax and glycopyrrolate under tranquilizers that reduce vagal stimulation and decrease anxiety.", m: "mechanism",
        key: "Tranquilizers act at the vagus nerve: less vagal stimulation, less anxiety." },
      { id: "tq-6", topic: "tranq", c: "tranq-effects", type: "mc", src: SG + ", anticholinergic card",
        stem: "An older client taking propantheline has not voided in 10 hours and reports lower abdominal fullness. What should the nurse do first?",
        o: [
          { t: "Assess for bladder distention", ok: true },
          { t: "Encourage two extra glasses of water", w: "More fluid does not relieve retention and adds to the distended bladder.", m: "priority" },
          { t: "Document it as an expected effect and recheck tomorrow", w: "Urinary retention needing catheterization is a serious adverse effect, not something to wait on.", m: "expected" },
          { t: "Give the next dose early with a meal", w: "More drug worsens the anticholinergic retention.", m: "priority" }
        ],
        key: "Anticholinergics cause urine retention: monitor I&O and assess for bladder distention." },

      /* =================== ANTACIDS =================== */
      { id: "ant-1", topic: "antacid", c: "antacid-se", type: "mc", hy: "guide", src: SG + ", practice exam (Antacids)",
        stem: "A client with chronic kidney disease asks which antacid to buy. Which product should the nurse advise the client to AVOID?",
        o: [
          { t: "Magnesium hydroxide (Milk of Magnesia)", ok: true },
          { t: "Calcium carbonate (Tums)", w: "Calcium carbonate's cautions are acid rebound, hypercalcemia, and kidney stones, not magnesium build-up.", m: "contra" },
          { t: "Aluminum hydroxide (Amphojel)", w: "Its main effect is constipation. Magnesium is the one that accumulates in renal failure.", m: "contra" },
          { t: "Famotidine (Pepcid AC)", w: "Famotidine is an H2 blocker, not an antacid.", m: "classSwap" }
        ],
        key: "Renal failure: avoid magnesium antacids (hypermagnesemia)." },
      { id: "ant-2", topic: "antacid", c: "antacid-se", type: "mc", hy: "guide", src: SG + ", practice exam (Antacids)",
        stem: "A client taking aluminum hydroxide reports not having a bowel movement in 3 days. The nurse recognizes this as:",
        o: [
          { t: "An expected side effect of aluminum antacids", ok: true },
          { t: "An allergic reaction", w: "Constipation is aluminum's known nonsystemic side effect, not allergy.", m: "expected" },
          { t: "Metabolic alkalosis", w: "Metabolic alkalosis is a systemic effect of sodium bicarbonate.", m: "seSwap" },
          { t: "Acid rebound", w: "Acid rebound is a systemic effect (and calcium carbonate). It does not cause constipation.", m: "seSwap" }
        ],
        key: "Al = constipation. Mg = diarrhea. Combination (Maalox) balances them." },
      { id: "ant-3", topic: "antacid", c: "antacid-se", type: "mc", hy: "guide", src: SG + ", practice exam (Antacids); " + AU + ", slides 8–9",
        stem: "Which antacid is most likely to cause sodium excess, fluid retention, and metabolic alkalosis?",
        o: [
          { t: "Sodium bicarbonate", ok: true },
          { t: "Magnesium hydroxide/aluminum hydroxide", w: "The combination has no notable side effects per lecture.", m: "seSwap" },
          { t: "Calcium carbonate", w: "Calcium carbonate causes acid rebound, hypercalcemia, kidney stones.", m: "seSwap" },
          { t: "Aluminum hydroxide", w: "Aluminum causes constipation.", m: "seSwap" }
        ],
        key: "Sodium bicarbonate is systemic: sodium excess, water retention, metabolic alkalosis." },
      { id: "ant-4", topic: "antacid", c: "antacid-se", type: "match", src: AU + ", slides 8–9; " + SG + ", \"Which antacid?\"",
        stem: "Match each antacid to its signature effect.",
        pairs: [
          { l: "Aluminum hydroxide (Amphojel)", r: "Constipation", w: "Al = constipation." },
          { l: "Magnesium hydroxide", r: "Diarrhea", w: "Mg = diarrhea." },
          { l: "Mg/Al hydroxide (Maalox)", r: "Bowel effects balance out", w: "Lecture: combination, none." },
          { l: "Sodium bicarbonate (Alka-Seltzer)", r: "Sodium and water retention", w: "Systemic: sodium excess, water retention, metabolic alkalosis." },
          { l: "Calcium carbonate (Tums)", r: "Hypercalcemia, kidney stones", w: "Study guide: acid rebound, hypercalcemia, kidney stones." }
        ], m: "seSwap",
        key: "Al constipates, Mg loosens, Maalox balances, bicarb retains sodium, calcium causes stones." },
      { id: "ant-5", topic: "antacid", c: "antacid-se", type: "mc", src: SG + ", \"Which antacid?\"",
        stem: "A client with heart failure and hypertension asks for an antacid. Which one should the nurse advise the client to avoid?",
        o: [
          { t: "Sodium bicarbonate (Alka-Seltzer)", ok: true },
          { t: "Aluminum hydroxide (Amphojel)", w: "The worry in HF/HTN is sodium and water retention, which is a sodium bicarbonate effect.", m: "contra" },
          { t: "Mg/Al hydroxide (Maalox)", w: "Maalox is nonsystemic. Sodium bicarbonate is the systemic, sodium-loading one.", m: "contra" },
          { t: "Calcium carbonate (Tums)", w: "Calcium's cautions are hypercalcemia and kidney stones, not sodium retention.", m: "contra" }
        ],
        key: "HF or HTN: avoid sodium bicarbonate (sodium and water retention)." },
      { id: "ant-6", topic: "antacid", c: "antacid-action", type: "mc", src: SG + ", cheat sheet timing rules",
        stem: "A client takes several oral medications and has started an antacid for heartburn. What should the nurse teach?",
        o: [
          { t: "Separate the antacid from other oral drugs by 1 to 2 hours.", ok: true },
          { t: "Take all medications together with the antacid.", w: "Antacids decrease absorption of many drugs, so they must be separated.", m: "interaction" },
          { t: "Take the antacid 30 minutes before meals only.", w: "That is the sucralfate rule.", m: "timing" },
          { t: "Double the antacid dose if heartburn persists.", w: "Not a teaching in the materials. Use longer than 2 weeks needs a provider visit.", m: "badTeaching" }
        ],
        key: "Antacids: separate other oral drugs by 1 to 2 hours." },
      { id: "ant-7", topic: "antacid", c: "antacid-action", type: "tf", src: AU + ", slide 9; " + SG + ", Antacids",
        stem: "True or false: Antacids reduce the amount of acid the stomach produces.",
        a: false, w: "True is wrong: antacids neutralize acid already in the stomach and reduce pepsin activity. They do not decrease production.", m: "mechanism",
        key: "Antacids neutralize existing acid. H2 blockers and PPIs reduce production." },

      /* =================== H2 BLOCKERS =================== */
      { id: "h2-1", topic: "h2", c: "h2-cimetidine", type: "mc", hy: "guide", src: SG + ", practice exam (H2 blockers)",
        stem: "An 82-year-old client receiving cimetidine becomes confused. The nurse should also be alert for which concern with this drug?",
        o: [
          { t: "Interactions with warfarin and phenytoin", ok: true },
          { t: "Hypokalemia", w: "Hypokalemia is a concern with diarrhea, not a cimetidine teaching point.", m: "seSwap" },
          { t: "Black stools", w: "Black tongue and stools come from bismuth.", m: "seSwap" },
          { t: "Orange urine", w: "Orange urine is not a cimetidine effect in the materials.", m: "seSwap" }
        ],
        key: "Cimetidine: confusion in older adults and many drug interactions (warfarin, phenytoin, theophylline)." },
      { id: "h2-2", topic: "h2", c: "h2-action", type: "sata", src: AU + ", slide 10",
        stem: "A client is starting famotidine (Pepcid). Which side effects should the nurse include in teaching? Select all that apply.",
        o: [
          { t: "Headache", ok: true, w: "On the lecture's H2 blocker list." },
          { t: "Dizziness", ok: true, w: "On the lecture's list." },
          { t: "Gynecomastia", ok: true, w: "On the lecture's list." },
          { t: "Reversible impotence", ok: true, w: "On the lecture's list." },
          { t: "Black tongue", w: "Black tongue is a bismuth effect.", m: "seSwap" },
          { t: "Tardive dyskinesia", w: "Tardive dyskinesia is an EPS from dopamine blockers like promethazine.", m: "seSwap" }
        ],
        key: "H2 blockers: headache, dizziness, diarrhea or constipation, reversible impotence, gynecomastia." },
      { id: "h2-3", topic: "h2", c: "h2-action", type: "mc", src: AU + ", slide 10",
        stem: "A client starting famotidine (Pepcid) for a gastric ulcer asks how the pill will help. Which explanation should the nurse give?",
        o: [
          { t: "Blocks H2 receptors on the parietal cells of the stomach", ok: true },
          { t: "Inhibits hydrogen/potassium ATPase", w: "That is the PPI mechanism.", m: "classSwap" },
          { t: "Forms a thick paste over the ulcer", w: "That is sucralfate.", m: "classSwap" },
          { t: "Neutralizes acid already in the stomach", w: "That is an antacid.", m: "classSwap" }
        ],
        key: "H2 blockers block histamine2 receptors on parietal cells." },
      { id: "h2-4", topic: "h2", c: "h2-action", type: "mc", src: AU + ", slide 10",
        stem: "A male client taking cimetidine for 6 weeks says his breasts look enlarged. The nurse recognizes this as:",
        o: [
          { t: "Gynecomastia, a known H2 blocker side effect", ok: true },
          { t: "Cushing's syndrome", w: "Cushing's is an adverse effect of corticosteroids.", m: "seSwap" },
          { t: "Metabolic alkalosis", w: "Metabolic alkalosis comes from sodium bicarbonate.", m: "seSwap" },
          { t: "Fluid overload from TPN", w: "The client is not on TPN, and this is a listed H2 blocker effect.", m: "seSwap" }
        ],
        key: "Gynecomastia and reversible impotence are signature H2 blocker side effects." },
      { id: "h2-5", topic: "h2", c: "h2-action", type: "tf", src: AU + ", slide 10",
        stem: "True or false: Impotence caused by H2 blockers is permanent.",
        a: false, w: "True is wrong: the lecture lists reversible impotence.", m: "expected",
        key: "H2 blocker impotence is reversible." },
      { id: "h2-6", topic: "h2", c: "h2-cimetidine", type: "mc", src: SG + ", H2 blockers (nursing considerations)",
        stem: "A client takes famotidine and also uses an antacid for breakthrough heartburn. What should the nurse teach?",
        o: [
          { t: "Separate the famotidine and the antacid by 1 hour.", ok: true },
          { t: "Take them together so they work faster.", w: "The study guide says to separate H2 blockers from antacids by 1 hour.", m: "interaction" },
          { t: "Take the antacid 30 minutes before or after.", w: "The 30-minute rule is for sucralfate and antacids.", m: "timing" },
          { t: "Stop famotidine while using the antacid.", w: "Not supported. The two can be used with spacing.", m: "badTeaching" }
        ],
        key: "H2 blocker and antacid: 1 hour apart." },

      /* =================== PPIs =================== */
      { id: "ppi-1", topic: "ppi", c: "ppi-admin", type: "mc", hy: "guide", src: SG + ", practice exam (PPIs)",
        stem: "Which instruction is correct for a client starting omeprazole (Prilosec)?",
        o: [
          { t: "Take 30 to 60 minutes before breakfast.", ok: true },
          { t: "Crush the capsule and mix with milk.", w: "Delayed-release capsules should not be crushed.", m: "badTeaching" },
          { t: "Take with an antacid for faster relief.", w: "Not supported, and antacids interact with many oral drugs.", m: "interaction" },
          { t: "Take only when heartburn occurs.", w: "PPIs work best taken daily before the first meal.", m: "timing" }
        ],
        key: "PPIs: 30 to 60 minutes before breakfast, swallowed whole." },
      { id: "ppi-2", topic: "ppi", c: "ppi-action", type: "mc", src: AU + ", slide 11",
        stem: "A client with GERD asks how pantoprazole (Protonix) differs from the antacid used before. The nurse explains that pantoprazole reduces gastric acid by:",
        o: [
          { t: "Inhibiting hydrogen/potassium ATPase (the proton pump)", ok: true },
          { t: "Blocking H2 receptors on parietal cells", w: "That is the H2 blocker mechanism.", m: "classSwap" },
          { t: "Blocking acetylcholine and histamine", w: "That is propantheline, an anticholinergic.", m: "classSwap" },
          { t: "Combining with protein to coat the ulcer", w: "That is sucralfate.", m: "classSwap" }
        ],
        key: "PPIs inhibit H+/K+ ATPase, the final step of acid secretion." },
      { id: "ppi-3", topic: "ppi", c: "ppi-action", type: "sata", src: AU + ", slide 11",
        stem: "Which side effects should the nurse teach a client taking esomeprazole (Nexium)? Select all that apply.",
        o: [
          { t: "Headache", ok: true, w: "On the lecture's PPI list." },
          { t: "Insomnia", ok: true, w: "On the lecture's PPI list." },
          { t: "Dry mouth", ok: true, w: "On the lecture's PPI list." },
          { t: "Flatulence and abdominal pain", ok: true, w: "On the lecture's PPI list." },
          { t: "Gynecomastia", w: "Gynecomastia is an H2 blocker side effect.", m: "seSwap" },
          { t: "Reddish-brown urine", w: "Reddish-brown urine is a bisacodyl side effect.", m: "seSwap" }
        ],
        key: "PPIs: headache, insomnia, dizziness, dry mouth, flatulence, abdominal pain." },
      { id: "ppi-4", topic: "ppi", c: "ppi-admin", type: "mc", src: SG + ", PPIs (adverse effects, nursing)",
        stem: "A client who has taken omeprazole for 2 years reports frequent severe, watery diarrhea. What should the nurse do?",
        o: [
          { t: "Report it, since long-term PPI use is linked to C. diff diarrhea", ok: true },
          { t: "Tell the client this is expected and will pass", w: "Persistent watery diarrhea on long-term PPIs is reportable (C. diff), not expected.", m: "expected" },
          { t: "Advise the client to double the omeprazole dose", w: "Raising the dose does not treat diarrhea and adds risk.", m: "badTeaching" },
          { t: "Suggest an antacid with each dose", w: "Antacids do not treat diarrhea; magnesium ones cause it.", m: "seSwap" }
        ],
        key: "Long-term PPIs: watch for C. diff diarrhea, low Mg, bone loss, B12 deficiency." },
      { id: "ppi-5", topic: "ppi", c: "ppi-admin", type: "tf", src: SG + ", PPIs",
        stem: "True or false: A delayed-release PPI capsule can be crushed and mixed with milk.",
        a: false, w: "True is wrong: delayed-release capsules should not be crushed. They may be opened and sprinkled on applesauce.", m: "badTeaching",
        key: "Do not crush delayed-release PPIs. Swallow whole before the first meal." },

      /* =================== SUCRALFATE =================== */
      { id: "suc-1", topic: "sucral", c: "sucral-timing", type: "mc", hy: "guide", src: AU + ", slides 17–18 (Practice Question #2); also in " + SG + " practice exam",
        stem: "The nurse has taught a client about sucralfate (Carafate). Which statement indicates the client requires further teaching?",
        o: [
          { t: "\"I need to take Carafate 30 minutes after meals.\"", ok: true },
          { t: "\"I need to increase my fluid intake.\"", w: "Correct teaching: fluids prevent constipation and dry mouth.", m: "exceptTrap" },
          { t: "\"I need to report pain or vomiting of blood.\"", w: "Correct teaching: pain or hematemesis must be reported.", m: "exceptTrap" },
          { t: "\"I need to take Maalox 30 minutes before or after Carafate.\"", w: "Correct teaching: antacids are separated by 30 minutes.", m: "exceptTrap" }
        ],
        key: "Sucralfate goes 30 minutes BEFORE meals and at bedtime. Antacids 30 minutes apart." },
      { id: "suc-2", topic: "sucral", c: "sucral-action", type: "mc", src: AU + ", slide 12",
        stem: "A client with a duodenal ulcer asks what sucralfate (Carafate) actually does to the ulcer. Which explanation is correct?",
        o: [
          { t: "It combines with protein to form a thick paste that covers the ulcer.", ok: true },
          { t: "It neutralizes gastric acid.", w: "That is an antacid.", m: "classSwap" },
          { t: "It blocks H2 receptors.", w: "That is an H2 blocker.", m: "classSwap" },
          { t: "It replaces prostaglandins to inhibit acid.", w: "That is misoprostol.", m: "classSwap" }
        ],
        key: "Sucralfate forms a paste over the ulcer, protecting it from acid and pepsin." },
      { id: "suc-3", topic: "sucral", c: "sucral-timing", type: "mc", src: AU + ", slide 12",
        stem: "A client eats meals at 0800, 1200, and 1800 and goes to bed at 2200. Which schedule should the nurse use for sucralfate?",
        o: [
          { t: "0730, 1130, 1730, and 2200", ok: true },
          { t: "0830, 1230, 1830, and 2200", w: "These are after meals. Sucralfate goes 30 minutes before.", m: "timing" },
          { t: "0800, 1200, and 1800 with meals", w: "With meals is the propantheline rule, and this misses bedtime.", m: "timing" },
          { t: "0730, 1130, and 1730 only", w: "Right premeal times, but the lecture also includes bedtime.", m: "timing" }
        ],
        key: "Sucralfate: 30 minutes before each meal and at bedtime." },
      { id: "suc-4", topic: "sucral", c: "sucral-action", type: "mc", src: AU + ", slides 12, 18",
        stem: "A client on sucralfate asks which side effect is most likely. The nurse should reply:",
        o: [
          { t: "\"Constipation, so drink plenty of fluids.\"", ok: true },
          { t: "\"Diarrhea, so avoid fluids.\"", w: "Sucralfate's lecture side effect is constipation, and fluids are encouraged.", m: "seSwap" },
          { t: "\"Gynecomastia.\"", w: "That is an H2 blocker side effect.", m: "seSwap" },
          { t: "\"Headache and insomnia.\"", w: "Those are PPI side effects.", m: "seSwap" }
        ],
        key: "Sucralfate's side effect is constipation. Increase fluids." },
      { id: "suc-5", topic: "sucral", c: "sucral-timing", type: "tf", src: AU + ", slide 18",
        stem: "True or false: The client may take Maalox at the same time as sucralfate.",
        a: false, w: "True is wrong: antacids are taken 30 minutes before or 30 minutes after sucralfate.", m: "interaction",
        key: "Antacids and sucralfate: 30 minutes apart." },
      { id: "suc-6", topic: "sucral", c: "sucral-timing", type: "sata", src: AU + ", slides 12, 17–18",
        stem: "Which statements show the client understands sucralfate teaching? Select all that apply.",
        o: [
          { t: "\"I'll take it 30 minutes before meals and at bedtime.\"", ok: true, w: "Matches the lecture timing." },
          { t: "\"I'll drink more fluids.\"", ok: true, w: "Prevents constipation and dry mouth." },
          { t: "\"I'll report any vomiting of blood.\"", ok: true, w: "The lecture says to report pain or vomiting of blood." },
          { t: "\"I'll take my antacid 30 minutes before or after it.\"", ok: true, w: "Matches the lecture rationale." },
          { t: "\"I'll take it right after I eat.\"", w: "Sucralfate goes before meals, not after.", m: "timing" },
          { t: "\"I'll take it with my Maalox to save time.\"", w: "Antacids must be separated by 30 minutes.", m: "interaction" }
        ],
        key: "Sucralfate: before meals and bedtime, fluids up, report blood, antacids 30 minutes apart." },

      /* =================== MISOPROSTOL =================== */
      { id: "mis-1", topic: "miso", c: "miso-preg", type: "mc", hy: "guide", src: SG + ", practice exam (Misoprostol)",
        stem: "Misoprostol is ordered for a 28-year-old client taking NSAIDs for arthritis. Which action is the nurse's priority?",
        o: [
          { t: "Verify a negative pregnancy test", ok: true },
          { t: "Give on an empty stomach", w: "Misoprostol is taken with food to reduce GI upset.", m: "timing" },
          { t: "Check for a sulfa allergy", w: "Sulfa allergy matters for sulfasalazine, not misoprostol.", m: "contra" },
          { t: "Monitor for constipation", w: "A real side effect, but pregnancy is the safety priority.", m: "priority" }
        ],
        key: "Misoprostol is Category X. Confirm a negative pregnancy test first." },
      { id: "mis-2", topic: "miso", c: "miso-action", type: "mc", src: SG + ", PGE1 analog",
        stem: "A client asks why misoprostol was added to daily NSAIDs. The nurse explains it is used to:",
        o: [
          { t: "Prevent NSAID-induced gastric ulcers", ok: true },
          { t: "Relieve arthritis pain", w: "Misoprostol protects the stomach. It is not an analgesic.", m: "outcome" },
          { t: "Eradicate H. pylori", w: "H. pylori needs antibiotics plus a PPI.", m: "classSwap" },
          { t: "Prevent constipation from NSAIDs", w: "Constipation is a misoprostol side effect, not its purpose.", m: "outcome" }
        ],
        key: "Misoprostol replaces protective prostaglandins to prevent NSAID ulcers." },
      { id: "mis-3", topic: "miso", c: "miso-action", type: "mc", src: AU + ", slide 13",
        stem: "A client who takes NSAIDs daily asks how misoprostol (Cytotec) protects the stomach. Which response is accurate?",
        o: [
          { t: "Inhibits gastric acid secretion and protects the mucosa", ok: true },
          { t: "Forms a paste over the ulcer", w: "That is sucralfate.", m: "classSwap" },
          { t: "Blocks H2 receptors", w: "That is an H2 blocker.", m: "classSwap" },
          { t: "Neutralizes acid already present", w: "That is an antacid.", m: "classSwap" }
        ],
        key: "PGE1 analog: inhibits acid secretion and protects mucosa." },
      { id: "mis-4", topic: "miso", c: "miso-preg", type: "sata", src: SG + ", PGE1 analog (patient teaching)",
        stem: "Which teaching points should the nurse give a client of childbearing age starting misoprostol? Select all that apply.",
        o: [
          { t: "Use effective contraception.", ok: true, w: "Misoprostol is Category X." },
          { t: "Take it with food.", ok: true, w: "The study guide says take with food to reduce diarrhea." },
          { t: "Do not share this medication.", ok: true, w: "Listed teaching, because it can cause miscarriage." },
          { t: "It is safe to continue if you become pregnant.", w: "Stop and call the provider if pregnancy is suspected.", m: "badTeaching" },
          { t: "Take it on an empty stomach for best absorption.", w: "The guide says take with meals.", m: "timing" }
        ],
        key: "Misoprostol: contraception, with food, never share, stop if pregnant." },
      { id: "mis-5", topic: "miso", c: "miso-action", type: "tf", src: AU + ", slide 13",
        stem: "True or false: A client starting misoprostol should be taught that GI distress and constipation are possible side effects.",
        a: true, w: "False is wrong: slide 13 lists GI distress and constipation as misoprostol side effects, so the client should be taught about them.", m: "seSwap",
        key: "Misoprostol side effects per slide: GI distress, constipation." },

      /* =================== ANTIEMETICS =================== */
      { id: "ae-1", topic: "emesis", c: "ae-chemo", type: "mc", hy: "guide", src: GI + ", slides 43–44 (Practice Question #1); also in " + SG + " practice exam",
        stem: "Ondansetron has been ordered for the patient undergoing cancer chemotherapy to control the severe nausea and vomiting. What side effects should the nurse observe for?",
        o: [
          { t: "Headache, dizziness, and fatigue", ok: true },
          { t: "Anorexia and hair loss", w: "These are effects of chemotherapy itself.", m: "seSwap" },
          { t: "Abdominal cramping and irritability", w: "Not ondansetron's list (headache, diarrhea, dizziness, fatigue).", m: "seSwap" },
          { t: "Psychosis and middle ear disturbances", w: "Not on ondansetron's list.", m: "seSwap" }
        ],
        key: "Ondansetron: headache, dizziness, fatigue, diarrhea." },
      { id: "ae-2", topic: "emesis", c: "ae-chemo", type: "mc", hy: "guide", src: GI + ", slides 47–48 (Practice Question #3); also in " + SG + " practice exam",
        stem: "A patient is ordered a phenothiazine antiemetic for treatment of nausea and vomiting associated with chemotherapy. Which of the following will make the drug most effective?",
        o: [
          { t: "The night before treatment, the day of treatment, and for 24 hours after treatment", ok: true },
          { t: "When requested by the patient", w: "Waiting for nausea is less effective than prevention.", m: "timing" },
          { t: "One hour after chemotherapy administration", w: "Starts after the emetic stimulus, too late.", m: "timing" },
          { t: "The day of treatment", w: "Misses the night before and the 24 hours after.", m: "timing" }
        ],
        key: "Chemo antiemetics work best given before and continued after: night before, day of, 24 h after." },
      { id: "ae-3", topic: "emesis", c: "ae-antihist", type: "mc", hy: "guide", src: SG + ", practice exam (Antiemetics)",
        stem: "A client receiving promethazine (Phenergan) develops restlessness and uncontrollable lip smacking. The nurse recognizes this as:",
        o: [
          { t: "Extrapyramidal symptoms", ok: true },
          { t: "Anticholinergic toxicity", w: "Anticholinergic effects are dry mouth, retention, tachycardia, not involuntary movements.", m: "seSwap" },
          { t: "An allergic reaction", w: "Lip smacking and restlessness are EPS (tardive dyskinesia, akathisia).", m: "seSwap" },
          { t: "Serotonin syndrome", w: "Not promethazine's listed effect. EPS is on the lecture slide.", m: "seSwap" }
        ],
        key: "Promethazine can cause EPS: tardive dyskinesia (lip smacking), akathisia (restlessness), acute dystonia." },
      { id: "ae-4", topic: "emesis", c: "ae-antihist", type: "mc", hy: "guide", src: SG + ", practice exam (Antiemetics)",
        stem: "The nurse should question an order for promethazine for which client?",
        o: [
          { t: "An 18-month-old with gastroenteritis", ok: true },
          { t: "A 45-year-old with postoperative nausea", w: "Postop N/V is a listed indication.", m: "contra" },
          { t: "A 30-year-old with motion sickness", w: "Motion sickness is a listed indication.", m: "contra" },
          { t: "A 60-year-old receiving chemotherapy", w: "Chemo N/V is a listed indication.", m: "contra" }
        ],
        key: "Promethazine is contraindicated under 2 years (fatal respiratory depression)." },
      { id: "ae-5", topic: "emesis", c: "ae-antihist", type: "mc", hy: "guide", src: SG + ", practice exam (Antiemetics)",
        stem: "Which teaching is correct for a client using a scopolamine transdermal patch for a cruise?",
        o: [
          { t: "Apply behind the ear about 4 hours before travel and wash hands afterward.", ok: true },
          { t: "Apply to the chest right before boarding.", w: "Wrong site and too late. Behind the ear, about 4 hours ahead.", m: "timing" },
          { t: "Apply two patches for severe nausea.", w: "Only one patch at a time.", m: "badTeaching" },
          { t: "Cut the patch in half for a smaller dose.", w: "Not supported in the materials.", m: "badTeaching" }
        ],
        key: "Scopolamine patch: behind the ear about 4 h before travel; wash hands (touching eyes blurs vision)." },
      { id: "ae-6", topic: "emesis", c: "ae-misc", type: "mc", hy: "guide", src: SG + ", practice exam; " + GI + ", slide 14",
        stem: "Which client statement indicates a contraindication to dronabinol (Marinol)?",
        o: [
          { t: "\"I'm allergic to sesame seeds.\"", ok: true },
          { t: "\"I'm allergic to penicillin.\"", w: "Not a listed dronabinol contraindication.", m: "contra" },
          { t: "\"I have a history of migraines.\"", w: "Not on the lecture list.", m: "contra" },
          { t: "\"I'm lactose intolerant.\"", w: "Not on the lecture list.", m: "contra" }
        ],
        key: "Dronabinol contraindications: sesame oil sensitivity, older adults with CV disease, history of substance abuse." },
      { id: "ae-7", topic: "emesis", c: "ae-dopamine", type: "mc", hy: "guide", src: SG + ", practice exam (Antiemetics)",
        stem: "Metoclopramide (Reglan) is contraindicated in which client?",
        o: [
          { t: "Suspected small bowel obstruction", ok: true },
          { t: "Diabetic gastroparesis", w: "Gastroparesis is one of its indications.", m: "contra" },
          { t: "Postoperative nausea", w: "Postop N/V is an indication.", m: "contra" },
          { t: "Chemotherapy-induced nausea", w: "Chemo N/V is an indication.", m: "contra" }
        ],
        key: "Metoclopramide increases GI motility, so it is contraindicated in GI obstruction." },
      { id: "ae-8", topic: "emesis", c: "ae-chemo", type: "sata", src: GI + ", slide 42 (Case Study); " + SG + ", case answer",
        stem: "A client receiving chemotherapy for cancer of the right kidney is extremely nauseated and vomiting. Which antiemetics are appropriate? Select all that apply.",
        o: [
          { t: "Ondansetron", ok: true, w: "5-HT3 antagonist, used for chemo." },
          { t: "Dexamethasone", ok: true, w: "Glucocorticoid, IV for chemo." },
          { t: "Lorazepam", ok: true, w: "Benzodiazepine used with a glucocorticoid and 5-HT3 antagonist." },
          { t: "Metoclopramide", ok: true, w: "Dopamine antagonist used for chemo N/V." },
          { t: "Dronabinol", ok: true, w: "Cannabinoid indicated for vomiting with chemo." },
          { t: "Ipecac", w: "Ipecac is an emetic. It causes vomiting.", m: "classSwap" },
          { t: "Docusate", w: "Docusate is a stool softener.", m: "classSwap" }
        ],
        key: "Chemo N/V: 5-HT3 antagonists, glucocorticoids, benzodiazepines, dopamine antagonists, cannabinoids." },
      { id: "ae-9", topic: "emesis", c: "ae-basics", type: "match", src: GI + ", slides 6–14; " + SG + ", antiemetic quick-pick table",
        stem: "Match each antiemetic to where it acts.",
        pairs: [
          { l: "Ondansetron", r: "Serotonin receptors in CTZ and vagal nerve terminals", w: "Slide 11." },
          { l: "Haloperidol", r: "Dopamine (D2) receptors in the CTZ", w: "Butyrophenone, slide 9." },
          { l: "Scopolamine", r: "Acetylcholine at the vomiting center", w: "Anticholinergic, slide 6." },
          { l: "Promethazine", r: "H1 receptors; inhibits the CTZ", w: "Slide 8." },
          { l: "Dronabinol", r: "Cannabinoid receptors in the CNS", w: "Study guide quick-pick table." }
        ], m: "mechanism",
        key: "Ondansetron 5-HT3, haloperidol D2, scopolamine ACh, promethazine H1, dronabinol cannabinoid." },
      { id: "ae-10", topic: "emesis", c: "ae-basics", type: "sata", src: GI + ", slides 4, 16",
        stem: "A client with nausea and vomiting is ready to try something by mouth. Which nonpharmacologic choices should the nurse offer? Select all that apply.",
        o: [
          { t: "Weak tea", ok: true, w: "On the lecture list." },
          { t: "Flat soda", ok: true, w: "On the lecture list." },
          { t: "Crackers or dry toast", ok: true, w: "On the lecture list." },
          { t: "Gelatin", ok: true, w: "On the lecture list." },
          { t: "A large meal to replace lost calories", w: "The goal is to retain small amounts of fluid.", m: "badTeaching" }
        ],
        key: "Vomiting nonpharm: weak tea, flat soda, gelatin, Pedialyte (kids), Gatorade, crackers, dry toast." },
      { id: "ae-11", topic: "emesis", c: "ae-cjm", type: "mc", src: GI + ", slide 17",
        stem: "A client is going home with promethazine for nausea. Which teaching is the priority?",
        o: [
          { t: "Avoid driving or dangerous activities because the drug causes drowsiness.", ok: true },
          { t: "A glass of wine with dinner will help settle the stomach.", w: "Warn the client not to drink alcohol with antiemetics.", m: "badTeaching" },
          { t: "Mouth care is not needed after vomiting.", w: "Mouth care after vomiting is a lecture action.", m: "badTeaching" },
          { t: "Take the drug only after vomiting three times.", w: "Antiemetics work best preventively.", m: "timing" }
        ],
        key: "Antiemetics: safety first. Drowsiness, so no driving and no alcohol." },
      { id: "ae-12", topic: "emesis", c: "ae-cjm", type: "sata", src: GI + ", slides 16–17",
        stem: "Using the clinical judgment model, which actions should the nurse take for a client receiving an antiemetic? Select all that apply.",
        o: [
          { t: "Check vital signs.", ok: true, w: "Lecture Take Action." },
          { t: "Provide mouth care after vomiting.", ok: true, w: "Lecture Take Action." },
          { t: "Monitor bowel sounds for hypo- or hyperactivity.", ok: true, w: "Lecture Take Action." },
          { t: "Assess for dehydration.", ok: true, w: "Lecture Recognize Cues." },
          { t: "Encourage large meals as soon as nausea stops.", w: "The outcome is retaining small amounts of fluid.", m: "badTeaching" },
          { t: "Tell the client it is safe to drive.", w: "Warn against driving because of drowsiness.", m: "badTeaching" }
        ],
        key: "Antiemetic care: VS, mouth care, bowel sounds, hydration; no alcohol, no driving." },
      { id: "ae-13", topic: "emesis", c: "ae-antihist", type: "mc", src: GI + ", slide 5",
        stem: "A client takes OTC dimenhydrinate (Dramamine) for motion sickness. Which side effects should the nurse mention?",
        o: [
          { t: "Drowsiness, dry mouth, constipation", ok: true },
          { t: "Headache, dizziness, fatigue", w: "That is ondansetron's list.", m: "seSwap" },
          { t: "Black tongue and black stools", w: "That is bismuth.", m: "seSwap" },
          { t: "Gynecomastia and impotence", w: "That is H2 blockers.", m: "seSwap" }
        ],
        key: "OTC antihistamines: side effects like anticholinergics (drowsiness, dry mouth, constipation)." },
      { id: "ae-14", topic: "emesis", c: "ae-chemo", type: "mc", src: GI + ", slide 10",
        stem: "Lorazepam (Ativan) is added to a chemotherapy antiemetic plan. The nurse knows it is used:",
        o: [
          { t: "In combination with a glucocorticoid and a 5-HT3 antagonist", ok: true },
          { t: "Alone, as the drug of choice", w: "The slide says it is used in combination.", m: "classSwap" },
          { t: "Only to induce vomiting after a toxin", w: "That is ipecac.", m: "classSwap" },
          { t: "In place of ondansetron to avoid headache", w: "It is given with a 5-HT3 antagonist, not instead of it.", m: "classSwap" }
        ],
        key: "Lorazepam for chemo: with a glucocorticoid plus a 5-HT3 antagonist." },
      { id: "ae-15", topic: "emesis", c: "ae-chemo", type: "tf", src: GI + ", slide 12",
        stem: "True or false: Dexamethasone given as an antiemetic for chemotherapy is administered IV.",
        a: true, w: "False is wrong: the slide lists dexamethasone and methylprednisolone for chemo, administer IV.", m: "mechanism",
        key: "Glucocorticoid antiemetics for chemo: give IV." },
      { id: "ae-16", topic: "emesis", c: "ae-dopamine", type: "mc", src: GI + ", slide 9",
        stem: "A postoperative client receives droperidol (Inapsine) for nausea. Which findings should the nurse anticipate as side effects?",
        o: [
          { t: "Moderate sedation and hypotension", ok: true },
          { t: "Gynecomastia and reversible impotence", w: "That is H2 blockers.", m: "seSwap" },
          { t: "Black stools", w: "That is bismuth.", m: "seSwap" },
          { t: "Reddish-brown urine", w: "That is bisacodyl.", m: "seSwap" }
        ],
        key: "Butyrophenones: sedation, hypotension, photosensitivity, EPS, mild anticholinergic effects." },
      { id: "ae-17", topic: "emesis", c: "ae-dopamine", type: "mc", src: GI + ", slide 9",
        stem: "A client receiving metoclopramide (Reglan) for chemotherapy nausea asks what side effects to expect. Which should the nurse include?",
        o: [
          { t: "Sedation and diarrhea", ok: true },
          { t: "Constipation and urinary retention", w: "Those are anticholinergic effects. Metoclopramide speeds the gut.", m: "seSwap" },
          { t: "Euphoria and depersonalization", w: "Those are dronabinol effects.", m: "seSwap" },
          { t: "Headache, dizziness, fatigue", w: "That is ondansetron.", m: "seSwap" }
        ],
        key: "Metoclopramide (slide 9): blocks D2 in CTZ; side effects sedation, diarrhea." },
      { id: "ae-18", topic: "emesis", c: "ae-misc", type: "tf", src: GI + ", slide 14",
        stem: "True or false: A client on dronabinol may operate machinery once nausea is controlled.",
        a: false, w: "True is wrong: lecture client education says do not operate machinery (sedation, impaired thinking).", m: "badTeaching",
        key: "Dronabinol: do not operate machinery." },
      { id: "ae-19", topic: "emesis", c: "ae-basics", type: "mc", src: GI + ", slide 15; " + SG + ", discussion answer",
        stem: "A client has had prolonged nausea and vomiting with poor intake. Which acid-base change should the nurse anticipate?",
        o: [
          { t: "Metabolic alkalosis from loss of HCl", ok: true },
          { t: "Metabolic acidosis", w: "Vomiting loses stomach acid, which leaves the body alkalotic.", m: "mechanism" },
          { t: "Hyperkalemia", w: "The guide lists hypokalemia, not hyperkalemia.", m: "mechanism" },
          { t: "Weight gain", w: "The guide lists weight loss and malnutrition.", m: "mechanism" }
        ],
        key: "Prolonged vomiting: dehydration, hypokalemia/hyponatremia, metabolic alkalosis, weight loss." },
      { id: "ae-20", topic: "emesis", c: "ae-misc", type: "mc", src: GI + ", slide 13",
        stem: "A postoperative client receiving trimethobenzamide (Tigan) asks how it stops the vomiting. The nurse explains that it:",
        o: [
          { t: "It suppresses impulses to the CTZ.", ok: true },
          { t: "It blocks serotonin in the vagal nerve terminals.", w: "That is ondansetron.", m: "mechanism" },
          { t: "It acts directly on the gastric mucosa.", w: "That is bismuth subsalicylate (and ipecac).", m: "mechanism" },
          { t: "It stimulates the CTZ.", w: "Stimulating the CTZ causes vomiting (ipecac).", m: "mechanism" }
        ],
        key: "Trimethobenzamide suppresses impulses to the CTZ." },

      /* =================== EMETICS =================== */
      { id: "em-1", topic: "emetic", c: "emetic-use", type: "mc", src: GI + ", slide 18",
        stem: "A parent calls because a toddler swallowed kerosene. Ipecac syrup is in the home. What should the nurse tell the parent?",
        o: [
          { t: "Do not induce vomiting.", ok: true },
          { t: "Give ipecac with a glass of water.", w: "Kerosene is a petroleum product, so vomiting is avoided.", m: "contra" },
          { t: "Give ipecac with milk.", w: "Petroleum ingestion is a contraindication, and ipecac is never given with milk.", m: "contra" },
          { t: "Give ipecac with a carbonated drink.", w: "Contraindicated, and carbonated drinks are excluded.", m: "contra" }
        ],
        key: "Caustic or petroleum ingestion: do not induce vomiting. Activated charcoal is used instead." },
      { id: "em-2", topic: "emetic", c: "emetic-admin", type: "order", src: GI + ", slides 18–19",
        stem: "Put the ipecac steps in order.",
        items: [
          { t: "Confirm the substance is not caustic or petroleum", w: "If it is, vomiting is avoided, so this comes first." },
          { t: "Give ipecac syrup with a glass of water", w: "Syrup, not fluid extract; water, not milk or soda." },
          { t: "Wait 15 to 30 minutes for vomiting", w: "Vomiting occurs in 15 to 30 minutes." },
          { t: "If no vomiting, give activated charcoal", w: "The slide's next step." },
          { t: "Gastric lavage if still needed", w: "Last resort per slide." }
        ], m: "sequence",
        key: "Check substance → syrup + water → wait 15–30 min → charcoal → lavage." },
      { id: "em-3", topic: "emetic", c: "emetic-admin", type: "mc", src: GI + ", slide 19",
        stem: "Ipecac syrup is ordered. What should the nurse give it with?",
        o: [
          { t: "A glass of water", ok: true },
          { t: "A glass of milk", w: "The slide says not milk.", m: "interaction" },
          { t: "A carbonated beverage", w: "The slide says not carbonated beverages.", m: "interaction" },
          { t: "Ipecac fluid extract to boost it", w: "Use syrup, never fluid extract.", m: "badTeaching" }
        ],
        key: "Ipecac syrup with water, not milk or soda." },
      { id: "em-4", topic: "emetic", c: "emetic-admin", type: "tf", src: GI + ", slide 19",
        stem: "True or false: Ipecac fluid extract may be used if ipecac syrup is unavailable.",
        a: false, w: "True is wrong: the slide says use ipecac syrup, not ipecac fluid extract.", m: "badTeaching",
        key: "Ipecac syrup only. Never the fluid extract." },
      { id: "em-5", topic: "emetic", c: "emetic-use", type: "mc", src: GI + ", slides 18–19",
        stem: "Thirty minutes after ipecac syrup, the client has not vomited. What is the next step?",
        o: [
          { t: "Give activated charcoal", ok: true },
          { t: "Give a second, double dose of ipecac", w: "Not on the slide. Charcoal comes next.", m: "sequence" },
          { t: "Give milk to trigger vomiting", w: "Milk is not used with ipecac.", m: "interaction" },
          { t: "Wait another 2 hours", w: "Vomiting should occur in 15 to 30 minutes. Move on to charcoal.", m: "timing" }
        ],
        key: "No vomiting in 15–30 minutes: activated charcoal; lavage may be needed." },

      /* =================== ANTIDIARRHEALS =================== */
      { id: "di-1", topic: "diarr", c: "diarr-agents", type: "mc", hy: "guide", src: SG + ", practice exam; " + GI + ", slide 23",
        stem: "Diphenoxylate with atropine (Lomotil) is contraindicated in a client with which condition?",
        o: [
          { t: "Narrow-angle glaucoma", ok: true },
          { t: "Hypertension", w: "Not a listed contraindication.", m: "contra" },
          { t: "Hypothyroidism", w: "Not a listed contraindication.", m: "contra" },
          { t: "Asthma", w: "Not a listed contraindication.", m: "contra" }
        ],
        key: "The atropine in Lomotil is contraindicated in glaucoma." },
      { id: "di-2", topic: "diarr", c: "diarr-rules", type: "mc", hy: "guide", src: SG + ", practice exam; " + GI + ", slides 22, 26",
        stem: "A client taking loperamide for diarrhea should notify the provider if:",
        o: [
          { t: "Diarrhea persists longer than 48 hours or fever develops", ok: true },
          { t: "Stools become formed", w: "Formed stool is the expected outcome.", m: "outcome" },
          { t: "Mild dry mouth occurs", w: "Dry mouth is a general antidiarrheal side effect.", m: "expected" },
          { t: "Appetite returns", w: "A sign of recovery.", m: "outcome" }
        ],
        key: "Antidiarrheals: no more than 2 days, not with fever. Call after 48 hours." },
      { id: "di-3", topic: "diarr", c: "diarr-rules", type: "mc", src: GI + ", slide 22",
        stem: "A client with diarrhea has a temperature of 101.8°F and asks for loperamide. What is the nurse's best action?",
        o: [
          { t: "Withhold the loperamide and notify the provider.", ok: true },
          { t: "Give loperamide and recheck the temperature in 4 hours.", w: "Antidiarrheals should not be used if fever is present.", m: "contra" },
          { t: "Give a double dose to stop the diarrhea faster.", w: "Fever is a contraindication.", m: "contra" },
          { t: "Give loperamide with milk to protect the stomach.", w: "Milk is avoided with diarrhea, and fever rules the drug out.", m: "contra" }
        ],
        key: "Fever with diarrhea: hold the antidiarrheal and notify. Slowing the gut traps the pathogen." },
      { id: "di-4", topic: "diarr", c: "diarr-cjm", type: "sata", src: GI + ", slide 26",
        stem: "Which actions should the nurse take for a client receiving an antidiarrheal? Select all that apply.",
        o: [
          { t: "Monitor frequency of bowel movements and bowel sounds.", ok: true, w: "Lecture Take Action." },
          { t: "Check for a BP decrease of more than 10 to 15 mm Hg.", ok: true, w: "Lecture dehydration check." },
          { t: "Encourage clear liquids.", ok: true, w: "Lecture Take Action." },
          { t: "Advise avoiding fried foods and milk products.", ok: true, w: "Lecture Take Action." },
          { t: "Encourage milk to replace protein.", w: "Milk products are avoided.", m: "badTeaching" },
          { t: "Continue for 5 days even if fever starts.", w: "No more than 2 days, and not with fever.", m: "contra" }
        ],
        key: "Antidiarrheal care: BMs and bowel sounds, dehydration check, clear liquids, no fried food or milk, call at 48 h." },
      { id: "di-5", topic: "diarr", c: "diarr-agents", type: "mc", src: GI + ", slide 24",
        stem: "Octreotide (Sandostatin) is ordered. The nurse recognizes it is used for:",
        o: [
          { t: "Severe diarrhea from cancer", ok: true },
          { t: "Motion sickness", w: "Motion sickness uses antihistamines or scopolamine.", m: "classSwap" },
          { t: "Constipation from opioids", w: "Octreotide is an antidiarrheal (somatostatin analog).", m: "classSwap" },
          { t: "Bowel prep before colonoscopy", w: "Bowel prep uses osmotic laxatives like PEG.", m: "classSwap" }
        ],
        key: "Octreotide (somatostatin analog): severe diarrhea from cancer." },
      { id: "di-6", topic: "diarr", c: "diarr-agents", type: "match", src: GI + ", slides 22–24",
        stem: "Match each antidiarrheal to its type.",
        pairs: [
          { l: "Loperamide (Imodium)", r: "Opiate-related agent", w: "Slide 23." },
          { l: "Octreotide (Sandostatin)", r: "Somatostatin analog", w: "Slide 24." },
          { l: "Kaolin-pectin (Kapectolin)", r: "Adsorbent", w: "Slide 24." },
          { l: "Parepectolin", r: "Combination agent (paregoric + kaolin-pectin)", w: "Slide 24." }
        ], m: "classSwap",
        key: "Opiates slow motility, octreotide for cancer diarrhea, adsorbents coat and absorb, Parepectolin is a combo." },
      { id: "di-7", topic: "diarr", c: "diarr-agents", type: "mc", src: GI + ", slide 24",
        stem: "A client with mild diarrhea asks how kaolin-pectin will help. Which explanation should the nurse give?",
        o: [
          { t: "They coat the GI tract and absorb the bacteria or toxins causing diarrhea.", ok: true },
          { t: "They decrease GI motility through opioid receptors.", w: "That is the opiate group.", m: "mechanism" },
          { t: "They pull water into the colon.", w: "That is osmotic laxatives.", m: "mechanism" },
          { t: "They block dopamine in the CTZ.", w: "That is a dopamine antagonist antiemetic.", m: "mechanism" }
        ],
        key: "Adsorbents coat the GI tract and absorb bacteria or toxins." },
      { id: "di-8", topic: "diarr", c: "diarr-agents", type: "mc", src: GI + ", slide 23",
        stem: "Paregoric is prescribed for an 80-year-old client with diarrhea. Which adverse effect is the nurse's priority to monitor?",
        o: [
          { t: "Respiratory depression", ok: true },
          { t: "Gynecomastia", w: "That is an H2 blocker effect.", m: "seSwap" },
          { t: "Hyperglycemia", w: "That is a corticosteroid or TPN concern.", m: "seSwap" },
          { t: "Reddish-brown urine", w: "That is bisacodyl.", m: "seSwap" }
        ],
        key: "Opiate antidiarrheals: respiratory depression, especially children and older adults." },
      { id: "di-9", topic: "diarr", c: "diarr-cjm", type: "mc", src: GI + ", slide 26",
        stem: "Which finding in a client with diarrhea is evidence of dehydration?",
        o: [
          { t: "BP drops from 128/80 to 110/70 on standing", ok: true },
          { t: "BP drops from 128/80 to 124/78 on standing", w: "A 4 mm Hg drop is under the lecture's 10 to 15 mm Hg threshold.", m: "priority" },
          { t: "The client reports a formed stool", w: "Formed stool is the expected outcome.", m: "outcome" },
          { t: "Weight is up 1 kg", w: "Fluid loss lowers weight.", m: "priority" }
        ],
        key: "Dehydration: more than a 10 to 15 mm Hg drop in BP." },
      { id: "di-10", topic: "diarr", c: "diarr-cjm", type: "tf", src: GI + ", slide 26",
        stem: "True or false: Antidiarrheals should be given cautiously to clients with ulcerative colitis.",
        a: true, w: "False is wrong: the lecture lists pregnancy, glaucoma, liver disorders, and ulcerative colitis as caution conditions.", m: "contra",
        key: "Caution: pregnancy, glaucoma, liver disorders, ulcerative colitis." },

      /* =================== IBD =================== */
      { id: "ibd-1", topic: "ibd", c: "ibd-steroids", type: "mc", hy: "guide", src: SG + ", practice exam (IBD); " + GI + ", slide 29",
        stem: "A client with Crohn's disease has been on prednisone for 3 weeks and wants to stop because of weight gain. The nurse's best response is:",
        o: [
          { t: "\"The dose must be gradually weaned to prevent adrenal crisis.\"", ok: true },
          { t: "\"That's fine, steroids are only needed short-term.\"", w: "Stopping abruptly risks adrenal insufficiency or crisis.", m: "badTeaching" },
          { t: "\"Skip every other dose to lower side effects.\"", w: "Skipping doses is not weaning and risks a flare.", m: "badTeaching" },
          { t: "\"Switch to an over-the-counter anti-inflammatory.\"", w: "Not supported, and NSAIDs predispose to ulcers.", m: "badTeaching" }
        ],
        key: "Corticosteroids: wean, never stop abruptly (adrenal crisis)." },
      { id: "ibd-2", topic: "ibd", c: "ibd-immuno", type: "sata", src: GI + ", slide 27",
        stem: "A client is starting azathioprine for Crohn's disease. Which adverse effects should the nurse monitor for? Select all that apply.",
        o: [
          { t: "Neutropenia", ok: true, w: "Lecture adverse effect." },
          { t: "Infection", ok: true, w: "Lecture adverse effect." },
          { t: "Thrombocytopenia", ok: true, w: "Lecture adverse effect." },
          { t: "Anemia", ok: true, w: "Lecture adverse effect." },
          { t: "Cushing's syndrome", w: "Cushing's is a corticosteroid adverse effect.", m: "seSwap" },
          { t: "Pericarditis", w: "Pericarditis is linked to mesalamine (5-ASA).", m: "seSwap" }
        ],
        key: "Immunomodulators: neutropenia, infection, thrombocytopenia, anemia." },
      { id: "ibd-3", topic: "ibd", c: "ibd-immuno", type: "mc", src: GI + ", slide 27; " + SG + ", immunomodulators",
        stem: "A client taking methotrexate for ulcerative colitis calls with a fever and sore throat. What should the nurse do first?",
        o: [
          { t: "Have the client come in to be assessed for infection.", ok: true },
          { t: "Tell the client to double fluids and rest at home.", w: "Fever on an immunomodulator may mean neutropenia and infection, which must be reported.", m: "expected" },
          { t: "Advise taking an extra methotrexate dose.", w: "More immune suppression worsens infection risk.", m: "badTeaching" },
          { t: "Reassure that this is a common side effect.", w: "Infection is an adverse effect to report.", m: "expected" }
        ],
        key: "Immunomodulator + fever or sore throat = possible neutropenic infection. Assess and report." },
      { id: "ibd-4", topic: "ibd", c: "ibd-5asa", type: "match", src: GI + ", slide 28",
        stem: "Match each 5-aminosalicylate form to how far it reaches.",
        pairs: [
          { l: "Orally given", r: "Local release of mesalamine", w: "Slide 28 diagram." },
          { l: "Enema", r: "Reaches the splenic flexure", w: "Slide 28 diagram." },
          { l: "Foam", r: "Reaches the sigmoid colon", w: "Slide 28 diagram." },
          { l: "Suppository", r: "Rectum and 15 cm beyond the anal verge", w: "Slide 28 diagram." }
        ], m: "pairing",
        key: "Reach: oral (local release) > enema (splenic flexure) > foam (sigmoid) > suppository (rectum + 15 cm)." },
      { id: "ibd-5", topic: "ibd", c: "ibd-5asa", type: "mc", src: GI + ", slide 28; " + SG + ", 5-ASA",
        stem: "A client on mesalamine reports new chest pain and shortness of breath. The nurse should suspect:",
        o: [
          { t: "Pericarditis", ok: true },
          { t: "Cushing's syndrome", w: "Cushing's comes from corticosteroids.", m: "seSwap" },
          { t: "Neutropenia", w: "Neutropenia presents as infection, not chest pain.", m: "seSwap" },
          { t: "Extrapyramidal symptoms", w: "EPS come from dopamine blockers.", m: "seSwap" }
        ],
        key: "Mesalamine: rare pericarditis. Report chest pain." },
      { id: "ibd-6", topic: "ibd", c: "ibd-steroids", type: "mc", src: GI + ", slide 29",
        stem: "The nurse should question a prednisone order for an IBD flare in which client?",
        o: [
          { t: "A client with uncontrolled diabetes mellitus", ok: true },
          { t: "A client with Crohn's inflammation", w: "Inflammation is the indication.", m: "contra" },
          { t: "A client with an ulcerative colitis flare", w: "That is an indication.", m: "contra" },
          { t: "A client who also takes mesalamine", w: "Not a listed contraindication.", m: "contra" }
        ],
        key: "Corticosteroid contraindications: active infection, osteoporosis, uncontrolled DM." },
      { id: "ibd-7", topic: "ibd", c: "ibd-immuno", type: "tf", src: GI + ", slide 27",
        stem: "True or false: Immunomodulators are contraindicated in clients with active infection or malignancy.",
        a: true, w: "False is wrong: slide 27 lists active infection and malignancy as contraindications.", m: "contra",
        key: "Immunomodulators: not with active infection or malignancy." },
      { id: "ibd-8", topic: "ibd", c: "ibd-steroids", type: "mc", src: GI + ", slide 30; " + SG + ", discussion answer",
        stem: "Why should the nurse assess medication adherence in a client with moderate to severe Crohn's disease?",
        o: [
          { t: "The drugs only maintain remission when taken consistently; missed doses lead to flares.", ok: true },
          { t: "Adherence only matters for antibiotics.", w: "IBD drugs need consistent use to keep remission.", m: "outcome" },
          { t: "Skipped steroid doses lower the risk of adrenal crisis.", w: "Stopping steroids abruptly raises adrenal crisis risk.", m: "badTeaching" },
          { t: "Missing lab work is harmless on immunomodulators.", w: "Skipped labs can miss neutropenia or infection.", m: "badTeaching" }
        ],
        key: "Non-adherence in Crohn's: flares, bowel damage, more steroids, adrenal crisis, missed neutropenia." },
      { id: "ibd-9", topic: "ibd", c: "ibd-steroids", type: "sata", src: GI + ", slide 29",
        stem: "A client starting prednisone for a Crohn's flare asks which side effects to watch for. Which should the nurse include? Select all that apply.",
        o: [
          { t: "Immunosuppression", ok: true, w: "Slide 29." },
          { t: "Nausea and vomiting", ok: true, w: "Slide 29." },
          { t: "Increased blood sugar", ok: true, w: "Slide 29." },
          { t: "Muscle weakness", ok: true, w: "Slide 29." },
          { t: "Low blood sugar", w: "Steroids raise blood sugar.", m: "seSwap" },
          { t: "Gynecomastia", w: "That is an H2 blocker side effect.", m: "seSwap" }
        ],
        key: "Steroids: immunosuppression, N/V, high blood sugar, muscle weakness; Cushing's; wean." },

      /* =================== LAXATIVES =================== */
      { id: "lx-1", topic: "lax", c: "lax-stimulant", type: "mc", hy: "guide", src: GI + ", slides 45–46 (Practice Question #2); also in " + SG + " practice exam",
        stem: "Bisacodyl has been ordered for a patient who is constipated. Which of the following does the nurse realize about bisacodyl?",
        o: [
          { t: "Increases peristalsis to produce a bowel movement", ok: true },
          { t: "Is incompatible with alcohol consumption", w: "Not in the bisacodyl material.", m: "interaction" },
          { t: "Should be avoided during pregnancy as it is teratogenic", w: "Not stated for bisacodyl.", m: "contra" },
          { t: "May lead to paralytic ileus", w: "Bisacodyl increases peristalsis, the opposite of ileus.", m: "mechanism" }
        ],
        key: "Bisacodyl irritates sensory nerve endings, increasing peristalsis." },
      { id: "lx-2", topic: "lax", c: "lax-ci", type: "mc", hy: "guide", src: GI + ", slides 49–50 (Practice Question #4); also in " + SG + " practice exam",
        stem: "A patient is ordered bisacodyl. Before administering the drug, it is most important for the nurse to assess the patient for what?",
        o: [
          { t: "Appendicitis", ok: true },
          { t: "Hypertension", w: "Not a laxative contraindication.", m: "priority" },
          { t: "Anemia", w: "Not a laxative contraindication.", m: "priority" },
          { t: "Allergy to penicillin", w: "Unrelated to bisacodyl.", m: "priority" }
        ],
        key: "Any laxative: rule out undiagnosed abdominal pain and appendicitis first (rupture risk)." },
      { id: "lx-3", topic: "lax", c: "lax-types", type: "mc", hy: "guide", src: GI + ", slides 51–52 (Practice Question #5); also in " + SG + " practice exam",
        stem: "Lactulose is ordered for a patient with liver disease. What would indicate the medication is exerting a positive therapeutic effect on the patient?",
        o: [
          { t: "Decreased ammonia level", ok: true },
          { t: "Decreased ascites", w: "Lactulose is not given for ascites.", m: "outcome" },
          { t: "Decreased jaundice", w: "Lactulose does not treat jaundice.", m: "outcome" },
          { t: "Decreased blood pressure", w: "Hypotension is an osmotic side effect, not the goal.", m: "outcome" }
        ],
        key: "Lactulose in liver failure: lower ammonia (improved mental status)." },
      { id: "lx-4", topic: "lax", c: "lax-bulk", type: "mc", hy: "guide", src: SG + ", practice exam; " + GI + ", slide 37",
        stem: "Which instruction is correct when giving psyllium (Metamucil)?",
        o: [
          { t: "Mix in a full glass of water or juice, drink immediately, then drink another glass of water.", ok: true },
          { t: "Mix in a small amount of water and let it sit 10 minutes.", w: "It thickens quickly. Too little fluid can cause obstruction.", m: "badTeaching" },
          { t: "Take it dry and follow with juice.", w: "It must be mixed in a full glass first.", m: "badTeaching" },
          { t: "Take it with other medications to save time.", w: "Separate from other drugs by about 2 hours.", m: "interaction" }
        ],
        key: "Bulk-forming: full glass, stir, drink right away, follow with another glass." },
      { id: "lx-5", topic: "lax", c: "lax-types", type: "order", src: GI + ", slide 32",
        stem: "Put these from the mildest effect to the strongest.",
        items: [
          { t: "Laxative: soft stool", w: "Mildest." },
          { t: "Cathartic: soft to watery stool with cramping", w: "Middle." },
          { t: "Purgative: watery stool with cramping", w: "Strongest." }
        ], m: "sequence",
        key: "Laxative < cathartic < purgative." },
      { id: "lx-6", topic: "lax", c: "lax-stimulant", type: "match", src: GI + ", slides 35–36; " + SG + ", laxative comparison",
        stem: "Match each laxative to how long it takes to work.",
        pairs: [
          { l: "Bisacodyl suppository", r: "15 to 60 minutes", w: "Slide 35." },
          { l: "Bisacodyl by mouth", r: "6 to 12 hours", w: "Slide 35." },
          { l: "Psyllium", r: "8 to 12 hours", w: "Slide 36 (slides win over guide's \"up to 3 days\")." },
          { l: "Docusate", r: "1 to 3 days", w: "Study guide comparison table." },
          { l: "PEG bowel prep", r: "About 1 hour", w: "Study guide comparison table." }
        ], m: "pairing",
        key: "Bisacodyl supp 15–60 min, PO 6–12 h; psyllium 8–12 h; docusate 1–3 days; PEG prep ~1 h." },
      { id: "lx-7", topic: "lax", c: "lax-soft", type: "mc", src: GI + ", slide 39",
        stem: "A client is 2 days post–myocardial infarction. Which bowel medication should the nurse anticipate to reduce straining?",
        o: [
          { t: "Docusate (Colace)", ok: true },
          { t: "Polyethylene glycol (GoLYTELY)", w: "PEG is for bowel prep before surgery or tests.", m: "classSwap" },
          { t: "Lactulose", w: "Lactulose lowers ammonia in liver failure.", m: "classSwap" },
          { t: "Ipecac", w: "Ipecac induces vomiting.", m: "classSwap" }
        ],
        key: "Docusate: prevents constipation and reduces straining after surgery or MI." },
      { id: "lx-8", topic: "lax", c: "lax-bulk", type: "order", src: GI + ", slide 37",
        stem: "Put the steps for giving a bulk-forming laxative in order.",
        items: [
          { t: "Mix the dose in a glass of water or juice", w: "First step on slide 37." },
          { t: "Stir", w: "Second." },
          { t: "Have the client drink it immediately", w: "Before it thickens." },
          { t: "Follow with one more glass of water", w: "Last." }
        ], m: "sequence",
        key: "Mix → stir → drink now → another glass of water." },
      { id: "lx-9", topic: "lax", c: "lax-ci", type: "sata", src: GI + ", slide 33",
        stem: "In which situations is a laxative contraindicated? Select all that apply.",
        o: [
          { t: "Undiagnosed abdominal pain", ok: true, w: "Slide 33." },
          { t: "Appendicitis", ok: true, w: "Slide 33." },
          { t: "Diverticulitis", ok: true, w: "Slide 33." },
          { t: "Bowel obstruction", ok: true, w: "Slide 33." },
          { t: "Simple constipation", w: "Simple constipation is the indication for bisacodyl.", m: "contra" },
          { t: "Straining after an MI", w: "A stool softener is indicated here.", m: "contra" }
        ],
        key: "No laxatives with undiagnosed abdominal pain, appendicitis, diverticulitis, UC, spastic colon, obstruction, pregnancy." },
      { id: "lx-10", topic: "lax", c: "lax-soft", type: "mc", src: GI + ", slide 38",
        stem: "Linaclotide is prescribed. The nurse expects it is being used for:",
        o: [
          { t: "Irritable bowel syndrome with constipation (IBS-C)", ok: true },
          { t: "Bowel prep before colonoscopy", w: "Bowel prep uses osmotic laxatives (PEG).", m: "classSwap" },
          { t: "Lowering ammonia in liver failure", w: "That is lactulose.", m: "classSwap" },
          { t: "Reducing straining after surgery", w: "That is docusate.", m: "classSwap" }
        ],
        key: "Chloride channel activators (lubiprostone, linaclotide): idiopathic constipation and IBS-C." },
      { id: "lx-11", topic: "lax", c: "lax-soft", type: "tf", src: SG + ", stool softener vs laxative; " + GI + ", slide 39",
        stem: "True or false: A stool softener treats constipation by stimulating peristalsis.",
        a: false, w: "True is wrong: a stool softener prevents constipation by softening stool without stimulating the bowel. Laxatives treat it.", m: "mechanism",
        key: "Stool softener prevents (softens, no stimulation). Laxative treats (bulk, water, peristalsis)." },
      { id: "lx-12", topic: "lax", c: "lax-stimulant", type: "mc", src: GI + ", slide 35",
        stem: "The morning after bisacodyl, a client reports reddish-brown urine. What should the nurse tell the client?",
        o: [
          { t: "\"This is a listed side effect of bisacodyl.\"", ok: true },
          { t: "\"This means bleeding. Go to the emergency room.\"", w: "Reddish-brown urine is a listed bisacodyl side effect.", m: "expected" },
          { t: "\"This is a sign of appendicitis.\"", w: "Appendicitis is assessed before giving; urine color is not a sign.", m: "expected" },
          { t: "\"This means the drug did not work.\"", w: "Urine color has nothing to do with effectiveness.", m: "outcome" }
        ],
        key: "Bisacodyl side effects: abdominal cramps, weakness, reddish-brown urine, diarrhea." },
      { id: "lx-13", topic: "lax", c: "lax-types", type: "mc", src: GI + ", slide 34",
        stem: "A client drinking polyethylene glycol (GoLYTELY) for bowel prep reports dizziness and weakness. What should the nurse assess first?",
        o: [
          { t: "Blood pressure and signs of fluid and electrolyte imbalance", ok: true },
          { t: "For appendicitis", w: "That is the pre-laxative check. These symptoms match osmotic side effects.", m: "priority" },
          { t: "Urine color", w: "Not relevant to PEG's listed side effects.", m: "priority" },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose in liver failure.", m: "classSwap" }
        ],
        key: "Osmotic laxatives: F&E imbalance, hypotension, weakness." },
      { id: "lx-14", topic: "lax", c: "lax-cjm", type: "sata", src: GI + ", slides 40–41",
        stem: "Which actions belong in the nurse's plan for a client using laxatives? Select all that apply.",
        o: [
          { t: "Monitor fluid intake and output.", ok: true, w: "Lecture Take Action." },
          { t: "Encourage increased water intake.", ok: true, w: "Lecture Take Action." },
          { t: "Encourage high-fiber foods.", ok: true, w: "Lecture Take Action." },
          { t: "Advise against overuse.", ok: true, w: "Lecture Take Action." },
          { t: "Teach that daily long-term use is safe.", w: "Warn that the drug is not for long-term use.", m: "badTeaching" }
        ],
        key: "Laxatives: I&O, F&E, more water, fiber, avoid overuse, not long-term." },
      { id: "lx-15", topic: "lax", c: "lax-stimulant", type: "mc", src: SG + ", cheat sheet; stimulant card",
        stem: "A client takes bisacodyl tablets at bedtime and drinks milk with dinner. What should the nurse teach?",
        o: [
          { t: "Do not take bisacodyl within 1 hour of milk or antacids.", ok: true },
          { t: "Take bisacodyl with milk to protect the stomach.", w: "Milk or antacids dissolve the coating early and irritate the stomach.", m: "interaction" },
          { t: "Crush the tablet into the milk.", w: "Do not crush or chew enteric-coated tablets.", m: "badTeaching" },
          { t: "Take it 30 minutes before meals.", w: "That is sucralfate's timing.", m: "timing" }
        ],
        key: "Bisacodyl: swallow whole; not within 1 hour of milk or antacids." },
      { id: "lx-16", topic: "lax", c: "lax-types", type: "mc", src: GI + ", slide 34",
        stem: "A client drinking polyethylene glycol (GoLYTELY) before a colonoscopy asks how it works. Which explanation is correct?",
        o: [
          { t: "Hyperosmolar salts pull water into the colon, increasing bulk and peristalsis.", ok: true },
          { t: "They irritate sensory nerve endings in the mucosa.", w: "That is stimulant (bisacodyl).", m: "mechanism" },
          { t: "They lower the surface tension of stool.", w: "That is the emollient (docusate).", m: "mechanism" },
          { t: "They activate chloride channels in the small intestine.", w: "That is lubiprostone and linaclotide.", m: "mechanism" }
        ],
        key: "Osmotic: pull water in → bulk → peristalsis." },
      { id: "lx-17", topic: "lax", c: "lax-cjm", type: "mc", src: GI + ", slide 40",
        stem: "A client reports using a laxative every day for several years. Which assessment is the priority?",
        o: [
          { t: "Electrolyte balance", ok: true },
          { t: "Ammonia level", w: "Ammonia is tracked when lactulose is used for liver failure.", m: "classSwap" },
          { t: "INR", w: "INR is tracked for warfarin interactions with cimetidine.", m: "classSwap" },
          { t: "Pupil size", w: "Pupil changes relate to scopolamine or atropine, not laxatives.", m: "classSwap" }
        ],
        key: "Frequent laxative users: assess electrolyte balance; teach that laxatives are not for long-term use." },

      /* =================== ENTERAL =================== */
      { id: "en-1", topic: "enteral", c: "ent-basics", type: "mc", hy: "guide", src: NU + ", slides 11–12 (Practice Question #1); also in " + SG + " practice exam",
        stem: "After enteral feedings, the nurse realizes that clients may experience all of the following problems related to the feeding except:",
        o: [
          { t: "Urinary retention", ok: true },
          { t: "Aspiration", w: "Aspiration IS a complication, so it is not the exception.", m: "exceptTrap" },
          { t: "Dehydration", w: "Dehydration IS a complication (hyperosmolar formula pulls water into the gut).", m: "exceptTrap" },
          { t: "Diarrhea", w: "Diarrhea IS a complication.", m: "exceptTrap" }
        ],
        key: "Tube feeding complications: aspiration, diarrhea, dehydration. Urinary retention is not one." },
      { id: "en-2", topic: "enteral", c: "ent-calc", type: "calc", hy: "guide", src: SG + ", practice exam (Nutrition); " + NU + ", slides 6–7",
        stem: "An order requires 15 mL of a liquid medication with an osmolality of 3,000 mOsm to be given via feeding tube. Using 500 mOsm as the desired osmolality, how many mL of water should be added?",
        a: 75, unit: "mL", tol: 0.5,
        steps: ["Total volume = (3,000 × 15) ÷ 500 = 90 mL", "Water = 90 − 15 = 75 mL"],
        traps: [
          { v: 90, w: "90 mL is the TOTAL volume. Subtract the 15 mL of drug.", m: "calcStep" },
          { v: 105, w: "You added the drug volume instead of subtracting it.", m: "calcStep" },
          { v: 60, w: "Check step 2: (3,000 × 15) ÷ 500 = 90, then 90 − 15.", m: "calcStep" }
        ],
        key: "Total = known mOsm × drug volume ÷ 500. Water = total − drug volume." },
      { id: "en-3", topic: "enteral", c: "ent-calc", type: "calc", src: SG + ", dilution example; " + NU + ", slides 6–7",
        stem: "A client needs 10 mL of a liquid drug with an osmolality of 4,000 mOsm through a feeding tube. Using 500 mOsm as the desired osmolality, how many mL of water should be added?",
        a: 70, unit: "mL", tol: 0.5,
        steps: ["Total volume = (4,000 × 10) ÷ 500 = 80 mL", "Water = 80 − 10 = 70 mL"],
        traps: [
          { v: 80, w: "80 mL is the total volume. Subtract the 10 mL of drug.", m: "calcStep" },
          { v: 90, w: "You added the drug volume instead of subtracting it.", m: "calcStep" }
        ],
        key: "Total = known mOsm × drug volume ÷ 500. Water = total − drug volume." },
      { id: "en-4", topic: "enteral", c: "ent-calc", type: "calc", src: NU + ", slides 6–7",
        stem: "The order is 20 mL of a liquid medication with an osmolality of 2,500 mOsm via feeding tube. Using 500 mOsm as the desired osmolality, how many mL of water should be added?",
        a: 80, unit: "mL", tol: 0.5,
        steps: ["Total volume = (2,500 × 20) ÷ 500 = 100 mL", "Water = 100 − 20 = 80 mL"],
        traps: [
          { v: 100, w: "100 mL is the total volume. Subtract the 20 mL of drug.", m: "calcStep" },
          { v: 120, w: "You added the drug volume instead of subtracting it.", m: "calcStep" }
        ],
        key: "Always finish step 3: subtract the drug volume from the total." },
      { id: "en-5", topic: "enteral", c: "ent-calc", type: "calc", src: NU + ", slides 6–7",
        stem: "A client is to receive 30 mL of a liquid drug with an osmolality of 1,000 mOsm through a gastrostomy tube. Using 500 mOsm as the desired osmolality, how many mL of water should be added?",
        a: 30, unit: "mL", tol: 0.5,
        steps: ["Total volume = (1,000 × 30) ÷ 500 = 60 mL", "Water = 60 − 30 = 30 mL"],
        traps: [
          { v: 60, w: "60 mL is the total volume. Subtract the 30 mL of drug.", m: "calcStep" },
          { v: 90, w: "You added the drug volume instead of subtracting it.", m: "calcStep" }
        ],
        key: "Total = known mOsm × drug volume ÷ 500. Water = total − drug volume." },
      { id: "en-6", topic: "enteral", c: "ent-calc", type: "calc", src: NU + ", slide 6",
        stem: "A client needs 12 mL of a liquid medication with an osmolality of 3,500 mOsm via feeding tube. Using 500 mOsm as the desired osmolality, what is the TOTAL volume of liquid (drug + water) in mL?",
        a: 84, unit: "mL", tol: 0.5,
        steps: ["Total volume = (3,500 × 12) ÷ 500 = 84 mL"],
        traps: [
          { v: 72, w: "72 mL is the water to add. The question asks for the total volume.", m: "calcStep" },
          { v: 96, w: "Recheck the multiplication: 3,500 × 12 = 42,000; ÷ 500 = 84.", m: "calcStep" }
        ],
        key: "Read what is asked: step 2 gives total volume, step 3 gives water." },
      { id: "en-7", topic: "enteral", c: "ent-calc", type: "calc", src: NU + ", slides 5–7 (Step 1: calculate the drug order)",
        stem: "The order is 400 mg of a liquid drug via feeding tube. The drug comes as 200 mg per 5 mL with an osmolality of 3,000 mOsm. Using 500 mOsm as the desired osmolality, how many mL of water should be added?",
        a: 50, unit: "mL", tol: 0.5,
        steps: ["Step 1: drug volume = 400 mg ÷ 200 mg × 5 mL = 10 mL", "Step 2: total = (3,000 × 10) ÷ 500 = 60 mL", "Step 3: water = 60 − 10 = 50 mL"],
        traps: [
          { v: 60, w: "60 mL is the total volume. Subtract the 10 mL of drug.", m: "calcStep" },
          { v: 25, w: "You used 5 mL as the drug volume. Step 1: 400 mg needs 10 mL.", m: "calcStep" },
          { v: 30, w: "That is total volume using 5 mL of drug. Do step 1 first: 10 mL.", m: "calcStep" }
        ],
        key: "Step 1 first: work out the mL of drug. Then total volume, then subtract." },
      { id: "en-8", topic: "enteral", c: "ent-basics", type: "sata", src: SG + ", enteral nursing considerations; " + NU + ", slide 5",
        stem: "The nurse is about to give medications through a client's nasogastric tube. Which actions are correct? Select all that apply.",
        o: [
          { t: "Verify tube placement first.", ok: true, w: "Study guide: verify placement before each feeding or med." },
          { t: "Keep the head of the bed at least 30 degrees.", ok: true, w: "Prevents aspiration." },
          { t: "Flush with water before and after each medication.", ok: true, w: "Study guide nursing consideration." },
          { t: "Dilute hyperosmolar liquid meds with water.", ok: true, w: "Lecture: water is added before administration." },
          { t: "Lay the client flat during administration.", w: "Flat positioning raises aspiration risk.", m: "priority" },
          { t: "Mix all the medications together in one cup.", w: "Give each med separately.", m: "badTeaching" }
        ],
        key: "Tube meds: check placement, HOB ≥30°, flush, dilute, one med at a time." },
      { id: "en-9", topic: "enteral", c: "ent-basics", type: "mc", src: NU + ", slide 2; " + SG + ", enteral",
        stem: "A client after a stroke cannot swallow safely but has normal bowel function. Which nutrition route should the nurse anticipate?",
        o: [
          { t: "Enteral tube feeding", ok: true },
          { t: "TPN through a central line", w: "TPN is for a nonfunctional gut. If the gut works, use it.", m: "classSwap" },
          { t: "Oral diet with thin liquids", w: "The client cannot swallow safely.", m: "priority" },
          { t: "NPO with IV fluids only", w: "Provides no nutrition. Enteral feeding is indicated.", m: "priority" }
        ],
        key: "Can't eat + functional GI tract = enteral nutrition." },
      { id: "en-10", topic: "enteral", c: "ent-basics", type: "match", src: NU + ", slide 3; " + SG + ", enteral",
        stem: "Match each enteral solution to its description.",
        pairs: [
          { l: "Blenderized", r: "Whole foods blended", w: "Study guide." },
          { l: "Polymeric", r: "Intact nutrients; milk-based or lactose-free", w: "Slide 3 and study guide." },
          { l: "Elemental (monomeric)", r: "Predigested, for malabsorption", w: "Study guide." }
        ], m: "pairing",
        key: "Blenderized = whole food; polymeric = intact (milk-based or lactose-free); elemental = predigested." },
      { id: "en-11", topic: "enteral", c: "ent-calc", type: "mc", src: SG + ", dilution math; " + NU + ", slide 5",
        stem: "Why does the nurse add water to a concentrated liquid medication before giving it through a feeding tube?",
        o: [
          { t: "Hyperosmolar medications cause cramping and diarrhea.", ok: true },
          { t: "To make the medication work faster.", w: "Dilution is about osmolality, not speed.", m: "mechanism" },
          { t: "To prevent urinary retention.", w: "Urinary retention is not a tube feeding problem.", m: "mechanism" },
          { t: "Water is never added to tube medications.", w: "The lecture says water is added before administration.", m: "badTeaching" }
        ],
        key: "Dilute hyperosmolar tube meds to about 500 mOsm to prevent cramping and diarrhea." },

      /* =================== TPN =================== */
      { id: "tp-1", topic: "tpn", c: "tpn-comp", type: "mc", hy: "guide", src: NU + ", slides 13–14 (Practice Question #2); also in " + SG + " practice exam",
        stem: "Hyperglycemia is a complication related to TPN. The nurse should assess the client for all of the following risk factors except:",
        o: [
          { t: "Uncontrolled vomiting", ok: true },
          { t: "Insufficient insulin coverage", w: "This IS a risk factor, so it is not the exception.", m: "exceptTrap" },
          { t: "TPN solution infused too rapidly", w: "This IS a risk factor.", m: "exceptTrap" },
          { t: "Prediabetic client", w: "This IS a risk factor.", m: "exceptTrap" }
        ],
        key: "TPN hyperglycemia risks: too little insulin, too fast, prediabetic. Not vomiting." },
      { id: "tp-2", topic: "tpn", c: "tpn-comp", type: "mc", src: NU + ", slide 9",
        stem: "The nurse is changing a client's TPN tubing. What should the nurse ask the client to do?",
        o: [
          { t: "Perform the Valsalva maneuver", ok: true },
          { t: "Take slow, deep breaths", w: "Valsalva, not deep breathing, prevents air embolism.", m: "priority" },
          { t: "Lie flat and cough", w: "Not the lecture's prevention.", m: "priority" },
          { t: "Drink a glass of water", w: "Unrelated to air embolism.", m: "priority" }
        ],
        key: "Prevent air embolism during TPN line changes: Valsalva maneuver." },
      { id: "tp-3", topic: "tpn", c: "tpn-comp", type: "sata", src: NU + ", slide 9",
        stem: "Which complications of TPN should the nurse monitor for? Select all that apply.",
        o: [
          { t: "Air embolism", ok: true, w: "Slide 9." },
          { t: "Pneumothorax", ok: true, w: "Slide 9." },
          { t: "Infection", ok: true, w: "Slide 9." },
          { t: "Fluid overload", ok: true, w: "Slide 9." },
          { t: "Hyperglycemia", ok: true, w: "Slide 9." },
          { t: "Urinary retention", w: "Not on the TPN list.", m: "seSwap" }
        ],
        key: "TPN: air embolism, pneumo/hemothorax, hyper/hypoglycemia, infection, fluid overload." },
      { id: "tp-4", topic: "tpn", c: "tpn-basics", type: "mc", src: SG + ", TPN nursing considerations",
        stem: "A client's TPN is 3 hours behind schedule. What should the nurse do?",
        o: [
          { t: "Keep the infusion at the prescribed rate.", ok: true },
          { t: "Increase the rate to catch up.", w: "Never speed up. Too rapid an infusion causes hyperglycemia.", m: "priority" },
          { t: "Stop the TPN and restart tomorrow.", w: "Do not stop abruptly (rebound hypoglycemia).", m: "priority" },
          { t: "Double the next bag's rate.", w: "Same problem as catching up.", m: "priority" }
        ],
        key: "TPN on a pump at the prescribed rate. Never catch up." },
      { id: "tp-5", topic: "tpn", c: "tpn-basics", type: "mc", src: SG + ", TPN nursing considerations",
        stem: "The next TPN bag has not arrived from pharmacy and the current bag is almost empty. What should the nurse hang?",
        o: [
          { t: "D10W at the same rate", ok: true },
          { t: "Nothing; stop until the bag arrives", w: "Stopping abruptly risks rebound hypoglycemia.", m: "priority" },
          { t: "Normal saline at a fast rate", w: "Gives no glucose and risks fluid overload.", m: "priority" },
          { t: "An enteral formula through the IV", w: "Enteral solutions go into the GI tract only.", m: "priority" }
        ],
        key: "TPN bag unavailable: hang D10W at the same rate." },
      { id: "tp-6", topic: "tpn", c: "tpn-basics", type: "tf", src: NU + ", slide 8; " + SG + ", TPN",
        stem: "True or false: Because TPN contains hyperosmolar glucose, it is given through a central vein.",
        a: true, w: "False is wrong: the hyperosmolar solution needs a central vein where high blood flow dilutes it.", m: "mechanism",
        key: "TPN is hyperosmolar, so it goes in a central vein." },
      { id: "tp-7", topic: "tpn", c: "tpn-comp", type: "mc", src: NU + ", slide 9; " + SG + ", TPN",
        stem: "A client on TPN has a temperature of 101.4°F and redness at the line site. The nurse recognizes a possible:",
        o: [
          { t: "Infection", ok: true },
          { t: "Air embolism", w: "Air embolism shows as sudden shortness of breath or chest pain.", m: "seSwap" },
          { t: "Hypoglycemia", w: "Low glucose shows as shakiness or sweating.", m: "seSwap" },
          { t: "Expected TPN effect", w: "Fever and redness must be reported.", m: "expected" }
        ],
        key: "TPN fever plus line-site redness = infection. Report it." },
      { id: "tp-8", topic: "tpn", c: "tpn-basics", type: "mc", src: SG + ", TPN nursing considerations; cheat sheet",
        stem: "Which assessment should the nurse perform regularly for every client receiving TPN?",
        o: [
          { t: "Blood glucose every 4 to 6 hours", ok: true },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose in liver disease.", m: "classSwap" },
          { t: "Tube placement by pH", w: "That is for enteral feeding tubes.", m: "classSwap" },
          { t: "Stool for black color", w: "Black stool relates to bismuth or bleeding.", m: "classSwap" }
        ],
        key: "TPN: blood glucose every 4–6 h, line site, rate." },

      /* =================== BOW TIES (application) =================== */
      { id: "bt-1", topic: "emesis", c: "ae-antihist", type: "bowtie", src: GI + ", slide 8; " + SG + ", promethazine card and practice exam",
        stem: "A postoperative client has received promethazine (Phenergan) for nausea. Two hours later the client cannot sit still, keeps smacking the lips, and the tongue moves without control. Complete the bow tie.",
        center: { label: "Condition the client is most likely experiencing", o: [
          { t: "Extrapyramidal symptoms (EPS)", ok: true, w: "Restlessness (akathisia) and lip smacking (tardive dyskinesia) are EPS listed for promethazine." },
          { t: "Anticholinergic effects", w: "Those are dry mouth, retention, fast heart rate, not involuntary movements.", m: "seSwap" },
          { t: "Allergic reaction", w: "Involuntary movements and restlessness are EPS, not allergy.", m: "seSwap" },
          { t: "Dehydration from vomiting", w: "Dehydration does not cause lip smacking or tongue movements.", m: "seSwap" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Report the involuntary movements to the provider", ok: true, w: "Study guide: report EPS immediately." },
          { t: "Put fall precautions in place", ok: true, w: "Study guide nursing consideration for promethazine." },
          { t: "Give the next dose early to calm the restlessness", w: "More drug worsens the EPS.", m: "badTeaching" },
          { t: "Give the next dose subcutaneously", w: "Study guide: avoid subcutaneous promethazine.", m: "contra" },
          { t: "Apply a scopolamine patch behind the ear", w: "Scopolamine is for motion sickness, not EPS.", m: "classSwap" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Respiratory status", ok: true, w: "Study guide: monitor for EPS and respiratory status." },
          { t: "Blood pressure", ok: true, w: "Study guide: monitor BP (hypotension)." },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose in liver failure.", m: "classSwap" },
          { t: "Stool color for black stools", w: "Black stool relates to bismuth.", m: "classSwap" },
          { t: "Blood glucose every 4 to 6 hours", w: "That is TPN monitoring.", m: "classSwap" } ] },
        key: "Promethazine + restlessness or lip smacking = EPS. Report it, prevent falls, watch breathing and BP." },

      { id: "bt-2", topic: "tranq", c: "tranq-effects", type: "bowtie", src: GI + ", slide 7; " + SG + ", anticholinergic card",
        stem: "An older client taking propantheline (Pro-Banthine) has not voided in 10 hours, reports lower abdominal fullness and a very dry mouth, and has a heart rate of 112. Complete the bow tie.",
        center: { label: "Condition the client is most likely experiencing", o: [
          { t: "Anticholinergic adverse effects with urine retention", ok: true, w: "Can't pee, can't spit, and a fast heart rate are all on the anticholinergic diagram." },
          { t: "Extrapyramidal symptoms", w: "EPS are movement problems from dopamine blockers.", m: "seSwap" },
          { t: "Metabolic alkalosis", w: "That comes from sodium bicarbonate or prolonged vomiting.", m: "seSwap" },
          { t: "Fluid overload", w: "Fluid overload is a TPN complication.", m: "seSwap" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Assess for bladder distention", ok: true, w: "Study guide: monitor I&O and bladder distention." },
          { t: "Report the inability to urinate to the provider", ok: true, w: "Study guide teaching: report inability to urinate." },
          { t: "Give the next dose early with a meal", w: "More drug worsens retention.", m: "priority" },
          { t: "Move the client to a warm room", w: "Anticholinergics cause overheating; avoid hot environments.", m: "badTeaching" },
          { t: "Document as expected and recheck tomorrow", w: "Retention needing catheterization is a serious adverse effect.", m: "expected" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Intake and output", ok: true, w: "Study guide nursing consideration." },
          { t: "Heart rate", ok: true, w: "Study guide: monitor HR; tachycardia is on the diagram." },
          { t: "INR", w: "INR is tracked for warfarin with cimetidine.", m: "classSwap" },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose.", m: "classSwap" },
          { t: "Blood glucose every 4 to 6 hours", w: "That is TPN monitoring.", m: "classSwap" } ] },
        key: "Anticholinergic + no voiding = urine retention. Check the bladder, report it, track I&O and heart rate." },

      { id: "bt-3", topic: "tpn", c: "tpn-comp", type: "bowtie", src: NU + ", slides 9, 13–14; " + SG + ", TPN card",
        stem: "A prediabetic client on TPN had the rate turned up overnight to catch up. This morning the client reports thirst and frequent urination, and the fingerstick glucose is much higher than yesterday. Complete the bow tie.",
        center: { label: "Condition the client is most likely experiencing", o: [
          { t: "Hyperglycemia", ok: true, w: "Too-fast infusion and a prediabetic client are lecture risk factors; thirst and urination are the study guide's warning signs." },
          { t: "Air embolism", w: "Air embolism shows as sudden shortness of breath or chest pain.", m: "seSwap" },
          { t: "Catheter infection", w: "Infection shows as fever and line-site redness.", m: "seSwap" },
          { t: "Hypoglycemia", w: "Glucose is high, not low.", m: "seSwap" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Return the infusion to the prescribed rate on the pump", ok: true, w: "Never speed up TPN to catch up." },
          { t: "Give insulin coverage as ordered", ok: true, w: "Study guide: sliding-scale insulin as ordered; insufficient insulin is a risk factor." },
          { t: "Stop the TPN immediately", w: "Stopping abruptly risks rebound hypoglycemia.", m: "priority" },
          { t: "Keep the faster rate until the bag is on schedule", w: "Too-rapid infusion is what caused this.", m: "priority" },
          { t: "Have the client perform the Valsalva maneuver", w: "Valsalva prevents air embolism during line changes.", m: "classSwap" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Blood glucose every 4 to 6 hours", ok: true, w: "Study guide TPN monitoring." },
          { t: "Intake and output", ok: true, w: "Study guide: daily weights and I&O." },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose.", m: "classSwap" },
          { t: "Tube placement by pH", w: "That is enteral tube care.", m: "classSwap" },
          { t: "Pupil size", w: "Not a TPN parameter in the materials.", m: "classSwap" } ] },
        key: "TPN hyperglycemia: back to the prescribed rate, insulin as ordered, glucose every 4 to 6 h. Never catch up, never stop abruptly." },

      { id: "bt-4", topic: "diarr", c: "diarr-cjm", type: "bowtie", src: GI + ", slides 22, 25–26",
        stem: "A client has had watery diarrhea for 3 days. Temperature is 101.6°F, and BP falls from 126/78 lying to 106/70 standing. The client asks for loperamide. Complete the bow tie.",
        center: { label: "Condition the client is most likely experiencing", o: [
          { t: "Dehydration from diarrhea", ok: true, w: "A BP drop of more than 10 to 15 mm Hg is the lecture's dehydration sign." },
          { t: "Fecal impaction", w: "The client has frequent watery stools.", m: "outcome" },
          { t: "Hepatic encephalopathy", w: "That is an ammonia problem in liver failure.", m: "classSwap" },
          { t: "Fluid overload", w: "The BP drop shows fluid loss, not overload.", m: "outcome" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Withhold loperamide and notify the provider", ok: true, w: "Antidiarrheals are not used when fever is present." },
          { t: "Encourage clear liquids or oral rehydration solutions", ok: true, w: "Lecture nonpharm treatment and Take Action." },
          { t: "Give a double dose of loperamide", w: "Fever rules out the drug.", m: "contra" },
          { t: "Encourage milk to replace protein", w: "Advise avoiding milk products.", m: "badTeaching" },
          { t: "Offer fried foods to firm the stool", w: "Advise avoiding fried foods.", m: "badTeaching" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Blood pressure lying and standing", ok: true, w: "Lecture dehydration check." },
          { t: "Frequency of bowel movements and bowel sounds", ok: true, w: "Lecture Take Action." },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose.", m: "classSwap" },
          { t: "INR", w: "INR is tracked for warfarin.", m: "classSwap" },
          { t: "Pupil size", w: "Not an antidiarrheal parameter.", m: "classSwap" } ] },
        key: "Diarrhea + fever: hold the antidiarrheal, call, push clear liquids, watch BP and stools." },

      { id: "bt-5", topic: "lax", c: "lax-ci", type: "bowtie", src: GI + ", slides 33, 49–50",
        stem: "A client has had no bowel movement for 3 days and now reports new abdominal pain that has not been diagnosed, with nausea. Bisacodyl is ordered. Complete the bow tie.",
        center: { label: "What the nurse should recognize", o: [
          { t: "Undiagnosed abdominal pain, possibly appendicitis: laxatives are contraindicated", ok: true, w: "Slide 33 and Practice Question #4." },
          { t: "Simple constipation: give the bisacodyl", w: "New undiagnosed pain changes the picture; laxatives can cause rupture.", m: "contra" },
          { t: "IBS with constipation: give linaclotide", w: "No IBS diagnosis; any laxative is contraindicated with undiagnosed pain.", m: "contra" },
          { t: "Expected stimulant laxative cramping", w: "The bisacodyl has not been given yet.", m: "expected" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Hold the bisacodyl", ok: true, w: "Any laxative is contraindicated with undiagnosed abdominal pain." },
          { t: "Notify the provider about the new pain", ok: true, w: "The pain needs evaluation before any laxative." },
          { t: "Give a bisacodyl suppository for faster relief", w: "Still a laxative; still contraindicated.", m: "contra" },
          { t: "Switch to polyethylene glycol", w: "The contraindication applies to all laxatives.", m: "contra" },
          { t: "Give psyllium with a full glass of water", w: "Bulk-forming laxatives are contraindicated too.", m: "contra" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Abdominal pain", ok: true, w: "The reason the laxative is on hold." },
          { t: "Stool frequency and consistency", ok: true, w: "Lecture Recognize Cues for laxatives." },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose in liver failure.", m: "classSwap" },
          { t: "Blood glucose every 4 to 6 hours", w: "That is TPN monitoring.", m: "classSwap" },
          { t: "INR", w: "INR is tracked for warfarin.", m: "classSwap" } ] },
        key: "Undiagnosed abdominal pain = no laxative of any kind. Hold, call, watch the pain." },

      { id: "bt-6", topic: "ibd", c: "ibd-immuno", type: "bowtie", src: GI + ", slide 27; " + SG + ", immunomodulator card",
        stem: "A client with Crohn's disease taking azathioprine calls the clinic with a fever, a sore throat, and new bruises on both arms. Complete the bow tie.",
        center: { label: "Condition the client is most likely experiencing", o: [
          { t: "Bone marrow suppression: neutropenia and thrombocytopenia", ok: true, w: "Slide 27 adverse effects; fever, sore throat, and bruising are the study guide's warning signs." },
          { t: "Cushing's syndrome", w: "Cushing's comes from corticosteroids.", m: "seSwap" },
          { t: "Pericarditis", w: "Pericarditis is a rare mesalamine effect (chest pain).", m: "seSwap" },
          { t: "Adrenal crisis", w: "Adrenal crisis follows stopping steroids abruptly.", m: "seSwap" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Have the client come in to be assessed today", ok: true, w: "Fever on an immunomodulator may mean infection." },
          { t: "Teach to avoid crowds and sick contacts and to wash hands", ok: true, w: "Study guide teaching." },
          { t: "Advise an extra dose of azathioprine", w: "More suppression worsens the problem.", m: "badTeaching" },
          { t: "Reassure that this is a common side effect", w: "These are adverse effects to report.", m: "expected" },
          { t: "Suggest a live vaccine to boost immunity", w: "Study guide: avoid live vaccines.", m: "contra" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "CBC", ok: true, w: "Study guide: monitor CBC regularly." },
          { t: "Temperature and other signs of infection", ok: true, w: "Infection is a listed adverse effect." },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose.", m: "classSwap" },
          { t: "Lying and standing BP for dehydration", w: "That is the antidiarrheal dehydration check.", m: "classSwap" },
          { t: "Pupil size", w: "Not an immunomodulator parameter.", m: "classSwap" } ] },
        key: "Immunomodulator + fever, sore throat, bruising = marrow suppression. Assess now, protect from infection, check the CBC." },

      { id: "bt-7", topic: "lax", c: "lax-types", type: "bowtie", src: GI + ", slides 34, 51–52; " + SG + ", osmotic card",
        stem: "A client with liver failure is newly confused and drowsy. Lactulose is ordered. Complete the bow tie.",
        center: { label: "What the lactulose is treating", o: [
          { t: "High ammonia level (hepatic encephalopathy)", ok: true, w: "Lactulose lowers ammonia in hepatic failure." },
          { t: "Ascites", w: "Practice Question #5: decreased ascites is not the goal.", m: "outcome" },
          { t: "Jaundice", w: "Practice Question #5: decreased jaundice is not the goal.", m: "outcome" },
          { t: "High blood pressure", w: "Hypotension is a side effect, not the target.", m: "outcome" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Give the lactulose as ordered; it may be mixed with juice", ok: true, w: "Study guide teaching." },
          { t: "Encourage clear fluids", ok: true, w: "Study guide: drink plenty of clear fluids; osmotics cause fluid loss." },
          { t: "Give an opiate antidiarrheal when stools increase", w: "Opiate antidiarrheals are avoided in liver failure, and stools are the point.", m: "contra" },
          { t: "Hold lactulose until the stool is formed", w: "The goal is 2 to 3 soft stools a day.", m: "outcome" },
          { t: "Give it only when the client is constipated", w: "Here the target is ammonia, not constipation.", m: "outcome" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Ammonia level", ok: true, w: "The therapeutic outcome (Practice Question #5)." },
          { t: "Mental status", ok: true, w: "Study guide: improved mental status shows it is working." },
          { t: "INR", w: "INR is tracked for warfarin.", m: "classSwap" },
          { t: "Blood glucose every 4 to 6 hours", w: "That is TPN monitoring.", m: "classSwap" },
          { t: "Pupil size", w: "Not a lactulose parameter.", m: "classSwap" } ] },
        key: "Lactulose in liver failure: lower ammonia = clearer thinking. Give it, keep fluids up, track ammonia and mental status." },

      { id: "bt-8", topic: "enteral", c: "ent-basics", type: "bowtie", src: NU + ", slides 4, 11–12; " + SG + ", enteral card",
        stem: "During a continuous tube feeding, the nurse finds the client lying flat, coughing, and short of breath. Complete the bow tie.",
        center: { label: "Condition the client is most likely experiencing", o: [
          { t: "Aspiration", ok: true, w: "The top tube-feeding risk; lying flat raises it." },
          { t: "Air embolism", w: "Air embolism is a TPN central-line complication.", m: "classSwap" },
          { t: "Urinary retention", w: "Not a tube-feeding complication (Practice Question #1).", m: "exceptTrap" },
          { t: "Hyperglycemia", w: "Coughing and shortness of breath point to aspiration.", m: "seSwap" } ] },
        left: { label: "Actions to take", pick: 2, o: [
          { t: "Raise the head of the bed to at least 30 degrees", ok: true, w: "Study guide: HOB at least 30 degrees during feeding." },
          { t: "Verify tube placement before the feeding continues", ok: true, w: "Study guide: verify placement before each feeding." },
          { t: "Increase the feeding rate to finish sooner", w: "Speed does not prevent aspiration.", m: "priority" },
          { t: "Have the client perform the Valsalva maneuver", w: "Valsalva is for TPN line changes.", m: "classSwap" },
          { t: "Keep the client flat to rest", w: "Flat positioning causes aspiration.", m: "priority" } ] },
        right: { label: "Parameters to monitor", pick: 2, o: [
          { t: "Coughing, choking, and shortness of breath", ok: true, w: "Study guide: report these." },
          { t: "Abdominal distention and vomiting", ok: true, w: "Study guide: report distention and vomiting." },
          { t: "Ammonia level", w: "Ammonia is tracked for lactulose.", m: "classSwap" },
          { t: "INR", w: "INR is tracked for warfarin.", m: "classSwap" },
          { t: "Pupil size", w: "Not a tube-feeding parameter.", m: "classSwap" } ] },
        key: "Tube feeding + coughing while flat = aspiration. HOB up, check placement, watch breathing and distention." }
    ]
  };

  if (typeof module === "object" && module.exports) module.exports = content;
  else root.DRILL_CONTENT = content;
})(this);
