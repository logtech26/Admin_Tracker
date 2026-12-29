using System.ComponentModel.DataAnnotations;

namespace API.Models;

public class TaskItem
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Project { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Assignee { get; set; } = string.Empty;

    public DateOnly? DueDate { get; set; }

    [Required]
    [StringLength(32)]
    public string Status { get; set; } = "Not started";

    [Range(0, 100)]
    public int Progress { get; set; }
}
