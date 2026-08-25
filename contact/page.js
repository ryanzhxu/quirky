/* contact page — chrome + contact-email line (hidden until CONTACT_EMAIL is set). */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "../", accent: "#8b5cf6" });
  var email = (Quirky.config && Quirky.config.CONTACT_EMAIL) || "";
  document.querySelectorAll(".contact-link").forEach(function (a) {
    if (email) { a.href = "mailto:" + email; a.textContent = email; a.hidden = false; }
    document.querySelectorAll(".contact-pending").forEach(function (x) { x.hidden = true; });
  });
})();
