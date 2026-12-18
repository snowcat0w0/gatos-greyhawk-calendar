/**
 * Gato's Greyhawk Calendar
 *
 * 1. Sets the core v13 world calendar (CONFIG.time.worldCalendarConfig) to the Greyhawk Common Year.
 * 2. The date shown is world time + a calendar offset (world setting `epochOffset`). Moving the calendar to a given date
 *    only changes that offset, so no in-world time passes and timed buffs/effects are untouched. The GM's +/- buttons
 *    advance real world time (game.time.advance), so durations run as usual.
 * 3. A small date panel sits above the player list: date, weekday, time, season and the two moons.
 */
import {
  MONTHS, WEEKDAYS, MOONS, GREYHAWK_CALENDAR, dateToSeconds, secondsToDate, seasonOf, moonPhase
} from "./calendar.js";

const MODULE_ID = "gatos-greyhawk-calendar";
const PANEL_ID = "gatos-gh-calendar";
const t = (key, data) => (data ? game.i18n.format(`GATOSGH.${key}`, data) : game.i18n.localize(`GATOSGH.${key}`));

/* -------------------------------------------- */
/*  Date API                                    */
/* -------------------------------------------- */

function offset() {
  return Number(game.settings.get(MODULE_ID, "epochOffset")) || 0;
}

/** Current Greyhawk date parts, with month/weekday/season/moon info attached. */
export function now() {
  return describe(secondsToDate((game.time.worldTime ?? 0) + offset()));
}

function describe(d) {
  const month = MONTHS[d.month];
  return {
    ...d,
    monthData: month,
    weekday: WEEKDAYS[d.dayOfWeek],
    season: seasonOf(d.dayOfYear),
    moons: MOONS.map((m) => moonPhase(m, d.dayOfYear))
  };
}

const pad = (v) => String(v).padStart(2, "0");

/** "CY 570년 레디리트 1일 (스타데이)" — festivals read "니드페스트 4일째". */
export function formatDate(d = now()) {
  const m = d.monthData;
  const day = d.dayOfMonth + 1;
  return m.festival
    ? t("DateFestival", { year: d.year, month: m.name, day, weekday: d.weekday.name })
    : t("Date", { year: d.year, month: m.name, number: m.number, day, weekday: d.weekday.name });
}

export function formatTime(d = now()) {
  return `${pad(d.hour)}:${pad(d.minute)}`;
}

/** Move the calendar so the current moment reads as the given date. No world time passes. */
export async function setDate({ year, month, day = 1, hour = 0, minute = 0 }) {
  const target = dateToSeconds({ year, month, day, hour, minute });
  return game.settings.set(MODULE_ID, "epochOffset", target - (game.time.worldTime ?? 0));
}

/* -------------------------------------------- */
/*  Panel                                       */
/* -------------------------------------------- */

function render() {
  if (!game.ready) return;
  let el = document.getElementById(PANEL_ID);
  if (!el) {
    el = document.createElement("section");
    el.id = PANEL_ID;
    el.addEventListener("click", onClick);
    const players = document.getElementById("players");
    if (players) players.before(el);
    else { el.classList.add("floating"); document.body.append(el); }
  }
  const d = now();
  const m = d.monthData;
  const moons = d.moons.map((mo) => {
    const title = `${mo.name} (${mo.en}) — ${mo.phase.name}${mo.daysToFull ? ` · ${t("DaysToFull", { days: mo.daysToFull })}` : ` · ${t("FullToday")}`}`;
    return `<span class="moon" data-tooltip="${foundry.utils.escapeHTML(title)}">${mo.phase.icon}<small>${mo.name}</small></span>`;
  }).join("");
  const enDate = `${m.en} ${d.dayOfMonth + 1}, ${d.year} CY (${d.weekday.en})`;
  const season = d.season ? `<span class="season">${d.season.name}</span>` : "";
  const gm = game.user.isGM ? `
    <div class="gh-controls">
      <button type="button" data-action="advance" data-seconds="-3600" data-tooltip="${t("Back1h")}">−1h</button>
      <button type="button" data-action="advance" data-seconds="3600" data-tooltip="${t("Fwd1h")}">+1h</button>
      <button type="button" data-action="advance" data-seconds="28800" data-tooltip="${t("Fwd8h")}">+8h</button>
      <button type="button" data-action="advance" data-seconds="86400" data-tooltip="${t("Fwd1d")}">+1d</button>
      <button type="button" data-action="announce" data-tooltip="${t("Announce")}"><i class="fa-solid fa-bullhorn"></i></button>
      <button type="button" data-action="configure" data-tooltip="${t("SetDate")}"><i class="fa-solid fa-calendar-days"></i></button>
    </div>` : "";
  el.innerHTML = `
    <div class="gh-date" data-tooltip="${foundry.utils.escapeHTML(enDate)}">${formatDate(d)}</div>
    <div class="gh-sub"><span class="time">${formatTime(d)}</span>${season}<span class="moons">${moons}</span></div>
    ${gm}`;
  el.classList.toggle("festival", !!m.festival);
}

async function onClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button || !game.user.isGM) return;
  switch (button.dataset.action) {
    case "advance": return game.time.advance(Number(button.dataset.seconds));
    case "announce": return announce();
    case "configure": return openDateDialog();
  }
}

async function announce() {
  const d = now();
  const moons = d.moons.map((m) => `${m.phase.icon} ${m.name} ${m.phase.name}`).join(" · ");
  const season = d.season ? ` · ${d.season.name}` : "";
  return ChatMessage.create({
    speaker: { alias: t("Title") },
    content: `<div class="gatos-gh-announce"><strong>${formatDate(d)}</strong><br>${formatTime(d)}${season}<br>${moons}</div>`
  });
}

async function openDateDialog() {
  const d = now();
  const options = MONTHS.map((m, i) => {
    const label = m.festival ? `${m.name} (${m.en}, ${t("Festival")})` : `${m.number}월 ${m.name} (${m.en})`;
    return `<option value="${i}" ${i === d.month ? "selected" : ""}>${foundry.utils.escapeHTML(label)}</option>`;
  }).join("");
  const content = `
    <p class="hint">${t("SetDateHint")}</p>
    <div class="form-group"><label>${t("Year")}</label><input type="number" name="year" value="${d.year}" step="1"></div>
    <div class="form-group"><label>${t("Month")}</label><select name="month">${options}</select></div>
    <div class="form-group"><label>${t("Day")}</label><input type="number" name="day" value="${d.dayOfMonth + 1}" min="1" max="28" step="1"></div>
    <div class="form-group"><label>${t("Time")}</label>
      <input type="number" name="hour" value="${d.hour}" min="0" max="23" step="1"> :
      <input type="number" name="minute" value="${d.minute}" min="0" max="59" step="1"></div>`;
  const data = await foundry.applications.api.DialogV2.prompt({
    window: { title: t("SetDate"), icon: "fa-solid fa-calendar-days" },
    classes: ["gatos-gh-dialog"],
    content,
    ok: {
      label: t("Apply"),
      callback: (_event, button) => {
        const f = button.form.elements;
        return {
          year: Math.trunc(Number(f.year.value)), month: Number(f.month.value), day: Number(f.day.value),
          hour: Number(f.hour.value), minute: Number(f.minute.value)
        };
      }
    },
    rejectClose: false
  });
  if (!data) return;
  const max = MONTHS[data.month].days;
  if (!Number.isFinite(data.year) || !(data.day >= 1 && data.day <= max)) {
    return ui.notifications.warn(t("BadDay", { month: MONTHS[data.month].name, max }));
  }
  data.hour = Math.min(Math.max(Math.trunc(data.hour) || 0, 0), 23);
  data.minute = Math.min(Math.max(Math.trunc(data.minute) || 0, 0), 59);
  await setDate(data);
}

/* -------------------------------------------- */
/*  Hooks                                       */
/* -------------------------------------------- */

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "epochOffset", {
    scope: "world",
    config: false,
    type: Number,
    default: 0,
    onChange: () => render()
  });
  // game.time is built after init and reads this config then.
  CONFIG.time.worldCalendarConfig = GREYHAWK_CALENDAR;
  game.time?.initializeCalendar();
  game.modules.get(MODULE_ID).api = { now, formatDate, formatTime, setDate, dateToSeconds, secondsToDate };
});

Hooks.once("ready", render);
Hooks.on("updateWorldTime", () => render());
Hooks.on("renderPlayers", () => {
  // Keep the panel directly above the player list if the list was re-created.
  const el = document.getElementById(PANEL_ID);
  const players = document.getElementById("players");
  if (el && players && el.nextElementSibling !== players) players.before(el);
});
