import { useEffect, useId, useRef, useState } from "react";
import { FileText, Plus, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Mirrors what the API accepts on POST /jobs (jobs.controller.ts)
const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";
const ALLOWED = new Set(ACCEPT.split(","));
const MAX_FILES = 10;
const MAX_BYTES = 15 * 1024 * 1024;

const sizeLabel = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

// Stable React keys without relying on list position (removal would shuffle previews)
const ids = new WeakMap<File, number>();
let nextId = 0;
const fileKey = (f: File) => {
  if (!ids.has(f)) ids.set(f, nextId++);
  return ids.get(f)!;
};

/** One preview tile. Owns its object URL: revoked on removal and unmount. */
const Tile = ({ file, onRemove }: { file: File; onRemove: () => void }) => {
  const [url, setUrl] = useState<string>();
  const isImage = file.type.startsWith("image/");

  useEffect(() => {
    if (!isImage) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file, isImage]);

  return (
    <li className="min-w-0" title={`${file.name} · ${sizeLabel(file.size)}`}>
      <div className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
        {isImage ? (
          url && (
            <img
              src={url}
              alt={file.name}
              className="h-full w-full object-cover"
            />
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <FileText className="h-10 w-10" strokeWidth={1.5} aria-hidden />
          </div>
        )}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${file.name}`}
          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-border transition-colors hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <p className="mt-1.5 truncate text-xs font-medium text-foreground">
        {file.name}
      </p>
      <p className="text-xs text-muted-foreground">{sizeLabel(file.size)}</p>
    </li>
  );
};

/**
 * Photo/plan picker for the post-a-job funnel: dropzone when empty, a
 * thumbnail grid (remove per file + "Add more" tile) once files are chosen.
 */
const AttachmentPicker = ({
  value,
  onChange,
}: {
  value: File[];
  onChange: (files: File[]) => void;
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const full = value.length >= MAX_FILES;

  const add = (incoming: File[]) => {
    const problems: string[] = [];
    const next = [...value];
    for (const f of incoming) {
      if (!ALLOWED.has(f.type)) {
        problems.push(`${f.name} isn't a JPG, PNG, WebP or PDF`);
      } else if (f.size > MAX_BYTES) {
        problems.push(`${f.name} is over 15 MB`);
      } else if (next.some((x) => sameFile(x, f))) {
        // already added: ignore silently
      } else if (next.length >= MAX_FILES) {
        problems.push(`Only ${MAX_FILES} files can be added`);
        break;
      } else {
        next.push(f);
      }
    }
    setError([...new Set(problems)].join(". "));
    if (next.length !== value.length) onChange(next);
  };

  const remove = (file: File) => {
    setError("");
    onChange(value.filter((f) => f !== file));
  };

  const input = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      className="sr-only"
      multiple
      accept={ACCEPT}
      onChange={(e) => {
        add(Array.from(e.target.files ?? []));
        e.target.value = ""; // lets the same file be picked again after removal
      }}
    />
  );

  const ring =
    "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2";

  return (
    <div
      className="space-y-3"
      onDragOver={(e) => {
        if (full) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!full) add(Array.from(e.dataTransfer.files));
      }}
    >
      {value.length === 0 ? (
        <label
          htmlFor={inputId}
          className={cn(
            "flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors hover:bg-highlight/5",
            ring,
            dragging && "border-primary bg-primary/5",
          )}
        >
          <Upload
            className="mb-4 h-10 w-10 text-muted-foreground"
            aria-hidden
          />
          <span className="mb-2 text-sm font-medium text-foreground">
            Click to upload or drag and drop
          </span>
          <span className="text-xs text-muted-foreground">
            JPG, PNG, WebP or PDF · up to {MAX_FILES} files, 15 MB each
          </span>
          {input}
        </label>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {value.map((f) => (
              <Tile key={fileKey(f)} file={f} onRemove={() => remove(f)} />
            ))}
            {!full && (
              <li className="min-w-0">
                <label
                  htmlFor={inputId}
                  className={cn(
                    "flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed text-center text-sm font-medium text-muted-foreground transition-colors hover:bg-highlight/5 hover:text-foreground",
                    ring,
                    dragging && "border-primary bg-primary/5 text-primary",
                  )}
                >
                  <Plus className="h-6 w-6" aria-hidden />
                  Add more
                  {input}
                </label>
              </li>
            )}
          </ul>
          <p className="text-xs text-muted-foreground">
            {value.length} of {MAX_FILES} added
          </p>
        </>
      )}
      <p
        role="alert"
        className={cn("text-sm text-destructive", !error && "sr-only")}
      >
        {error}
      </p>
    </div>
  );
};

export default AttachmentPicker;
