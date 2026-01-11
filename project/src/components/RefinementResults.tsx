import {
  CheckCircle,
  AlertCircle,
  XCircle,
  Copy,
  Check,
  Sparkles,
  Code2,
} from "lucide-react";
import { useState } from "react";
import { RefinedPrompt } from "../types/prompt";

interface RefinementResultsProps {
  refinement: RefinedPrompt;
}

export function RefinementResults({ refinement }: RefinementResultsProps) {
  const [copied, setCopied] = useState(false);

  const getStatusIcon = () => {
    switch (refinement.validationStatus) {
      case "complete":
        return <CheckCircle className="w-6 h-6 text-emerald-400" />;
      case "partial":
        return <AlertCircle className="w-6 h-6 text-yellow-400" />;
      case "rejected":
        return <XCircle className="w-6 h-6 text-red-400" />;
      default:
        return <AlertCircle className="w-6 h-6 text-white/60" />;
    }
  };

  const getStatusPill = () => {
    switch (refinement.validationStatus) {
      case "complete":
        return "bg-emerald-500/10 text-emerald-200 border-emerald-500/20";
      case "partial":
        return "bg-yellow-500/10 text-yellow-200 border-yellow-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-200 border-red-500/20";
      default:
        return "bg-white/5 text-white/70 border-white/10";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-200 border border-red-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-200 border border-yellow-500/20";
      case "low":
        return "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20";
      default:
        return "bg-white/5 text-white/70 border border-white/10";
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(refinement, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ✅ rejected screen
  if (refinement.validationStatus === "rejected") {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-red-500/25 bg-gradient-to-b from-[#0b1020] via-[#070b14] to-[#05070e] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-44 w-[520px] rounded-full bg-red-500/15 blur-3xl" />

        <div className="relative flex items-center gap-3 mb-4">
          {getStatusIcon()}
          <h2 className="text-xl font-extrabold text-white">Prompt Rejected</h2>
          <span
            className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold border ${getStatusPill()}`}
          >
            REJECTED
          </span>
        </div>

        <p className="relative text-sm text-red-200/90 leading-relaxed">
          {refinement.rejectionReason}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ✅ Header Card */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0b1020] via-[#070b14] to-[#05070e] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-44 w-[520px] rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 h-44 w-[520px] rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            {getStatusIcon()}

            <div>
              <h2 className="text-xl font-extrabold text-white">
                Refinement Results
              </h2>
              <p className="text-xs text-white/60">
                Structured prompt + extracted requirements
              </p>
            </div>

            <span className="ml-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> AI Powered
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold border ${getStatusPill()}`}
            >
              {refinement.validationStatus.toUpperCase()}
            </span>

            <span className="rounded-full px-3 py-1 text-xs font-semibold border border-white/10 bg-white/5 text-white/70">
              v{refinement.version}
            </span>
          </div>

          <button
            onClick={copyToClipboard}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy JSON
              </>
            )}
          </button>
        </div>

        {refinement.validationStatus === "partial" && (
          <div className="relative mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3">
            <p className="text-sm text-yellow-200/90">
              This refinement is marked as partial. Some information may be
              incomplete or require clarification.
            </p>
          </div>
        )}
      </div>

      {/* ✅ Cards */}
      <div className="grid gap-5">
        {/* Core Intent */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <h3 className="text-base font-bold text-white mb-2">Core Intent</h3>
          <p className="text-sm text-white/70 leading-relaxed">
            {refinement.coreIntent}
          </p>
        </div>

        {/* Functional Requirements */}
        {refinement.functionalRequirements.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h3 className="text-base font-bold text-white mb-4">
              Functional Requirements
            </h3>

            <div className="space-y-3">
              {refinement.functionalRequirements.map((req) => (
                <div
                  key={req.id}
                  className="flex gap-3 items-start rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${getPriorityColor(
                      req.priority
                    )}`}
                  >
                    {req.priority.toUpperCase()}
                  </span>

                  <p className="text-sm text-white/75">{req.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Technical Constraints */}
        {Object.keys(refinement.technicalConstraints).length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h3 className="text-base font-bold text-white mb-4">
              Technical Constraints
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {refinement.technicalConstraints.platform && (
                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <h4 className="text-sm font-bold text-white mb-2">Platform</h4>
                  <ul className="space-y-2">
                    {refinement.technicalConstraints.platform.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-white/70 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {refinement.technicalConstraints.performance && (
                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <h4 className="text-sm font-bold text-white mb-2">
                    Performance
                  </h4>
                  <ul className="space-y-2">
                    {refinement.technicalConstraints.performance.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-white/70 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {refinement.technicalConstraints.security && (
                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <h4 className="text-sm font-bold text-white mb-2">Security</h4>
                  <ul className="space-y-2">
                    {refinement.technicalConstraints.security.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-white/70 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {refinement.technicalConstraints.integrations && (
                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <h4 className="text-sm font-bold text-white mb-2">
                    Integrations
                  </h4>
                  <ul className="space-y-2">
                    {refinement.technicalConstraints.integrations.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-white/70 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Deliverables */}
        {refinement.expectedDeliverables.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h3 className="text-base font-bold text-white mb-4">
              Expected Deliverables
            </h3>

            <ul className="space-y-3">
              {refinement.expectedDeliverables.map((deliverable, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5" />
                  <span className="text-sm text-white/75">{deliverable}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Assumptions */}
        {refinement.assumptions.length > 0 && (
          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-6">
            <h3 className="text-base font-bold text-white mb-4">
              Assumptions Made
            </h3>

            <ul className="space-y-2">
              {refinement.assumptions.map((assumption, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-cyan-300 font-black">•</span>
                  <span className="text-sm text-white/80">{assumption}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Questions */}
        {refinement.ambiguities.length > 0 && (
          <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-6">
            <h3 className="text-base font-bold text-white mb-4">
              Questions & Clarifications
            </h3>

            <ul className="space-y-2">
              {refinement.ambiguities.map((ambiguity, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-yellow-300 font-black">?</span>
                  <span className="text-sm text-white/80">{ambiguity}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Input Assets */}
        {refinement.inputAssets.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h3 className="text-base font-bold text-white mb-4">
              Input Assets Used
            </h3>

            <div className="flex flex-wrap gap-2">
              {refinement.inputAssets.map((asset, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white/70 flex items-center gap-2"
                >
                  <span className="font-semibold text-white/90">{asset.type}</span>
                  <span className="text-white/40">•</span>
                  <span className="truncate max-w-[200px]">{asset.fileName}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full JSON */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <details>
            <summary className="cursor-pointer font-bold text-white/90 hover:text-white flex items-center gap-2">
              <Code2 className="w-4 h-4" /> View Full JSON Output
            </summary>
            <pre className="mt-4 rounded-xl border border-white/10 bg-black/60 p-4 overflow-x-auto text-xs text-emerald-300">
              {JSON.stringify(refinement, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    </div>
  );
}
