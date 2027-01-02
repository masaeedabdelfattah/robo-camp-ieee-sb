/* حطوا بيانات مشروع Supabase هنا (Project Settings > API). استخدموا الـ anon key بس، أبداً مش service_role */
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";

const $ = (id) => document.getElementById(id),
  form = $("form"),
  f = form.elements;
let step = 1;
const digits = (s) =>
  s
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const val = (n) => f[n].value.trim().replace(/\s+/g, " ");

function validNationalId(id) {
  if (!/^[23]\d{13}$/.test(id)) return false;
  const y = (id[0] === "2" ? 1900 : 2000) + +id.slice(1, 3),
    m = +id.slice(3, 5),
    d = +id.slice(5, 7);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 && date.getDate() === d && date < new Date();
}
const isLinkedIn = (v) =>
  /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\/\s]+\/?(\?.*)?$/i.test(v);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const RULES = {
  1: {
    name_en: [
      (v) => /^[A-Za-z'.-]+( [A-Za-z'.-]+){2,}$/.test(v),
      "اكتب الاسم ثلاثي بالإنجليزي",
    ],
    name_ar: [
      (v) => /^[\u0621-\u065F]+( [\u0621-\u065F]+){2,}$/.test(v),
      "اكتب الاسم ثلاثي بالعربي",
    ],
    email: [(v) => /^[a-z0-9._%+-]+@gmail\.com$/i.test(v), "اكتب Gmail صحيح"],
    phone: [(v) => /^01[0125]\d{8}$/.test(v), "رقم موبايل مصري من ١١ رقم"],
    national_id: [validNationalId, "الرقم القومي مش صحيح"],
    expectations: [(v) => v.length >= 5, "اكتب توقعاتك من الورشة"],
    linkedin: [isLinkedIn, "لينك البروفايل: https://linkedin.com/in/..."],
    student_type: [(v) => v !== "", "اختار الكلية"],
  },
  2: {
    university: [(v) => v.length >= 2, "اكتب اسم الجامعة", "external"],
    faculty_name: [(v) => v.length >= 2, "اكتب اسم الكلية", "external"],
    academic_year: [(v) => v !== "", "اختار الفرقة"],
    department_sh: [(v) => v !== "", "اختار القسم", "shoubra", true],
    department_ext: [(v) => v.length >= 2, "اكتب القسم", "external", true],
    study_system: [(v) => v !== "", "اختار النظام", "shoubra"],
    college_id: [
      (v) => /^[A-Za-z0-9\/-]{3,30}$/.test(v),
      "اكتب الرقم الجامعي",
      "shoubra",
    ],
    college_email: [(v) => !v || isEmail(v), "الإيميل مش صحيح", "shoubra"],
  },
};

function mark(el, message) {
  const box = el.closest ? el.closest("label,.q") : el[0].closest(".q");
  box.querySelector(":scope > .err")?.remove();
  (el.classList ? el : box).classList.toggle("bad", !!message);
  if (message)
    box.append(
      Object.assign(document.createElement("span"), {
        className: "err",
        textContent: message,
      }),
    );
}

function check(n) {
  let first;
  for (const name of ["phone", "national_id", "college_id"])
    f[name].value = digits(f[name].value).trim();
  for (const [name, [ok, message, only, notPrep]] of Object.entries(RULES[n])) {
    if (only && only !== val("student_type")) continue;
    if (notPrep && val("academic_year") === "0") continue; // إعدادي مفيهاش قسم
    const good = ok(val(name));
    mark(f[name], good ? "" : message);
    if (!good) first ||= f[name].focus ? f[name] : f[name][0];
  }
  if (n === 2 && !f.consent.checked) {
    $("msg").textContent = "لازم توافق على حفظ البيانات";
    first ||= f.consent;
  }
  first?.focus();
  return !first;
}

function show(n) {
  step = n;
  const sh = val("student_type") === "shoubra";
  $("step1").hidden = n !== 1;
  $("step2").hidden = n !== 2;
  $("back").hidden = n === 1;
  $("next").textContent = n === 1 ? "التالي" : "سجّل";
  $("bar").style.width = n * 50 + "%";
  $("legend2").textContent = sh ? "طلاب هندسة شبرا" : "الطلاب من خارج الكلية";
  document.querySelectorAll(".sh").forEach((e) => (e.hidden = !sh));
  document.querySelectorAll(".ext").forEach((e) => (e.hidden = sh));
  const prep = val("academic_year") === "0";
  $("deptSh").hidden = !sh || prep;
  $("deptExt").hidden = sh || prep;
  $("msg").textContent = "";
}
f.academic_year.onchange = () => show(2);
$("back").onclick = () => show(1);

function payload() {
  const type = val("student_type"),
    sh = type === "shoubra",
    year = +val("academic_year");
  return {
    name_en: val("name_en"),
    name_ar: val("name_ar"),
    email: val("email").toLowerCase(),
    phone: val("phone"),
    national_id: val("national_id"),
    expectations: f.expectations.value.trim(),
    linkedin: val("linkedin"),
    other_links: f.other_links.value.trim() || null,
    student_type: type,
    academic_year: year,
    department:
      year === 0 ? null : val(sh ? "department_sh" : "department_ext"),
    university: sh ? null : val("university"),
    faculty_name: sh ? null : val("faculty_name"),
    study_system: sh ? val("study_system") : null,
    college_id: sh ? val("college_id") : null,
    college_email: sh ? val("college_email").toLowerCase() || null : null,
    consent: true,
  };
}

async function go() {
  $("msg").textContent = "";
  if (step === 1) {
    if (check(1)) {
      show(2);
      $("step2").querySelector("label:not([hidden]) :is(input,select)").focus();
    } else
      $("msg").textContent =
        "فيه حقول ناقصة أو مش صحيحة، مكتوب تحت كل واحد المطلوب.";
    return;
  }
  if (!check(2)) {
    $("msg").textContent ||= "فيه حقول ناقصة أو مش صحيحة.";
    return;
  }
  if (f.website.value) return; // فخ للبوتات
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    $("msg").textContent = "التسجيل لسه ما اتفعّلش (قاعدة البيانات مش متوصلة).";
    return;
  }
  $("next").disabled = true;
  try {
    const res = await fetch(SUPABASE_URL + "/rest/v1/registrations", {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload()),
    });
    if (res.ok) {
      form.reset();
      form.hidden = true;
      $("done").hidden = false;
      return;
    }
    const error = await res.json().catch(() => ({}));
    $("msg").textContent =
      error.code === "23505"
        ? "البيانات دي متسجلة قبل كده (الإيميل أو الموبايل أو الرقم القومي أو الرقم الجامعي)."
        : "حصلت مشكلة، راجع البيانات وحاول تاني.";
  } catch {
    $("msg").textContent = "مفيش اتصال، حاول تاني.";
  }
  $("next").disabled = false;
}
$("next").onclick = go;
form.onsubmit = (e) => e.preventDefault();
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.tagName === "INPUT") {
    e.preventDefault();
    go();
  }
});

/* خلفية متحركة: نقط متوصلة ببعض زي دايرة إلكترونية */
(() => {
  const c = document.getElementById("fx"),
    x = c.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let w,
    h,
    dots = [];
  function size() {
    const r = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    c.width = w * r;
    c.height = h * r;
    x.setTransform(r, 0, 0, r, 0, 0);
    const n = Math.min(90, Math.round((w * h) / 11000));
    while (dots.length < n)
      dots.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
      });
    dots.length = n;
  }
  function draw() {
    x.clearRect(0, 0, w, h);
    dots.forEach((a, i) => {
      if (!calm) {
        a.x = (a.x + a.vx + w) % w;
        a.y = (a.y + a.vy + h) % h;
      }
      x.fillStyle = "#9de6ff";
      x.beginPath();
      x.arc(a.x, a.y, 2.2, 0, 7);
      x.fill();
      for (const b of dots.slice(i + 1)) {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          x.strokeStyle = `rgba(110,219,255,${(1 - d / 130) * 0.55})`;
          x.beginPath();
          x.moveTo(a.x, a.y);
          x.lineTo(b.x, b.y);
          x.stroke();
        }
      }
    });
    if (!calm) requestAnimationFrame(draw);
  }
  addEventListener("resize", () => {
    size();
    if (calm) draw();
  });
  size();
  draw();
})();
