/* Pricing Plans — lightweight A/B testing harness.
   Deterministic variant assignment (sticky per visitor) plus a tiny event
   hook, with zero dependencies and no build step. Everything is namespaced
   under window.AB so the rest of the page can opt in as much or as little
   as it likes.

   Usage:
     AB.assign("hero_cta", ["control", "action"]);   // sticky pick
     AB.variant("hero_cta");                          // read it back
     AB.track("cta_click", { where: "hero" });        // fire an event
     AB.onTrack((evt) => sendToWherever(evt));        // observe events

   Assignment is stable for a visitor: the same visitor id + experiment id
   always hashes to the same bucket, so a returning visitor keeps their
   variant even across reloads and new experiments added later. */

(function (window) {
  "use strict";

  var VISITOR_KEY = "pp-ab-visitor";
  var ASSIGN_KEY = "pp-ab-assignments";
  var QUEUE_LIMIT = 200; // cap the in-memory event buffer

  /* ---------- storage helpers (degrade gracefully) ---------- */
  function readStore(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }
  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      /* private mode / disabled storage — assignments become per-session */
    }
  }

  /* ---------- visitor id ---------- */
  function newId() {
    if (window.crypto && window.crypto.randomUUID) {
      return window.crypto.randomUUID();
    }
    return (
      "v-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 10)
    );
  }

  function visitorId() {
    var id = readStore(VISITOR_KEY);
    if (!id) {
      id = newId();
      writeStore(VISITOR_KEY, id);
    }
    return id;
  }

  /* ---------- deterministic hash (FNV-1a, 32-bit) ---------- */
  function hash32(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      // h *= 16777619, kept in 32-bit range without overflow
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h >>> 0;
  }

  /* ---------- assignment store ---------- */
  function loadAssignments() {
    var raw = readStore(ASSIGN_KEY);
    if (!raw) return {};
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveAssignments(map) {
    writeStore(ASSIGN_KEY, JSON.stringify(map));
  }

  /* ---------- event hook ---------- */
  var listeners = [];
  var queue = [];

  function onTrack(fn) {
    if (typeof fn === "function" && listeners.indexOf(fn) === -1) {
      listeners.push(fn);
    }
    // return an unsubscribe handle
    return function off() {
      var i = listeners.indexOf(fn);
      if (i !== -1) listeners.splice(i, 1);
    };
  }

  function track(name, props) {
    if (!name) return null;
    var evt = {
      name: String(name),
      props: props || {},
      experiments: AB.assignments(),
      visitor: visitorId(),
      ts: Date.now(),
    };

    queue.push(evt);
    if (queue.length > QUEUE_LIMIT) queue.shift();

    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](evt);
      } catch (_) {
        /* a bad listener must never break tracking */
      }
    }

    // Also surface as a DOM event so non-JS integrations can subscribe.
    try {
      window.dispatchEvent(new CustomEvent("ab:track", { detail: evt }));
    } catch (_) {
      /* CustomEvent unsupported — listeners above already fired */
    }

    return evt;
  }

  /* ---------- public API ---------- */
  var AB = {
    /* Sticky-assign this visitor to one of `variants` for `experiment`.
       `weights` (optional) is a same-length array of relative weights;
       defaults to an even split. Returns the chosen variant. */
    assign: function (experiment, variants, weights) {
      if (!experiment || !variants || !variants.length) return null;

      var map = loadAssignments();
      if (Object.prototype.hasOwnProperty.call(map, experiment)) {
        // Honor an existing choice as long as it is still a valid variant.
        if (variants.indexOf(map[experiment]) !== -1) return map[experiment];
      }

      var w = weights && weights.length === variants.length ? weights : null;
      var total = 0;
      var i;
      if (w) {
        for (i = 0; i < w.length; i++) total += w[i] > 0 ? w[i] : 0;
      }
      if (!w || total <= 0) {
        w = variants.map(function () {
          return 1;
        });
        total = variants.length;
      }

      // Deterministic bucket in [0, total) from visitor+experiment.
      var bucket = (hash32(visitorId() + ":" + experiment) % 100000) / 100000 * total;
      var chosen = variants[variants.length - 1];
      var acc = 0;
      for (i = 0; i < variants.length; i++) {
        acc += w[i];
        if (bucket < acc) {
          chosen = variants[i];
          break;
        }
      }

      map[experiment] = chosen;
      saveAssignments(map);
      track("experiment_assigned", { experiment: experiment, variant: chosen });
      return chosen;
    },

    /* Read a previously assigned variant, or null if unassigned. */
    variant: function (experiment) {
      var map = loadAssignments();
      return Object.prototype.hasOwnProperty.call(map, experiment)
        ? map[experiment]
        : null;
    },

    /* Convenience: is this visitor in `variant` of `experiment`? */
    isVariant: function (experiment, variant) {
      return AB.variant(experiment) === variant;
    },

    /* All current assignments as a plain object. */
    assignments: function () {
      return loadAssignments();
    },

    /* The stable visitor id. */
    visitor: visitorId,

    track: track,
    onTrack: onTrack,

    /* Buffered events (most recent last) — handy for debugging. */
    events: function () {
      return queue.slice();
    },

    /* Force this visitor into a variant (QA / debugging). */
    override: function (experiment, variant) {
      var map = loadAssignments();
      map[experiment] = variant;
      saveAssignments(map);
      return variant;
    },

    /* Wipe assignments + visitor id (QA / debugging). */
    reset: function () {
      writeStore(ASSIGN_KEY, JSON.stringify({}));
      try {
        window.localStorage.removeItem(VISITOR_KEY);
      } catch (_) {}
      queue.length = 0;
    },
  };

  window.AB = AB;
})(window);
