import type {
  ServerQuestionRecord,
  TaxonomyExam,
  TaxonomySubject,
} from "@/lib/domain/question-bank-types";

/**
 * SERVER-ONLY Sandbox / Illustrative Concept Dataset.
 *
 * IMPORTANT:
 * - Zero fabricated PYQs: every item below has `isAuthenticPyq: false`,
 *   `examYear: null`, and explicit `licenseStatus: "ORIGINAL"` labelling.
 * - Used ONLY when PostgreSQL `DATABASE_URL` is not configured, so the UI,
 *   filters, math rendering, and (upcoming) 3-stage workspace can be explored
 *   honestly before authentic PYQs are imported through the Admin CMS.
 */

export const SANDBOX_EXAMS: Omit<
  TaxonomyExam,
  "questionCount" | "authenticPyqCount"
>[] = [
  {
    slug: "jee-main",
    name: "JEE Main",
    shortName: "JEE Main",
    category: "ENGINEERING",
    description:
      "Authentic previous-year questions focused on speed, conceptual clarity, and numerical precision.",
    subjectSlugs: ["physics", "chemistry", "mathematics"],
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced",
    shortName: "JEE Adv",
    category: "ENGINEERING",
    description:
      "Multi-concept and higher-order problems trained through progressive hints and animated derivations.",
    subjectSlugs: ["physics", "chemistry", "mathematics"],
  },
  {
    slug: "neet-ug",
    name: "NEET UG",
    shortName: "NEET UG",
    category: "MEDICAL",
    description:
      "Concept-driven practice across Physics, Chemistry, and Biology with visual process walkthroughs.",
    subjectSlugs: ["physics", "chemistry", "biology"],
  },
  {
    slug: "nsec",
    name: "National Standard Examination in Chemistry",
    shortName: "NSEC",
    category: "OLYMPIAD",
    description:
      "Olympiad-level Chemistry problems emphasizing physical intuition, mechanisms, and analytical rigor.",
    subjectSlugs: ["chemistry"],
  },
  {
    slug: "ioqc",
    name: "Indian Olympiad Qualifier in Chemistry",
    shortName: "IOQC",
    category: "OLYMPIAD",
    description:
      "Extended subjective and multi-stage Olympiad problems with structured self-assessment rubrics.",
    subjectSlugs: ["chemistry"],
  },
];

export const SANDBOX_SUBJECTS: TaxonomySubject[] = [
  {
    slug: "physics",
    name: "Physics",
    chapters: [
      {
        slug: "mechanics-energy",
        name: "Work, Energy & Power",
        subjectSlug: "physics",
        topics: [
          { slug: "conservation-of-energy", name: "Conservation of Energy" },
          { slug: "work-energy-theorem", name: "Work–Energy Theorem" },
        ],
      },
      {
        slug: "electrostatics",
        name: "Electrostatics",
        subjectSlug: "physics",
        topics: [
          { slug: "gauss-law", name: "Gauss's Law" },
          { slug: "electric-potential", name: "Electric Potential" },
        ],
      },
      {
        slug: "ray-optics",
        name: "Ray Optics",
        subjectSlug: "physics",
        topics: [{ slug: "thin-lenses", name: "Thin Lenses" }],
      },
    ],
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    chapters: [
      {
        slug: "chemical-equilibrium",
        name: "Chemical Equilibrium",
        subjectSlug: "chemistry",
        topics: [
          { slug: "le-chatelier", name: "Le Chatelier's Principle" },
          { slug: "gibbs-energy-equilibrium", name: "Gibbs Energy & K" },
        ],
      },
      {
        slug: "thermodynamics-chem",
        name: "Chemical Thermodynamics",
        subjectSlug: "chemistry",
        topics: [
          { slug: "entropy-spontaneity", name: "Entropy & Spontaneity" },
        ],
      },
      {
        slug: "coordination-compounds",
        name: "Coordination Compounds",
        subjectSlug: "chemistry",
        topics: [
          { slug: "crystal-field-theory", name: "Crystal Field Theory" },
        ],
      },
    ],
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    chapters: [
      {
        slug: "definite-integration",
        name: "Definite Integration",
        subjectSlug: "mathematics",
        topics: [
          { slug: "king-property", name: "Symmetry Properties" },
          { slug: "area-under-curve", name: "Area Under Curve" },
        ],
      },
      {
        slug: "matrices-determinants",
        name: "Matrices & Determinants",
        subjectSlug: "mathematics",
        topics: [{ slug: "eigen-traces", name: "Trace & Determinant" }],
      },
    ],
  },
  {
    slug: "biology",
    name: "Biology",
    chapters: [
      {
        slug: "cellular-respiration",
        name: "Respiration in Plants",
        subjectSlug: "biology",
        topics: [
          { slug: "glycolysis-krebs", name: "Glycolysis & Krebs Cycle" },
          { slug: "oxidative-phosphorylation", name: "Electron Transport Chain" },
        ],
      },
      {
        slug: "molecular-genetics",
        name: "Molecular Basis of Inheritance",
        subjectSlug: "biology",
        topics: [{ slug: "dna-replication", name: "DNA Replication" }],
      },
    ],
  },
];

const DEMO_SOURCE = "Sandbox Concept Problem (Original — Not a PYQ)";

export const SANDBOX_QUESTIONS: ServerQuestionRecord[] = [
  {
    id: "sandbox-phy-01",
    publicCode: "DEMO-JEEM-PHY-01",
    title: "Speed at the Bottom of a Smooth Track",
    examSlug: "jee-main",
    examShortName: "JEE Main",
    subjectSlug: "physics",
    subjectName: "Physics",
    chapterSlug: "mechanics-energy",
    chapterName: "Work, Energy & Power",
    topics: [{ slug: "conservation-of-energy", name: "Conservation of Energy" }],
    examYear: null,
    paperLabel: "Concept Demo",
    questionType: "MCQ_SINGLE",
    difficulty: "EASY",
    promptMarkdown:
      "A small block of mass $m$ is released from rest at the top of a smooth curved track of vertical height $h = 0.8\\text{ m}$. Taking $g = 10\\text{ m/s}^2$, find its speed when it reaches the lowest point.",
    options: {
      kind: "MCQ_SINGLE",
      choices: [
        { id: "A", label: "A", contentMarkdown: "$2\\text{ m/s}$" },
        { id: "B", label: "B", contentMarkdown: "$4\\text{ m/s}$" },
        { id: "C", label: "C", contentMarkdown: "$4\\sqrt{2}\\text{ m/s}$" },
        { id: "D", label: "D", contentMarkdown: "$8\\text{ m/s}$" },
      ],
    },
    answerKey: { kind: "MCQ_SINGLE", correctOptionId: "B" },
    scoringConfig: {
      correctMarks: 4,
      incorrectMarks: -1,
      unattemptedMarks: 0,
      partialCreditMode: "none",
    },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: DEMO_SOURCE,
    sourceReference: "Internal sandbox fixture",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original illustrative problem for testing the learning workspace.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Check non-conservative forces",
        contentMarkdown:
          "Since the track is smooth, check whether friction or any other dissipative force performs work.",
        hintKind: "CONCEPT",
      },
      {
        level: 2,
        title: "Work done by normal reaction",
        contentMarkdown:
          "The normal force $\\vec{N}$ is always perpendicular to the instantaneous velocity $\\vec{v}$, so $W_N = 0$.",
        hintKind: "PRINCIPLE",
      },
      {
        level: 3,
        title: "Energy balance",
        contentMarkdown:
          "Set total mechanical energy at the top ($mgh$) equal to total energy at the bottom ($\\frac{1}{2}mv^2$).",
        hintKind: "APPROACH",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Identify forces doing work",
        narrationMarkdown:
          "Choose the lowest horizontal level as zero potential energy ($y = 0$). Normal reaction stays perpendicular to displacement, so only gravity performs work.",
        equationLatex: "W_N = \\int \\vec{N}\\cdot d\\vec{s} = 0",
        transitionNote: "Hence mechanical energy $E = K + U$ is conserved.",
        visualPayload: {
          type: "svg_scene",
          viewBox: [0, 0, 260, 155],
          activeLayers: ["track", "block-top", "height-guide"],
          primitives: [
            { shape: "path", layer: "track", d: "M 38 38 C 52 98, 92 125, 170 125", fill: "none", stroke: "var(--accent)", strokeWidth: 3 },
            { shape: "rect", layer: "block-top", x: 33, y: 24, width: 16, height: 16, rx: 3, fill: "var(--accent)", stroke: "none", strokeWidth: 1 },
            { shape: "line", layer: "height-guide", x1: 24, y1: 38, x2: 24, y2: 125, stroke: "var(--hint)", strokeWidth: 1.5, dashed: false, markerEnd: "none" },
            { shape: "label", layer: "height-guide", x: 14, y: 84, text: "h", color: "var(--hint)", anchor: "middle" },
          ],
          caption: "Frictionless track with reference height y = 0.",
        },
        isFinalAnswer: false,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
      {
        stepOrder: 2,
        title: "Apply conservation of mechanical energy",
        narrationMarkdown:
          "Starting from rest at height $h$, all potential energy converts into kinetic energy at the bottom.",
        equationLatex: "mgh = \\frac{1}{2}mv^2 \\implies v = \\sqrt{2gh}",
        transitionNote: "Mass $m$ cancels out completely.",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: false,
        durationMs: 2400,
        sourceKind: "VERIFIED_AUTHOR",
      },
      {
        stepOrder: 3,
        title: "Substitute numerical values",
        narrationMarkdown: "Plug in $g = 10\\text{ m/s}^2$ and $h = 0.8\\text{ m}$.",
        equationLatex: "v = \\sqrt{2(10)(0.8)} = \\sqrt{16} = 4\\text{ m/s}",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2400,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "sandbox-phy-02",
    publicCode: "DEMO-JEEA-PHY-01",
    title: "Gauss's Law & Uniformly Charged Sphere",
    examSlug: "jee-advanced",
    examShortName: "JEE Adv",
    subjectSlug: "physics",
    subjectName: "Physics",
    chapterSlug: "electrostatics",
    chapterName: "Electrostatics",
    topics: [
      { slug: "gauss-law", name: "Gauss's Law" },
      { slug: "electric-potential", name: "Electric Potential" },
    ],
    examYear: null,
    paperLabel: "Concept Demo",
    questionType: "MCQ_MULTI",
    difficulty: "HARD",
    promptMarkdown:
      "A solid insulating sphere of radius $R$ carries a uniform volume charge density $\\rho$. Which of the following statements about the electric field magnitude $E(r)$ and potential $V(r)$ (with $V(\\infty)=0$) are **correct**?",
    options: {
      kind: "MCQ_MULTI",
      choices: [
        {
          id: "A",
          label: "A",
          contentMarkdown: "For $r < R$, $E(r)$ increases linearly with $r$.",
        },
        {
          id: "B",
          label: "B",
          contentMarkdown: "At the center ($r = 0$), both $E = 0$ and $V = 0$.",
        },
        {
          id: "C",
          label: "C",
          contentMarkdown: "For $r > R$, $E(r)$ behaves like a point charge located at the center.",
        },
        {
          id: "D",
          label: "D",
          contentMarkdown: "The potential at the center is $\\frac{3}{2}$ times the potential at the surface.",
        },
      ],
    },
    answerKey: { kind: "MCQ_MULTI", correctOptionIds: ["A", "C", "D"] },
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
    sourceName: DEMO_SOURCE,
    sourceReference: "Internal sandbox fixture",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original multi-select concept check.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Use spherical symmetry",
        contentMarkdown:
          "Apply Gauss's law over a concentric spherical surface of radius $r$ for both $r < R$ and $r > R$.",
        hintKind: "CONCEPT",
      },
      {
        level: 2,
        title: "Recall potential is a line integral of E",
        contentMarkdown:
          "Zero electric field at a point does not imply zero potential — integrate $E(r)$ from $\\infty$ to $0$.",
        hintKind: "COMMON_PITFALL",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Electric field inside and outside",
        narrationMarkdown:
          "By Gauss's law, the enclosed charge scales as $r^3$ inside and remains fixed at $Q$ outside.",
        equationLatex:
          "E(r) = \\begin{cases} \\dfrac{\\rho r}{3\\varepsilon_0} = \\dfrac{kQr}{R^3}, & r < R \\\\[8pt] \\dfrac{kQ}{r^2}, & r \\ge R \\end{cases}",
        visualPayload: {
          type: "plot_2d",
          xDomain: [0, 3],
          yDomain: [0, 1.3],
          xLabel: "r / R",
          yLabel: "E / E_surface",
          series: [
            {
              id: "inside",
              label: "Inside (linear)",
              points: [
                [0, 0],
                [1, 1],
              ],
              color: "var(--accent)",
              dashed: false,
              revealInStep: true,
            },
            {
              id: "outside",
              label: "Outside (1/r²)",
              points: [
                [1, 1],
                [1.4, 0.51],
                [2, 0.25],
                [2.8, 0.13],
              ],
              color: "var(--hint)",
              dashed: false,
              revealInStep: true,
            },
          ],
          markers: [{ x: 1, y: 1, label: "r = R" }],
        },
        isFinalAnswer: false,
        durationMs: 2800,
        sourceKind: "VERIFIED_AUTHOR",
      },
      {
        stepOrder: 2,
        title: "Compute potential at the center",
        narrationMarkdown:
          "Integrate $-E\\,dr$ from the surface $R$ to the center $0$ and add the surface potential $V(R) = kQ/R$.",
        equationLatex:
          "V(0) = \\frac{kQ}{R} + \\int_0^R \\frac{kQr}{R^3}\\,dr = \\frac{kQ}{R} + \\frac{kQ}{2R} = \\frac{3}{2}V(R)",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2800,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "sandbox-math-01",
    publicCode: "DEMO-JEEM-MATH-01",
    title: "Symmetry Evaluation of a Definite Integral",
    examSlug: "jee-main",
    examShortName: "JEE Main",
    subjectSlug: "mathematics",
    subjectName: "Mathematics",
    chapterSlug: "definite-integration",
    chapterName: "Definite Integration",
    topics: [{ slug: "king-property", name: "Symmetry Properties" }],
    examYear: null,
    paperLabel: "Concept Demo",
    questionType: "NUMERICAL",
    difficulty: "MEDIUM",
    promptMarkdown:
      "Evaluate the definite integral $I = \\dfrac{4}{\\pi}\\displaystyle\\int_{0}^{\\pi/2} \\frac{\\sin^5 x}{\\sin^5 x + \\cos^5 x}\\,dx$. Enter your numerical answer.",
    options: {
      kind: "NUMERICAL",
      decimalPlaces: 2,
      inputHint: "Enter an integer or decimal (e.g., 1)",
    },
    answerKey: {
      kind: "NUMERICAL",
      value: 1,
      absTolerance: 0.01,
      relTolerance: 0,
    },
    scoringConfig: {
      correctMarks: 4,
      incorrectMarks: -1,
      unattemptedMarks: 0,
      partialCreditMode: "none",
    },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: DEMO_SOURCE,
    sourceReference: "Internal sandbox fixture",
    licenseStatus: "ORIGINAL",
    attributionNote: "Classic symmetry property demonstration.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Avoid expanding powers of sin x",
        contentMarkdown:
          "Look at the symmetry between the numerator and denominator under $x \\mapsto \\frac{\\pi}{2} - x$.",
        hintKind: "CONCEPT",
      },
      {
        level: 2,
        title: "Add the original and transformed integrals",
        contentMarkdown:
          "Let $J = \\int_0^{\\pi/2} f(x)\\,dx$. Compute $2J = \\int_0^{\\pi/2} [f(x) + f(\\pi/2 - x)]\\,dx$.",
        hintKind: "APPROACH",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Apply the symmetry substitution",
        narrationMarkdown:
          "Let $J = \\int_0^{\\pi/2} \\frac{\\sin^5 x}{\\sin^5 x + \\cos^5 x}\\,dx$. Replace $x$ with $\\frac{\\pi}{2} - x$.",
        equationLatex: "J = \\int_{0}^{\\pi/2} \\frac{\\cos^5 x}{\\cos^5 x + \\sin^5 x}\\,dx",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: false,
        durationMs: 2400,
        sourceKind: "VERIFIED_AUTHOR",
      },
      {
        stepOrder: 2,
        title: "Add both equations and scale",
        narrationMarkdown:
          "Adding the two integrals cancels the fraction to $1$. Then multiply by $\\frac{4}{\\pi}$.",
        equationLatex:
          "2J = \\int_0^{\\pi/2} 1\\,dx = \\frac{\\pi}{2} \\implies J = \\frac{\\pi}{4} \\implies I = \\frac{4}{\\pi}\\cdot\\frac{\\pi}{4} = 1",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "sandbox-chem-01",
    publicCode: "DEMO-NSEC-CHEM-01",
    title: "Equilibrium Shift & Gibbs Free Energy",
    examSlug: "nsec",
    examShortName: "NSEC",
    subjectSlug: "chemistry",
    subjectName: "Chemistry",
    chapterSlug: "chemical-equilibrium",
    chapterName: "Chemical Equilibrium",
    topics: [
      { slug: "le-chatelier", name: "Le Chatelier's Principle" },
      { slug: "gibbs-energy-equilibrium", name: "Gibbs Energy & K" },
    ],
    examYear: null,
    paperLabel: "Concept Demo",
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
    sourceName: DEMO_SOURCE,
    sourceReference: "Internal sandbox fixture",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original thermodynamics-equilibrium concept check.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Connect thermodynamics to K",
        contentMarkdown:
          "Use the van 't Hoff differential form relating $\\ln K_p$ to $\\Delta H^\\circ$ and $T$.",
        hintKind: "PRINCIPLE",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Apply the van 't Hoff equation",
        narrationMarkdown:
          "Differentiating $\\ln K_p = -\\Delta G^\\circ / RT$ with respect to $T$ links temperature dependence directly to the sign of $\\Delta H^\\circ$.",
        equationLatex: "\\frac{d(\\ln K_p)}{dT} = \\frac{\\Delta H^\\circ}{RT^2}",
        visualPayload: {
          type: "chem_equation",
          equationMhchem: "\\ce{N2O4(g) <=> 2NO2(g)}",
          conditions: "ΔH° > 0 (endothermic dissociation)",
          mechanismNotes: ["Higher T increases K_p", "Shifts toward more NO₂(g)"],
        },
        isFinalAnswer: true,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "sandbox-bio-01",
    publicCode: "DEMO-NEET-BIO-01",
    title: "Cellular Respiration Pathways & Locations",
    examSlug: "neet-ug",
    examShortName: "NEET UG",
    subjectSlug: "biology",
    subjectName: "Biology",
    chapterSlug: "cellular-respiration",
    chapterName: "Respiration in Plants",
    topics: [
      { slug: "glycolysis-krebs", name: "Glycolysis & Krebs Cycle" },
      { slug: "oxidative-phosphorylation", name: "Electron Transport Chain" },
    ],
    examYear: null,
    paperLabel: "Concept Demo",
    questionType: "MATCH_FOLLOWING",
    difficulty: "EASY",
    promptMarkdown:
      "Match each stage of aerobic cellular respiration in **List I** with its primary cellular location in **List II**.",
    options: {
      kind: "MATCH_FOLLOWING",
      columnALabel: "List I (Process)",
      columnBLabel: "List II (Location)",
      columnA: [
        { id: "A", label: "A", contentMarkdown: "Glycolysis" },
        { id: "B", label: "B", contentMarkdown: "Krebs (TCA) cycle" },
        { id: "C", label: "C", contentMarkdown: "Electron Transport Chain" },
      ],
      columnB: [
        { id: "P", label: "P", contentMarkdown: "Inner mitochondrial membrane" },
        { id: "Q", label: "Q", contentMarkdown: "Cytoplasm" },
        { id: "R", label: "R", contentMarkdown: "Mitochondrial matrix" },
      ],
      allowManyToOne: false,
    },
    answerKey: {
      kind: "MATCH_FOLLOWING",
      pairs: { A: ["Q"], B: ["R"], C: ["P"] },
    },
    scoringConfig: {
      correctMarks: 4,
      incorrectMarks: -1,
      unattemptedMarks: 0,
      partialCreditMode: "none",
    },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: DEMO_SOURCE,
    sourceReference: "Internal sandbox fixture",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original conceptual Biology matching problem.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Separate cytosolic vs. mitochondrial steps",
        contentMarkdown:
          "Only the initial breakdown of glucose into pyruvate happens outside the mitochondrion.",
        hintKind: "CONCEPT",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Map each stage inside the eukaryotic cell",
        narrationMarkdown:
          "Glycolysis runs in the cytoplasm (A–Q), the TCA cycle operates in the mitochondrial matrix (B–R), and the Electron Transport Chain complexes sit on the inner mitochondrial membrane (C–P).",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
  {
    id: "sandbox-ioqc-01",
    publicCode: "DEMO-IOQC-CHEM-01",
    title: "Entropy Change in Isothermal Ideal Gas Mixing",
    examSlug: "ioqc",
    examShortName: "IOQC",
    subjectSlug: "chemistry",
    subjectName: "Chemistry",
    chapterSlug: "thermodynamics-chem",
    chapterName: "Chemical Thermodynamics",
    topics: [{ slug: "entropy-spontaneity", name: "Entropy & Spontaneity" }],
    examYear: null,
    paperLabel: "Concept Demo",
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
        {
          id: "c1",
          description: "Treat each gas as expanding independently from V to 2V at constant T.",
          marks: 3,
        },
        {
          id: "c2",
          description: "Derive ΔS_mix = 2nR ln 2 cleanly using mole fractions x_A = x_B = 1/2.",
          marks: 3,
        },
        {
          id: "c3",
          description: "Explain why identical gases undergo no macroscopic change (Gibbs paradox / indistinguishability).",
          marks: 2,
        },
      ],
    },
    scoringConfig: {
      correctMarks: 8,
      incorrectMarks: 0,
      unattemptedMarks: 0,
      partialCreditMode: "none",
    },
    youtubeVideoId: null,
    youtubeStartSec: null,
    videoTitle: null,
    isAuthenticPyq: false,
    sourceName: DEMO_SOURCE,
    sourceReference: "Internal sandbox fixture",
    licenseStatus: "ORIGINAL",
    attributionNote: "Original Olympiad-style subjective demonstration.",
    status: "PUBLISHED",
    hints: [
      {
        level: 1,
        title: "Non-interacting ideal gases",
        contentMarkdown:
          "Since ideal gases do not interact, each gas behaves as if expanding freely into volume $2V$ at constant $T$.",
        hintKind: "PRINCIPLE",
      },
      {
        level: 2,
        title: "Remember entropy is a state function",
        contentMarkdown:
          "Compute $\\Delta S$ for one gas using a reversible isothermal expansion from $V$ to $2V$, then sum for gases $A$ and $B$.",
        hintKind: "APPROACH",
      },
    ],
    solutionSteps: [
      {
        stepOrder: 1,
        title: "Independent isothermal expansion of each gas",
        narrationMarkdown:
          "For each gas ($n$ moles), expanding isothermally from $V$ to $2V$ yields $\\Delta S_i = nR\\ln(2V/V) = nR\\ln 2$.",
        equationLatex:
          "\\Delta S_{\\text{mix}} = \\Delta S_A + \\Delta S_B = 2nR\\ln 2 = -n_{\\text{tot}}R(x_A\\ln x_A + x_B\\ln x_B)",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: false,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
      {
        stepOrder: 2,
        title: "Resolve the identical-gas case",
        narrationMarkdown:
          "If both chambers contain identical gas molecules at identical $T$ and $P$, removing the partition produces no distinguishable macroscopic or quantum state change — therefore $\\Delta S_{\\text{mix}} = 0$.",
        visualPayload: { type: "equation_only" },
        isFinalAnswer: true,
        durationMs: 2600,
        sourceKind: "VERIFIED_AUTHOR",
      },
    ],
  },
];
