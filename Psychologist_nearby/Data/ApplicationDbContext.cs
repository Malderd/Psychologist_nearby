using Microsoft.EntityFrameworkCore;
using System.Data;

namespace Psychologist_nearby.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
    : DbContext(options)
{
    public DbSet<Role> Roles { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<Test> Tests { get; set; }
    public DbSet<TestQuestion> TestQuestions { get; set; }
    public DbSet<TestAnswer> TestAnswers { get; set; }
    public DbSet<TestInterpretation> TestInterpretations { get; set; } // Добавили таблицу интерпретаций
    public DbSet<TestResult> TestResults { get; set; }
    public DbSet<TestProgress> TestProgress { get; set; }
    public DbSet<Appointment> Appointments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ArgumentNullException.ThrowIfNull(modelBuilder);

        base.OnModelCreating(modelBuilder);
        // --- Незавершённое тестирование ---

        modelBuilder.Entity<TestProgress>(entity =>
        {
            entity.ToTable("TestProgress");

            entity.HasKey(p => p.Id);

            // Один незавершённый тест на пользователя
            entity.HasIndex(p => p.UserId)
                .IsUnique();

            // Связь с таблицей пользователей
            entity.HasOne(p => p.User)
                .WithOne()
                .HasForeignKey<TestProgress>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Хранение выбранных ответов
            entity.Property(p => p.AnswersJson)
                .HasColumnType("json")
                .IsRequired();

            // Автоматическая дата создания
            entity.Property(p => p.TimeCreated)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .ValueGeneratedOnAdd();

            // Автоматическая дата обновления
            entity.Property(p => p.TimeUpdated)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .ValueGeneratedOnAddOrUpdate();
        });

        // --- Уникальный индекс на Email ---
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        // --- Внешний ключ: User -> Role (Restrict) ---
        modelBuilder.Entity<User>()
            .HasOne(u => u.Role)
            .WithMany(r => r.Users)
            .HasForeignKey(u => u.RoleId)
            .OnDelete(DeleteBehavior.Restrict);

        // --- Внешний ключ: Review -> User (SetNull) ---
        modelBuilder.Entity<Review>()
            .HasOne(r => r.User)
            .WithMany(u => u.Reviews)
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        // --- Структуры теста, вопросов и общих ответов (Cascade) ---
        modelBuilder.Entity<TestQuestion>()
            .HasOne(q => q.Test)
            .WithMany(t => t.Questions)
            .HasForeignKey(q => q.TestId)
            .OnDelete(DeleteBehavior.Cascade);

        // Варианты ответов привязаны к TestId (общие для всего теста)
        modelBuilder.Entity<TestAnswer>()
            .HasOne(a => a.Test)
            .WithMany(t => t.Answers)
            .HasForeignKey(a => a.TestId)
            .OnDelete(DeleteBehavior.Cascade);

        // Правила интерпретации результатов привязаны к TestId
        modelBuilder.Entity<TestInterpretation>()
            .HasOne(i => i.Test)
            .WithMany(t => t.Interpretations)
            .HasForeignKey(i => i.TestId)
            .OnDelete(DeleteBehavior.Cascade);

        // --- Результаты тестов ---
        modelBuilder.Entity<TestResult>()
            .HasOne(tr => tr.User)
            .WithMany(u => u.TestResults)
            .HasForeignKey(tr => tr.UserId)
            .OnDelete(DeleteBehavior.SetNull); // Чтобы при удалении юзера результаты не калечили базу

        modelBuilder.Entity<TestResult>()
            .HasOne(tr => tr.Test)
            .WithMany(t => t.TestResults)
            .HasForeignKey(tr => tr.TestId)
            .OnDelete(DeleteBehavior.Cascade);

        // --- Связи для записей на прием ---
        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.User)
            .WithMany() 
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Psychologist)
            .WithMany()
            .HasForeignKey(a => a.PsychologistId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}