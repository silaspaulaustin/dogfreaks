/* The Dog Freaks — small site script. No libraries, works on every page. */
(function () {
  "use strict";

  // The inbox that newsletter sign-ups and contact messages go to.
  var SITE_EMAIL = "dogquestions@thedogfreaks.com";

  var doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Current page in the nav ---------- */
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var storyPages = ["mainstory.html", "joestory.html", "earnnestory.html", "busterstory.html", "makkiestory.html"];
  document.querySelectorAll(".site-nav a").forEach(function (link) {
    var href = (link.getAttribute("href") || "").toLowerCase();
    var target = href.split("#")[0] || "index.html";
    var isStoriesLink = href.indexOf("#stories") !== -1;
    if ((target === page && !isStoriesLink) || (isStoriesLink && storyPages.indexOf(page) !== -1)) {
      link.setAttribute("aria-current", "page");
    }
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".site-header")) setMenu(false);
    });
  }

  /* ---------- Header shadow once you scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Gentle reveal ---------- */
  var revealables = document.querySelectorAll("[data-reveal]");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- "In 12 days" labels on events ---------- */
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  document.querySelectorAll("[data-event-date]").forEach(function (el) {
    var parts = el.getAttribute("data-event-date").split("-");
    var when = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    var days = Math.round((when - today) / 86400000);
    var label;
    if (days > 1) label = "In " + days + " days";
    else if (days === 1) label = "Tomorrow!";
    else if (days === 0) label = "Today!";
    else label = "Wrapped up — see you next year";
    el.textContent = label;
  });

  /* ---------- Forms: hand off to the visitor's email app ---------- */
  function openMail(subject, body) {
    window.location.href = "mailto:" + SITE_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
  }
  function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value); }
  function note(form, text, kind) {
    var out = form.querySelector(".form-note");
    if (!out) return;
    out.textContent = text;
    out.className = "form-note" + (kind ? " is-" + kind : "");
  }

  document.querySelectorAll("form[data-subscribe]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input[type=email]");
      var value = input.value.trim();
      if (!validEmail(value)) {
        input.setAttribute("aria-invalid", "true");
        note(form, "That email doesn't look quite right — mind checking it?", "error");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      openMail("Sign me up for weekly tips", "Please add " + value + " to the Dog Freaks weekly tips list. Woof!");
      note(form, "Your email app is opening — just hit send and you're on the list. 🐾", "ok");
      form.reset();
    });
  });

  var contact = document.querySelector("form[data-contact]");
  if (contact) {
    contact.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = contact.elements.name, email = contact.elements.email,
          topic = contact.elements.topic, message = contact.elements.message;
      var problem = null;
      [name, email, message].forEach(function (f) { f.removeAttribute("aria-invalid"); });
      if (!name.value.trim()) problem = [name, "Please tell us your name (or your dog's)."];
      else if (!validEmail(email.value.trim())) problem = [email, "We'll need a valid email to write back."];
      else if (message.value.trim().length < 10) problem = [message, "Add a little more to your message so we can help."];
      if (problem) {
        problem[0].setAttribute("aria-invalid", "true");
        problem[0].focus();
        note(contact, problem[1], "error");
        return;
      }
      openMail(
        "[" + topic.value + "] from " + name.value.trim(),
        message.value.trim() + "\n\n— " + name.value.trim() + " (" + email.value.trim() + ")"
      );
      note(contact, "Your email app is opening with your message ready to send. Thanks for writing in!", "ok");
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = today.getFullYear(); });
})();
