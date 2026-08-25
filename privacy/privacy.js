/* Privacy page — chrome + the optional contact line.
   The contact section stays hidden unless config.CONTACT_EMAIL is set, so the
   page never shows a broken "email us" with no address behind it. */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "../", accent: "#8b5cf6" });

  var uidEl = document.getElementById("my-uid");
  if (uidEl) {
    try { uidEl.textContent = Quirky.storage.get("uid", null) || "(created on your first game)"; } catch (e) {}
  }

  var email = (Quirky.config && Quirky.config.CONTACT_EMAIL) || "";
  if (email) {
    var link = document.getElementById("contact-link");
    link.href = "mailto:" + email;
    link.textContent = email;
    document.getElementById("contact-section").hidden = false;
  }
})();
