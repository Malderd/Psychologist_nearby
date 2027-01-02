export type TabId =
  | "overview"
  | "results"
  | "appointments"
  | "profile"
  | "schedule"
  | "requests";

export const demoClient = {
  name: "Елена",
  surname: "Ковалёва",
  email: "elena@example.com",
  phone: "+7 921 000-00-00",
  stageIndex: 1,
};

export const demoResults = [
  { testId: 1, score: 8, date: "18 декабря 2026" },
  { testId: 2, score: 11, date: "18 декабря 2026" },
];

export const upcomingAppointment = {
  service: "Пробная встреча · диагностическая сессия",
  date: "15 января, пятница",
  time: "11:00",
  format: "онлайн",
  status: "Подтверждена",
};

export const pastAppointments = [
  { date: "12 декабря 2026", service: "Индивидуальная консультация" },
  { date: "28 ноября 2026", service: "Индивидуальная консультация" },
];

export const bookingSlots = [
  { id: "14-11", day: "14 января, чт", time: "11:00" },
  { id: "15-16", day: "15 января, пт", time: "16:00" },
  { id: "17-10", day: "17 января, вс", time: "10:00" },
  { id: "19-18", day: "19 января, вт", time: "18:00" },
];

export const psychologistSchedule = [
  {
    id: 1,
    client: "Елена Ковалёва",
    when: "15 января, пт · 11:00",
    service: "Пробная встреча",
    status: "Подтверждена",
    finished: false,
  },
  {
    id: 2,
    client: "Ирина Соколова",
    when: "15 января, пт · 16:00",
    service: "Индивидуальная консультация",
    status: "Подтверждена",
    finished: false,
  },
  {
    id: 3,
    client: "Марина Лебедева",
    when: "16 января, сб · 10:00",
    service: "Индивидуальная консультация",
    status: "Подтверждена",
    finished: false,
  },
  {
    id: 4,
    client: "Ольга Смирнова",
    when: "10 января, вс · 12:00",
    service: "Индивидуальная консультация",
    status: "Завершена",
    finished: true,
  },
];

export const clientRequests = [
  {
    id: 1,
    name: "Ольга Смирнова",
    contact: "@olga_s",
    service: "Диагностическая сессия",
    message:
      "Здравствуйте! Хочу записаться на диагностическую сессию, удобно после 18:00.",
    date: "2 января",
    status: "Новая",
  },
  {
    id: 2,
    name: "Татьяна Орлова",
    contact: "+7 921 555-11-22",
    service: "Индивидуальная консультация",
    message:
      "Чувствую сильную усталость и тревогу в последние месяцы. Не знаю, с чего начать.",
    date: "1 января",
    status: "В работе",
  },
  {
    id: 3,
    name: "Анна Белова",
    contact: "@anna_b",
    service: "Пакет из 10 сессий",
    message:
      "Прошла тестирование: 11 баллов по GAD-7. Хочу обсудить результаты и план работы.",
    date: "29 декабря",
    status: "Новая",
  },
];

export const psychologistProfile = {
  name: "Наталья",
  surname: "Паэглис",
  email: "natalia@example.com",
  phone: "+7 921 000-00-01",
};
