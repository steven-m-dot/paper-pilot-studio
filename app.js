"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const STORAGE_KEY = "paper-pilot-studio.v1";
const SETTINGS_KEY = "paper-pilot-studio.ai.v1";

const SECTION_GROUPS = [
  {
    name: "FRONT MATTER",
    sections: [
      { id: "abstract", title: "Abstract", hint: "Write last. 150–250 words, no citations or equations. Cover the problem, gap, approach, headline result, and implication.", fields: [{ key: "text", label: "Abstract", placeholder: "A concise summary of the study...", size: "short" }] },
      { id: "keywords", title: "Keywords & codes", hint: "List 4–6 keywords and any relevant JEL or subject codes.", fields: [{ key: "text", label: "Keywords and codes", placeholder: "Keywords: ...\nJEL codes: ...", size: "short" }] },
    ],
  },
  {
    name: "MAIN TEXT",
    sections: [
      { id: "introduction", title: "Introduction", hint: "Six paragraphs: why care; problem; recent literature by theme; motivation and objectives; importance and main result; recommendations and roadmap.", fields: [{ key: "text", label: "Six-paragraph introduction", placeholder: "Draft the introduction here. Keep citations tied to your verified sources.", size: "tall" }] },
      { id: "background", title: "Background & hypotheses", hint: "Build the conceptual argument, synthesize evidence by theme, and end with testable hypotheses mapped to results.", fields: [{ key: "text", label: "Background and hypotheses", placeholder: "2.1 Conceptual framework\n\n2.2 Evidence by theme\n\n2.3 Hypotheses", size: "tall" }] },
      { id: "data", title: "Data & context", hint: "Describe study context, data source, sampling, variable construction, sample cleaning, and descriptive statistics.", fields: [{ key: "text", label: "Data and context", placeholder: "3.1 Study context\n\n3.2 Data source\n\n3.3 Variables\n\n3.4 Descriptive statistics", size: "tall" }] },
      { id: "methodology", title: "Methodology", hint: "Explain the empirical strategy, estimator, identification assumptions, threats to validity, and inference.", fields: [{ key: "text", label: "Methodology and identification", placeholder: "4.1 Empirical strategy\n\n4.2 Estimator\n\n4.3 Identification and threats to validity\n\n4.4 Inference", size: "tall" }] },
      { id: "results", title: "Results", hint: "Report findings in hypothesis order. Give magnitudes and uncertainty in natural units; do not overstate causality.", fields: [{ key: "text", label: "Results", placeholder: "5.1 Main result\n\n5.2 Mechanism or heterogeneity\n\n5.3 Decomposition or mediation\n\n5.4 Additional findings", size: "tall" }] },
      { id: "robustness", title: "Robustness", hint: "Report at least three checks and state whether each changes the conclusion. Include sensitivity analysis where relevant.", fields: [{ key: "text", label: "Robustness and extensions", placeholder: "Alternative outcomes, estimators, samples, placebo tests, and sensitivity checks...", size: "tall" }] },
      { id: "discussion", title: "Discussion", hint: "Interpret rather than repeat results. Relate findings to the literature, explain surprises cautiously, and pair limitations with future research.", fields: [{ key: "text", label: "Discussion", placeholder: "Paragraph 1: problem, objectives, and design\n\nParagraph 2: findings and implications\n\nParagraph 3: literature and contribution\n\nParagraph 4: limitations and future research", size: "tall" }] },
      { id: "conclusion", title: "Conclusion", hint: "One paragraph, 120–200 words. No new evidence or citations; state the question, headline result, implication, and significance.", fields: [{ key: "text", label: "Conclusion", placeholder: "Conclude with the study's central contribution and implication.", size: "short" }] },
    ],
  },
  {
    name: "BACK MATTER",
    sections: [
      { id: "declarations", title: "Declarations", hint: "Fill in journal-required disclosures. Do not invent missing information.", fields: [{ key: "text", label: "Declarations", placeholder: "Acknowledgements:\nFunding:\nCompeting interests:\nEthics approval and consent:\nData and code availability:\nAuthor contributions (CRediT):\nUse of AI tools:", size: "short" }] },
      { id: "references", title: "References", hint: "Use one citation style throughout. Verify every entry and ensure every in-text citation appears here.", fields: [{ key: "text", label: "Reference list", placeholder: "Add verified references. Include DOI or stable URL where available.", size: "tall" }] },
      { id: "appendix", title: "Appendix", hint: "Supporting tables, figures, variable definitions, search log, and supplementary checks.", fields: [{ key: "text", label: "Appendix", placeholder: "A1 Supplementary tables\n\nA2 Supplementary figures\n\nA3 Variable definitions\n\nA4 Search log", size: "tall" }] },
    ],
  },
];

const SECTION_GUIDANCE = {
  abstract: "Write one paragraph of 150–250 words, without citations or equations. Follow five moves: problem in the setting, knowledge gap, question/data/design, exact headline result (or a clear placeholder if results are absent), and policy or theoretical implication.",
  keywords: "Return 4–6 keywords and relevant JEL or subject codes. Do not invent codes; use a placeholder when the discipline or journal is unspecified.",
  introduction: "Write exactly six paragraphs in this order: (1) global stake and recent, supplied statistic, then regional framing; (2) problem and gap; (3) recent literature by theme, maximum eight supplied sources, no method-paper discussion; (4) motivation and objectives; (5) significance and headline finding or explicit placeholder; (6) two or three recommendations and a roadmap. Do not invent citations or statistics.",
  background: "Write a coherent background and hypotheses section. Define exposure, outcome, and mechanism; explain relevant channels; synthesize evidence by theme or subgroup, including uncertainty; close with directional, testable H1/H2/H3 mapped to the planned results. Cite only supplied sources.",
  data: "Write a reproducible data and context section. Cover setting and period, data producer/source, sampling and unit, sample counts before/after cleaning if provided, construction/units/thresholds for outcome/exposure/mechanism/controls, and descriptive statistics without causal interpretation. Use explicit placeholders for missing information.",
  methodology: "Write a rigorous methods section with numbered empirical equations where suitable, define symbols once, match the estimator to outcome and design, explain identification assumptions and threats, and state inference choices. Never claim a design or diagnostic has been carried out unless the researcher supplied it. Distinguish proposed analysis from completed analysis.",
  results: "Write a results section only from the researcher's supplied results. Organize by hypotheses: main effect, mechanism/heterogeneity, decomposition/mediation, other findings. Quote coefficients and uncertainty exactly; do not infer missing values, significance, or causality. If results are absent, ask for them using a clear placeholder rather than fabricating.",
  robustness: "Summarize only robustness checks and outputs supplied by the researcher. Organize alternative outcome, estimator/specification, subsample/placebo, and sensitivity checks where applicable. Do not fabricate analyses or claim conclusions hold without evidence.",
  discussion: "Write four interpretive paragraphs: problem/objectives/design and response; key findings, mechanisms, and implications; comparison with supplied literature, surprises, and contribution; limitations paired with concrete future research. Do not simply repeat tables or invent support.",
  conclusion: "Write one concise paragraph of 120–200 words with no new citations or findings. Restate question, supplied headline result, main implication, and contribution. Keep causal wording proportional to the design.",
  declarations: "Format journal back matter headings: Acknowledgements, Funding, Competing interests, Ethics approval and consent, Data and code availability, Author contributions (CRediT), Use of AI tools. Preserve supplied facts; mark unknown details clearly as [TO COMPLETE], never assume 'none'.",
  references: "Format only the references supplied by the researcher. Preserve bibliographic facts; do not invent, verify, or complete missing citation metadata. Use a consistent style and flag entries that need verification.",
  appendix: "Organize supplied supporting material as A1 supplementary tables, A2 supplementary figures, A3 variable definitions, and A4 search log where relevant. Do not invent exhibits or results.",
};

const DEFAULT_MODELS = {
  openai: "gpt-4o-mini",
  openrouter: "openai/gpt-4o-mini",
  groq: "llama-3.3-70b-versatile",
  deepseek: "deepseek-chat",
  gemini: "gemini-2.0-flash",
};

const projectDefaults = () => ({
  id: crypto.randomUUID(),
  title: "",
  topic: "",
  question: "",
  activeSection: "abstract",
  sections: Object.fromEntries(SECTION_GROUPS.flatMap((group) => group.sections.map((section) => [section.id, { text: "" }]))),
});

let project = loadProject();
let settings = loadSettings();
let toastTimer;

function loadProject() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") return { ...projectDefaults(), ...saved, sections: { ...projectDefaults().sections, ...(saved.sections || {}) } };
  } catch { /* Start fresh if saved state is malformed. */ }
  return projectDefaults();
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (saved && typeof saved === "object") return { provider: "openai", model: DEFAULT_MODELS.openai, key: "", ...saved };
  } catch { /* Use empty settings if saved state is malformed. */ }
  return { provider: "openai", model: DEFAULT_MODELS.openai, key: "" };
}

function saveProject() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  $("#save-status").textContent = "Saved in this browser";
  renderNav();
  renderWordCount();
}

function currentSection() {
  return SECTION_GROUPS.flatMap((group) => group.sections).find((section) => section.id === project.activeSection) || SECTION_GROUPS[0].sections[0];
}

function renderNav() {
  const nav = $("#section-nav");
  const allSections = SECTION_GROUPS.flatMap((group) => group.sections);
  nav.innerHTML = SECTION_GROUPS.map((group) =>
    `<div class="nav-group">${escapeHtml(group.name)}</div>${group.sections.map((section) => {
      const text = project.sections[section.id]?.text || "";
      const complete = text.trim().length > 0;
      const number = String(allSections.findIndex((item) => item.id === section.id) + 1).padStart(2, "0");
      return `<button class="nav-item ${section.id === project.activeSection ? "active" : ""}" type="button" data-section="${section.id}" aria-current="${section.id === project.activeSection ? "page" : "false"}">
        <span class="nav-num">${number}</span><span>${escapeHtml(section.title)}</span>${complete ? '<span class="nav-check" aria-label="Started">✓</span>' : ""}
      </button>`;
    }).join("")}`).join("");
  nav.querySelectorAll("[data-section]").forEach((button) => button.addEventListener("click", () => selectSection(button.dataset.section)));
}

function renderSection() {
  const section = currentSection();
  const allSections = SECTION_GROUPS.flatMap((group) => group.sections);
  $("#section-kicker").textContent = `SECTION ${allSections.findIndex((item) => item.id === section.id) + 1} / ${allSections.length}`;
  $("#section-title").textContent = section.title;
  $("#section-hint").textContent = section.hint;
  $("#editor-fields").innerHTML = section.fields.map((field) => `
    <div class="field-block">
      <label for="field-${section.id}-${field.key}">${escapeHtml(field.label)}</label>
      <textarea id="field-${section.id}-${field.key}" class="${field.size || ""}" data-field="${field.key}" placeholder="${escapeHtml(field.placeholder)}">${escapeHtml(project.sections[section.id]?.[field.key] || "")}</textarea>
    </div>`).join("");
  $("#editor-fields").querySelectorAll("textarea").forEach((textarea) => textarea.addEventListener("input", () => {
    project.sections[section.id][textarea.dataset.field] = textarea.value;
    saveProject();
  }));
  renderNav();
  renderWordCount();
}

function selectSection(id) {
  project.activeSection = id;
  saveProject();
  renderSection();
}

function renderWordCount() {
  const section = currentSection();
  const text = section.fields.map((field) => project.sections[section.id]?.[field.key] || "").join(" ");
  const count = text.trim() ? text.trim().split(/\s+/).length : 0;
  $("#word-count").textContent = `${count.toLocaleString()} ${count === 1 ? "word" : "words"}`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function renderProjectFields() {
  $("#paper-title").value = project.title;
  $("#topic").value = project.topic;
  $("#question").value = project.question;
}

function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
}

function collectManuscript() {
  return SECTION_GROUPS.flatMap((group) => group.sections).map((section) => ({
    ...section,
    text: project.sections[section.id]?.text || "",
  })).filter((section) => section.text.trim());
}

function downloadMarkdown() {
  const lines = [`# ${project.title.trim() || "Untitled manuscript"}`, ""];
  if (project.topic.trim()) lines.push(`**Topic:** ${project.topic.trim()}`, "");
  if (project.question.trim()) lines.push(`**Research question:** ${project.question.trim()}`, "");
  for (const section of collectManuscript()) lines.push(`## ${section.title}`, "", section.text.trim(), "");
  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${(project.title || "paper").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "paper"}.md`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function sectionText(sectionId) {
  return project.sections[sectionId]?.text || "";
}

function generationPrompt(section) {
  return [
    `MANUSCRIPT TITLE: ${project.title.trim() || "[not set]"}`,
    `TOPIC: ${project.topic.trim() || "[not set]"}`,
    `RESEARCH QUESTION: ${project.question.trim() || "[not set]"}`,
    "",
    "RESEARCHER-PROVIDED CONTEXT",
    `Background and hypotheses: ${sectionText("background").slice(0, 9000) || "[not provided]"}`,
    `Data and context: ${sectionText("data").slice(0, 7000) || "[not provided]"}`,
    `Methodology: ${sectionText("methodology").slice(0, 7000) || "[not provided]"}`,
    `Results: ${sectionText("results").slice(0, 9000) || "[not provided]"}`,
    `Robustness checks: ${sectionText("robustness").slice(0, 5000) || "[not provided]"}`,
    `Existing introduction: ${sectionText("introduction").slice(0, 5000) || "[not provided]"}`,
    `Verified references provided by researcher: ${sectionText("references").slice(0, 6000) || "[none provided]"}`,
    "",
    `TASK: Draft the "${section.title}" section.`,
    SECTION_GUIDANCE[section.id],
    "",
    `Current draft to revise (if any):\n${sectionText(section.id) || "[No existing draft]"}`,
    "",
    "Integrity rules: do not make up citations, statistics, sample sizes, coefficients, data sources, methods, or completed analyses. Use only facts in the context. Mark missing facts with [TO COMPLETE: ...]. Clearly say when you are proposing rather than describing completed work. Return only the section text, with suitable subheadings and no preamble.",
  ].join("\n");
}

async function generateSection() {
  if (!settings.key.trim()) {
    $("#settings-dialog").showModal();
    toast("Add an API key in AI settings to generate a draft.");
    return;
  }
  const button = $("#generate");
  const section = currentSection();
  const existing = sectionText(section.id);
  if (existing.trim() && !window.confirm("Replace the current section draft with an AI revision?")) return;
  button.disabled = true;
  button.innerHTML = '<span class="spark">✳</span> Drafting…';
  $("#save-status").textContent = "Generating draft…";
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: settings.provider,
        model: settings.model,
        key: settings.key,
        system: "You are a careful academic writing assistant. Preserve uncertainty. Do not invent facts or citations. Never present proposed work as completed work. Write clear, rigorous, publishable prose.",
        prompt: generationPrompt(section),
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.detail || "Generation failed.");
    project.sections[section.id].text = result.text;
    saveProject();
    renderSection();
    toast(`${section.title} draft generated.`);
  } catch (error) {
    $("#save-status").textContent = "Generation failed";
    toast(error.message || "Could not generate the section.");
  } finally {
    button.disabled = false;
    button.innerHTML = '<span class="spark">✳</span> Draft with AI';
    if ($("#save-status").textContent === "Generating draft…") $("#save-status").textContent = "Saved in this browser";
  }
}

function openSettings() {
  $("#provider").value = settings.provider;
  $("#model").value = settings.model || DEFAULT_MODELS[settings.provider];
  $("#api-key").value = settings.key;
  $("#settings-dialog").showModal();
}

function saveSettings() {
  settings = {
    provider: $("#provider").value,
    model: $("#model").value.trim() || DEFAULT_MODELS[$("#provider").value],
    key: $("#api-key").value.trim(),
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  $("#settings-dialog").close();
  toast("AI settings saved in this browser.");
}

function confirmAction(title, copy, actionLabel, action) {
  $("#confirm-title").textContent = title;
  $("#confirm-copy").textContent = copy;
  $("#confirm-action").textContent = actionLabel;
  const dialog = $("#confirm-dialog");
  dialog.showModal();
  dialog.addEventListener("close", function onClose() {
    dialog.removeEventListener("close", onClose);
    if (dialog.returnValue === "confirm") action();
  }, { once: true });
}

function startNewPaper() {
  project = projectDefaults();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  renderProjectFields();
  renderSection();
  toast("New manuscript started.");
}

function clearPaper() {
  project = projectDefaults();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  renderProjectFields();
  renderSection();
  toast("Manuscript cleared.");
}

function copyCurrentSection() {
  const section = currentSection();
  const text = section.fields.map((field) => project.sections[section.id]?.[field.key] || "").join("\n\n").trim();
  if (!text) {
    toast("This section is empty.");
    return;
  }
  navigator.clipboard.writeText(text).then(() => toast("Section copied.")).catch(() => toast("Clipboard access was denied."));
}

$("#paper-title").addEventListener("input", (event) => { project.title = event.target.value; saveProject(); });
$("#topic").addEventListener("input", (event) => { project.topic = event.target.value; saveProject(); });
$("#question").addEventListener("input", (event) => { project.question = event.target.value; saveProject(); });
$("#generate").addEventListener("click", generateSection);
$("#settings-open").addEventListener("click", openSettings);
$("#settings-save").addEventListener("click", saveSettings);
$("#provider").addEventListener("change", (event) => {
  if (!$("#model").value.trim() || Object.values(DEFAULT_MODELS).includes($("#model").value.trim())) {
    $("#model").value = DEFAULT_MODELS[event.target.value];
  }
});
$("#forget-key").addEventListener("click", () => {
  $("#api-key").value = "";
  settings.key = "";
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  toast("Saved API key forgotten.");
});
$("#new-paper").addEventListener("click", () => confirmAction("Start a new manuscript?", "The current manuscript is saved in this browser, but starting a new one replaces it here. Export it first if you need a separate copy.", "Start new", startNewPaper));
$("#clear-paper").addEventListener("click", () => confirmAction("Clear this manuscript?", "This permanently clears the manuscript saved in this browser. Export a copy first if you want to keep it.", "Clear manuscript", clearPaper));
$("#export").addEventListener("click", downloadMarkdown);
$("#copy-section").addEventListener("click", copyCurrentSection);

renderProjectFields();
renderSection();