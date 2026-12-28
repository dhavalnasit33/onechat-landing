// Global variables
window.sxCalendarInstance = null;
window.sxPendingEvents = null; // 🆕 Queue for events received before init

/**
 * Initialize Schedule-X Calendar with all features
 * @param {string} eventsJson - JSON string of events
 * @param {string} licenseKey - Schedule-X license key
 * @param {string} elementId - DOM element ID to render calendar
 */
window.initScheduleX = async function (eventsJson, licenseKey, elementId) {
  console.log(`🔥 initScheduleX requested for ID: ${elementId}`);

  // --- 🛡️ CRITICAL FIX 1: Force Destroy Previous Instance ---
  if (window.sxCalendarInstance) {
    console.warn("⚠️ Found existing calendar instance. Force destroying now.");
    try {
      if (typeof window.sxCalendarInstance.destroy === "function") {
        window.sxCalendarInstance.destroy();
      }
    } catch (e) {
      console.error("Non-fatal error destroying previous instance:", e);
    }
    window.sxCalendarInstance = null;
  }

  try {
    // 1. Helper to wait for DOM element
    const waitForElement = (id) => {
      return new Promise((resolve, reject) => {
        if (document.getElementById(id))
          return resolve(document.getElementById(id));

        const observer = new MutationObserver(() => {
          const element = document.getElementById(id);
          if (element) {
            observer.disconnect();
            resolve(element);
          }
        });

        observer.observe(document.body, { childList: true, subtree: true });

        // Timeout after 5 seconds
        setTimeout(() => {
          observer.disconnect();
          const el = document.getElementById(id);
          el
            ? resolve(el)
            : reject(new Error(`Element ${id} not found after 5s`));
        }, 5000);
      });
    };

    // 2. Wait for Schedule-X Library
    let retries = 0;
    while (!window.SXCalendar && retries < 20) {
      await new Promise((r) => setTimeout(r, 100));
      retries++;
    }

    if (!window.SXCalendar) {
      throw new Error("Schedule-X library failed to load.");
    }

    const target = await waitForElement(elementId);
    target.innerHTML = ""; // Clear container

    // --- 🛡️ CRITICAL FIX 2: Check for Queued Events ---
    // If Flutter sent updates while we were waiting, use those instead of initial
    let eventsData = [];
    if (window.sxPendingEvents) {
      console.log("📥 Found pending events in queue, applying them now.");
      eventsData = JSON.parse(window.sxPendingEvents);
      window.sxPendingEvents = null; // Clear queue
    } else {
      eventsData = JSON.parse(eventsJson);
    }

    console.log("✅ Events prepared:", eventsData.length);

    // 3. Destructure SXCalendar
    const {
      createCalendar,
      viewDay,
      viewWeek,
      viewMonthGrid,
      viewMonthAgenda,
    } = window.SXCalendar;

    // 4. Define calendars with colors
    const calendars = {
      personal: {
        colorName: "personal",
        lightColors: {
          main: "#F59E0B",
          container: "#FFFBEB",
          onContainer: "#78350F",
        },
        darkColors: {
          main: "#FCD34D",
          container: "#78350F",
          onContainer: "#FFFBEB",
        },
      },
      project: {
        colorName: "project",
        lightColors: {
          main: "#3B82F6",
          container: "#EFF6FF",
          onContainer: "#1E3A8A",
        },
        darkColors: {
          main: "#60A5FA",
          container: "#1E3A8A",
          onContainer: "#EFF6FF",
        },
      },
      meeting: {
        colorName: "meeting",
        lightColors: {
          main: "#EF4444",
          container: "#FEF2F2",
          onContainer: "#7F1D1D",
        },
        darkColors: {
          main: "#F87171",
          container: "#7F1D1D",
          onContainer: "#FEF2F2",
        },
      },
      reminder: {
        colorName: "reminder",
        lightColors: {
          main: "#8B5CF6",
          container: "#F5F3FF",
          onContainer: "#4C1D95",
        },
        darkColors: {
          main: "#A78BFA",
          container: "#4C1D95",
          onContainer: "#F5F3FF",
        },
      },
      focus_mode: {
        colorName: "focus_mode",
        lightColors: {
          main: "#10B981",
          container: "#D1FAE5",
          onContainer: "#065F46",
        },
        darkColors: {
          main: "#34D399",
          container: "#064E3B",
          onContainer: "#D1FAE5",
        },
      },
      other: {
        colorName: "other",
        lightColors: {
          main: "#6B7280",
          container: "#F9FAFB",
          onContainer: "#1F2937",
        },
        darkColors: {
          main: "#9CA3AF",
          container: "#1F2937",
          onContainer: "#F9FAFB",
        },
      },
    };
    // 5. Initialize plugins
    const plugins = [];
    if (window.SXDragAndDrop?.createDragAndDropPlugin)
      plugins.push(window.SXDragAndDrop.createDragAndDropPlugin());
    if (window.SXResize?.createResizePlugin)
      plugins.push(window.SXResize.createResizePlugin());
    if (window.SXEventModal?.createEventModalPlugin)
      plugins.push(window.SXEventModal.createEventModalPlugin());
    if (window.SXCurrentTime?.createCurrentTimePlugin)
      plugins.push(window.SXCurrentTime.createCurrentTimePlugin());
    if (window.SXEventRecurrence?.createEventRecurrencePlugin)
      plugins.push(window.SXEventRecurrence.createEventRecurrencePlugin());

    // 6. Create Calendar Instance
    const calendar = createCalendar({
      views: [viewDay, viewWeek, viewMonthGrid, viewMonthAgenda],
      defaultView: viewWeek.name,
      events: eventsData,
      calendars: calendars,
      plugins: plugins,
      callbacks: {
        onEventClick: (event) => {
          console.log("🔥 JS: Event clicked raw:", event);

          try {
            // --- 🛡️ CRITICAL FIX 3: Safe Sanitization ---
            // Pick only what we need. Avoid passing complex objects like rrule directly if it might be an object.
            const cleanEvent = {
              id: event.id,
              title: event.title,
              start: event.start,
              end: event.end,
              calendarId: event.calendarId || "",
              description: event.description || "",
              location: event.location || "",
              rrule:
                typeof event.rrule === "string"
                  ? event.rrule
                  : event.rrule
                    ? event.rrule.toString()
                    : null,
              people: Array.isArray(event.people) ? event.people : [],
            };

            console.log("📡 JS: Sending cleaned event to Dart:", cleanEvent);

            if (window.onEventClicked) {
              window.onEventClicked(JSON.stringify(cleanEvent));
            } else {
              console.error("❌ JS: window.onEventClicked is NOT defined!");
            }
          } catch (e) {
            console.error("❌ JS: Error in onEventClick callback:", e);
          }
        },
        onEventUpdate: (event) => {
          console.log("Event updated:", event);
          const cleanEvent = {
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            calendarId: event.calendarId,
            rrule: event.rrule,
            people: Array.isArray(event.people) ? event.people : [],
          };

          if (window.onEventUpdated) {
            window.onEventUpdated(JSON.stringify(cleanEvent));
          }
        },
        onClickDate: (date) => {
          if (window.onDateClicked) window.onDateClicked(date);
        },
        onClickDateTime: (dateTime) => {
          if (window.onDateTimeClicked) window.onDateTimeClicked(dateTime);
        },
        onRangeUpdate: (range) => {
          if (window.onRangeUpdated)
            window.onRangeUpdated(JSON.stringify(range));
        },
      },
    });

    calendar.render(target);
    window.sxCalendarInstance = calendar;
    console.log("🚀 Schedule-X Rendered successfully!");
  } catch (error) {
    console.error("❌ Error initializing Schedule-X:", error);
  }
};

/**
 * Update events dynamically (With Queueing Support)
 */
window.updateScheduleXEvents = function (newEventsJson) {
  if (window.sxCalendarInstance) {
    // Normal case: Calendar ready, update now
    try {
      const newEvents = JSON.parse(newEventsJson);
      window.sxCalendarInstance.events.set(newEvents);
      console.log(`🔄 Events updated (${newEvents.length})`);
    } catch (e) {
      console.error("Error updating events:", e);
    }
  } else {
    // 🛡️ Race Condition Fix: Calendar not ready, queue it!
    console.warn("⏳ Calendar not ready yet. Queueing events for init...");
    window.sxPendingEvents = newEventsJson;
  }
};

/**
 * Add a single event
 */
window.addScheduleXEvent = function (eventJson) {
  if (window.sxCalendarInstance) {
    const event = JSON.parse(eventJson);
    const currentEvents = window.sxCalendarInstance.events.getAll();
    currentEvents.push(event);
    window.sxCalendarInstance.events.set(currentEvents);
    console.log("➕ Event added:", event);
  } else {
    console.error("❌ Calendar instance not found");
  }
};

/**
 * Update a single event
 */
window.updateScheduleXEvent = function (eventJson) {
  if (window.sxCalendarInstance) {
    const updatedEvent = JSON.parse(eventJson);
    const currentEvents = window.sxCalendarInstance.events.getAll();
    const index = currentEvents.findIndex((e) => e.id === updatedEvent.id);
    if (index !== -1) {
      currentEvents[index] = updatedEvent;
      window.sxCalendarInstance.events.set(currentEvents);
      console.log("✏️ Event updated:", updatedEvent);
    }
  } else {
    console.error("❌ Calendar instance not found");
  }
};

/**
 * Remove an event by ID
 */
window.removeScheduleXEvent = function (eventId) {
  if (window.sxCalendarInstance) {
    const currentEvents = window.sxCalendarInstance.events.getAll();
    const filtered = currentEvents.filter((e) => e.id !== eventId);
    window.sxCalendarInstance.events.set(filtered);
    console.log("🗑️ Event removed:", eventId);
  } else {
    console.error("❌ Calendar instance not found");
  }
};

/**
 * Get all events
 */
window.getAllScheduleXEvents = function () {
  if (window.sxCalendarInstance) {
    const events = window.sxCalendarInstance.events.getAll();
    return JSON.stringify(events);
  } else {
    return "[]";
  }
};

/**
 * Change calendar view
 */
window.setScheduleXView = function (viewName) {
  if (window.sxCalendarInstance) {
    window.sxCalendarInstance.setView(viewName);
  }
};

/**
 * Set calendar theme
 */
window.setScheduleXTheme = function (theme) {
  if (window.sxCalendarInstance) {
    window.sxCalendarInstance.setTheme(theme);
  }
};

/**
 * Navigate to specific date
 */
window.goToScheduleXDate = function (dateString) {
  if (window.sxCalendarInstance) {
    window.sxCalendarInstance.setDate(dateString);
  }
};

/**
 * Navigate to today
 */
window.goToScheduleXToday = function () {
  if (window.sxCalendarInstance) {
    const today = new Date().toISOString().split("T")[0];
    window.sxCalendarInstance.setDate(today);
  }
};

/**
 * Navigate forward
 */
window.goToScheduleXNext = function () {
  if (window.sxCalendarInstance) {
    const currentDate = new Date(
      window.sxCalendarInstance.datePickerState.selectedDate.value,
    );
    const currentView = window.sxCalendarInstance.calendarState.view.value.name;
    let nextDate = new Date(currentDate);

    if (currentView === "day") nextDate.setDate(nextDate.getDate() + 1);
    else if (currentView === "week") nextDate.setDate(nextDate.getDate() + 7);
    else if (currentView.includes("month"))
      nextDate.setMonth(nextDate.getMonth() + 1);

    window.sxCalendarInstance.setDate(nextDate.toISOString().split("T")[0]);
  }
};

/**
 * Navigate backward
 */
window.goToScheduleXPrevious = function () {
  if (window.sxCalendarInstance) {
    const currentDate = new Date(
      window.sxCalendarInstance.datePickerState.selectedDate.value,
    );
    const currentView = window.sxCalendarInstance.calendarState.view.value.name;
    let prevDate = new Date(currentDate);

    if (currentView === "day") prevDate.setDate(prevDate.getDate() - 1);
    else if (currentView === "week") prevDate.setDate(prevDate.getDate() - 7);
    else if (currentView.includes("month"))
      prevDate.setMonth(prevDate.getMonth() - 1);

    window.sxCalendarInstance.setDate(prevDate.toISOString().split("T")[0]);
  }
};

/**
 * Destroy Instance
 */
window.destroyScheduleX = function () {
  if (window.sxCalendarInstance) {
    console.log("♻️ Destroying Schedule-X instance");
    try {
      if (typeof window.sxCalendarInstance.destroy === "function") {
        window.sxCalendarInstance.destroy();
      }
    } catch (e) {
      console.warn("Error during destroy:", e);
    }
    window.sxCalendarInstance = null;
    window.sxPendingEvents = null;
  }
};
