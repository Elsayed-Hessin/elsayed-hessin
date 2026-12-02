class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  static #validate(value, label) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة.`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error(`حقل ${label} يجب أن يكون رقماً.`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() {
    return this.#name;
  }
  set name(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error("اسم الطالب لا يمكن أن يكون فارغاً.");
    }
    this.#name = String(value).trim();
  }

  get grade1() {
    return this.#grade1;
  }
  set grade1(value) {
    this.#grade1 = Student.#validate(value, "درجة المادة 1");
  }

  get grade2() {
    return this.#grade2;
  }
  set grade2(value) {
    this.#grade2 = Student.#validate(value, "درجة المادة 2");
  }

  get grade3() {
    return this.#grade3;
  }
  set grade3(value) {
    this.#grade3 = Student.#validate(value, "درجة المادة 3");
  }

  get attendance() {
    return this.#attendance;
  }
  set attendance(value) {
    this.#attendance = Student.#validate(value, "نسبة الحضور");
  }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");
const statCount = document.getElementById("statCount");
const statAvg = document.getElementById("statAvg");
const statStruggling = document.getElementById("statStruggling");

// يمنع تنفيذ أي كود HTML يكتبه المستخدم داخل الاسم
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none", "shake");
  void errorBox.offsetWidth; // إعادة تشغيل حركة الاهتزاز
  errorBox.classList.add("shake");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function statusBadge(avg) {
  if (avg >= 50) return `<span class="badge-status badge-pass">ناجح</span>`;
  if (avg >= 40)
    return `<span class="badge-status badge-struggling">متعثر</span>`;
  return `<span class="badge-status badge-fail">راسب</span>`;
}

function renderStudents() {
  if (studentsList.length === 0) {
    studentsBox.innerHTML = `<p class="empty">لم تتم إضافة طلاب بعد. ابدأ بإدخال بيانات أول طالب.</p>`;
    return;
  }

  const rows = studentsList
    .map(
      (s) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(s.name)}</td>
        <td>${s.grade1}</td>
        <td>${s.grade2}</td>
        <td>${s.grade3}</td>
        <td>${s.attendance}%</td>
        <td>${s.average.toFixed(1)}</td>
        <td>${statusBadge(s.average)}</td>
      </tr>`,
    )
    .join("");

  studentsBox.innerHTML = `
    <div class="table-responsive">
      <table class="table students-table">
        <thead>
          <tr>
            <th>الاسم</th><th>م1</th><th>م2</th><th>م3</th>
            <th>الحضور</th><th>المتوسط</th><th>الحالة</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function updateStats() {
  statCount.textContent = studentsList.length;

  const struggling = studentsList.filter(
    (s) => s.average >= 40 && s.average < 50,
  );
  statStruggling.textContent = struggling.length;

  if (studentsList.length === 0) {
    statAvg.textContent = "–";
  } else {
    const total = studentsList.reduce((sum, s) => sum + s.average, 0);
    statAvg.textContent = (total / studentsList.length).toFixed(1);
  }
}

addBtn.onclick = function () {
  clearError();
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value,
    );

    studentsList.push(student);
    renderStudents();
    updateStats();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    showError(error.message);
  }
};

[nameInput, grade1Input, grade2Input, grade3Input, attendanceInput].forEach(
  (input) => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") addBtn.click();
    });
  },
);

mercyBtn.onclick = function () {
  const struggling = studentsList.filter(
    (s) => s.average >= 40 && s.average < 50,
  );

  const updated = struggling.map((s) => ({
    name: s.name,
    newAverage: s.average + 5,
  }));

  if (updated.length === 0) {
    reportBox.innerHTML = `<p class="empty">لا يوجد طلاب متعثرون (متوسط من 40 إلى 49) حالياً.</p>`;
    return;
  }

  const total = updated.reduce((sum, s) => sum + s.newAverage, 0);
  const overallAverage = updated.length > 0 ? total / updated.length : 0;

  reportBox.innerHTML = `
    <div class="report-summary">
      <div class="report-chip">
        <strong>${updated.length}</strong>
        <span>عدد الطلاب المتعثرين</span>
      </div>
      <div class="report-chip">
        <strong>${overallAverage.toFixed(1)}</strong>
        <span>المتوسط العام بعد الرأفة</span>
      </div>
    </div>
    <ul class="report-list">
      ${updated
        .map(
          (s) =>
            `<li><span>${escapeHtml(s.name)}</span><span>${s.newAverage.toFixed(1)}</span></li>`,
        )
        .join("")}
    </ul>`;
};

renderStudents();
reportBox.innerHTML = `<p class="empty">اضغط "تفعيل لجنة الرأفة" لعرض التقرير.</p>`;
