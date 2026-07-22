// data.js

const plan = [];

// --- GLOBAL METRICS & MILESTONES ---

const overallTargets = {
  qaQuestions: 1800,
  varcRCs: 310,
  varcVA: 900,
  dilrSets: 240,
  mocks: 18,
  studyHours: 350,
};

const milestones = [
  { week: 3, title: "✓ Core Arithmetic Finished" },
  { week: 6, title: "✓ Foundation Phase Complete" },
  { week: 9, title: "✓ Algebra & Geometry Solidified" },
  { week: 13, title: "✓ Mock Phase Begins" },
  { week: 16, title: "✓ Final Revision Begins" },
];

// --- HELPER FUNCTIONS ---

function addDays(dateStr, days) {
  let d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

// Generates a structured task object for quantitative tracking
function createTask(id, subject, title, topic, target, unit, type = "numeric") {
  return { id, subject, title, topic, target, unit, type, completed: 0 };
}

// -------------------------------------------------------------------------
// PHASE 1: FOUNDATION (Weeks 1 - 6)[cite: 1]
// -------------------------------------------------------------------------

const phase1Topics = [
  { week: 1, start: "2026-07-22", focus: "Number Systems[cite: 1]" },
  {
    week: 2,
    start: "2026-07-29",
    focus: "Percentages, Profit & Loss, Averages[cite: 1]",
  },
  {
    week: 3,
    start: "2026-08-05",
    focus: "Ratio–Proportion, Time–Speed–Distance, Time & Work[cite: 1]",
  },
  {
    week: 4,
    start: "2026-08-12",
    focus: "Algebra (linear/quadratic, functions, inequalities)[cite: 1]",
  },
  { week: 5, start: "2026-08-19", focus: "Geometry & Mensuration[cite: 1]" },
  {
    week: 6,
    start: "2026-08-26",
    focus: "Permutation–Combination, Probability, Progressions[cite: 1]",
  },
];

phase1Topics.forEach((topic) => {
  let w = topic.week;
  let s = topic.start;
  let f = topic.focus;

  // Day 0: Wednesday
  let d0 = addDays(s, 0);
  let tasksD0 = [
    createTask(
      `qa_vid_${d0}`,
      "QA",
      "Cracku Concept Video[cite: 1]",
      f,
      1,
      "video",
      "binary",
    ),
    createTask(
      `qa_theory_${d0}`,
      "QA",
      "Arun Sharma Theory[cite: 1]",
      f,
      30,
      "min",
      "numeric",
    ),
    createTask(
      `dilr_set_${d0}`,
      "DILR",
      w === 1 ? "Easy Setup Practice[cite: 1]" : "2IIM Previous Paper[cite: 1]",
      "Mixed",
      1,
      "set",
      "numeric",
    ),
    createTask(
      `varc_rc_${d0}`,
      "VARC",
      "RC Passages[cite: 1]",
      "Reading",
      1,
      "RCs",
      "numeric",
    ), // VARC on Wednesday
    createTask(
      `varc_acc_${d0}`,
      "VARC",
      "Target Accuracy",
      "Reading",
      75,
      "%",
      "numeric",
    ),
  ];
  if (w === 1) {
    tasksD0.unshift(
      createTask(
        `admin_log_${d0}`,
        "Admin",
        "Set up error log[cite: 1]",
        "Prep",
        1,
        "task",
        "binary",
      ),
    );
    tasksD0.unshift(
      createTask(
        `admin_mock_${d0}`,
        "Admin",
        "Review Mock 1[cite: 1]",
        "Analysis",
        1,
        "task",
        "binary",
      ),
    );
  }
  plan.push({
    date: d0,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: f,
    tasks: tasksD0,
  });

  // Day 1: Thursday
  let d1 = addDays(s, 1);
  plan.push({
    date: d1,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: f,
    tasks: [
      createTask(
        `qa_lod1_${d1}`,
        "QA",
        "Arun Sharma LOD-1[cite: 1]",
        f,
        20,
        "questions",
        "numeric",
      ),
      createTask(`qa_acc_${d1}`, "QA", "Accuracy Goal", f, 80, "%", "numeric"),
      createTask(
        `dilr_set_${d1}`,
        "DILR",
        "Clean Setup Focus[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  }); // VARC removed for 75% reduction

  // Day 2: Friday
  let d2 = addDays(s, 2);
  plan.push({
    date: d2,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: f,
    tasks: [
      createTask(
        `qa_lod1_${d2}`,
        "QA",
        "LOD-1 Continuation[cite: 1]",
        f,
        25,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${d2}`,
        "DILR",
        "Cracku/2IIM Timed[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
      createTask(
        `dilr_time_${d2}`,
        "DILR",
        "Time Limit",
        "Mixed",
        15,
        "min",
        "numeric",
      ),
    ],
  });

  // Day 3: Saturday
  let d3 = addDays(s, 3);
  plan.push({
    date: d3,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: f,
    tasks: [
      createTask(
        `qa_mix_${d3}`,
        "QA",
        "Arun Sharma + Quantum CAT[cite: 1]",
        f,
        30,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${d3}`,
        "DILR",
        "Practice Sets[cite: 1]",
        "Mixed",
        2,
        "sets",
        "numeric",
      ),
    ],
  });

  // Day 4: Sunday
  let d4 = addDays(s, 4);
  let tasksD4 =
    w % 2 === 0
      ? [
          createTask(
            `mock_full_${d4}`,
            "Mocks",
            "Full Mock (2h)[cite: 1]",
            "All",
            1,
            "mock",
            "binary",
          ),
          createTask(
            `mock_ana_${d4}`,
            "Mocks",
            "Mock Analysis[cite: 1]",
            "All",
            90,
            "min",
            "numeric",
          ),
          createTask(
            `qa_log_${d4}`,
            "QA",
            "Error Log Review[cite: 1]",
            "All",
            1,
            "review",
            "binary",
          ),
          createTask(
            `varc_read_${d4}`,
            "VARC",
            "Light Reading[cite: 1]",
            "Reading",
            30,
            "min",
            "numeric",
          ), // VARC on Sunday
        ]
      : [
          createTask(
            `mock_sec_${d4}`,
            "Mocks",
            "Sectional Deep-Dive[cite: 1]",
            "All",
            1,
            "sectional",
            "binary",
          ),
          createTask(
            `qa_form_${d4}`,
            "QA",
            "Revise Formulas[cite: 1]",
            f,
            20,
            "min",
            "numeric",
          ),
          createTask(
            `varc_rc_${d4}`,
            "VARC",
            "RC Passages[cite: 1]",
            "Reading",
            1,
            "RCs",
            "numeric",
          ), // VARC on Sunday
        ];
  plan.push({
    date: d4,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: "Review & Testing",
    tasks: tasksD4,
  });

  // Day 5: Monday
  let d5 = addDays(s, 5);
  plan.push({
    date: d5,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: f,
    tasks: [
      createTask(
        `qa_lod1_${d5}`,
        "QA",
        "LOD-1 Practice[cite: 1]",
        f,
        20,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${d5}`,
        "DILR",
        "Puzzle Set[cite: 1]",
        "Logic",
        1,
        "set",
        "numeric",
      ),
    ],
  });

  // Day 6: Tuesday
  let d6 = addDays(s, 6);
  plan.push({
    date: d6,
    week: w,
    title: `Foundation - ${f}`,
    targetTheme: f,
    tasks: [
      createTask(
        `qa_lod2_${d6}`,
        "QA",
        "LOD-1 / LOD-2[cite: 1]",
        f,
        20,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${d6}`,
        "DILR",
        "Mixed Set[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  });
});

// -------------------------------------------------------------------------
// PHASE 2: SPEED & APPLICATION (Weeks 7 - 12)[cite: 1]
// -------------------------------------------------------------------------

for (let w = 7; w <= 12; w++) {
  let start = addDays("2026-09-02", (w - 7) * 7);

  plan.push({
    // Wed
    date: addDays(start, 0),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "Speed Drills",
    tasks: [
      createTask(
        `qa_drill_${w}_0`,
        "QA",
        "Timed Mixed Drill[cite: 1]",
        "Mixed",
        25,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_sel_${w}_0`,
        "DILR",
        "Set-Selection Practice[cite: 1]",
        "Mixed",
        15,
        "min",
        "numeric",
      ),
      createTask(
        `varc_rc_${w}_0`,
        "VARC",
        "RC + Verbal Drill[cite: 1]",
        "Mixed",
        2,
        "RCs",
        "numeric",
      ), // VARC on Wed
      createTask(
        `varc_va_${w}_0`,
        "VARC",
        "Para Summary/Jumbles",
        "VA",
        10,
        "questions",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Thu
    date: addDays(start, 1),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "Sectionals",
    tasks: [
      createTask(
        `qa_sec_${w}_1`,
        "QA",
        "Cracku Sectional[cite: 1]",
        "Mixed",
        1,
        "test",
        "binary",
      ),
      createTask(
        `dilr_set_${w}_1`,
        "DILR",
        "Strict 40-min Set[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Fri
    date: addDays(start, 2),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "Overflow",
    tasks: [
      createTask(
        `qa_bank_${w}_2`,
        "QA",
        "2IIM Question Bank[cite: 1]",
        "Mixed",
        25,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_rev_${w}_2`,
        "DILR",
        "Review for Faster Method[cite: 1]",
        "Analysis",
        1,
        "set",
        "binary",
      ),
    ],
  });

  plan.push({
    // Sat
    date: addDays(start, 3),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "Weekend Block",
    tasks: [
      createTask(
        `qa_mix_${w}_3`,
        "QA",
        "Mixed Practice[cite: 1]",
        "Mixed",
        30,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${w}_3`,
        "DILR",
        "Practice Sets[cite: 1]",
        "Mixed",
        3,
        "sets",
        "numeric",
      ),
      createTask(
        `admin_log_${w}_3`,
        "Admin",
        "Error Log Review[cite: 1]",
        "Analysis",
        1,
        "review",
        "binary",
      ),
    ],
  });

  plan.push({
    // Sun
    date: addDays(start, 4),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "Mock Day",
    tasks: [
      createTask(
        `mock_full_${w}_4`,
        "Mocks",
        "Weekly Full Mock[cite: 1]",
        "All",
        1,
        "mock",
        "binary",
      ),
      createTask(
        `mock_ana_${w}_4`,
        "Mocks",
        "Deep Analysis[cite: 1]",
        "All",
        120,
        "min",
        "numeric",
      ),
      createTask(
        `varc_rc_${w}_4`,
        "VARC",
        "RC Passage[cite: 1]",
        "Reading",
        1,
        "RC",
        "numeric",
      ), // VARC on Sun
    ],
  });

  plan.push({
    // Mon
    date: addDays(start, 5),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "Weak Spot Patching",
    tasks: [
      createTask(
        `qa_weak_${w}_5`,
        "QA",
        "Timed Set (Weakest Topic)[cite: 1]",
        "Mixed",
        20,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${w}_5`,
        "DILR",
        "Strict 40-min Set[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Tue
    date: addDays(start, 6),
    week: w,
    title: "Phase 2 - Speed & Application[cite: 1]",
    targetTheme: "LOD-3 Push",
    tasks: [
      createTask(
        `qa_lod3_${w}_6`,
        "QA",
        "Quantum CAT LOD-3[cite: 1]",
        "Weak Topic",
        15,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${w}_6`,
        "DILR",
        "Timed 2IIM Set[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  });
}

// -------------------------------------------------------------------------
// PHASE 3: MOCK INTENSITY (Weeks 13 - 15)[cite: 1]
// -------------------------------------------------------------------------

for (let w = 13; w <= 15; w++) {
  let start = addDays("2026-10-14", (w - 13) * 7);

  plan.push({
    // Wed (Mock Day)
    date: addDays(start, 0),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Mid-Week Mock",
    tasks: [
      createTask(
        `mock_full_${w}_0`,
        "Mocks",
        "Full Mock[cite: 1]",
        "All",
        1,
        "mock",
        "binary",
      ),
      createTask(
        `mock_ana_${w}_0`,
        "Mocks",
        "Complete Analysis[cite: 1]",
        "All",
        120,
        "min",
        "numeric",
      ),
      createTask(
        `varc_rc_${w}_0`,
        "VARC",
        "RC Passage[cite: 1]",
        "Reading",
        1,
        "RC",
        "numeric",
      ), // VARC on Wed
    ],
  });

  plan.push({
    // Thu
    date: addDays(start, 1),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Drills",
    tasks: [
      createTask(
        `qa_drill_${w}_1`,
        "QA",
        "Second Timed Drill[cite: 1]",
        "Mixed",
        25,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_sel_${w}_1`,
        "DILR",
        "Selection Practice[cite: 1]",
        "Mixed",
        20,
        "min",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Fri
    date: addDays(start, 2),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Recovery",
    tasks: [
      createTask(
        `qa_form_${w}_2`,
        "QA",
        "Formula Revision[cite: 1]",
        "All",
        30,
        "min",
        "numeric",
      ),
      createTask(
        `admin_notes_${w}_2`,
        "Admin",
        "Mock Notes Review[cite: 1]",
        "Analysis",
        1,
        "review",
        "binary",
      ),
    ],
  });

  plan.push({
    // Sat
    date: addDays(start, 3),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Pre-Mock Polish",
    tasks: [
      createTask(
        `qa_rev_${w}_3`,
        "QA",
        "Mini-revision (Weak Spots)[cite: 1]",
        "Mixed",
        20,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_set_${w}_3`,
        "DILR",
        "Practice Set[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Sun (Mock Day)
    date: addDays(start, 4),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Weekend Mock",
    tasks: [
      createTask(
        `mock_full_${w}_4`,
        "Mocks",
        "Full Mock[cite: 1]",
        "All",
        1,
        "mock",
        "binary",
      ),
      createTask(
        `mock_ana_${w}_4`,
        "Mocks",
        "Complete Analysis[cite: 1]",
        "All",
        120,
        "min",
        "numeric",
      ),
      createTask(
        `varc_rc_${w}_4`,
        "VARC",
        "RC Passage[cite: 1]",
        "Reading",
        1,
        "RC",
        "numeric",
      ), // VARC on Sun
    ],
  });

  plan.push({
    // Mon
    date: addDays(start, 5),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Post-Mock Patching",
    tasks: [
      createTask(
        `qa_patch_${w}_5`,
        "QA",
        "Targeted Patching[cite: 1]",
        "Weak Topic",
        25,
        "questions",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Tue
    date: addDays(start, 6),
    week: w,
    title: "Phase 3 - Mock Intensity[cite: 1]",
    targetTheme: "Mixed Practice",
    tasks: [
      createTask(
        `qa_mix_${w}_6`,
        "QA",
        "Mixed Timed Set[cite: 1]",
        "Mixed",
        20,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_hard_${w}_6`,
        "DILR",
        "Hard Set[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ],
  });
}

// -------------------------------------------------------------------------
// PHASE 4: TAPER & REVISION (Weeks 16 - 19)[cite: 1]
// -------------------------------------------------------------------------

for (let w = 16; w <= 18; w++) {
  let start = addDays("2026-11-04", (w - 16) * 7);

  [0, 1, 2, 5, 6].forEach((dayOffset) => {
    let dateStr = addDays(start, dayOffset);
    let tasks = [
      createTask(
        `qa_rev_${dateStr}`,
        "QA",
        "Formula/Shortcut Revision[cite: 1]",
        "All",
        45,
        "min",
        "numeric",
      ),
      createTask(
        `qa_mix_${dateStr}`,
        "QA",
        "Mixed Review[cite: 1]",
        "Mixed",
        15,
        "questions",
        "numeric",
      ),
      createTask(
        `dilr_light_${dateStr}`,
        "DILR",
        "Light Set/Analysis[cite: 1]",
        "Mixed",
        1,
        "set",
        "numeric",
      ),
    ];
    // Only insert VARC on Wed (0) and Sun (4 - handled below)
    if (dayOffset === 0) {
      tasks.push(
        createTask(
          `varc_rc_${dateStr}`,
          "VARC",
          "RC Passage[cite: 1]",
          "Reading",
          1,
          "RC",
          "numeric",
        ),
      );
    }
    plan.push({
      date: dateStr,
      week: w,
      title: "Phase 4 - Taper & Revision[cite: 1]",
      targetTheme: "Steady Pacing",
      tasks: tasks,
    });
  });

  plan.push({
    // Sat
    date: addDays(start, 3),
    week: w,
    title: "Phase 4 - Taper & Revision[cite: 1]",
    targetTheme: "Consolidation",
    tasks: [
      createTask(
        `admin_sweep_${w}_3`,
        "Admin",
        "Error-log Sweep[cite: 1]",
        "Review",
        60,
        "min",
        "numeric",
      ),
      createTask(
        `qa_weak_${w}_3`,
        "QA",
        "Revise Weak Topics[cite: 1]",
        "Mixed",
        20,
        "questions",
        "numeric",
      ),
    ],
  });

  plan.push({
    // Sun
    date: addDays(start, 4),
    week: w,
    title: "Phase 4 - Taper & Revision[cite: 1]",
    targetTheme: "Light Testing",
    tasks: [
      createTask(
        `mock_light_${w}_4`,
        "Mocks",
        "Lighter Mock + Analysis[cite: 1]",
        "All",
        1,
        "mock",
        "binary",
      ),
      createTask(
        `varc_rc_${w}_4`,
        "VARC",
        "RC Passage[cite: 1]",
        "Reading",
        1,
        "RC",
        "numeric",
      ), // VARC on Sun
    ],
  });
}

// Week 19 (Final 4 Days)[cite: 1]
let w19Start = "2026-11-25";
[0, 1, 2].forEach((dayOffset) => {
  let dateStr = addDays(w19Start, dayOffset);
  let tasks = [
    createTask(
      `qa_rev_${dateStr}`,
      "QA",
      "Formula/Shortcut Revision[cite: 1]",
      "All",
      45,
      "min",
      "numeric",
    ),
    createTask(
      `qa_mix_${dateStr}`,
      "QA",
      "Mixed Review[cite: 1]",
      "Mixed",
      15,
      "questions",
      "numeric",
    ),
    createTask(
      `dilr_light_${dateStr}`,
      "DILR",
      "Light Set/Analysis[cite: 1]",
      "Mixed",
      1,
      "set",
      "numeric",
    ),
  ];
  if (dayOffset === 0) {
    tasks.push(
      createTask(
        `varc_rc_${dateStr}`,
        "VARC",
        "RC Passage[cite: 1]",
        "Reading",
        1,
        "RC",
        "numeric",
      ),
    );
  }
  plan.push({
    date: dateStr,
    week: 19,
    title: "Phase 4 - Final 4 Days[cite: 1]",
    targetTheme: "Tapering",
    tasks: tasks,
  });
});

plan.push({
  // Sat Nov 28
  date: addDays(w19Start, 3),
  week: 19,
  title: "Phase 4 - Final 4 Days[cite: 1]",
  targetTheme: "D-Day Prep",
  tasks: [
    createTask(
      `admin_sweep_final`,
      "Admin",
      "Final Error-log Sweep[cite: 1]",
      "Review",
      60,
      "min",
      "numeric",
    ),
    createTask(
      `admin_rest`,
      "Admin",
      "Rest and keep pacing steady[cite: 1]",
      "Mental",
      1,
      "task",
      "binary",
    ),
  ],
});

// Sort array strictly by date
plan.sort((a, b) => new Date(a.date) - new Date(b.date));
