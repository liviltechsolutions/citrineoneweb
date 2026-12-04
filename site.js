const pagesMenu = document.querySelector(".pages-dropdown");
if (pagesMenu) {
  pagesMenu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => pagesMenu.removeAttribute("open")));
  document.addEventListener("click", event => { if (!pagesMenu.contains(event.target)) pagesMenu.removeAttribute("open"); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") pagesMenu.removeAttribute("open"); });
}
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
const form = document.getElementById("enquiry-form");
const status = document.getElementById("form-status");
if (form) form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  if (data.get("company_website")) return;
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const organisation = String(data.get("organisation") || "").trim();
  const interest = String(data.get("interest") || "").trim();
  const message = String(data.get("message") || "").trim();
  const subject = encodeURIComponent("Website enquiry: " + interest);
  const body = encodeURIComponent("Name: " + name + "\nWork email: " + email + "\nOrganisation: " + organisation + "\nInterest: " + interest + "\n\n" + message);
  status.textContent = "Your email app should open with this enquiry. Send the email there to complete your request.";
  window.location.href = "mailto:hello@citrine.com.my?subject=" + subject + "&body=" + body;
});
