using API.Contracts.Tasks;
using API.Data;
using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Services;

public sealed class TaskItemService(ApplicationDbContext dbContext) : ITaskItemService
{
    public async Task<IReadOnlyList<TaskResponse>> GetAllAsync(
        CancellationToken cancellationToken)
    {
        var tasks = await dbContext.TaskItems
            .AsNoTracking()
            .OrderBy(task => task.Id)
            .ToListAsync(cancellationToken);

        return tasks.Select(ToResponse).ToArray();
    }

    public async Task<TaskResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken)
    {
        var task = await dbContext.TaskItems
            .AsNoTracking()
            .SingleOrDefaultAsync(task => task.Id == id, cancellationToken);

        return task is null ? null : ToResponse(task);
    }

    public async Task<TaskResponse> CreateAsync(
        CreateTaskRequest request,
        CancellationToken cancellationToken)
    {
        var task = new TaskItem
        {
            Name = request.Name,
            Project = request.Project,
            Assignee = request.Assignee,
            DueDate = ToDateOnly(request.DueDate),
            Status = request.Status,
            Progress = request.Progress
        };

        await dbContext.TaskItems.AddAsync(task, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        return ToResponse(task);
    }

    public async Task<TaskResponse?> UpdateAsync(
        int id,
        UpdateTaskRequest request,
        CancellationToken cancellationToken)
    {
        var task = await dbContext.TaskItems
            .SingleOrDefaultAsync(task => task.Id == id, cancellationToken);

        if (task is null)
        {
            return null;
        }

        task.Name = request.Name;
        task.Project = request.Project;
        task.Assignee = request.Assignee;
        task.DueDate = ToDateOnly(request.DueDate);
        task.Status = request.Status;
        task.Progress = request.Progress;

        await dbContext.SaveChangesAsync(cancellationToken);

        return ToResponse(task);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var task = await dbContext.TaskItems
            .SingleOrDefaultAsync(task => task.Id == id, cancellationToken);

        if (task is null)
        {
            return false;
        }

        dbContext.TaskItems.Remove(task);
        await dbContext.SaveChangesAsync(cancellationToken);

        return true;
    }

    private static TaskResponse ToResponse(TaskItem task) =>
        new(
            task.Id,
            task.Name,
            task.Project,
            task.Assignee,
            task.DueDate is { } dueDate
                ? new DateTimeOffset(dueDate.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero)
                : null,
            task.Status,
            task.Progress);

    private static DateOnly? ToDateOnly(DateTimeOffset? date) =>
        date is { } value ? DateOnly.FromDateTime(value.Date) : null;
}
