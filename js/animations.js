/* الظهور مع السكرول، القسم النشط، الهالة، إمالة الكروت، خطوات المعمل */
(() => {
  const all = (s) => [...document.querySelectorAll(s)];
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("on");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  all(".reveal").forEach((e) => io.observe(e));

  const spy = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        all("#nav a").forEach((a) =>
          a.classList.toggle("on", a.hash === "#" + id),
        );
        document.body.classList.toggle("in-arena", id === "comp");
        document.body.classList.toggle(
          "dense",
          !["home", "register"].includes(id),
        );
      }),
    { rootMargin: "-45% 0px -54% 0px" },
  );
  all("main>section").forEach((s) => spy.observe(s));

  const aura = document.getElementById("aura");
  addEventListener("pointermove", (e) => {
    aura.style.setProperty("--x", e.clientX + "px");
    aura.style.setProperty("--y", e.clientY + "px");
  });

  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!calm)
    all(".orb,.awards>div,.podium>div").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = c.getBoundingClientRect();
        c.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 14}deg) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 14}deg)`;
      });
      c.addEventListener("pointerleave", () => (c.style.transform = ""));
    });

  const steps = all(".step"),
    nodes = all(".node");
  let cur = 0,
    touched = false;
  const pick = (i) => {
    cur = i;
    steps.forEach((s, j) => s.setAttribute("aria-pressed", j === i));
    nodes.forEach((n, j) => n.classList.toggle("on", j === i));
  };
  steps.forEach((s, i) => {
    s.onclick = () => {
      touched = true;
      pick(i);
    };
  });
  pick(0);
  if (!calm)
    setInterval(() => !touched && pick((cur + 1) % steps.length), 2600);
})();
