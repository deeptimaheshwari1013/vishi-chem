import type {
  ServerQuestionRecord,
  TaxonomyExam,
  TaxonomySubject,
} from "@/lib/domain/question-bank-types";

/**
 * Pure Chemistry Taxonomy & Curated Conceptual Seed Fixtures.
 *
 * ZERO Physics, Mathematics, or Biology subjects.
 * ZERO fabricated PYQs: every curated entry is explicitly tagged
 * `isAuthenticPyq: false`, `examYear: null`, `licenseStatus: "ORIGINAL"`.
 */

export const SANDBOX_EXAMS: Omit<
  TaxonomyExam,
  "questionCount" | "authenticPyqCount"
>[] = [
  {
    slug: "neet-ug",
    name: "NEET UG Chemistry",
    shortName: "NEET UG",
    category: "MEDICAL",
    description:
      "NCERT-aligned conceptual and rapid-calculation Chemistry across Physical, Organic, and Inorganic branches.",
    subjectSlugs: ["physical-chemistry", "organic-chemistry", "inorganic-chemistry"],
  },
  {
    slug: "jee-main",
    name: "JEE Main Chemistry",
    shortName: "JEE Main",
    category: "ENGINEERING",
    description:
      "Precision numericals, equilibrium, kinetics, periodic trends, and named organic reactions.",
    subjectSlugs: ["physical-chemistry", "organic-chemistry", "inorganic-chemistry"],
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced Chemistry",
    shortName: "JEE Adv",
    category: "ENGINEERING",
    description:
      "Multi-concept Physical, Inorganic, and Organic problems trained with progressive hints and step-by-step derivations.",
    subjectSlugs: ["physical-chemistry", "organic-chemistry", "inorganic-chemistry"],
  },
  {
    slug: "nsec",
    name: "National Standard Examination in Chemistry",
    shortName: "NSEC",
    category: "OLYMPIAD",
    description:
      "National Olympiad-level Chemistry emphasizing physical intuition, spectroscopy, thermodynamics, and mechanisms.",
    subjectSlugs: ["physical-chemistry", "organic-chemistry", "inorganic-chemistry"],
  },
  {
    slug: "ioqc",
    name: "Indian Olympiad Qualifier in Chemistry",
    shortName: "IOQC",
    category: "OLYMPIAD",
    description:
      "Extended analytical and subjective Chemistry Olympiad problems with structured self-assessment rubrics.",
    subjectSlugs: ["physical-chemistry", "organic-chemistry", "inorganic-chemistry"],
  },
];

export const SANDBOX_SUBJECTS: TaxonomySubject[] = [
  {
    slug: "physical-chemistry",
    name: "Physical Chemistry",
    chapters: [
      {
        slug: "mole-concept-stoichiometry",
        name: "Mole Concept & Stoichiometry",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "molarity-solutions", name: "Molarity & Dilution" },
          { slug: "ideal-gas-law", name: "Ideal Gas Law" },
        ],
      },
      {
        slug: "atomic-structure",
        name: "Atomic Structure",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "bohr-model", name: "Bohr Model & Energy Levels" },
          { slug: "de-broglie", name: "de Broglie Wavelength" },
        ],
      },
      {
        slug: "chemical-thermodynamics",
        name: "Chemical Thermodynamics",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "gibbs-energy", name: "Gibbs Energy & Spontaneity" },
          { slug: "entropy-mixing", name: "Entropy of Mixing" },
        ],
      },
      {
        slug: "chemical-equilibrium",
        name: "Chemical & Ionic Equilibrium",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "ph-acids-bases", name: "pH & Buffers" },
          { slug: "le-chatelier", name: "Le Chatelier's Principle" },
          { slug: "gibbs-equilibrium-k", name: "Gibbs Energy & K" },
        ],
      },
      {
        slug: "chemical-kinetics",
        name: "Chemical Kinetics",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "first-order-kinetics", name: "First-Order Reactions & Half-Life" },
          { slug: "arrhenius-equation", name: "Arrhenius Equation" },
        ],
      },
      {
        slug: "electrochemistry",
        name: "Electrochemistry",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "nernst-equation", name: "Nernst Equation" },
          { slug: "faraday-electrolysis", name: "Faraday's Laws" },
        ],
      },
      {
        slug: "solutions-colligative",
        name: "Solutions & Colligative Properties",
        subjectSlug: "physical-chemistry",
        topics: [
          { slug: "osmotic-pressure", name: "Osmotic Pressure" },
          { slug: "freezing-point-depression", name: "Freezing Point Depression" },
        ],
      },
    ],
  },
  {
    slug: "inorganic-chemistry",
    name: "Inorganic Chemistry",
    chapters: [
      {
        slug: "chemical-bonding",
        name: "Chemical Bonding & MOT",
        subjectSlug: "inorganic-chemistry",
        topics: [
          { slug: "bond-order-mot", name: "Molecular Orbital Theory & Bond Order" },
          { slug: "vsepr-hybridization", name: "VSEPR & Hybridization" },
        ],
      },
      {
        slug: "coordination-compounds",
        name: "Coordination Compounds",
        subjectSlug: "inorganic-chemistry",
        topics: [
          { slug: "crystal-field-theory", name: "Crystal Field Theory & CFSE" },
          { slug: "magnetic-moment", name: "Spin-Only Magnetic Moment" },
        ],
      },
      {
        slug: "periodic-properties",
        name: "Periodic Classification & Trends",
        subjectSlug: "inorganic-chemistry",
        topics: [
          { slug: "effective-nuclear-charge", name: "Ionization Energy & Trends" },
        ],
      },
    ],
  },
  {
    slug: "organic-chemistry",
    name: "Organic Chemistry",
    chapters: [
      {
        slug: "goc-isomerism",
        name: "General Organic Chemistry & Isomerism",
        subjectSlug: "organic-chemistry",
        topics: [
          { slug: "degree-of-unsaturation", name: "Degree of Unsaturation (DBE)" },
          { slug: "aromaticity-huckel", name: "Aromaticity & Hückel's Rule" },
        ],
      },
      {
        slug: "reaction-mechanisms",
        name: "Reaction Mechanisms & Stereochemistry",
        subjectSlug: "organic-chemistry",
        topics: [
          { slug: "sn1-sn2", name: "SN1 vs SN2 Substitution" },
          { slug: "acid-base-strength", name: "Organic Acid–Base Strength" },
        ],
      },
    ],
  },
];

const CURATED_SOURCE = "VISHWANATH-CHEMISTRY Curated Concept Problem (Original — Not a PYQ)";

export const SANDBOX_QUESTIONS: ServerQuestionRecord[] = [
  {
    id: "chem-curated-01",
    publicCode: "VC-CUR-EQ-01",
    title: "Equilibrium Shift & van 't Hoff Equation",
    examSlug: "nsec",
    examShortName: "NSEC",
    subjectSlug: "physical-chemistry",
    subjectName: "Physical Chemistry",
    chapterSlug: "chemical-equilibrium",
    chapterName: "Chemical & Ionic Equilibrium",
    topics: [
      { slug: "le-chatelier", name: "Le Chatelier's Principle" },
      { slug: "gibbs-equilibrium-k", name: "Gibbs Energy & K" },
    ],
    examYear: null,
    paperLabel: "Curated Concept",
    questionType: "ASSERTION_REASON",
    difficulty: "OLYMPIAD",
    promptMarkdown:
      "Consider the gas-phase equilibrium $\\ce{N2O4(g) <=> 2NO2(g)}$ with $\\Delta H^\\circ > 0$. Read the Assertion and Reason carefully and select the correct option.",
    options: {
      kind: "ASSERTION_REASON",
      assertionMarkdown:
        "Increasing temperature at constant pressure increases the equilibrium constant $K_p$ and favors formation of $\\ce{NO2(g)}$.",
      reasonMarkdown:
        "For an endothermic reaction, $\\frac{d(\\ln K_p)}{dT} = \\frac{\\Delta H^\\circ}{RT^2} > 0$, so $K_p$ rises with temperature.",
      choices: [
        { id: "A", label: "A", contentMarkdown: "Both Assertion and Reason are true, and Reason correctly explains Assertion." },
        { id: "B", label: "B", contentMarkdown: "Both Assertion and Reason are true, but Reason does not explain Assertion." },
        { id: "C", label: "C", contentMarkdown: "Assertion is true, but Reason is false." },
        { id: "D", label: "D", contentMarkdown: "Assertion is false, but Reason is true." },
      ],
    },
    answerKey: { kind: "ASSERTION_REASON", correctOptionId: "A" },
    scoringConfig: {
      correctMarks: 3,
      incorrectMarks: -1,
      unattemptedMarks: 0,
      partialCreditMode: "none",
    },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: CURATED_SOURCE,
    sourceReference: "Curated Chemistry Seed #01",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original conceptual problem for VISHWANATH-CHEMISTRY.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Connect thermodynamics to K",
        contentMarkdown:
          "Relate $\\ln K_p$ to $\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ$ and differentiate with respect to temperature.",
        hintKind: "PRINCIPLE",
      },
      {
        level: 2,
        title: "Check the sign of ΔH°",
        contentMarkdown:
          "For an endothermic process ($\\Delta H^\\circ > 0$), does $\\ln K_p$ increase or decrease as $T$ rises?",
        hintKind: "APPROACH",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Apply the van 't Hoff equation",
        narrationMarkdown:
          "Differentiating $\\ln K_p = -\\Delta H^\\circ/(RT) + \\Delta S^\\circ/R$ gives the temperature dependence of $K_p$.",
        equationLatex: "\\frac{d(\\ln K_p)}{dT} = \\frac{\\Delta H^\\circ}{RT^2} > 0",
        visualPayload: {
          type: "chem_equation",
          equationMhchem: "\\ce{N2O4(g) <=> 2NO2(g)}",
          conditions: "ΔH° > 0 (endothermic dissociation)",
          mechanismNotes: ["Higher T raises Kp", "Equilibrium shifts toward NO₂(g)"],
        },
        isFinalAnswer: true,
        durationMs: 2800,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "chem-curated-02",
    publicCode: "VC-CUR-TH-01",
    title: "Entropy Change in Isothermal Ideal Gas Mixing",
    examSlug: "ioqc",
    examShortName: "IOQC",
    subjectSlug: "physical-chemistry",
    subjectName: "Physical Chemistry",
    chapterSlug: "chemical-thermodynamics",
    chapterName: "Chemical Thermodynamics",
    topics: [{ slug: "entropy-mixing", name: "Entropy of Mixing" }],
    examYear: null,
    paperLabel: "Curated Olympiad",
    questionType: "SUBJECTIVE",
    difficulty: "OLYMPIAD",
    promptMarkdown:
      "Two insulated chambers of equal volume $V$ contain $n$ moles each of distinct ideal gases $A$ and $B$ at the same temperature $T$. The partition is removed and the gases mix completely.\n\n1. Derive an expression for the entropy change of mixing $\\Delta S_{\\text{mix}}$.\n2. Explain why $\\Delta S_{\\text{mix}} = 0$ if both chambers originally contained the **same** gas at the same $T$ and $P$.",
    options: {
      kind: "SUBJECTIVE",
      maxMarks: 8,
      answerGuidelines:
        "Show each gas's reversible isothermal expansion independently, then discuss indistinguishability.",
    },
    answerKey: {
      kind: "SUBJECTIVE",
      checkpoints: [
        { id: "c1", description: "Treat each gas as expanding independently from V to 2V at constant T.", marks: 3 },
        { id: "c2", description: "Derive ΔS_mix = 2nR ln 2 using mole fractions x_A = x_B = 1/2.", marks: 3 },
        { id: "c3", description: "Explain indistinguishability (Gibbs paradox) for identical gases.", marks: 2 },
      ],
    },
    scoringConfig: { correctMarks: 8, incorrectMarks: 0, unattemptedMarks: 0, partialCreditMode: "none" },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: CURATED_SOURCE,
    sourceReference: "Curated Chemistry Seed #02",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original Olympiad-style subjective Chemistry problem.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Non-interacting ideal gases",
        contentMarkdown:
          "Since ideal gases do not interact, each gas behaves as if expanding into total volume $2V$ at constant $T$.",
        hintKind: "PRINCIPLE",
      },
      {
        level: 2,
        title: "Entropy is a state function",
        contentMarkdown:
          "Compute $\\Delta S_i = nR\\ln(V_f/V_i)$ for each gas, then sum for $A$ and $B$.",
        hintKind: "APPROACH",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Independent isothermal expansion of each gas",
        narrationMarkdown:
          "Each gas expands from $V$ to $2V$ at constant $T$, giving $\\Delta S_A = \\Delta S_B = nR\\ln 2$.",
        equationLatex: "\\Delta S_{\\text{mix}} = 2nR\\ln 2 = -n_{\\text{tot}}R(x_A\\ln x_A + x_B\\ln x_B)",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: false,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
      {
        stepOrder: 2,
        title: "Identical gas case (Gibbs paradox)",
        narrationMarkdown:
          "When both chambers hold identical molecules at identical $T$ and $P$, removing the barrier causes no distinguishable macroscopic or quantum state change, so $\\Delta S_{\\text{mix}} = 0$.",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "chem-curated-03",
    publicCode: "VC-CUR-ORG-01",
    title: "SN1 vs SN2 Reactivity & Stereochemistry",
    examSlug: "jee-advanced",
    examShortName: "JEE Adv",
    subjectSlug: "organic-chemistry",
    subjectName: "Organic Chemistry",
    chapterSlug: "reaction-mechanisms",
    chapterName: "Reaction Mechanisms & Stereochemistry",
    topics: [{ slug: "sn1-sn2", name: "SN1 vs SN2 Substitution" }],
    examYear: null,
    paperLabel: "Curated Multi-Select",
    questionType: "MCQ_MULTI",
    difficulty: "HARD",
    promptMarkdown:
      "Which of the following statements regarding nucleophilic substitution reactions ($\\text{S}_\\text{N}1$ and $\\text{S}_\\text{N}2$) of alkyl halides are **correct**?",
    options: {
      kind: "MCQ_MULTI",
      choices: [
        { id: "A", label: "A", contentMarkdown: "Polar aprotic solvents (e.g. DMSO, acetone) accelerate $\\text{S}_\\text{N}2$ reactions by leaving the nucleophile poorly solvated." },
        { id: "B", label: "B", contentMarkdown: "Complete inversion of configuration (Walden inversion) is the hallmark of an $\\text{S}_\\text{N}2$ mechanism at a chiral center." },
        { id: "C", label: "C", contentMarkdown: "Carbocation rearrangement can occur during an $\\text{S}_\\text{N}2$ reaction." },
        { id: "D", label: "D", contentMarkdown: "$\text{S}_\\text{N}1$ rate depends solely on the concentration of the alkyl halide: $\\text{Rate} = k[\\text{R-X}]$." },
      ],
    },
    answerKey: { kind: "MCQ_MULTI", correctOptionIds: ["A", "B", "D"] },
    scoringConfig: {
      correctMarks: 4,
      incorrectMarks: -2,
      unattemptedMarks: 0,
      partialCreditMode: "jee_adv_multi",
    },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: CURATED_SOURCE,
    sourceReference: "Curated Chemistry Seed #03",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original multi-select Organic Chemistry concept check.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Compare intermediates",
        contentMarkdown:
          "Ask which mechanism is concerted (single transition state) and which forms a planar carbocation intermediate.",
        hintKind: "CONCEPT",
      },
      {
        level: 2,
        title: "Check solvent solvation",
        contentMarkdown:
          "Polar aprotic solvents solvate cations strongly without hydrogen-bonding to anionic nucleophiles.",
        hintKind: "PRINCIPLE",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Evaluate each mechanistic claim",
        narrationMarkdown:
          "$\text{S}_\\text{N}2$ is a single-step backside attack giving inversion (B), favored by polar aprotic solvents (A), with NO carbocation intermediate (so C is false). $\\text{S}_\\text{N}1$ is unimolecular in the rate-determining ionization step (D).",
        equationLatex: "\\text{Rate}_{\\text{S}_\\text{N}1} = k[\\text{R-X}],\\qquad \\text{Rate}_{\\text{S}_\\text{N}2} = k[\\text{R-X}][\\text{Nu}^-]",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2800,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "chem-curated-04",
    publicCode: "VC-CUR-INORG-01",
    title: "Molecular Orbital Theory & Magnetic Behavior",
    examSlug: "neet-ug",
    examShortName: "NEET UG",
    subjectSlug: "inorganic-chemistry",
    subjectName: "Inorganic Chemistry",
    chapterSlug: "chemical-bonding",
    chapterName: "Chemical Bonding & MOT",
    topics: [{ slug: "bond-order-mot", name: "Molecular Orbital Theory & Bond Order" }],
    examYear: null,
    paperLabel: "Curated Match",
    questionType: "MATCH_FOLLOWING",
    difficulty: "MEDIUM",
    promptMarkdown:
      "Match each diatomic species in **List I** with its correct bond order and magnetic nature from **List II** (per Molecular Orbital Theory).",
    options: {
      kind: "MATCH_FOLLOWING",
      columnALabel: "List I (Species)",
      columnBLabel: "List II (Bond Order & Magnetism)",
      columnA: [
        { id: "A", label: "A", contentMarkdown: "O₂" },
        { id: "B", label: "B", contentMarkdown: "N₂" },
        { id: "C", label: "C", contentMarkdown: "O₂⁺" },
      ],
      columnB: [
        { id: "P", label: "P", contentMarkdown: "BO = 3.0, Diamagnetic" },
        { id: "Q", label: "Q", contentMarkdown: "BO = 2.0, Paramagnetic (2 unpaired e⁻)" },
        { id: "R", label: "R", contentMarkdown: "BO = 2.5, Paramagnetic (1 unpaired e⁻)" },
      ],
      allowManyToOne: false,
    },
    answerKey: {
      kind: "MATCH_FOLLOWING",
      pairs: { A: ["Q"], B: ["P"], C: ["R"] },
    },
    scoringConfig: { correctMarks: 4, incorrectMarks: -1, unattemptedMarks: 0, partialCreditMode: "none" },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: CURATED_SOURCE,
    sourceReference: "Curated Chemistry Seed #04",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original Inorganic Chemistry MOT matching check.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Count total electrons",
        contentMarkdown:
          "Use $\\text{BO} = \\frac{N_b - N_a}{2}$ for 14-electron ($\\ce{N2}$), 15-electron ($\\ce{O2+}$), and 16-electron ($\\ce{O2}$) systems.",
        hintKind: "PRINCIPLE",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Assign bond orders and unpaired electrons",
        narrationMarkdown:
          "$\\ce{N2}$ (14 e⁻) has all paired electrons with BO = 3.0 (B–P). $\\ce{O2}$ (16 e⁻) has two unpaired electrons in degenerate $\\pi^*2p$ orbitals with BO = 2.0 (A–Q). Removing one antibonding electron yields $\\ce{O2+}$ with BO = 2.5 and 1 unpaired electron (C–R).",
        equationLatex: "\\text{BO} = \\frac{N_b - N_a}{2}",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "chem-curated-05",
    publicCode: "VC-CUR-ORG-02",
    title: "Aromaticity & Hückel's (4n + 2)π Rule",
    examSlug: "jee-main",
    examShortName: "JEE Main",
    subjectSlug: "organic-chemistry",
    subjectName: "Organic Chemistry",
    chapterSlug: "goc-isomerism",
    chapterName: "General Organic Chemistry & Isomerism",
    topics: [{ slug: "aromaticity-huckel", name: "Aromaticity & Hückel's Rule" }],
    examYear: null,
    paperLabel: "Curated Concept",
    questionType: "MCQ_SINGLE",
    difficulty: "EASY",
    promptMarkdown:
      "Which of the following planar, cyclic, fully conjugated ions is **aromatic** according to Hückel's rule?",
    options: {
      kind: "MCQ_SINGLE",
      choices: [
        { id: "A", label: "A", contentMarkdown: "Cyclopropenyl anion ($\\ce{C3H3-}$)" },
        { id: "B", label: "B", contentMarkdown: "Cyclopentadienyl anion ($\\ce{C5H5-}$)" },
        { id: "C", label: "C", contentMarkdown: "Cyclopentadienyl cation ($\\ce{C5H5+}$)" },
        { id: "D", label: "D", contentMarkdown: "Cyclobutadiene ($\\ce{C4H4}$)" },
      ],
    },
    answerKey: { kind: "MCQ_SINGLE", correctOptionId: "B" },
    scoringConfig: { correctMarks: 4, incorrectMarks: -1, unattemptedMarks: 0, partialCreditMode: "none" },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: CURATED_SOURCE,
    sourceReference: "Curated Chemistry Seed #05",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original Organic Chemistry aromaticity check.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Count π electrons",
        contentMarkdown:
          "Hückel aromaticity requires $4n + 2$ delocalized $\\pi$ electrons (2, 6, 10, ...).",
        hintKind: "CONCEPT",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Apply Hückel's count",
        narrationMarkdown:
          "Cyclopentadienyl anion ($\\ce{C5H5-}$) has 2 double bonds (4π) + 1 lone pair (2π) = 6π electrons ($n = 1$), making it planar, cyclic, fully conjugated, and aromatic.",
        equationLatex: "4n + 2 = 6 \\implies n = 1\\;(\\text{aromatic})",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2400,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
];
