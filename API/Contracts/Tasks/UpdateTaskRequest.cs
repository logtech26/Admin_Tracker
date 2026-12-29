using System.ComponentModel.DataAnnotations;

namespace API.Contracts.Tasks;

/// <summary>Request payload for replacing a task's editable fields.</summary>
public sealed record UpdateTaskRequest
{
    [Required, StringLength(200)]
    public required string Name { get; init; }

    [Required, StringLength(100)]
    public required string Project { get; init; }

    [Required, StringLength(100)]
    public required string Assignee { get; init; }

    public DateTimeOffset? DueDate { get; init; }

    [Required, StringLength(32)]
    public required string Status { get; init; }

    [Range(0, 100)]
    public int Progress { get; init; }
}
