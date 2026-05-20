/**
 * Format submission value for display
 */
export function formatSubmissionValue(value: unknown): string {
  if (Array.isArray(value)) {
    // Multi-select or file upload
    if (
      value.length > 0 &&
      typeof value[0] === "object" &&
      value[0] !== null &&
      "name" in value[0]
    ) {
      // File metadata
      return value.map((f: any) => f.name).join(", ")
    }
    // Multi-select
    return value.join(", ")
  }

  if (value === null || value === undefined || value === "") {
    return "(empty)"
  }

  return String(value)
}
