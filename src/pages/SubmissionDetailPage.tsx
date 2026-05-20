import { useNavigate, useParams } from "react-router-dom";
import { useTemplateById, useSubmissionByIds } from "@/shared/store/selectors";
import { Button, Card } from "@/shared/components";
import { exportToPDF } from "@/features/pdf-export/exportToPDF";
import { useToast } from "@/shared/hooks";
import { useMemo } from "react";

export default function SubmissionDetailPage() {
  const { templateId, submissionId } = useParams();
  const navigate = useNavigate();
  const { show } = useToast();

  const template = useTemplateById(templateId);
  const submission = useSubmissionByIds(templateId, submissionId);

  if (!template || !submission) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600">Submission not found</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Memoize lookup maps - only recreate if submission/template changes
  const fieldSnapshotMap = useMemo(
    () => new Map(submission.fieldSnapshots?.map((f) => [f.id, f]) || []),
    [submission]
  );
  const currentFieldMap = useMemo(
    () => new Map(template.fields.map((f) => [f.id, f])),
    [template]
  );

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined || value === "") {
      return "(empty)";
    }

    if (Array.isArray(value)) {
      // File upload metadata
      if (
        value.length > 0 &&
        typeof value[0] === "object" &&
        value[0] !== null &&
        "name" in value[0]
      ) {
        return value.map((f: any) => `${f.name} (${(f.size / 1024).toFixed(1)} KB)`).join(", ");
      }
      // Multi-select
      return value.join(", ");
    }

    return String(value);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {template.title}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Submitted: {new Date(submission.submittedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => navigate(`/submissions/${templateId}`)}
              >
                Back to All Submissions
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const success = exportToPDF(template, submission)
                  if (success) {
                    show({
                      title: '📄 PDF Export',
                      description: 'In the print dialog, select <strong>"Save as PDF"</strong> as the destination, then click Save.',
                    })
                  }
                }}
              >
                Export PDF
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Submission Details
          </h2>

          <div className="space-y-6">
            {Object.entries(submission.answers).map(([fieldId, value]) => {
              // Use O(1) map lookups instead of O(n) find operations
              const fieldSnapshot = fieldSnapshotMap.get(fieldId);
              const currentField = currentFieldMap.get(fieldId);

              const label = fieldSnapshot?.label || currentField?.label || "(Deleted Field)";
              const exists = fieldSnapshot || currentField;

              return (
                <div
                  key={fieldId}
                  className="border-b border-gray-200 pb-4 last:border-0"
                >
                  <div className="text-sm font-medium text-gray-700 mb-2">
                    {label}
                    {fieldSnapshot && !currentField && (
                      <span className="ml-2 text-xs text-amber-600">(template edited)</span>
                    )}
                  </div>
                  <div
                    className={`text-base ${
                      exists ? "text-gray-900" : "text-gray-400 italic"
                    }`}
                  >
                    {formatValue(value)}
                  </div>
                  {!exists && (
                    <p className="text-xs text-gray-500 mt-1">
                      This field was removed from the template
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </main>
    </div>
  );
}
