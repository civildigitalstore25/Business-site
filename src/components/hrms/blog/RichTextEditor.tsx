"use client";

import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  RemoveFormatting,
  Underline,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { BLOG_COPY } from "@/constants/hrms";
import { cn } from "@/lib/utils";
import type { RichTextEditorProps } from "@/types/hrms";

const E = BLOG_COPY.editor;
const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

interface Tool {
  label: string;
  icon: LucideIcon;
  run: () => void;
}

// execCommand is deprecated but remains the only dependency-free way to edit rich text
// in every browser. Output is sanitised again by the API before it is stored.
const exec = (command: string, value?: string) => document.execCommand(command, false, value);
const block = (tag: string) => () => exec("formatBlock", `<${tag}>`);

function insertLink() {
  const url = window.prompt(E.linkPrompt, "https://")?.trim();
  if (url && SAFE_LINK.test(url)) exec("createLink", url);
}

const TOOL_GROUPS: Tool[][] = [
  [
    { label: E.paragraph, icon: Pilcrow, run: block("p") },
    { label: E.h2, icon: Heading2, run: block("h2") },
    { label: E.h3, icon: Heading3, run: block("h3") },
  ],
  [
    { label: E.bold, icon: Bold, run: () => exec("bold") },
    { label: E.italic, icon: Italic, run: () => exec("italic") },
    { label: E.underline, icon: Underline, run: () => exec("underline") },
  ],
  [
    { label: E.bulletList, icon: List, run: () => exec("insertUnorderedList") },
    { label: E.numberedList, icon: ListOrdered, run: () => exec("insertOrderedList") },
    { label: E.quote, icon: Quote, run: block("blockquote") },
    { label: E.code, icon: Code, run: block("pre") },
  ],
  [
    { label: E.link, icon: Link2, run: insertLink },
    { label: E.unlink, icon: Link2Off, run: () => exec("unlink") },
    { label: E.clear, icon: RemoveFormatting, run: () => exec("removeFormat") },
  ],
];

export function RichTextEditor({ id, value, onChange, invalid, describedBy }: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Only push outside values into the DOM (initial load); typing must not reset the caret.
  useEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== value) el.innerHTML = value;
  }, [value]);

  const emit = () => {
    const el = ref.current;
    if (!el) return;
    const empty = !el.textContent?.trim() && !el.querySelector("hr");
    onChange(empty ? "" : el.innerHTML);
  };

  const runTool = (tool: Tool) => {
    ref.current?.focus();
    exec("defaultParagraphSeparator", "p");
    tool.run();
    emit();
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        invalid && "border-destructive ring-3 ring-destructive/20",
      )}
    >
      <div role="toolbar" aria-label={E.toolbar} aria-controls={id} className="flex flex-wrap gap-1 border-b border-border-light bg-off-white p-1.5">
        {TOOL_GROUPS.map((group, i) => (
          <div key={i} className="flex gap-0.5 border-r border-border-light pr-1 last:border-r-0">
            {group.map((tool) => (
              <button
                key={tool.label}
                type="button"
                title={tool.label}
                aria-label={tool.label}
                // Keep the text selection: mousedown on a button would otherwise clear it.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => runTool(tool)}
                className="inline-flex size-8 items-center justify-center rounded-md text-charcoal transition-colors hover:bg-white hover:text-navy"
              >
                <tool.icon className="size-4" aria-hidden />
              </button>
            ))}
          </div>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        role="textbox"
        aria-multiline
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={BLOG_COPY.form.bodyPlaceholder}
        onInput={emit}
        onBlur={emit}
        onFocus={() => exec("defaultParagraphSeparator", "p")}
        className="blog-content min-h-80 px-4 py-3 outline-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]"
      />
    </div>
  );
}
