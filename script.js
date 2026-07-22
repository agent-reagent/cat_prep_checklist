const STORAGE_KEYS = {
  progress: "catTrackerProgress",
  theme: "catTheme",
  collapsedWeeks: "catCollapsedWeeks",
  dailyLogs: "catDailyLogs",
  errorLogs: "catWeekErrorLogs",
  activeView: "catActiveView",
};

const todayStr = new Date().toLocaleDateString("en-CA");

const container = document.getElementById("calendar-container");
const overallPercent = document.getElementById("overall-percent");
const overallBar = document.getElementById("overall-bar");
const daysRemainingEl = document.getElementById("days-remaining");
const dashboardCards = document.querySelectorAll(".dashboard-stats .stat-card");
const todayBar = document.getElementById("today-bar");
const todayText = document.getElementById("today-text");
const completedTotal = document.getElementById("completed-total");
const pendingTotal = document.getElementById("pending-total");
const weekNav = document.getElementById("week-nav");
const searchInput = document.getElementById("search-input");
const filterSelect = document.getElementById("filter-select");
const plannerView = document.getElementById("planner-view");
const dailyLogView = document.getElementById("daily-log-view");
const errorLogView = document.getElementById("error-log-view");
const viewTabs = document.querySelectorAll(".view-tab");
const dailyLogForm = document.getElementById("daily-log-form");
const dailyLogDate = document.getElementById("daily-log-date");
const dailyLogFocus = document.getElementById("daily-log-focus");
const dailyLogDone = document.getElementById("daily-log-done");
const dailyLogMistakes = document.getElementById("daily-log-mistakes");
const dailyLogNext = document.getElementById("daily-log-next");
const dailyLogEnergy = document.getElementById("daily-log-energy");
const dailyLogList = document.getElementById("daily-log-list");
const errorLogForm = document.getElementById("error-log-form");
const errorLogWeek = document.getElementById("error-log-week");
const errorLogDate = document.getElementById("error-log-date");
const errorLogSubject = document.getElementById("error-log-subject");
const errorLogTopic = document.getElementById("error-log-topic");
const errorLogMistake = document.getElementById("error-log-mistake");
const errorLogRoot = document.getElementById("error-log-root");
const errorLogFix = document.getElementById("error-log-fix");
const errorLogReview = document.getElementById("error-log-review");
const errorLogSummary = document.getElementById("error-log-summary");
const errorLogList = document.getElementById("error-log-list");
const themeToggle = document.getElementById("theme-toggle");
const exportButton = document.getElementById("export-btn");
const importInput = document.getElementById("import-file");
const resetButton = document.getElementById("reset-btn");

const collapsedWeeks = new Set(
  JSON.parse(localStorage.getItem(STORAGE_KEYS.collapsedWeeks) || "[]"),
);
const dailyLogs = loadStoredRecord(STORAGE_KEYS.dailyLogs, {});
const errorLogs = loadStoredRecord(STORAGE_KEYS.errorLogs, {});
const dateToWeek = new Map(plan.map((day) => [day.date, String(day.week)]));
const availableWeeks = [...new Set(plan.map((day) => String(day.week)))].sort(
  (left, right) => Number(left) - Number(right),
);
let progress = normalizeProgress(
  JSON.parse(localStorage.getItem(STORAGE_KEYS.progress) || "{}"),
);

function groupBy(items, key) {
  return items.reduce((result, item) => {
    const groupKey = item[key];
    (result[groupKey] = result[groupKey] || []).push(item);
    return result;
  }, {});
}

function loadStoredRecord(storageKey, fallbackValue) {
  try {
    const storedValue = JSON.parse(localStorage.getItem(storageKey) || "null");
    return storedValue && typeof storedValue === "object"
      ? storedValue
      : fallbackValue;
  } catch (error) {
    return fallbackValue;
  }
}

function saveStoredRecord(storageKey, value) {
  localStorage.setItem(storageKey, JSON.stringify(value));
}

function cleanText(value) {
  return String(value || "")
    .replace(/\s*\[cite:\s*\d+\]/gi, "")
    .trim();
}

function getCurrentWeek(dateStr = todayStr) {
  return dateToWeek.get(dateStr) || availableWeeks[0] || "1";
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getDefaultProgress(task) {
  return task.type === "binary" ? false : 0;
}

function normalizeProgress(rawProgress) {
  const normalized = {
    ...(rawProgress && typeof rawProgress === "object" ? rawProgress : {}),
  };

  plan.forEach((day) => {
    day.tasks.forEach((task) => {
      if (normalized[task.id] === undefined) {
        normalized[task.id] = getDefaultProgress(task);
      }
    });
  });

  return normalized;
}

function saveCollapsedWeeks() {
  localStorage.setItem(
    STORAGE_KEYS.collapsedWeeks,
    JSON.stringify(Array.from(collapsedWeeks)),
  );
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
  updateStats();
}

function isTaskComplete(task) {
  if (task.type === "binary") {
    return Boolean(progress[task.id]);
  }

  return Number(progress[task.id] || 0) >= Number(task.target || 0);
}

function getTaskPercent(task) {
  if (task.type === "binary") {
    return isTaskComplete(task) ? 100 : 0;
  }

  const target = Math.max(1, Number(task.target || 1));
  const current = Math.max(0, Number(progress[task.id] || 0));

  return Math.min(100, Math.round((current / target) * 100));
}

function formatDateLabel(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

function describeTask(task) {
  const title = cleanText(task.title);
  const unit = cleanText(task.unit).toLowerCase();

  if (task.type === "binary") {
    return `Complete ${title}`;
  }

  if (unit.includes("question")) {
    return `solve ${task.target} ${unit} from ${title}`;
  }

  if (unit.includes("rc")) {
    const suffix = task.target === 1 ? "RC" : "RCs";
    return `read and answer ${task.target} ${suffix} from ${title}`;
  }

  if (unit.includes("set")) {
    return `finish ${task.target} ${unit} of ${title}`;
  }

  if (unit.includes("min")) {
    return `spend ${task.target} minutes on ${title}`;
  }

  if (unit.includes("%")) {
    return `hold ${task.target}% accuracy on ${title}`;
  }

  return `${title} for ${task.target} ${unit}`;
}

function buildDailyGoal(day) {
  const subjectOrder = ["QA", "DILR", "VARC", "Mocks", "Admin"];
  const groupedTasks = groupBy(day.tasks, "subject");

  const sections = subjectOrder
    .filter((subject) => groupedTasks[subject])
    .map((subject) => {
      const taskSummary = groupedTasks[subject]
        .map((task) => describeTask(task))
        .join(", ");

      return `${subject}: ${taskSummary}`;
    });

  return sections.join(" • ");
}

function saveDailyLogs() {
  saveStoredRecord(STORAGE_KEYS.dailyLogs, dailyLogs);
}

function saveErrorLogs() {
  saveStoredRecord(STORAGE_KEYS.errorLogs, errorLogs);
}

function setActiveView(viewId) {
  const allViews = [plannerView, dailyLogView, errorLogView].filter(Boolean);
  allViews.forEach((view) => {
    view.classList.toggle("is-hidden", view.id !== viewId);
  });

  viewTabs.forEach((tab) => {
    const isActive = tab.dataset.viewTarget === viewId;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  localStorage.setItem(STORAGE_KEYS.activeView, viewId);
}

function renderDailyLogForm(dateStr = dailyLogDate.value || todayStr) {
  const entry = dailyLogs[dateStr] || {};
  dailyLogDate.value = dateStr;
  dailyLogFocus.value = entry.focus || "";
  dailyLogDone.value = entry.done || "";
  dailyLogMistakes.value = entry.mistakes || "";
  dailyLogNext.value = entry.next || "";
  dailyLogEnergy.value = entry.energy || "3";
}

function renderDailyLogList() {
  const entries = Object.values(dailyLogs).sort((left, right) =>
    right.date.localeCompare(left.date),
  );

  dailyLogList.innerHTML = "";

  if (!entries.length) {
    dailyLogList.innerHTML =
      '<div class="log-empty">No daily logs yet. Save the first one for today.</div>';
    return;
  }

  entries.slice(0, 7).forEach((entry) => {
    const card = document.createElement("article");
    card.className = "log-card";

    const header = document.createElement("div");
    header.className = "log-card-header";

    const title = document.createElement("h5");
    title.textContent = formatDateLabel(entry.date);

    const energy = document.createElement("span");
    energy.className = "log-pill";
    energy.textContent = `Energy ${entry.energy}/5`;

    header.appendChild(title);
    header.appendChild(energy);

    const meta = document.createElement("div");
    meta.className = "log-card-meta";
    [entry.focus].filter(Boolean).forEach((value) => {
      const pill = document.createElement("span");
      pill.className = "log-pill";
      pill.textContent = value;
      meta.appendChild(pill);
    });

    const doneSection = document.createElement("div");
    doneSection.className = "log-section";
    const doneLabel = document.createElement("strong");
    doneLabel.textContent = "What I did";
    const doneText = document.createElement("p");
    doneText.textContent = entry.done || "";
    doneSection.appendChild(doneLabel);
    doneSection.appendChild(doneText);

    const mistakesSection = document.createElement("div");
    mistakesSection.className = "log-section";
    const mistakesLabel = document.createElement("strong");
    mistakesLabel.textContent = "Mistakes / confusion";
    const mistakesText = document.createElement("p");
    mistakesText.textContent = entry.mistakes || "";
    mistakesSection.appendChild(mistakesLabel);
    mistakesSection.appendChild(mistakesText);

    const nextSection = document.createElement("div");
    nextSection.className = "log-section";
    const nextLabel = document.createElement("strong");
    nextLabel.textContent = "Next step";
    const nextText = document.createElement("p");
    nextText.textContent = entry.next || "";
    nextSection.appendChild(nextLabel);
    nextSection.appendChild(nextText);

    const actions = document.createElement("div");
    actions.className = "log-card-meta";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      delete dailyLogs[entry.date];
      saveDailyLogs();
      renderDailyLogForm();
      renderDailyLogList();
    });

    actions.appendChild(deleteButton);

    card.appendChild(header);
    card.appendChild(meta);
    card.appendChild(doneSection);
    card.appendChild(mistakesSection);
    card.appendChild(nextSection);
    card.appendChild(actions);
    dailyLogList.appendChild(card);
  });
}

function renderDailyLogView() {
  renderDailyLogForm();
  renderDailyLogList();
}

function renderErrorWeekOptions() {
  errorLogWeek.innerHTML = "";

  availableWeeks.forEach((week) => {
    const option = document.createElement("option");
    option.value = week;
    option.textContent = `Week ${week}`;
    errorLogWeek.appendChild(option);
  });

  errorLogWeek.value = getCurrentWeek(errorLogDate.value || todayStr);
}

function renderErrorLogList() {
  const selectedWeek = errorLogWeek.value || getCurrentWeek();
  const entries = (errorLogs[selectedWeek] || [])
    .slice()
    .sort((left, right) => right.date.localeCompare(left.date));

  errorLogSummary.innerHTML = "";
  const summaryCard = document.createElement("article");
  summaryCard.className = "log-card";

  const summaryHeader = document.createElement("div");
  summaryHeader.className = "log-card-header";

  const summaryTitle = document.createElement("h5");
  summaryTitle.textContent = `Week ${selectedWeek}`;

  const summaryCount = document.createElement("span");
  summaryCount.className = "log-pill";
  summaryCount.textContent = `${entries.length} mistake${entries.length === 1 ? "" : "s"}`;

  const summaryText = document.createElement("p");
  summaryText.textContent =
    "Review the misses before the next session. Keep each entry specific to a question, set, or mock mistake.";

  summaryHeader.appendChild(summaryTitle);
  summaryHeader.appendChild(summaryCount);
  summaryCard.appendChild(summaryHeader);
  summaryCard.appendChild(summaryText);
  errorLogSummary.appendChild(summaryCard);

  errorLogList.innerHTML = "";

  if (!entries.length) {
    errorLogList.innerHTML =
      '<div class="log-empty">No error-log entries for this week yet.</div>';
    return;
  }

  entries.forEach((entry) => {
    const card = document.createElement("article");
    card.className = "log-card";

    const header = document.createElement("div");
    header.className = "log-card-header";

    const title = document.createElement("h5");
    title.textContent = `${formatDateLabel(entry.date)} · ${entry.subject || "Unlabeled"}`;

    const weekPill = document.createElement("span");
    weekPill.className = "log-pill";
    weekPill.textContent = entry.reviewDate
      ? `Review ${entry.reviewDate}`
      : "Review pending";

    header.appendChild(title);
    header.appendChild(weekPill);

    const meta = document.createElement("div");
    meta.className = "log-card-meta";
    [entry.topic, entry.rootCause].filter(Boolean).forEach((value) => {
      const pill = document.createElement("span");
      pill.className = "log-pill";
      pill.textContent = value;
      meta.appendChild(pill);
    });

    const wrongSection = document.createElement("div");
    wrongSection.className = "log-section";
    const wrongLabel = document.createElement("strong");
    wrongLabel.textContent = "What went wrong";
    const wrongText = document.createElement("p");
    wrongText.textContent = entry.mistake || "";
    wrongSection.appendChild(wrongLabel);
    wrongSection.appendChild(wrongText);

    const fixSection = document.createElement("div");
    fixSection.className = "log-section";
    const fixLabel = document.createElement("strong");
    fixLabel.textContent = "Fix / rule";
    const fixText = document.createElement("p");
    fixText.textContent = entry.fix || "";
    fixSection.appendChild(fixLabel);
    fixSection.appendChild(fixText);

    const actions = document.createElement("div");
    actions.className = "log-card-meta";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      errorLogs[selectedWeek] = (errorLogs[selectedWeek] || []).filter(
        (candidate) => candidate.id !== entry.id,
      );
      saveErrorLogs();
      renderErrorLogList();
    });

    actions.appendChild(deleteButton);

    card.appendChild(header);
    card.appendChild(meta);
    card.appendChild(wrongSection);
    card.appendChild(fixSection);
    card.appendChild(actions);
    errorLogList.appendChild(card);
  });
}

function renderErrorLogView() {
  renderErrorWeekOptions();
  renderErrorLogList();
}

function setTheme(theme) {
  if (theme === "dark") {
    document.body.setAttribute("data-theme", "dark");
    localStorage.setItem(STORAGE_KEYS.theme, "dark");
  } else {
    document.body.removeAttribute("data-theme");
    localStorage.setItem(STORAGE_KEYS.theme, "light");
  }

  const isDark = document.body.getAttribute("data-theme") === "dark";
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

function renderWeekNav(weeks) {
  weekNav.innerHTML = "";

  weeks.forEach(({ weekNum, title }) => {
    const link = document.createElement("a");
    link.href = `#week-${weekNum}`;
    link.textContent = `Week ${weekNum}`;
    link.title = cleanText(title);
    weekNav.appendChild(link);
  });
}

function renderTask(task, dayDate) {
  const taskItem = document.createElement("article");
  taskItem.className = `task-item${isTaskComplete(task) ? " is-complete" : ""}`;
  taskItem.dataset.taskText = `${cleanText(task.title)} ${cleanText(
    task.topic,
  )} ${cleanText(task.subject)}`.toLowerCase();
  taskItem.dataset.taskCompleted = String(isTaskComplete(task));
  taskItem.dataset.taskDate = dayDate;

  const main = document.createElement("div");
  main.className = "task-main";

  if (task.type === "binary") {
    const label = document.createElement("label");
    label.className = "task-toggle";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = Boolean(progress[task.id]);

    checkbox.addEventListener("change", (event) => {
      progress[task.id] = event.target.checked;
      saveProgress();
      renderCalendar();
    });

    const labelText = document.createElement("span");
    labelText.className = "task-label";
    labelText.textContent = cleanText(task.title);

    label.appendChild(checkbox);
    label.appendChild(labelText);
    main.appendChild(label);
  } else {
    const title = document.createElement("div");
    title.className = "task-label";
    title.textContent = cleanText(task.title);

    const summary = document.createElement("div");
    summary.className = "task-summary";
    const currentValue = Number(progress[task.id] || 0);
    summary.textContent = `Progress: ${currentValue} / ${task.target} ${cleanText(task.unit)}`;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const subjectChip = document.createElement("span");
    subjectChip.className = "task-chip";
    subjectChip.textContent = cleanText(task.subject);

    const topicChip = document.createElement("span");
    topicChip.className = "task-chip";
    topicChip.textContent = cleanText(task.topic);

    meta.appendChild(subjectChip);
    meta.appendChild(topicChip);

    main.appendChild(title);
    main.appendChild(summary);
    main.appendChild(meta);
  }

  const rightSide = document.createElement("div");
  rightSide.className = "task-body";

  if (task.type !== "binary") {
    const progressWrap = document.createElement("div");
    progressWrap.className = "task-progress";

    const progressText = document.createElement("div");
    progressText.className = "task-progress-text";
    progressText.textContent = `${getTaskPercent(task)}% complete`;

    const progressBar = document.createElement("div");
    progressBar.className = "progress-bar-bg";

    const progressFill = document.createElement("div");
    progressFill.className = `progress-bar-fill${isTaskComplete(task) ? " is-complete" : ""}`;
    progressFill.style.width = `${getTaskPercent(task)}%`;

    progressBar.appendChild(progressFill);
    progressWrap.appendChild(progressText);
    progressWrap.appendChild(progressBar);
    rightSide.appendChild(progressWrap);

    const controls = document.createElement("div");
    controls.className = "task-controls";

    [
      { label: "-1", delta: -1 },
      { label: "+1", delta: 1 },
      { label: "+5", delta: 5 },
    ].forEach(({ label, delta }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = label;
      button.addEventListener("click", () => {
        const currentValue = Number(progress[task.id] || 0);
        const nextValue = clamp(currentValue + delta, 0, task.target * 2);
        progress[task.id] = nextValue;
        saveProgress();
        renderCalendar();
      });
      controls.appendChild(button);
    });

    rightSide.appendChild(controls);
  }

  taskItem.appendChild(main);
  if (task.type !== "binary") {
    taskItem.appendChild(rightSide);
  }

  return taskItem;
}

function renderCalendar() {
  const weeksMap = groupBy(plan, "week");
  const weeks = Object.entries(weeksMap).map(([weekNum, days]) => ({
    weekNum,
    days,
    title: days[0].title,
  }));

  renderWeekNav(weeks);
  container.innerHTML = "";

  weeks.forEach(({ weekNum, days, title }) => {
    const milestone = milestones.find(
      (item) => String(item.week) === String(weekNum),
    );

    if (milestone) {
      const milestoneEl = document.createElement("div");
      milestoneEl.className = "milestone-banner";
      milestoneEl.textContent = cleanText(milestone.title);
      container.appendChild(milestoneEl);
    }

    const weekEl = document.createElement("section");
    weekEl.className = "week-container";
    weekEl.id = `week-${weekNum}`;
    weekEl.dataset.week = weekNum;

    const headerButton = document.createElement("button");
    headerButton.type = "button";
    headerButton.className = "week-header";

    const headerContent = document.createElement("div");
    headerContent.className = "week-header-content";

    const titleRow = document.createElement("div");
    titleRow.className = "week-title-row";

    const weekTitle = document.createElement("div");
    weekTitle.className = "week-title";
    weekTitle.textContent = `Week ${weekNum}`;

    const weekPill = document.createElement("span");
    weekPill.className = "week-pill";
    weekPill.textContent = cleanText(title);

    const weekSubtitle = document.createElement("div");
    weekSubtitle.className = "week-subtitle";
    weekSubtitle.textContent = `${days.length} day${days.length === 1 ? "" : "s"} planned`;

    titleRow.appendChild(weekTitle);
    titleRow.appendChild(weekPill);
    headerContent.appendChild(titleRow);
    headerContent.appendChild(weekSubtitle);

    const weekProgress = document.createElement("div");
    weekProgress.className = "week-progress";

    const weekProgressText = document.createElement("span");
    weekProgressText.textContent = collapsedWeeks.has(String(weekNum))
      ? "Expand"
      : "Collapse";

    weekProgress.appendChild(weekProgressText);
    headerButton.appendChild(headerContent);
    headerButton.appendChild(weekProgress);

    const daysWrapper = document.createElement("div");
    daysWrapper.className = "days-wrapper";
    daysWrapper.hidden = collapsedWeeks.has(String(weekNum));
    daysWrapper.id = `week-days-${weekNum}`;

    headerButton.setAttribute("aria-expanded", String(!daysWrapper.hidden));
    headerButton.setAttribute("aria-controls", daysWrapper.id);

    headerButton.addEventListener("click", () => {
      const nextHidden = !daysWrapper.hidden;
      daysWrapper.hidden = nextHidden;
      headerButton.setAttribute("aria-expanded", String(!nextHidden));
      weekProgressText.textContent = nextHidden ? "Expand" : "Collapse";

      if (nextHidden) {
        collapsedWeeks.add(String(weekNum));
      } else {
        collapsedWeeks.delete(String(weekNum));
      }

      saveCollapsedWeeks();
    });

    days.forEach((day) => {
      const dayEl = document.createElement("article");
      dayEl.className = `day-container${day.date === todayStr ? " is-today" : ""}`;
      dayEl.dataset.date = day.date;

      const dayHeader = document.createElement("div");
      dayHeader.className = "day-header";

      const titleRowEl = document.createElement("div");
      titleRowEl.className = "day-title-row";

      const dayTitle = document.createElement("div");
      dayTitle.className = "day-title";
      dayTitle.textContent = `${day.date === todayStr ? "Today - " : ""}${formatDateLabel(day.date)}`;

      const dayBadge = document.createElement("span");
      dayBadge.className = "day-badge";
      dayBadge.textContent = `${day.tasks.length} task${day.tasks.length === 1 ? "" : "s"}`;

      const goal = document.createElement("div");
      goal.className = "day-theme";
      goal.textContent = `Target theme: ${cleanText(day.targetTheme)}`;

      const objective = document.createElement("p");
      objective.className = "day-goal";
      objective.textContent = buildDailyGoal(day);

      titleRowEl.appendChild(dayTitle);
      titleRowEl.appendChild(dayBadge);
      dayHeader.appendChild(titleRowEl);
      dayHeader.appendChild(goal);
      dayHeader.appendChild(objective);
      dayEl.appendChild(dayHeader);

      const subjects = groupBy(day.tasks, "subject");

      Object.entries(subjects).forEach(([subject, subjectTasks]) => {
        const subjectBlock = document.createElement("section");
        subjectBlock.className = "subject-block";

        const subjectHeading = document.createElement("h4");
        subjectHeading.textContent = subject;
        subjectBlock.appendChild(subjectHeading);

        const taskList = document.createElement("div");
        taskList.className = "task-list";

        subjectTasks.forEach((task) => {
          taskList.appendChild(renderTask(task, day.date));
        });

        subjectBlock.appendChild(taskList);
        dayEl.appendChild(subjectBlock);
      });

      daysWrapper.appendChild(dayEl);
    });

    weekEl.appendChild(headerButton);
    weekEl.appendChild(daysWrapper);
    container.appendChild(weekEl);
  });

  updateStats();
  applyFilters();
}

function updateStats() {
  const totals = {
    completed: 0,
    total: 0,
    todayCompleted: 0,
    todayTotal: 0,
    qaQs: 0,
    qaQsTarget: overallTargets.qaQuestions,
    varcRC: 0,
    varcRCTarget: overallTargets.varcRCs,
    varcVA: 0,
    varcVATarget: overallTargets.varcVA,
    dilrSets: 0,
    dilrSetsTarget: overallTargets.dilrSets,
    mocks: 0,
    mocksTarget: overallTargets.mocks,
  };

  plan.forEach((day) => {
    day.tasks.forEach((task) => {
      const completed = isTaskComplete(task);
      totals.total += 1;

      if (completed) {
        totals.completed += 1;
      }

      if (day.date === todayStr) {
        totals.todayTotal += 1;
        if (completed) {
          totals.todayCompleted += 1;
        }
      }

      if (task.type !== "binary") {
        const value = Number(progress[task.id] || 0);

        if (task.subject === "QA" && task.unit === "questions") {
          totals.qaQs += value;
        }

        if (task.subject === "VARC" && task.unit === "RCs") {
          totals.varcRC += value;
        }

        if (task.subject === "VARC" && task.unit === "questions") {
          totals.varcVA += value;
        }

        if (
          task.subject === "DILR" &&
          (task.unit === "set" || task.unit === "sets")
        ) {
          totals.dilrSets += value;
        }
      }

      if (task.id.includes("mock_full") && completed) {
        totals.mocks += 1;
      }
    });
  });

  const overallPct =
    totals.total === 0
      ? 0
      : Math.round((totals.completed / totals.total) * 100);
  overallPercent.textContent = `${overallPct}%`;
  overallBar.style.width = `${overallPct}%`;

  const lastDate = new Date(`${plan[plan.length - 1].date}T00:00:00`);
  const currentDate = new Date(`${todayStr}T00:00:00`);
  const diffDays = Math.ceil((lastDate - currentDate) / (1000 * 60 * 60 * 24));
  daysRemainingEl.textContent = String(Math.max(0, diffDays));

  const todayPct =
    totals.todayTotal === 0
      ? 0
      : Math.round((totals.todayCompleted / totals.todayTotal) * 100);
  todayBar.style.width = `${todayPct}%`;
  todayText.textContent = `${totals.todayCompleted} / ${totals.todayTotal} complete`;
  completedTotal.textContent = String(totals.completed);
  pendingTotal.textContent = String(totals.total - totals.completed);

  const dashboardProgressFill =
    dashboardCards[0]?.querySelector(".progress-bar-fill");
  if (dashboardProgressFill) {
    dashboardProgressFill.classList.toggle("is-complete", todayPct === 100);
  }
}

function applyFilters() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filterValue = filterSelect.value;

  document.querySelectorAll(".week-container").forEach((weekEl) => {
    let weekVisible = false;

    weekEl.querySelectorAll(".day-container").forEach((dayEl) => {
      let dayVisible = false;

      dayEl.querySelectorAll(".subject-block").forEach((subjectBlock) => {
        let subjectVisible = false;

        subjectBlock.querySelectorAll(".task-item").forEach((taskEl) => {
          const date = dayEl.dataset.date || "";
          const taskText = taskEl.dataset.taskText || "";
          const completed = taskEl.dataset.taskCompleted === "true";
          const matchesSearch = !searchTerm || taskText.includes(searchTerm);

          let matchesFilter = true;
          if (filterValue === "today") {
            matchesFilter = date === todayStr;
          } else if (filterValue === "pending") {
            matchesFilter = !completed;
          } else if (filterValue === "completed") {
            matchesFilter = completed;
          }

          const visible = matchesSearch && matchesFilter;
          taskEl.classList.toggle("is-hidden", !visible);

          if (visible) {
            subjectVisible = true;
            dayVisible = true;
            weekVisible = true;
          }
        });

        subjectBlock.classList.toggle("is-hidden", !subjectVisible);
      });

      dayEl.classList.toggle("is-hidden", !dayVisible);
    });

    weekEl.classList.toggle("is-hidden", !weekVisible);
  });
}

searchInput.addEventListener("input", applyFilters);
filterSelect.addEventListener("change", applyFilters);

viewTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setActiveView(tab.dataset.viewTarget);
  });
});

dailyLogDate.value = todayStr;
errorLogDate.value = todayStr;

dailyLogDate.addEventListener("change", () => {
  renderDailyLogForm(dailyLogDate.value || todayStr);
});

errorLogDate.addEventListener("change", () => {
  errorLogWeek.value = getCurrentWeek(errorLogDate.value || todayStr);
  renderErrorLogList();
});

errorLogWeek.addEventListener("change", () => {
  renderErrorLogList();
});

dailyLogForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const date = dailyLogDate.value || todayStr;
  dailyLogs[date] = {
    date,
    focus: dailyLogFocus.value.trim(),
    done: dailyLogDone.value.trim(),
    mistakes: dailyLogMistakes.value.trim(),
    next: dailyLogNext.value.trim(),
    energy: dailyLogEnergy.value,
    updatedAt: new Date().toISOString(),
  };

  saveDailyLogs();
  renderDailyLogForm(date);
  renderDailyLogList();
});

errorLogForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const week =
    errorLogWeek.value || getCurrentWeek(errorLogDate.value || todayStr);
  const date = errorLogDate.value || todayStr;
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    week,
    date,
    subject: errorLogSubject.value.trim(),
    topic: errorLogTopic.value.trim(),
    mistake: errorLogMistake.value.trim(),
    rootCause: errorLogRoot.value.trim(),
    fix: errorLogFix.value.trim(),
    reviewDate: errorLogReview.value,
    createdAt: new Date().toISOString(),
  };

  if (!errorLogs[week]) {
    errorLogs[week] = [];
  }

  errorLogs[week].unshift(entry);
  saveErrorLogs();

  errorLogForm.reset();
  errorLogWeek.value = week;
  errorLogDate.value = date;
  renderErrorLogList();
});

themeToggle.addEventListener("click", () => {
  const isDark = document.body.getAttribute("data-theme") === "dark";
  setTheme(isDark ? "light" : "dark");
});

exportButton.addEventListener("click", () => {
  const dataStr = JSON.stringify(progress, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `cat_progress_${todayStr}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

importInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = (loadEvent) => {
    try {
      progress = normalizeProgress(JSON.parse(loadEvent.target.result));
      saveProgress();
      renderCalendar();
      alert("Progress imported successfully.");
    } catch (error) {
      alert("Invalid JSON file.");
    }
  };

  reader.readAsText(file);
  event.target.value = "";
});

resetButton.addEventListener("click", () => {
  if (
    !confirm(
      "Are you sure you want to reset all progress? This cannot be undone.",
    )
  ) {
    return;
  }

  progress = normalizeProgress({});
  saveProgress();
  renderCalendar();
});

renderDailyLogView();
renderErrorLogView();
setActiveView(localStorage.getItem(STORAGE_KEYS.activeView) || "planner-view");
setTheme(localStorage.getItem(STORAGE_KEYS.theme) || "light");
renderCalendar();
