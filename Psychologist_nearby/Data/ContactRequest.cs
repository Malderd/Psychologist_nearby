using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Psychologist_nearby.Data;

public class ContactRequest
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Contact { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string NormalizedContact { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? Service { get; set; }

    [Required]
    [MaxLength(1000)]
    public string Message { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string Status { get; set; } = "New";

    public int? DuplicateOfId { get; set; }

    [ForeignKey(nameof(DuplicateOfId))]
    public ContactRequest? DuplicateOf { get; set; }

    public DateTime TimeCreated { get; set; } = DateTime.Now;
}