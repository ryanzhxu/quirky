/* contact page — chrome + contact-email line (hidden until CONTACT_EMAIL is set)
   + a feedback form that posts to /feedback so a visitor never has to leave
   the page or have a mail client configured (see functions/feedback.js). */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "../", accent: "#8b5cf6" });
  var email = (Quirky.config && Quirky.config.CONTACT_EMAIL) || "";
  document.querySelectorAll(".contact-link").forEach(function (a) {
    if (email) { a.href = "mailto:" + email; a.textContent = email; a.hidden = false; }
    document.querySelectorAll(".contact-pending").forEach(function (x) { x.hidden = true; });
  });

  function t(k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; }

  var form = document.getElementById("feedback-form");
  if (!form) return;
  var submitBtn = document.getElementById("fb-submit");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var message = document.getElementById("fb-message").value.trim();
    if (!message) return;
    submitBtn.disabled = true;
    fetch("/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: message,
        email: document.getElementById("fb-email").value.trim(),
        website: document.getElementById("fb-website").value,
        app: "hub",
        path: location.pathname
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        submitBtn.disabled = false;
        if (data && data.ok) { form.reset(); Quirky.ui.toast(t("toast.feedbackSent")); }
        else { Quirky.ui.toast(t("toast.feedbackError")); }
      })
      .catch(function () { submitBtn.disabled = false; Quirky.ui.toast(t("toast.feedbackError")); });
  });
})();
