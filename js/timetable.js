(() => {
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const CALENDAR_URL =
    "https://unito.prod.up.cineca.it:443/api/FiltriICal/impegniICal?id=6abe1cfc6d9285003ef6fa8b";
  const FETCHERS = [
    () => "orario.ics?" + Date.now(),
    (url) => url,
    (url) => "https://corsproxy.io/?" + encodeURIComponent(url),
    (url) => "https://api.allorigins.win/raw?url=" + encodeURIComponent(url),
  ];
  const COURSES = [
    { group: "Computer science", match: "machine & deep learning", label: "Neural Networks", color: "#d94f3d" },
    { group: "Computer science", match: "introduction to data mining", label: "Machine Learning", color: "#ec8a2c", times: { 2: ["14:15", "16:15"], 4: ["09:00", "11:00"] } },
    { group: "Computer science", match: "programming for data science", label: "Programming for Data Science", color: "#cfa11a" },
    { group: "Biochemistry, Cellular and Molecular Biology", match: "cell signaling", label: "Biochem · Cell signaling, metabolism, immunology", color: "#1d4ea8" },
    { group: "Biochemistry, Cellular and Molecular Biology", match: "structural biochemistry", label: "Biochem · Structural biochemistry", color: "#3b82d6" },
    { group: "Biochemistry, Cellular and Molecular Biology", match: "modeling and quantitative", label: "Biochem · Modeling & quantitative approaches", color: "#74b3ee" },
    { group: "Tissue Pathophysiology and Genetics", match: "general pathology", label: "Tissue · General pathology", color: "#0b5f63" },
    { group: "Tissue Pathophysiology and Genetics", match: "basic histology", label: "Tissue · Histology & embryology", color: "#12807d" },
    { group: "Tissue Pathophysiology and Genetics", match: "basic and medical genetics", label: "Tissue · Medical genetics", color: "#25a79a" },
    { group: "Tissue Pathophysiology and Genetics", match: "organ disease", label: "Tissue · Organ disease pathology", color: "#4fbf9a" },
    { group: "Tissue Pathophysiology and Genetics", match: "imaging techniques", label: "Tissue · Imaging & microscopy", color: "#7fd0b0" },
  ];

  function parseDate(value) {
    const match = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?(Z)?$/);
    if (!match) return null;
    const parts = [
      Number(match[1]), Number(match[2]) - 1, Number(match[3]),
      Number(match[4] || 0), Number(match[5] || 0), Number(match[6] || 0),
    ];
    return match[7] ? new Date(Date.UTC(...parts)) : new Date(...parts);
  }

  function parseICS(text) {
    const lines = text.replace(/\r/g, "").replace(/\n[ \t]/g, "").split("\n");
    const unescape = (value) =>
      value.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
    const parsed = [];
    let event = null;

    for (const line of lines) {
      if (line === "BEGIN:VEVENT") {
        event = {};
        continue;
      }
      if (line === "END:VEVENT") {
        if (event && event.start) parsed.push(event);
        event = null;
        continue;
      }
      if (!event) continue;

      const separator = line.indexOf(":");
      if (separator < 0) continue;
      const [name, ...parameters] = line.slice(0, separator).split(";");
      const value = line.slice(separator + 1);
      if (name === "SUMMARY") event.title = unescape(value);
      else if (name === "LOCATION") event.location = unescape(value);
      else if (name === "DESCRIPTION") event.description = unescape(value);
      else if (name === "DTSTART") {
        event.start = parseDate(value);
        event.allDay = parameters.includes("VALUE=DATE");
      } else if (name === "DTEND") event.end = parseDate(value);
    }

    return parsed
      .filter((event) => event.start)
      .map((event) => ({
        ...event,
        title: (event.title || "(untitled)").trim(),
        end: event.end || new Date(event.start.getTime() + 60 * 60 * 1000),
      }))
      .sort((a, b) => a.start - b.start);
  }

  function applyCourses(events) {
    return events.flatMap((event) => {
      const course = COURSES.find((item) =>
        event.title.toLowerCase().includes(item.match.toLowerCase())
      );
      if (!course) return [];

      let start = event.start;
      let end = event.end;
      const override = course.times && course.times[start.getDay()];
      if (override) {
        start = setTime(start, override[0]);
        end = setTime(start, override[1]);
      }
      return [{
        ...event,
        start,
        end,
        title: course.label,
        color: course.color,
        group: course.group,
      }];
    });
  }

  function setTime(date, time) {
    const [hours, minutes] = time.split(":").map(Number);
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"]/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    })[character]);
  }

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // The timetable remains usable when browser storage is unavailable.
    }
  }

  function start() {
    const root = document.querySelector(".tt-app");
    if (!root) return;

    let hidden = readStorage("timetable-hidden", {});
    let folded = readStorage("timetable-folded", {});
    let events = [];
    let view = window.innerWidth < 820 ? "agenda" : "week";
    let weekStart = monday(new Date());
    const $ = (selector) => document.querySelector(selector);
    const status = (message, isError = false) => {
      $("#tt-status").textContent = message;
      $("#tt-status").classList.toggle("is-error", isError);
    };

    function monday(date) {
      const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
      return result;
    }

    function addDays(date, count) {
      const result = new Date(date);
      result.setDate(result.getDate() + count);
      return result;
    }

    function formatDate(date, options) {
      return date.toLocaleDateString("en-GB", options);
    }

    function formatTime(date) {
      return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    }

    function sameDay(first, second) {
      return first.toDateString() === second.toDateString();
    }

    function visibleEvents() {
      return events.filter((event) => !hidden[event.title]);
    }

    function renderNames() {
      const counts = {};
      const metadata = {};
      events.forEach((event) => {
        counts[event.title] = (counts[event.title] || 0) + 1;
        metadata[event.title] = { color: event.color, group: event.group };
      });
      const titles = COURSES.map((course) => course.label).filter((title) => counts[title]);
      const groups = [...new Set(titles.map((title) => metadata[title].group))];

      $("#tt-names").innerHTML = groups.map((group) => {
        const groupTitles = titles.filter((title) => metadata[title].group === group);
        const isOpen = !folded[group];
        const allVisible = groupTitles.every((title) => !hidden[title]);
        return `<div class="tt-group">
          <button class="tt-chevron" type="button" data-fold="${escapeHTML(group)}" aria-expanded="${isOpen}" aria-label="${isOpen ? "Collapse" : "Expand"} ${escapeHTML(group)}">${isOpen ? "▾" : "▸"}</button>
          <label><input type="checkbox" data-group="${escapeHTML(group)}" ${allVisible ? "checked" : ""}><span>${escapeHTML(group)}</span></label>
        </div>${isOpen ? groupTitles.map((title) => `<label class="tt-name">
          <input type="checkbox" data-title="${escapeHTML(title)}" ${hidden[title] ? "" : "checked"}>
          <i class="tt-color" style="background:${metadata[title].color}"></i>
          <span class="tt-name-label" title="${escapeHTML(title)}">${escapeHTML(title)}</span>
          <small>${counts[title]}</small>
        </label>`).join("") : ""}`;
      }).join("");

      $("#tt-names").onchange = (event) => {
        const target = event.target;
        if (target.dataset.title !== undefined) {
          if (target.checked) delete hidden[target.dataset.title];
          else hidden[target.dataset.title] = true;
        }
        if (target.dataset.group !== undefined) {
          titles.filter((title) => metadata[title].group === target.dataset.group)
            .forEach((title) => {
              if (target.checked) delete hidden[title];
              else hidden[title] = true;
            });
        }
        writeStorage("timetable-hidden", hidden);
        renderNames();
        renderView();
      };
      $("#tt-names").onclick = (event) => {
        const button = event.target.closest("[data-fold]");
        if (!button) return;
        const group = button.dataset.fold;
        if (folded[group]) delete folded[group];
        else folded[group] = true;
        writeStorage("timetable-folded", folded);
        renderNames();
      };
    }

    function renderWeek() {
      const endOfWeek = addDays(weekStart, 7);
      $("#tt-range").textContent =
        `${formatDate(weekStart, { day: "numeric", month: "short" })} – ` +
        formatDate(addDays(weekStart, 4), { day: "numeric", month: "short", year: "numeric" });
      const weekEvents = visibleEvents()
        .filter((event) => event.start >= weekStart && event.start < endOfWeek)
        .map((event) => ({ ...event }));
      const firstHour = 8;
      const lastHour = 19;
      const pixelsPerMinute = 0.85;
      const height = (lastHour - firstHour) * 60 * pixelsPerMinute;
      const days = Array.from({ length: 5 }, (_, index) => addDays(weekStart, index));
      let html = '<div class="tt-scroll"><div class="tt-grid"><div class="tt-heading"></div>';

      days.forEach((date, index) => {
        html += `<div class="tt-heading ${sameDay(date, new Date()) ? "is-today" : ""}">
          ${DAYS[index]}<small>${date.getDate()}/${date.getMonth() + 1}</small>
        </div>`;
      });
      html += `<div class="tt-axis" style="height:${height}px">`;
      for (let hour = firstHour; hour <= lastHour; hour++) {
        html += `<span style="top:${(hour - firstHour) * 60 * pixelsPerMinute}px">${hour}:00</span>`;
      }
      html += "</div>";

      days.forEach((date) => {
        html += `<div class="tt-column" style="height:${height}px">`;
        for (let hour = firstHour; hour < lastHour; hour++) {
          html += `<div class="tt-hour-line" style="top:${(hour - firstHour) * 60 * pixelsPerMinute}px"></div>`;
        }
        overlappingLanes(weekEvents.filter((event) => sameDay(event.start, date)))
          .forEach((event) => {
            const startMinute = Math.max(
              event.start.getHours() * 60 + event.start.getMinutes(), firstHour * 60
            );
            const endMinute = Math.min(
              event.end.getHours() * 60 + event.end.getMinutes() || 1440, lastHour * 60
            );
            if (endMinute <= startMinute) return;
            const top = (startMinute - firstHour * 60) * pixelsPerMinute;
            const eventHeight = Math.max(22, (endMinute - startMinute) * pixelsPerMinute - 2);
            const location = event.location ? ` · ${escapeHTML(event.location)}` : "";
            const details = [event.title, event.location || "", event.description || ""].join("\n");
            html += `<div class="tt-event" style="--event-color:${event.color};top:${top}px;height:${eventHeight}px;left:calc(${event.lane * 100 / event.laneCount}% + 2px);width:calc(${100 / event.laneCount}% - 4px)" title="${escapeHTML(details)}">
              <strong>${escapeHTML(event.title)}</strong>
              <span>${formatTime(event.start)}–${formatTime(event.end)}${location}</span>
            </div>`;
          });
        html += "</div>";
      });
      $("#tt-view").innerHTML = html + "</div></div>";
    }

    function renderAgenda() {
      const endOfPeriod = addDays(weekStart, 28);
      $("#tt-range").textContent =
        `From ${formatDate(weekStart, { day: "numeric", month: "short" })} · 4 weeks`;
      const agendaEvents = visibleEvents()
        .filter((event) => event.start >= weekStart && event.start < endOfPeriod);
      if (!agendaEvents.length) {
        $("#tt-view").innerHTML = '<div class="tt-empty">No classes in this period.</div>';
        return;
      }

      let html = "";
      let previousDate = "";
      agendaEvents.forEach((event) => {
        const dateKey = event.start.toDateString();
        if (dateKey !== previousDate) {
          previousDate = dateKey;
          html += `<div class="tt-day ${sameDay(event.start, new Date()) ? "is-today" : ""}">
            ${formatDate(event.start, { weekday: "long", day: "numeric", month: "long" })}
          </div>`;
        }
        html += `<div class="tt-agenda-event" style="--event-color:${event.color}">
          <div class="tt-agenda-time">${event.allDay ? "All day" : `${formatTime(event.start)}–${formatTime(event.end)}`}</div>
          <div><strong>${escapeHTML(event.title)}</strong>${event.location ? `<br><small>${escapeHTML(event.location)}</small>` : ""}</div>
        </div>`;
      });
      $("#tt-view").innerHTML = html;
    }

    function renderView() {
      if (!events.length) {
        $("#tt-range").textContent = "";
        $("#tt-view").innerHTML = '<div class="tt-empty">No timetable loaded yet.</div>';
        return;
      }
      if (view === "week") renderWeek();
      else renderAgenda();
    }

    function useCalendar(text, note = "") {
      const matchedEvents = applyCourses(parseICS(text));
      if (!matchedEvents.length) {
        status("No matching classes found in the calendar.", true);
        return false;
      }
      events = matchedEvents;
      writeStorage("timetable-ics", text);
      status(`${events.length} classes${note ? ` · ${note}` : ` · updated ${formatTime(new Date())}`}`);
      renderNames();
      renderView();
      return true;
    }

    async function loadCalendar() {
      status("Downloading calendar…");
      let lastError = "";
      for (const fetchUrl of FETCHERS) {
        try {
          const response = await fetch(fetchUrl(CALENDAR_URL), { cache: "no-store" });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const text = await response.text();
          if (!text.includes("BEGIN:VCALENDAR")) throw new Error("Invalid calendar response");
          if (useCalendar(text)) return;
        } catch (error) {
          lastError = error.message;
        }
      }
      status(
        `Live update failed (${lastError})${events.length
          ? "; showing saved data."
          : ". Try again later or open the official timetable below."}`,
        !events.length
      );
    }

    function updateViewButtons() {
      $("#tt-week").classList.toggle("is-active", view === "week");
      $("#tt-agenda").classList.toggle("is-active", view === "agenda");
    }

    $("#tt-reload").addEventListener("click", loadCalendar);
    $("#tt-side-toggle").addEventListener("click", () => {
      const body = $("#tt-side-body");
      body.hidden = !body.hidden;
      root.classList.toggle("is-collapsed", body.hidden);
      const button = $("#tt-side-toggle");
      button.textContent = body.hidden ? "Filters ▸" : "Filters ▾";
      button.setAttribute("aria-expanded", String(!body.hidden));
      writeStorage("timetable-side-collapsed", body.hidden);
    });
    $("#tt-prev").addEventListener("click", () => {
      weekStart = addDays(weekStart, view === "week" ? -7 : -28);
      renderView();
    });
    $("#tt-next").addEventListener("click", () => {
      weekStart = addDays(weekStart, view === "week" ? 7 : 28);
      renderView();
    });
    $("#tt-today").addEventListener("click", () => {
      weekStart = monday(new Date());
      renderView();
    });
    $("#tt-week").addEventListener("click", () => {
      view = "week";
      updateViewButtons();
      renderView();
    });
    $("#tt-agenda").addEventListener("click", () => {
      view = "agenda";
      updateViewButtons();
      renderView();
    });

    const sideCollapsed = readStorage("timetable-side-collapsed", window.innerWidth < 820);
    $("#tt-side-body").hidden = sideCollapsed;
    root.classList.toggle("is-collapsed", sideCollapsed);
    $("#tt-side-toggle").textContent = sideCollapsed ? "Filters ▸" : "Filters ▾";
    $("#tt-side-toggle").setAttribute("aria-expanded", String(!sideCollapsed));
    updateViewButtons();

    const savedCalendar = readStorage("timetable-ics", "");
    if (savedCalendar) useCalendar(savedCalendar, "saved copy");
    else renderView();
    loadCalendar();
  }

  function overlappingLanes(events) {
    const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
    const result = [];
    let cluster = [];
    let clusterEnd = 0;
    const finishCluster = () => {
      const laneCount = Math.max(1, ...cluster.map((event) => event.lane + 1));
      cluster.forEach((event) => {
        event.laneCount = laneCount;
        result.push(event);
      });
      cluster = [];
    };
    sorted.forEach((event) => {
      if (cluster.length && event.start >= clusterEnd) finishCluster();
      const occupied = cluster.filter((item) => item.end > event.start).map((item) => item.lane);
      let lane = 0;
      while (occupied.includes(lane)) lane++;
      event.lane = lane;
      cluster.push(event);
      clusterEnd = Math.max(clusterEnd, event.end);
    });
    finishCluster();
    return result;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { applyCourses, parseICS };
  } else {
    start();
  }
})();
