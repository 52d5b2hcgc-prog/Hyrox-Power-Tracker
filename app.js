const STORAGE_KEY = "hyrox-power-tracker-v1";
const TARGET_ROUNDS = 6;
let deferredInstallPrompt = null;

const seedRecords = [
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Farmer carry", weight: 24, reps: 50, rounds: 3, multiplier: 1, unit: "seconds" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Wall ball", weight: 6, reps: 17, rounds: 5, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Push up", weight: 1, reps: 64, rounds: 1, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Goblet squat", weight: 16, reps: 15, rounds: 6, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Bent over row", weight: 20, reps: 12, rounds: 3, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Lateral lunges", weight: 10, reps: 42, rounds: 1, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Dead lift", weight: 35, reps: 12, rounds: 3, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Front squat", weight: 20, reps: 15, rounds: 2, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Hip thrust", weight: 12, reps: 15, rounds: 6, multiplier: 1, unit: "reps" },
  { date: "2026-04-08", workoutDay: "Wednesday Week 1", exercise: "Bulgarian split squat", weight: 12, reps: 72, rounds: 1, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Dead lift", weight: 40, reps: 12, rounds: 3, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Row", weight: 30, reps: 12, rounds: 3, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Wall ball", weight: 6, reps: 17, rounds: 5, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Front squat", weight: 20, reps: 12, rounds: 5, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Push up", weight: 1, reps: 12, rounds: 6, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Lateral lunges", weight: 10, reps: 12, rounds: 6, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Russian swing", weight: 20, reps: 12, rounds: 6, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Gorilla rows", weight: 40, reps: 110, rounds: 1, multiplier: 1, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Sunday Week 1", exercise: "Grip", weight: 7.5, reps: 8, rounds: 6, multiplier: 2, unit: "holds" },
  { date: "2026-04-12", workoutDay: "Power Circuit", exercise: "Renegade row", weight: 7.5, reps: 12, rounds: 6, multiplier: 2, unit: "reps" },
  { date: "2026-04-12", workoutDay: "Power Circuit", exercise: "Bulgarian split squat", weight: 12.5, reps: 12, rounds: 6, multiplier: 1, unit: "reps" }
].map((record, index) => ({ ...record, id: `seed-${index + 1}` }));

const $ = (selector) => document.querySelector(selector);

let records = loadRecords();
let editId = null;

const form = $("#entryForm");
const fields = {
  date: $("#date"),
  workoutDay: $("#workoutDay"),
  exercise: $("#exercise"),
  weight: $("#weight"),
  reps: $("#reps"),
  rounds: $("#rounds"),
  multiplier: $("#multiplier"),
  unit: $("#unit")
};

function loadRecords() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return seedRecords;

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : seedRecords;
  } catch {
    return seedRecords;
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function score(record) {
  return Number(record.weight) * Number(record.reps) * Number(record.rounds) * Number(record.multiplier || 1);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-MY", { maximumFractionDigits: 1 }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-MY", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function unique(list) {
  return [...new Set(list)].sort((a, b) => a.localeCompare(b));
}

function hydrateOptions() {
  fields.exercise.innerHTML = $("#exerciseOptions").innerHTML;
  const exerciseNames = unique([...records.map((record) => record.exercise), ...[...fields.exercise.options].map((option) => option.value)]);
  fields.exercise.innerHTML = exerciseNames.map((name) => `<option>${name}</option>`).join("");
  $("#chartExercise").innerHTML = exerciseNames.map((name) => `<option>${name}</option>`).join("");

  const days = unique(records.map((record) => record.workoutDay));
  $("#dayFilter").innerHTML = `<option value="all">All days</option>${days.map((day) => `<option>${day}</option>`).join("")}`;
}

function setDefaultDate() {
  fields.date.value = new Date().toISOString().slice(0, 10);
}

function readForm() {
  return {
    id: editId || `entry-${Date.now()}`,
    date: fields.date.value,
    workoutDay: fields.workoutDay.value.trim() || "Custom",
    exercise: fields.exercise.value.trim(),
    weight: Number(fields.weight.value),
    reps: Number(fields.reps.value),
    rounds: Number(fields.rounds.value),
    multiplier: Number(fields.multiplier.value),
    unit: fields.unit.value
  };
}

function fillForm(record) {
  editId = record.id;
  fields.date.value = record.date;
  fields.workoutDay.value = record.workoutDay;
  fields.exercise.value = record.exercise;
  fields.weight.value = record.weight;
  fields.reps.value = record.reps;
  fields.rounds.value = record.rounds;
  fields.multiplier.value = record.multiplier || 1;
  fields.unit.value = record.unit || "reps";
  $("#saveEntry").textContent = "Update entry";
  updateLiveScore();
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetForm() {
  editId = null;
  form.reset();
  setDefaultDate();
  fields.rounds.value = TARGET_ROUNDS;
  fields.reps.value = 12;
  fields.weight.value = 0;
  $("#saveEntry").textContent = "Save entry";
  updateLiveScore();
}

function updateLiveScore() {
  const record = readForm();
  const total = score(record);
  $("#liveScore").textContent = formatNumber(total);
  $("#liveFormula").textContent = `${formatNumber(record.weight)} kg x ${formatNumber(record.reps)} ${record.unit} x ${formatNumber(record.rounds)} rounds x ${record.multiplier}`;
}

function updateSummary(filteredRecords = records) {
  const total = filteredRecords.reduce((sum, record) => sum + score(record), 0);
  const byExercise = filteredRecords.reduce((map, record) => {
    map[record.exercise] = (map[record.exercise] || 0) + score(record);
    return map;
  }, {});
  const best = Object.entries(byExercise).sort((a, b) => b[1] - a[1])[0];
  const sessionCount = new Set(filteredRecords.map((record) => record.date)).size;
  const hit = filteredRecords.filter((record) => Number(record.rounds) >= TARGET_ROUNDS).length;

  $("#totalVolume").textContent = formatNumber(total);
  $("#bestExercise").textContent = best ? best[0] : "-";
  $("#targetHit").textContent = `${hit}/${filteredRecords.length}`;
  $("#sessionCount").textContent = sessionCount;
}

function getFilteredRecords() {
  const search = $("#search").value.trim().toLowerCase();
  const day = $("#dayFilter").value;
  return records
    .filter((record) => day === "all" || record.workoutDay === day)
    .filter((record) => {
      if (!search) return true;
      return `${record.exercise} ${record.workoutDay}`.toLowerCase().includes(search);
    })
    .sort((a, b) => `${b.date}${b.id}`.localeCompare(`${a.date}${a.id}`));
}

function renderTable() {
  const filteredRecords = getFilteredRecords();
  $("#recordsBody").innerHTML = filteredRecords.map((record) => {
    const targetClass = Number(record.rounds) >= TARGET_ROUNDS ? "target" : "target under";
    const targetText = Number(record.rounds) >= TARGET_ROUNDS ? "target" : `${TARGET_ROUNDS - Number(record.rounds)} to go`;
    return `
      <tr>
        <td>${formatDate(record.date)}</td>
        <td>${record.workoutDay}</td>
        <td>${record.exercise}</td>
        <td>${formatNumber(record.weight)} kg</td>
        <td>${formatNumber(record.reps)} ${record.unit}</td>
        <td><span class="${targetClass}">${formatNumber(record.rounds)} / ${TARGET_ROUNDS} ${targetText}</span></td>
        <td><strong>${formatNumber(score(record))}</strong></td>
        <td>
          <button class="row-action" type="button" data-edit="${record.id}">Edit</button>
          <button class="row-action" type="button" data-delete="${record.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join("");
  updateSummary(filteredRecords);
}

function drawChart() {
  const canvas = $("#progressChart");
  const context = canvas.getContext("2d");
  const exercise = $("#chartExercise").value;
  const data = records
    .filter((record) => record.exercise === exercise)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((record) => ({ label: formatDate(record.date), total: score(record), rounds: record.rounds }));

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const padding = { top: 30, right: 32, bottom: 62, left: 76 };
  const width = canvas.width - padding.left - padding.right;
  const height = canvas.height - padding.top - padding.bottom;

  context.strokeStyle = "#d9dee5";
  context.lineWidth = 1;
  for (let index = 0; index <= 4; index += 1) {
    const y = padding.top + (height / 4) * index;
    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(canvas.width - padding.right, y);
    context.stroke();
  }

  if (!data.length) {
    context.fillStyle = "#68707a";
    context.font = "24px system-ui";
    context.fillText("Choose an exercise to see progress.", padding.left, 170);
    $("#chartNote").textContent = "Add more dated entries to see your improvement line.";
    return;
  }

  const max = Math.max(...data.map((point) => point.total), 1);
  const points = data.map((point, index) => {
    const x = data.length === 1 ? padding.left + width / 2 : padding.left + (width / (data.length - 1)) * index;
    const y = padding.top + height - (point.total / max) * height;
    return { ...point, x, y };
  });

  context.strokeStyle = "#285f8f";
  context.lineWidth = 4;
  context.beginPath();
  points.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  });
  context.stroke();

  points.forEach((point) => {
    context.fillStyle = point.rounds >= TARGET_ROUNDS ? "#2f7d5b" : "#c95445";
    context.beginPath();
    context.arc(point.x, point.y, 8, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#181c20";
    context.font = "20px system-ui";
    context.textAlign = "center";
    context.fillText(formatNumber(point.total), point.x, point.y - 16);
    context.fillStyle = "#68707a";
    context.font = "17px system-ui";
    context.fillText(point.label.replace(" 2026", ""), point.x, canvas.height - 28);
  });

  context.textAlign = "left";
  context.fillStyle = "#68707a";
  context.font = "18px system-ui";
  context.fillText(`Max ${formatNumber(max)}`, 18, padding.top + 8);

  const first = data[0].total;
  const last = data[data.length - 1].total;
  const change = first ? ((last - first) / first) * 100 : 0;
  $("#chartNote").textContent = data.length > 1
    ? `${exercise}: ${change >= 0 ? "+" : ""}${formatNumber(change)}% from first to latest entry.`
    : `${exercise}: add another date to measure improvement.`;
}

function render() {
  hydrateOptions();
  renderTable();
  drawChart();
}

function exportCsv() {
  const header = ["date", "workout_day", "exercise", "weight_kg", "reps_or_seconds", "rounds", "multiplier", "unit", "work_score"];
  const rows = records.map((record) => [
    record.date,
    record.workoutDay,
    record.exercise,
    record.weight,
    record.reps,
    record.rounds,
    record.multiplier || 1,
    record.unit,
    score(record)
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "hyrox-power-tracker.csv";
  link.click();
  URL.revokeObjectURL(url);
}

form.addEventListener("input", updateLiveScore);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const record = readForm();
  if (editId) records = records.map((item) => item.id === editId ? record : item);
  else records = [record, ...records];
  saveRecords();
  resetForm();
  render();
});

$("#recordsBody").addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const record = records.find((item) => item.id === editButton.dataset.edit);
    if (record) fillForm(record);
  }
  if (deleteButton) {
    records = records.filter((item) => item.id !== deleteButton.dataset.delete);
    saveRecords();
    render();
  }
});

$("#search").addEventListener("input", renderTable);
$("#dayFilter").addEventListener("change", renderTable);
$("#chartExercise").addEventListener("change", drawChart);
$("#exportCsv").addEventListener("click", exportCsv);
$("#resetDemo").addEventListener("click", () => {
  records = seedRecords;
  saveRecords();
  resetForm();
  render();
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $("#installApp").hidden = false;
});

$("#installApp").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  $("#installApp").hidden = true;
});

setDefaultDate();
resetForm();
render();
