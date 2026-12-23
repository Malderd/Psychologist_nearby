namespace Psychologist_nearby.Data;

public class TestProgress
{
    public int Id { get; set; }

    public int UserId { get; set; }

    // Индекс текущего этапа диагностики
    public int CurrentTestIndex { get; set; }

    // Индекс текущего вопроса
    public int CurrentQuestionIndex { get; set; }

    // Количество отвеченных вопросов
    public int AnsweredQuestions { get; set; }

    // Общее количество вопросов
    public int TotalQuestions { get; set; }

    // Сохранённые ответы пользователя
    public string AnswersJson { get; set; } = "[]";

    // Дата начала тестирования
    public DateTime TimeCreated { get; set; }

    // Дата последнего изменения
    public DateTime TimeUpdated { get; set; }

    // Связь с пользователем
    public User? User { get; set; }
}