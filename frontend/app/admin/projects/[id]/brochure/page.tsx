"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";

import ProjectBrochureUploader from "@/components/admin/ProjectBrochureUploader";
import API_URL from "@/lib/api";
import { getToken, removeToken } from "@/lib/auth";
import type { Project } from "@/lib/projects";

export default function AdminProjectBrochurePage() {
  const params = useParams();
  const router = useRouter();
  const projectId = Number(params.id);

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProject() {
      const token = getToken();
      if (!token) {
        router.replace("/admin/login");
        return;
      }

      if (!Number.isFinite(projectId) || projectId <= 0) {
        if (active) {
          setError("Invalid project ID.");
          setLoading(false);
        }
        return;
      }

      try {
        const authRes = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (authRes.status === 401) {
          removeToken();
          router.replace("/admin/login");
          return;
        }

        const projectRes = await fetch(
          `${API_URL}/api/projects/id/${projectId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        );

        if (!projectRes.ok) {
          throw new Error("Project not found.");
        }

        const data: Project = await projectRes.json();
        if (active) {
          setProject(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load project."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      active = false;
    };
  }, [projectId, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-[#043927]" />
          <p className="mt-4 text-sm text-gray-500">
            Loading brochure manager...
          </p>
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Unable to Open Brochure Manager
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {error || "Project could not be loaded."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/admin/projects")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#043927] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 pb-16">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.push("/admin/projects")}
              className="rounded-lg border p-2 transition hover:bg-gray-100"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Brochure / Proposal PDF
              </h1>
              <p className="text-sm text-gray-500">{project.title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              window.open(`/projects/${project.slug}#brochure`, "_blank")
            }
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            <Eye size={17} />
            View Public Section
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-8">
        <ProjectBrochureUploader
          projectId={project.id}
          projectTitle={project.title}
          initialBrochure={project.brochure ?? null}
          initialDocuments={project.documents ?? []}
        />
      </section>
    </main>
  );
}
