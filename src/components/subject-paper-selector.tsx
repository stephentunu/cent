import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { TrainingSubjectOption } from "@/lib/careers-training";

interface SubjectPaperSelectorProps {
  subjects: readonly TrainingSubjectOption[];
  value: Record<string, string[]>;
  onChange: (next: Record<string, string[]>) => void;
  idPrefix: string;
}

/**
 * Multi-select grid allowing selection of individual exam papers (P1, P2, P3)
 * or optional tracks across subjects.
 */
export function SubjectPaperSelector({
  subjects,
  value,
  onChange,
  idPrefix,
}: SubjectPaperSelectorProps) {
  const togglePaper = (subjectId: string, paper: string, checked: boolean) => {
    const current = value[subjectId] ?? [];
    const nextPapers = checked
      ? Array.from(new Set([...current, paper]))
      : current.filter((item) => item !== paper);
    onChange({ ...value, [subjectId]: nextPapers });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {subjects.map((subject) => {
        const chosen = value[subject.id] ?? [];
        return (
          <div
            key={subject.id}
            className="rounded-lg border border-border bg-background/60 p-3.5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{subject.label}</span>
              <Badge variant={chosen.length > 0 ? "default" : "outline"} className="font-mono text-[10px]">
                {subject.category === "optional" ? "Optional" : `${chosen.length}/${subject.papers.length}`}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {subject.papers.map((paper) => {
                const checkboxId = `${idPrefix}-${subject.id}-${paper.replace(/\s+/g, "-").toLowerCase()}`;
                const isChecked = chosen.includes(paper);
                return (
                  <label
                    key={paper}
                    htmlFor={checkboxId}
                    className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    <Checkbox
                      id={checkboxId}
                      checked={isChecked}
                      onCheckedChange={(state) => togglePaper(subject.id, paper, state === true)}
                    />
                    <span>{paper}</span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
