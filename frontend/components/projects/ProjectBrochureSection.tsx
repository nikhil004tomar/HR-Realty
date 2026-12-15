"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";

import { getImageUrl, type Project } from "@/lib/projects";

interface BrochureDocItem {
  key: string;
  label: string;
  docType: string;
  url: string;
  fileName: string;
}

export default function ProjectBrochureSection({
  project,
}: {
  project: Project;
}) {
  const docs = useMemo<BrochureDocItem[]>(() => {
    const items: BrochureDocItem[] = [];

    if (project.brochure?.file_url) {
      const label =
        project.brochure.original_name ||
        project.brochure.title ||
        `${project.title} brochure.pdf`;
      items.push({
        key: `brochure-${project.brochure.id ?? "main"}`,
        label,
        docType: "Brochure",
        url: getImageUrl(project.brochure.file_url),
        fileName: label,
      });
    }

    if (project.documents && project.documents.length > 0) {
      for (const doc of project.documents) {
        if (!doc.file_url) continue;
        const resolvedUrl = getImageUrl(doc.file_url);
        const label = doc.original_name || doc.title || `${doc.doc_type}.pdf`;
        items.push({
          key: `doc-${doc.id}`,
          label,
          docType: doc.doc_type || "Document",
          url: resolvedUrl,
          fileName: label,
        });
      }
    }

    return items;
  }, [project.brochure, project.documents, project.title]);

  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const activeDoc = useMemo(() => {
    if (docs.length === 0) return null;
    if (selectedKey) {
      const found = docs.find((d) => d.key === selectedKey);
      if (found) return found;
    }
    return docs[0];
  }, [docs, selectedKey]);

  const otherDocs = useMemo(() => {
    if (!activeDoc) return [];
    return docs.filter((d) => d.key !== activeDoc.key);
  }, [docs, activeDoc]);

  return (
    <section
      id="brochure"
      aria-labelledby="project-brochure-heading"
      className="bg-[#f7f5ef] py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Top Section Heading matching gold-line style */}
        <div className="mb-6 flex items-center gap-3">
          <span className="h-px w-8 bg-[#b2965d]" />
          <h2
            id="project-brochure-heading"
            className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b2965d]"
          >
            Brochure
          </h2>
          <span className="h-px flex-1 bg-[#b2965d]/30" />
        </div>

        {/* White Container Card */}
        <div className="rounded-2xl border border-[#b2965d]/20 bg-white p-5 shadow-xs sm:p-7">
          {activeDoc ? (
            <div className="space-y-4">
              {/* Primary Document Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 text-sm">
                  <span className="font-medium text-gray-800">
                    {activeDoc.label}
                  </span>
                  <a
                    href={activeDoc.url}
                    download={activeDoc.fileName}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#043927] underline decoration-[#043927]/80 underline-offset-2 transition hover:text-[#b2965d] hover:decoration-[#b2965d]"
                  >
                    Download
                  </a>
                </div>

                <a
                  href={activeDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 transition hover:text-[#043927]"
                >
                  Open full view
                  <ExternalLink size={13} />
                </a>
              </div>

              {/* Embedded Inline PDF Viewer */}
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-[#323639]">
                <iframe
                  key={activeDoc.url}
                  src={activeDoc.url}
                  title={`${project.title} - ${activeDoc.label}`}
                  className="h-[540px] w-full sm:h-[640px]"
                />
              </div>

              {/* Additional Documents List (e.g. Payment Plan / Proposal PDFs) */}
              {otherDocs.length > 0 && (
                <div className="space-y-2 pt-1">
                  {otherDocs.map((doc) => (
                    <div
                      key={doc.key}
                      className="flex flex-wrap items-center gap-2.5 text-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedKey(doc.key)}
                        className="text-left font-medium text-gray-800 transition hover:text-[#043927] hover:underline"
                        title="Click to preview in viewer above"
                      >
                        {doc.label}
                      </button>
                      <a
                        href={doc.url}
                        download={doc.fileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#043927] underline decoration-[#043927]/80 underline-offset-2 transition hover:text-[#b2965d] hover:decoration-[#b2965d]"
                      >
                        Download
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Clean Fallback when no PDF is uploaded yet */
            <div className="flex flex-col items-start justify-between gap-4 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#043927]/5 text-[#043927]">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#043927]">
                    {project.title} — Brochure &amp; Payment Plan
                  </p>
                  <p className="text-xs text-gray-500">
                    Official PDF dossier will be published here shortly or sent
                    upon request.
                  </p>
                </div>
              </div>

              <a
                href="#enquiry"
                className="inline-flex items-center gap-2 rounded-full bg-[#043927] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#b2965d] hover:text-[#111111]"
              >
                Request Brochure &amp; Proposal
                <ArrowRight size={14} />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
