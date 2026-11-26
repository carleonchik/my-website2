// ===== Дані =====

// Програма Дня відкритих дверей — масив об’єктів.
// Щоб додати нову подію, достатньо дописати ще один об’єкт у цей масив.
const programEvents = [
  { id: 1, time: "11:00", title: "Реєстрація учасників", location: "Хол", category: "Організаційне" },
  { id: 2, time: "11:30", title: "Презентація факультету", location: "Актова зала", category: "Презентація" },
  { id: 3, time: "12:15", title: "Знайомство з освітніми програмами", location: "Аудиторія 203", category: "Презентація" },
  { id: 4, time: "13:00", title: "Демонстрація студентських проєктів", location: "Лабораторія 305", category: "Практика" },
  { id: 5, time: "14:00", title: "Запитання та відповіді", location: "Актова зала", category: "Спілкування" },
  { id: 6, time: "14:30", title: "Екскурсія університетом", location: "Початок у холі", category: "Екскурсія" },
];

// Зареєстровані учасники (зберігаються лише до оновлення сторінки).
const participants = [];

const MIN_NAME_LENGTH = 2;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ===== Елементи DOM =====

const eventsTotal = document.querySelector("#events-total");

const categoryFilter = document.querySelector("#category-filter");
const titleSearch = document.querySelector("#title-search");
const programList = document.querySelector("#program-list");
const programStatus = document.querySelector("#program-status");
const programTableWrap = document.querySelector("#program .table-wrap");

const registrationForm = document.querySelector("#registration-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const eventSelect = document.querySelector("#event-choice");
const facultySelect = document.querySelector("#faculty");
const questionInput = document.querySelector("#question");
const formMessage = document.querySelector("#form-message");

const participantList = document.querySelector("#participant-list");
const participantCount = document.querySelector("#participant-count");
const participantsEmpty = document.querySelector("#participants-empty");

// ===== Програма події =====

// Створює комірку таблиці (<td> або <th>) з текстом.
function createCell(tagName, text) {
  const cell = document.createElement(tagName);
  cell.textContent = text;
  return cell;
}

// Створює один рядок таблиці <tr> для події.
function createEventRow(programEvent) {
  const row = document.createElement("tr");

  const timeCell = createCell("th", programEvent.time);
  timeCell.setAttribute("scope", "row");

  const categoryCell = document.createElement("td");
  const badge = createCell("span", programEvent.category);
  badge.classList.add("category-badge");
  categoryCell.append(badge);

  row.append(
    timeCell,
    createCell("td", programEvent.title),
    createCell("td", programEvent.location),
    categoryCell
  );
  return row;
}

// Формує програму на основі переданого масиву й виводить кількість результатів.
function renderProgram(eventsToShow) {
  const rows = eventsToShow.map(createEventRow);
  programList.replaceChildren(...rows);

  const nothingFound = eventsToShow.length === 0;
  programTableWrap.classList.toggle("is-empty", nothingFound);

  if (nothingFound) {
    programStatus.textContent = "За вашим запитом заходів не знайдено. Змініть категорію або текст пошуку.";
  } else {
    programStatus.textContent = `Знайдено заходів: ${eventsToShow.length}`;
  }
}

// Повертає події, які відповідають обраній категорії ТА тексту пошуку одночасно.
function getFilteredEvents() {
  const selectedCategory = categoryFilter.value;
  const searchText = titleSearch.value.trim().toLowerCase();

  return programEvents.filter((programEvent) => {
    const matchesCategory = selectedCategory === "all" || programEvent.category === selectedCategory;
    const matchesTitle = programEvent.title.toLowerCase().includes(searchText);
    return matchesCategory && matchesTitle;
  });
}

function updateProgram() {
  renderProgram(getFilteredEvents());
}

// Заповнює список категорій унікальними значеннями з масиву подій.
function fillCategoryFilter() {
  const categories = [...new Set(programEvents.map((programEvent) => programEvent.category))];

  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.append(option);
  }
}

// Заповнює список заходів у формі реєстрації.
function fillEventSelect() {
  programEvents.forEach((programEvent) => {
    const option = document.createElement("option");
    option.value = String(programEvent.id);
    option.textContent = `${programEvent.time} — ${programEvent.title}`;
    eventSelect.append(option);
  });
}

// ===== Учасники =====

function renderParticipants() {
  const items = participants.map((participant) => {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    const eventInfo = document.createElement("span");
    const facultyInfo = document.createElement("span");

    name.textContent = participant.name;
    eventInfo.textContent = `${participant.event.time} — ${participant.event.title}`;
    facultyInfo.textContent = `Факультет: ${participant.faculty}`;
    item.append(name, eventInfo, document.createElement("br"), facultyInfo);
    return item;
  });

  participantList.replaceChildren(...items);
  participantCount.textContent = participants.length;
  participantsEmpty.classList.toggle("hidden", participants.length > 0);
}

// ===== Форма реєстрації =====

function showFormMessage(text, type) {
  formMessage.textContent = text;
  formMessage.classList.remove("error", "success");
  formMessage.classList.add(type);
}

function markFieldError(field) {
  field.classList.add("field-error");
  field.setAttribute("aria-invalid", "true");
  field.focus();
}

function clearFieldErrors() {
  for (const field of [nameInput, emailInput, eventSelect]) {
    field.classList.remove("field-error");
    field.removeAttribute("aria-invalid");
  }
}

// Перевіряє поля форми. Повертає текст першої помилки або порожній рядок.
function validateForm(name, email, eventId) {
  if (name.length < MIN_NAME_LENGTH) {
    markFieldError(nameInput);
    return `Укажіть ім’я (щонайменше ${MIN_NAME_LENGTH} символи).`;
  }

  if (!EMAIL_PATTERN.test(email)) {
    markFieldError(emailInput);
    return "Укажіть коректну електронну адресу, наприклад name@example.com.";
  }

  if (eventId === "") {
    markFieldError(eventSelect);
    return "Оберіть один захід зі списку.";
  }

  return "";
}

function handleRegistrationSubmit(event) {
  event.preventDefault(); // не даємо браузеру перезавантажити сторінку

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const eventId = eventSelect.value;
  const question = questionInput.value.trim();
  const faculty = facultySelect.options[facultySelect.selectedIndex].textContent;

  clearFieldErrors();

  const errorText = validateForm(name, email, eventId);
  if (errorText) {
    showFormMessage(errorText, "error");
    return;
  }

  const selectedEvent = programEvents.find((programEvent) => String(programEvent.id) === eventId);

  participants.push({ name, email, faculty, question, event: selectedEvent });
  renderParticipants();
  registrationForm.reset();
  showFormMessage(`Дякуємо, ${name}! Вас зареєстровано на захід «${selectedEvent.title}».`, "success");
}

// Прибирає підсвічування помилки, щойно користувач починає виправляти поле.
function handleFieldInput(event) {
  event.target.classList.remove("field-error");
  event.target.removeAttribute("aria-invalid");
}

// ===== Запуск =====

function init() {
  eventsTotal.textContent = programEvents.length;
  fillCategoryFilter();
  fillEventSelect();
  renderProgram(programEvents);
  renderParticipants();

  categoryFilter.addEventListener("change", updateProgram);
  titleSearch.addEventListener("input", updateProgram);
  registrationForm.addEventListener("submit", handleRegistrationSubmit);

  for (const field of [nameInput, emailInput, eventSelect]) {
    field.addEventListener("input", handleFieldInput);
  }
}

init();
