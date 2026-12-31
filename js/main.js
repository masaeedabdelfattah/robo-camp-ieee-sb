/* اللغة، القائمة، الجدول الزمني، التسجيل */
(() => {
  const $ = (id) => document.getElementById(id),
    root = document.documentElement;
  let lang = 0,
    day = 1; // 0 عربي، 1 English
  try {
    lang = localStorage.getItem("lang") === "en" ? 1 : 0;
  } catch {}
  const T = (k) => (window.TEXT[k] || [k, k])[lang];
  const tabs = [...document.querySelectorAll("[data-day]")];

  function showDay(n, animate) {
    day = n;
    tabs.forEach((b) => {
      const on = +b.dataset.day === n;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
    });
    $("fill").style.width = ((n - 1) / 6) * 85.72 + "%";
    $("dNum").textContent = "0" + n;
    $("dN").textContent = "0" + n;
    $("dTitle").textContent = T("d" + n);
    $("dDesc").textContent = T("d" + n + "p");
    $("dActs").replaceChildren(
      ...T("d" + n + "a")
        .split(" · ")
        .map((x) =>
          Object.assign(document.createElement("li"), { textContent: x }),
        ),
    );
    const p = $("dayPanel");
    p.setAttribute("aria-labelledby", "tab" + n);
    p.classList.toggle("is-final", n === 7);
    if (animate) {
      p.classList.remove("swap");
      void p.offsetWidth;
      p.classList.add("swap");
    }
  }

  function apply() {
    root.lang = lang ? "en" : "ar";
    root.dir = lang ? "ltr" : "rtl";
    document.title = T("title");
    document
      .querySelectorAll("[data-t]")
      .forEach((e) => (e.textContent = T(e.dataset.t)));
    $("lang").textContent = lang ? "عربي" : "English";
    showDay(day);
  }
  $("lang").onclick = () => {
    lang ^= 1;
    try {
      localStorage.setItem("lang", lang ? "en" : "ar");
    } catch {}
    apply();
  };

  tabs.forEach((b) => (b.onclick = () => showDay(+b.dataset.day, true)));
  document.querySelector("[role=tablist]").addEventListener("keydown", (e) => {
    const fwd = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = root.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key !== fwd && e.key !== back) return;
    e.preventDefault();
    const n = ((day - 1 + (e.key === fwd ? 1 : 6)) % 7) + 1;
    showDay(n, true);
    $("tab" + n).focus();
  });

  const nav = $("nav"),
    burger = $("burger");
  const menu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  };
  burger.onclick = () => menu(!nav.classList.contains("open"));
  nav.addEventListener("click", (e) => e.target.closest("a") && menu(false));
  addEventListener("keydown", (e) => e.key === "Escape" && menu(false));

  $("regBtn").onclick = () => {
    const url = window.CONFIG.registrationUrl;
    if (!/^https:\/\//.test(url)) {
      $("soon").hidden = false;
      return;
    }
    const a = Object.assign(document.createElement("a"), {
      href: url,
      target: "_blank",
      rel: "noopener",
    });
    a.click();
  };
  apply();
})();
