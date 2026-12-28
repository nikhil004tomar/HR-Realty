"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";

import API_URL from "@/lib/api";
import { getToken, removeToken } from "@/lib/auth";
import { getImageUrl, type Project } from "@/lib/projects";

type BrochureData = NonNullable<Project["brochure"]>;
type DocumentData = NonNullable<Project["documents"]>[number];

const MAX_PDF_BYTES = 100 * 1024 * 1024;

function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "PDF";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validatePdfFile(file: File | undefined | null): string | null {
  if (!file) return "Please choose a PDF file.";
  const isPdf =
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Please select a valid PDF (.pdf) file.";
  if (file.size > MAX_PDF_BYTES) return "PDF file must be 100 MB or smaller.";
  return null;
}

export default function ProjectBrochureUploader({
  projectId,
  projectTitle,
  initialBrochure = null,
  initialDocuments = [],
}: {
  projectId: number;
  projectTitle: string;
  initialBrochure?: Project["brochure"];
  initialDocuments?: Project["documents"];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const extraFileInputRef = useRef<HTMLInputElement | null>(null);

  const [brochure, setBrochure] = useState<BrochureData | null>(
    initialBrochure ?? null
  );
  const [documents, setDocuments] = useState<DocumentData[]>(
    initialDocuments ?? []
  );

  const [title, setTitle] = useState(
    initialBrochure?.title || `${projectTitle} — Brochure`
  );
  const [description, setDescription] = useState(
    initialBrochure?.description || ""
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [extraDocType, setExtraDocType] = useState("Payment Plan");
  const [extraTitle, setExtraTitle] = useState(
    `${projectTitle} payment plan.pdf`
  );
  const [extraFile, setExtraFile] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingDocId, setDeletingDocId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleUnauthorized() {
    removeToken();
    router.push("/admin/login");
  }

  function handleFilePick(file: File | undefined | null) {
    if (!file) return;
    setError("");
    setSuccess("");
    const validationError = validatePdfFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSelectedFile(file);
  }

  function handleExtraFilePick(file: File | undefined | null) {
    if (!file) return;
    setError("");
    setSuccess("");
    const validationError = validatePdfFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setExtraFile(file);
    setExtraTitle(file.name);
  }

  async function handleUpload(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedFile) {
      setError("Please choose a primary Brochure PDF file to upload.");
      return;
    }

    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append(
        "title",
        title.trim() || `${projectTitle} — Brochure`
      );
      if (description.trim()) {
        formData.append("description", description.trim());
      }

      const response = await fetch(
        `${API_URL}/api/projects/${projectId}/brochure`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to upload project brochure PDF."
        );
      }

      setBrochure(data as BrochureData);
      setSelectedFile(null);
      setSuccess("Primary Brochure PDF uploaded successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload brochure PDF."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteBrochure() {
    if (!brochure) return;
    const confirmed = window.confirm(
      "Are you sure you want to remove the primary Brochure PDF?"
    );
    if (!confirmed) return;

    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/projects/${projectId}/brochure`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to remove brochure.");
      }

      setBrochure(null);
      setSuccess("Primary Brochure PDF removed.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete brochure."
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleUploadExtra(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!extraFile) {
      setError("Please choose an additional PDF file (e.g. Payment Plan).");
      return;
    }

    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }

    try {
      setUploadingExtra(true);

      const formData = new FormData();
      formData.append("file", extraFile);
      formData.append("title", extraTitle.trim() || extraFile.name);
      formData.append("doc_type", extraDocType.trim() || "Payment Plan");

      const response = await fetch(
        `${API_URL}/api/projects/${projectId}/documents`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to upload additional PDF document."
        );
      }

      setDocuments((prev) => [...prev, data as DocumentData]);
      setExtraFile(null);
      setSuccess("Additional PDF document added!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload PDF document."
      );
    } finally {
      setUploadingExtra(false);
    }
  }

  async function handleDeleteDocument(documentId: number) {
    const confirmed = window.confirm("Remove this PDF document?");
    if (!confirmed) return;

    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }

    try {
      setDeletingDocId(documentId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/projects/${projectId}/documents/${documentId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to remove document.");
      }

      setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
      setSuccess("Document removed.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove document."
      );
    } finally {
      setDeletingDocId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {/* Current Primary Brochure Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#043927] text-[#C9A45C]">
              <FileText size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#b2965d]">
                Primary Inline Brochure PDF
              </p>
              <h2 className="mt-1 text-lg font-bold text-gray-900">
                {brochure ? brochure.title : "No Primary Brochure Uploaded Yet"}
              </h2>
              {brochure ? (
                <p className="mt-1 text-xs text-gray-500">
                  {brochure.original_name || "brochure.pdf"} •{" "}
                  {formatBytes(brochure.file_size_bytes)}
                </p>
              ) : (
                <p className="mt-1 text-xs text-gray-500">
                  Upload a PDF below to display it inline inside the Brochure
                  viewer on the project page.
                </p>
              )}
            </div>
          </div>

          {brochure?.file_url && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={getImageUrl(brochure.file_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-[#043927] transition hover:border-[#C9A45C]"
              >
                <ExternalLink size={16} />
                View PDF
              </a>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteBrochure}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={16} />
                {deleting ? "Removing..." : "Remove"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Upload / Replace Primary Brochure Form */}
      <form
        onSubmit={handleUpload}
        className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {brochure
              ? "Replace Primary Brochure PDF"
              : "Upload Primary Brochure PDF"}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            This PDF opens automatically in the inline embedded PDF viewer on
            the project page (up to 100 MB).
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="brochure-title"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Document Label
            </label>
            <input
              id="brochure-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`${projectTitle} brochure.pdf`}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-[#043927]"
            />
          </div>

          <div>
            <label
              htmlFor="brochure-description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Notes (Optional)
            </label>
            <input
              id="brochure-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional summary note"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-[#043927]"
            />
          </div>
        </div>

        {/* Drag & Drop PDF Zone */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Brochure PDF File *
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              handleFilePick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFilePick(e.dataTransfer.files?.[0]);
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition ${
              dragOver
                ? "border-[#043927] bg-[#043927]/5"
                : "border-gray-300 bg-gray-50 hover:border-[#b2965d]"
            }`}
          >
            <Upload className="mx-auto h-8 w-8 text-[#043927]" />
            {selectedFile ? (
              <div className="mt-2.5">
                <p className="text-sm font-semibold text-[#043927]">
                  {selectedFile.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {formatBytes(selectedFile.size)} • Ready to upload
                </p>
              </div>
            ) : (
              <div className="mt-2.5">
                <p className="text-sm font-semibold text-gray-800">
                  Click to choose a PDF file or drag and drop here
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Only .pdf files (max 100 MB)
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="inline-flex items-center gap-2 rounded-lg bg-[#043927] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#032d20] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Uploading PDF...
              </>
            ) : (
              <>
                <Upload size={17} />
                Upload Brochure PDF
              </>
            )}
          </button>
        </div>
      </form>

      {/* Additional PDFs (Payment Plan, Proposal, Price List, etc.) */}
      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#b2965d]">
            Additional Documents
          </p>
          <h3 className="mt-1 text-lg font-bold text-gray-900">
            Payment Plan &amp; Proposal PDFs
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Extra PDFs uploaded here appear below the Brochure viewer (with
            Download links and click-to-preview).
          </p>
        </div>

        {documents.length > 0 && (
          <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {doc.original_name || doc.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {doc.doc_type} • {formatBytes(doc.file_size_bytes)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={getImageUrl(doc.file_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-[#043927] hover:border-[#C9A45C]"
                  >
                    <ExternalLink size={14} />
                    View
                  </a>
                  <button
                    type="button"
                    disabled={deletingDocId === doc.id}
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    {deletingDocId === doc.id ? "Removing..." : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleUploadExtra} className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="extra-doc-type"
              className="mb-1.5 block text-xs font-medium text-gray-700"
            >
              Document Type
            </label>
            <select
              id="extra-doc-type"
              value={extraDocType}
              onChange={(e) => setExtraDocType(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#043927]"
            >
              <option value="Payment Plan">Payment Plan</option>
              <option value="Proposal">Investment Proposal</option>
              <option value="Price Sheet">Price Sheet</option>
              <option value="Brochure">Additional Brochure</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="extra-doc-title"
              className="mb-1.5 block text-xs font-medium text-gray-700"
            >
              Display Filename / Title
            </label>
            <input
              id="extra-doc-title"
              type="text"
              value={extraTitle}
              onChange={(e) => setExtraTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#043927]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Select PDF File
            </label>
            <input
              ref={extraFileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                handleExtraFilePick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => extraFileInputRef.current?.click()}
                className="flex-1 truncate rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-left text-xs font-medium text-gray-700 hover:border-[#b2965d]"
              >
                {extraFile ? extraFile.name : "Choose .pdf file..."}
              </button>
              <button
                type="submit"
                disabled={uploadingExtra || !extraFile}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#043927] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032d20] disabled:opacity-50"
              >
                {uploadingExtra ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Plus size={14} />
                )}
                Add PDF
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
