// --- STATE & INITIALIZATION ---
// We now store progress by task.id instead of by day date
let progress = JSON.parse(localStorage.getItem("catTrackerProgress")) || {};
const todayStr = new Date().toLocaleDateString("en-CA");

// Initialize missing progress entries
plan.forEach((day) => {
  day.tasks.forEach((task) => {
    if (progress[task.id] === undefined) {
      progress[task.id] = task.type === "binary" ? false : 0;
    }
  });
});

function saveProgress() {
  localStorage.setItem("catTrackerProgress", JSON.stringify(progress));
  updateStats();
}

// --- DOM ELEMENTS ---
const container = document.getElementById("calendar-container");
const overallPercent = document.getElementById("overall-percent");
const overallBar = document.getElementById("overall-bar");
const daysRemainingEl = document.getElementById("days-remaining");
const dashboardStats = document.querySelector(".dashboard-stats"); // We will dynamically rewrite this

// Search & Filter
const searchInput = document.getElementById("search-input");
const filterSelect = document.getElementById("filter-select");
const themeToggle = document.getElementById("theme-toggle");

// --- UTILS ---
function groupBy(array, key) {
  return array.reduce((result, currentValue) => {
    (result[currentValue[key]] = result[currentValue[key]] || []).push(
      currentValue,
    );
    return result;
  }, {});
}

// --- RENDERING CALENDAR ---
function renderCalendar() {
  container.innerHTML = "";

  const weeks = groupBy(plan, "week");

  for (const [weekNum, days] of Object.entries(weeks)) {
    // 1. Check for Milestones
    const weekMilestone = milestones.find((m) => m.week == weekNum);
    if (weekMilestone) {
      const milestoneEl = document.createElement("div");
      milestoneEl.className = "milestone-banner";
      milestoneEl.style.cssText =
        "background: var(--accent-color); color: white; padding: 12px 24px; border-radius: var(--radius); margin-bottom: 24px; font-weight: 600; text-align: center;";
      milestoneEl.innerText = weekMilestone.title;
      container.appendChild(milestoneEl);
    }

    const weekTitle = days[0].title;

    // 2. Week Container
    const weekEl = document.createElement("div");
    weekEl.className = "week-container";
    weekEl.setAttribute("data-week", weekNum);

    const headerEl = document.createElement("div");
    headerEl.className = "week-header";
    headerEl.innerHTML = `
            <div class="week-title">Week ${weekNum}</div>
            <div class="week-progress">
                <span style="font-size: 0.85rem; color: var(--text-muted);">${weekTitle}</span>
            </div>
        `;

    const daysWrapper = document.createElement("div");
    daysWrapper.className = "days-wrapper";

    headerEl.addEventListener("click", () => {
      daysWrapper.style.display =
        daysWrapper.style.display === "none" ? "block" : "none";
    });

    // 3. Render Days
    days.forEach((day) => {
      const dateObj = new Date(day.date);
      const dateDisplay = dateObj.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        weekday: "long",
      });

      const dayEl = document.createElement("div");
      dayEl.className = "day-container";
      dayEl.setAttribute("data-date", day.date);

      // Day Header (Goal focused)
      const dayHeader = document.createElement("div");
      dayHeader.className = "day-header";
      dayHeader.style.cssText =
        "display: flex; flex-direction: column; align-items: flex-start; gap: 4px;";
      dayHeader.innerHTML = `
                <div style="font-size: 1rem; font-weight: 700; color: var(--text-main);">
                    ${day.date === todayStr ? "⭐ " : ""}${dateDisplay}
                </div>
                <div style="font-size: 0.85rem; color: var(--accent-color); font-weight: 600;">
                    🎯 Goal: ${day.targetTheme}
                </div>
            `;
      dayEl.appendChild(dayHeader);

      // Group tasks by subject (QA, VARC, DILR, Admin)
      const subjects = groupBy(day.tasks, "subject");

      for (const [subj, subjTasks] of Object.entries(subjects)) {
        const subjBlock = document.createElement("div");
        subjBlock.style.cssText = "margin-top: 16px;";
        subjBlock.innerHTML = `<h4 style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); border-bottom: 1px solid var(--border-color); padding-bottom: 4px; margin-bottom: 12px;">${subj}</h4>`;

        subjTasks.forEach((task) => {
          const taskRow = document.createElement("div");
          taskRow.className = "task-item";
          taskRow.setAttribute(
            "data-task-text",
            task.title.toLowerCase() + " " + task.topic.toLowerCase(),
          );
          taskRow.style.cssText =
            "display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;";

          const leftCol = document.createElement("div");
          leftCol.style.flex = "1";

          // BINARY TASK (Checkbox)
          if (task.type === "binary") {
            const isCompleted = progress[task.id];
            leftCol.innerHTML = `
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="checkbox" class="task-checkbox" ${isCompleted ? "checked" : ""} style="width: 18px; height: 18px;">
                                <span style="font-weight: 500; ${isCompleted ? "text-decoration: line-through; color: var(--text-muted);" : ""}">${task.title}</span>
                            </label>
                        `;

            const checkbox = leftCol.querySelector("input");
            checkbox.addEventListener("change", (e) => {
              progress[task.id] = e.target.checked;
              saveProgress();
              renderCalendar(); // Re-render to update strikethrough and stats
            });
            taskRow.appendChild(leftCol);
          }
          // NUMERIC TASK (Progress + Buttons)
          else {
            const currentVal = progress[task.id];
            const pct = Math.min(
              100,
              Math.round((currentVal / task.target) * 100),
            );

            leftCol.innerHTML = `
                            <div style="font-weight: 500; margin-bottom: 4px;">${task.title}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">
                                Progress: ${currentVal} / ${task.target} ${task.unit}
                            </div>
                            <div class="progress-bar-bg" style="height: 6px; width: 100%; max-width: 200px;">
                                <div class="progress-bar-fill" style="width: ${pct}%; background: ${pct >= 100 ? "#10b981" : "var(--accent-color)"};"></div>
                            </div>
                        `;

            const rightCol = document.createElement("div");
            rightCol.style.cssText = "display: flex; gap: 6px;";

            const btnMinus = document.createElement("button");
            btnMinus.innerText = "-1";
            btnMinus.className = "btn";
            btnMinus.style.padding = "4px 8px";

            const btnPlus1 = document.createElement("button");
            btnPlus1.innerText = "+1";
            btnPlus1.className = "btn";
            btnPlus1.style.padding = "4px 8px";

            const btnPlus5 = document.createElement("button");
            btnPlus5.innerText = "+5";
            btnPlus5.className = "btn";
            btnPlus5.style.padding = "4px 8px";

            // Event Listeners for numeric updates
            const updateNumeric = (change) => {
              let newVal = progress[task.id] + change;
              if (newVal < 0) newVal = 0;
              if (newVal > task.target * 2) newVal = task.target * 2; // Prevent crazy over-clicking
              progress[task.id] = newVal;
              saveProgress();
              renderCalendar(); // Re-render to show updated bar
            };

            btnMinus.onclick = () => updateNumeric(-1);
            btnPlus1.onclick = () => updateNumeric(1);
            btnPlus5.onclick = () => updateNumeric(5);

            rightCol.appendChild(btnMinus);
            rightCol.appendChild(btnPlus1);
            rightCol.appendChild(btnPlus5);

            taskRow.appendChild(leftCol);
            taskRow.appendChild(rightCol);
          }

          subjBlock.appendChild(taskRow);
        });
        dayEl.appendChild(subjBlock);
      }

      daysWrapper.appendChild(dayEl);
    });

    weekEl.appendChild(headerEl);
    weekEl.appendChild(daysWrapper);
    container.appendChild(weekEl);
  }

  updateStats();
}

// --- CALCULATIONS & STATS ---
function updateStats() {
  let totals = {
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
    tasksDone: 0,
    tasksTotal: 0,
  };

  // Calculate current progress across all tasks
  plan.forEach((day) => {
    day.tasks.forEach((task) => {
      totals.tasksTotal++;

      if (task.type === "binary") {
        if (progress[task.id]) totals.tasksDone++;
      } else {
        const val = progress[task.id];
        if (val >= task.target) totals.tasksDone++; // Consider numeric task "done" if target hit

        // Accumulate specific metrics
        if (task.subject === "QA" && task.unit === "questions")
          totals.qaQs += val;
        if (task.subject === "VARC" && task.unit === "RCs")
          totals.varcRC += val;
        if (task.subject === "VARC" && task.unit === "questions")
          totals.varcVA += val;
        if (
          task.subject === "DILR" &&
          (task.unit === "set" || task.unit === "sets")
        )
          totals.dilrSets += val;
      }

      // Count mocks specifically based on ID/unit
      if (task.id.includes("mock_full") && progress[task.id]) totals.mocks++;
    });
  });

  // Update Sidebar Overall Percent
  const overallPct =
    totals.tasksTotal === 0
      ? 0
      : Math.round((totals.tasksDone / totals.tasksTotal) * 100);
  overallPercent.innerText = `${overallPct}%`;
  overallBar.style.width = `${overallPct}%`;

  // Update Days Remaining
  const lastDate = new Date(plan[plan.length - 1].date);
  const currentDate = new Date(todayStr);
  const diffTime = lastDate - currentDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  daysRemainingEl.innerText = diffDays > 0 ? diffDays : 0;

  // --- REWRITE DASHBOARD STATS ---
  // Instead of total tasks, we show the targeted metrics you requested
  dashboardStats.innerHTML = `
        <div class="stat-card highlight">
            <h3>QA Progress</h3>
            <p class="large-stat" style="font-size: 1.5rem;">${totals.qaQs} <span style="font-size: 1rem; color: var(--text-muted)">/ ${totals.qaQsTarget} Qs</span></p>
            <div class="progress-bar-bg" style="margin-top: 10px;">
                <div class="progress-bar-fill" style="width: ${Math.min(100, (totals.qaQs / totals.qaQsTarget) * 100)}%;"></div>
            </div>
        </div>
        <div class="stat-card">
            <h3>VARC Progress</h3>
            <p style="font-size: 1.1rem; font-weight: 600;">${totals.varcRC} <span style="font-size: 0.85rem; color: var(--text-muted)">/ ${totals.varcRCTarget} RCs</span></p>
            <p style="font-size: 1.1rem; font-weight: 600; margin-top: 5px;">${totals.varcVA} <span style="font-size: 0.85rem; color: var(--text-muted)">/ ${totals.varcVATarget} VA</span></p>
        </div>
        <div class="stat-card">
            <h3>DILR & Mocks</h3>
            <p style="font-size: 1.1rem; font-weight: 600;">${totals.dilrSets} <span style="font-size: 0.85rem; color: var(--text-muted)">/ ${totals.dilrSetsTarget} Sets</span></p>
            <p style="font-size: 1.1rem; font-weight: 600; margin-top: 5px;">${totals.mocks} <span style="font-size: 0.85rem; color: var(--text-muted)">/ ${totals.mocksTarget} Mocks</span></p>
        </div>
    `;

  applyFilters();
}

// --- SEARCH & FILTERING ---
function applyFilters() {
  const searchTerm = searchInput.value.toLowerCase();
  const filterValue = filterSelect.value; // "all", "today", "pending", "completed"

  document.querySelectorAll(".week-container").forEach((week) => {
    let hasVisibleTasksInWeek = false;

    week.querySelectorAll(".day-container").forEach((day) => {
      let hasVisibleTasksInDay = false;
      const date = day.getAttribute("data-date");

      day.querySelectorAll(".task-item").forEach((task) => {
        const text = task.getAttribute("data-task-text");
        // Check if task is "completed" for filtering purposes
        let isCompleted = false;
        const checkbox = task.querySelector('input[type="checkbox"]');
        if (checkbox) {
          isCompleted = checkbox.checked;
        } else {
          // It's a numeric task, check if progress text shows target met
          const progText = task.innerText; // crude but works for UI filter
          const nums = progText.match(/Progress:\s*(\d+)\s*\/\s*(\d+)/);
          if (nums && parseInt(nums[1]) >= parseInt(nums[2])) {
            isCompleted = true;
          }
        }

        let matchesSearch = text.includes(searchTerm);
        let matchesFilter = true;

        if (filterValue === "today") matchesFilter = date === todayStr;
        if (filterValue === "pending") matchesFilter = !isCompleted;
        if (filterValue === "completed") matchesFilter = isCompleted;

        if (matchesSearch && matchesFilter) {
          task.style.display = "flex";
          hasVisibleTasksInDay = true;
          hasVisibleTasksInWeek = true;
        } else {
          task.style.display = "none";
        }
      });

      // Hide the subject headers if all tasks under it are hidden
      day.querySelectorAll("div > h4").forEach((header) => {
        const parentBlock = header.parentElement;
        const visibleTasks = Array.from(
          parentBlock.querySelectorAll(".task-item"),
        ).filter((t) => t.style.display !== "none");
        header.style.display = visibleTasks.length ? "block" : "none";
      });

      day.style.display = hasVisibleTasksInDay ? "block" : "none";
    });

    week.style.display = hasVisibleTasksInWeek ? "block" : "none";
  });
}

searchInput.addEventListener("input", applyFilters);
filterSelect.addEventListener("change", applyFilters);

// --- THEME & DATA MANAGEMENT ---
const savedTheme = localStorage.getItem("catTheme") || "light";
if (savedTheme === "dark") document.body.setAttribute("data-theme", "dark");

themeToggle.addEventListener("click", () => {
  const isDark = document.body.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.body.removeAttribute("data-theme");
    localStorage.setItem("catTheme", "light");
  } else {
    document.body.setAttribute("data-theme", "dark");
    localStorage.setItem("catTheme", "dark");
  }
});

document.getElementById("export-btn").addEventListener("click", () => {
  const dataStr = JSON.stringify(progress, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `cat_progress_${todayStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("import-file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    try {
      progress = JSON.parse(event.target.result);
      saveProgress();
      renderCalendar();
      alert("Progress imported successfully!");
    } catch (err) {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
});

document.getElementById("reset-btn").addEventListener("click", () => {
  if (
    confirm(
      "Are you sure you want to reset all progress? This cannot be undone.",
    )
  ) {
    progress = {};
    plan.forEach((day) => {
      day.tasks.forEach((task) => {
        progress[task.id] = task.type === "binary" ? false : 0;
      });
    });
    saveProgress();
    renderCalendar();
  }
});

// --- BOOTSTRAP ---
renderCalendar();
