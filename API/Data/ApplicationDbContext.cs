using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<TaskItem> TaskItems => Set<TaskItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TaskItem>().HasData(
            new TaskItem
            {
                Id = 1,
                Name = "Finalize Q1 product launch plan",
                Project = "Product",
                Assignee = "Olivia Rhye",
                DueDate = new DateOnly(2027, 1, 8),
                Status = "In progress",
                Progress = 72
            },
            new TaskItem
            {
                Id = 2,
                Name = "Update customer onboarding guide",
                Project = "Operations",
                Assignee = "Phoenix Baker",
                DueDate = new DateOnly(2027, 1, 12),
                Status = "In review",
                Progress = 90
            },
            new TaskItem
            {
                Id = 3,
                Name = "Review annual vendor agreements",
                Project = "Finance",
                Assignee = "Lana Steiner",
                DueDate = new DateOnly(2027, 1, 15),
                Status = "In progress",
                Progress = 48
            },
            new TaskItem
            {
                Id = 4,
                Name = "Complete team access audit",
                Project = "Security",
                Assignee = "Demi Wilkinson",
                DueDate = new DateOnly(2027, 1, 6),
                Status = "Completed",
                Progress = 100
            },
            new TaskItem
            {
                Id = 5,
                Name = "Prepare monthly performance report",
                Project = "Finance",
                Assignee = "Candice Wu",
                DueDate = new DateOnly(2027, 1, 20),
                Status = "Not started",
                Progress = 0
            },
            new TaskItem
            {
                Id = 6,
                Name = "Publish updated support response templates",
                Project = "Customer Success",
                Assignee = "Natali Craig",
                DueDate = new DateOnly(2027, 1, 18),
                Status = "In progress",
                Progress = 35
            },
            new TaskItem
            {
                Id = 7,
                Name = "Schedule stakeholder interviews",
                Project = "Research",
                Assignee = "Drew Cano",
                DueDate = new DateOnly(2027, 1, 11),
                Status = "Not started",
                Progress = 0
            },
            new TaskItem
            {
                Id = 8,
                Name = "Resolve open invoice discrepancies",
                Project = "Finance",
                Assignee = "Orlando Diggs",
                DueDate = new DateOnly(2027, 1, 9),
                Status = "In review",
                Progress = 85
            });
    }
}
