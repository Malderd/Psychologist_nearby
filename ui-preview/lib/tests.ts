export type AnswerOption = {
  label: string;
  score: number;
};

export type Interpretation = {
  min: number;
  max: number;
  title: string;
  recommendation: string;
};

export type PsychTest = {
  id: number;
  title: string;
  shortTitle: string;
  intro: string;
  questions: string[];
  interpretations: Interpretation[];
};

export const answerScale: AnswerOption[] = [
  { label: "Ни разу", score: 0 },
  { label: "Несколько раз", score: 1 },
  { label: "Более половины дней", score: 2 },
  { label: "Почти каждый день", score: 3 },
];

const QUESTION_INTRO = "Как часто за последние 2 недели вас беспокоило следующее:";

export const tests: PsychTest[] = [
  {
    id: 1,
    title: "Оценка симптомов депрессии (PHQ-9)",
    shortTitle: "PHQ-9",
    intro: QUESTION_INTRO,
    questions: [
      "Нежелание что-либо делать",
      "Плохое настроение, подавленность или чувство безысходности",
      "Прерывистый или слишком долгий сон, сложности с засыпанием",
      "Утомлённость или упадок сил",
      "Плохой аппетит или переедание",
      "Негативный внутренний диалог",
      "Сложность с концентрацией даже на простых задачах",
      "Сильная заторможенность или взбудораженность, заметные окружающим",
    ],
    interpretations: [
      {
        min: 0,
        max: 4,
        title: "Нормальное состояние",
        recommendation: "Тренер работает",
      },
      {
        min: 5,
        max: 9,
        title: "Лёгкое эмоциональное расстройство (выгорание)",
        recommendation: "Тренер работает",
      },
      {
        min: 10,
        max: 14,
        title: "Умеренная депрессия",
        recommendation: "Рекомендована консультация психотерапевта",
      },
      {
        min: 15,
        max: 19,
        title: "Депрессия средней тяжести",
        recommendation: "Рекомендована консультация психотерапевта",
      },
      {
        min: 20,
        max: 100,
        title: "Тяжёлая депрессия",
        recommendation: "Тренер работает только с одобрения врача",
      },
    ],
  },
  {
    id: 2,
    title: "Оценка уровня тревожности (GAD-7)",
    shortTitle: "GAD-7",
    intro: QUESTION_INTRO,
    questions: [
      "Нервозность, тревожность или ощущение, что вы на грани срыва",
      "Неспособность справиться с волнением и успокоиться",
      "Чрезмерные переживания по разным поводам",
      "Неспособность расслабиться",
      "Были настолько взволнованы, что не могли усидеть на месте",
      "Замечали за собой повышенную раздражительность",
      "Страх, что может случиться что-то ужасное",
    ],
    interpretations: [
      {
        min: 0,
        max: 4,
        title: "Минимальная тревожность, норма",
        recommendation: "Тренер работает",
      },
      {
        min: 5,
        max: 9,
        title: "Низкая тревожность",
        recommendation: "Тренер работает",
      },
      {
        min: 10,
        max: 14,
        title: "Умеренная тревожность",
        recommendation: "Рекомендована консультация психотерапевта",
      },
      {
        min: 15,
        max: 100,
        title: "Ярко выраженная тревожность",
        recommendation: "Тренер работает только с одобрения врача",
      },
    ],
  },
];

export const totalQuestions = tests.reduce(
  (sum, test) => sum + test.questions.length,
  0,
);

export const maxPossibleScore = totalQuestions * 3;

export function maxScoreFor(test: PsychTest) {
  return test.questions.length * 3;
}

export function interpret(test: PsychTest, score: number): Interpretation {
  const match = test.interpretations.find(
    (item) => score >= item.min && score <= item.max,
  );

  return (
    match ?? {
      min: 0,
      max: maxScoreFor(test),
      title: "Результат вне шкалы",
      recommendation: "Обсудите результат со специалистом",
    }
  );
}

export type StageScore = {
  test: PsychTest;
  score: number;
  interpretation: Interpretation;
};

export function summarize(answers: Record<number, number>): StageScore[] {
  return tests.map((test, testIndex) => {
    const offset = tests
      .slice(0, testIndex)
      .reduce((sum, item) => sum + item.questions.length, 0);

    const score = test.questions.reduce((sum, _question, questionIndex) => {
      const value = answers[offset + questionIndex];
      return sum + (typeof value === "number" ? value : 0);
    }, 0);

    return { test, score, interpretation: interpret(test, score) };
  });
}
