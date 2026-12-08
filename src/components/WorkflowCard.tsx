import Link from "next/link";
import type { SkillWorkflow } from "@/data/skills";

export function WorkflowCard({ workflow }: { workflow: SkillWorkflow }) {
  const firstHref = workflow.steps[0]
    ? `/skills/${workflow.steps[0].skillSlug}`
    : "/";

  return (
    <Link
      href={firstHref}
      data-skills-click="workflow-card"
      data-skills-workflow={workflow.slug}
      className="group flex h-full rounded-[16px] bg-white p-2 no-underline shadow-sm transition-[box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#0082fb] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 sm:flex-col sm:rounded-[20px] dark:bg-[#141414] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)] dark:hover:bg-[#161616] dark:focus-visible:ring-[#41a4ff]"
    >
      <span
        aria-hidden="true"
        className="card-bezel relative hidden aspect-[16/10] w-full place-items-center overflow-hidden rounded-[12px] select-none sm:grid"
      >
        <span className="bezel-scanlines pointer-events-none absolute inset-0" />
        <span className="relative grid gap-1 font-mono text-[12px] leading-5">
          {workflow.steps.map((step, index) => (
            <span key={step.slash} className="flex items-center gap-2.5">
              <span className="text-gray-900 tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[#62cbff] transition-opacity duration-150 group-hover:opacity-100">
                {step.slash}
              </span>
            </span>
          ))}
        </span>
      </span>
      <div className="min-w-0 flex-1 px-2 py-2 sm:px-3 sm:pt-3.5 sm:pb-3">
        <p className="text-[15px] leading-5 font-[575] text-foreground-100">
          {workflow.title}
        </p>
        <p className="mt-1 text-[14px] leading-5 text-foreground-300 dark:text-gray-1100">
          {workflow.description}
        </p>
        <p className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] text-blue-1100 dark:text-blue-1000 sm:hidden">
          {workflow.steps.map((step) => (
            <span key={step.slash}>{step.slash}</span>
          ))}
        </p>
      </div>
    </Link>
  );
}
