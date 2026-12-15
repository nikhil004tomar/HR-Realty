"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";

import ProjectLayoutPlan from "@/components/projects/layout-plan/ProjectLayoutPlan";
import API_URL from "@/lib/api";
import { getToken, removeToken } from "@/lib/auth";

import type { Project } from "@/lib/projects";

interface AdminProject {
  id: number;
  slug: string;
  title: string;
  location: string;
  layout_plan?: Project["layout_plan"];
}

export default function AdminProjectLayoutPlanPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = Number(params.id);

  const [project, setProject] = useState<AdminProject | null>(null);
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

        const data: AdminProject = await projectRes.json();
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
      <main className="flex min-h-screen items-center justify-center bg-[#090d16] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
          <p className="mt-4 text-sm text-slate-400">
            Loading layout plan editor...
          </p>
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090d16] px-6 text-white">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-[#111827] p-8 text-center">
          <h1 className="text-xl font-bold text-white">
            Unable to Open Layout Plan
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {error || "Project could not be loaded."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/admin/projects")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090d16]">
      {/* Admin Sub-bar */}
      <div className="border-b border-slate-800 bg-[#0d1320] px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/admin/projects")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Admin Projects
            </button>
            <span className="text-xs text-slate-400">
              Editing Layout Plan for{" "}
              <strong className="text-white">{project.title}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              window.open(`/projects/${project.slug}#layout-plan`, "_blank")
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            <Eye className="h-3.5 w-3.5 text-emerald-400" />
            Preview Viewer Page
          </button>
        </div>
      </div>

      <ProjectLayoutPlan
        projectId={project.id}
        projectTitle={project.title}
        projectSlug={project.slug}
        initialLayoutPlan={project.layout_plan ?? null}
        mode="admin"
      />
    </main>
  );
}
