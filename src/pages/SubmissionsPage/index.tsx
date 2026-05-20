import { exportToPDF } from "@/features/pdf-export/exportToPDF";
import { Button, EmptyState, Show, TemplateNav } from "@/shared/components";
import {
  useTemplateById,
  useTemplateSubmissions,
  useDeleteSubmission,
} from "@/shared/store/selectors";
import { useNavigate, useParams } from "react-router-dom";
import { useMemo } from "react";
import { useToast } from "@/shared/hooks";
import { TemplateNotFound } from "./components/TemplateNotFound";
import { SubmissionCard } from "./components/SubmissionCard";

export default function SubmissionsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const template = useTemplateById(id);
  const submissions = useTemplateSubmissions(id || '');
  const deleteSubmission = useDeleteSubmission();
  const { show } = useToast();

  // Memoize template fields map - only recreate if template changes
  const currentFieldMap = useMemo(
    () => (template ? new Map(template.fields.map((f) => [f.id, f])) : new Map()),
    [template]
  );

  // Memoize all submission field snapshot maps - only recreate if submissions change
  // This avoids creating Maps on every render
  const submissionFieldMaps = useMemo(
    () =>
      new Map(
        submissions.map((sub) => [
          sub.id,
          new Map(sub.fieldSnapshots?.map((f) => [f.id, f]) || []),
        ])
      ),
    [submissions]
  );

  if (!template) {
    return <TemplateNotFound onBackToDashboard={() => navigate("/")} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TemplateNav templateId={template.id} templateTitle={template.title} />

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            {submissions.length}{" "}
            {submissions.length === 1 ? "response" : "responses"}
          </p>
        </div>
        <Show
          when={submissions.length > 0}
          fallback={
            <EmptyState
              title="No submissions yet"
              description="Responses will appear here once the form is filled out"
              action={
                <Button onClick={() => navigate(`/fill/${template.id}`)}>
                  Fill Form
                </Button>
              }
            />
          }
        >
          <div className="space-y-4">
            {submissions.map((submission) => {
              const fieldSnapshotMap = submissionFieldMaps.get(submission.id)!;

              return (
                <SubmissionCard
                  key={submission.id}
                  submission={submission}
                  template={template}
                  fieldSnapshotMap={fieldSnapshotMap}
                  currentFieldMap={currentFieldMap}
                  onCardClick={() => navigate(`/submissions/${template.id}/${submission.id}`)}
                  onExportPDF={() => {
                    const success = exportToPDF(template, submission)
                    if (success) {
                      show({
                        title: '📄 PDF Export',
                        description: 'In the print dialog, select <strong>"Save as PDF"</strong> as the destination, then click Save.',
                      })
                    }
                  }}
                  onDelete={() => deleteSubmission(submission.id)}
                />
              );
            })}
          </div>
        </Show>
      </main>
    </div>
  );
}
