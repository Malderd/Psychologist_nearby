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
    public DbSet<ContactRequest> ContactRequests { get; set; }
    public DbSet<Appointment> Appointments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ArgumentNullException.ThrowIfNull(modelBuilder);

        base.OnModelCreating(modelBuilder);

        var appointment = modelBuilder.Entity<Appointment>();

        appointment.Property<DateTime?>("ActiveAppointmentDate")
            .HasColumnType("datetime")
            .HasComputedColumnSql(
                "CASE WHEN `Status` = 'Confirmed' THEN `AppointmentDate` ELSE NULL END",
                stored: true);

        appointment.HasIndex(
                nameof(Appointment.PsychologistId),
                "ActiveAppointmentDate")
            .IsUnique()
            .HasDatabaseName("UX_Appointments_Psychologist_Time");

        appointment.HasIndex(
                nameof(Appointment.UserId),
                "ActiveAppointmentDate")
            .IsUnique()
            .HasDatabaseName("UX_Appointments_Client_Time");

        var contactRequest = modelBuilder.Entity<ContactRequest>();

        contactRequest.HasIndex(r => new
        {
            r.NormalizedContact,
            r.TimeCreated
        })
        .HasDatabaseName("IX_ContactRequests_Contact_Time");

        contactRequest.HasOne(r => r.DuplicateOf)
            .WithMany()
            .HasForeignKey(r => r.DuplicateOfId)
            .OnDelete(DeleteBehavior.SetNull)
            .HasConstraintName("FK_ContactRequests_Duplicate");

        contactRequest.HasIndex(r => r.DuplicateOfId)
            .HasDatabaseName("FK_ContactRequests_Duplicate");

        contactRequest.Property(r => r.Status)
            .HasDefaultValue("New");

        contactRequest.Property(r => r.TimeCreated)
            .HasColumnType("datetime")
            .HasDefaultValueSql("CURRENT_TIMESTAMP");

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