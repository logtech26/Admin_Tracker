namespace API.Contracts.Tasks;

/// <summary>Task details returned by the API.</summary>
public sealed record TaskResponse(
    int Id,
    string Name,
    string Project,
    string Assignee,
    DateTimeOffset? DueDate,
    string Status,
    int Progress);
