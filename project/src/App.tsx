import { useState } from "react";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { FileUpload } from "./components/FileUpload";
import { RefinementResults } from "./components/RefinementResults";
import { supabase } from "./lib/supabase";
import { RefinedPrompt } from "./types/prompt";

interface UploadedFile {
  file: File;
  preview?: string;
  type: "image" | "pdf" | "document" | "other";
}

function App() {
  const [textInput, setTextInput] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [refinement, setRefinement] = useState<RefinedPrompt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!textInput.trim() && files.length === 0) {
      setError("Please provide text input or upload files");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setRefinement(null);

    try {
      const { data: promptData, error: promptError } = await supabase
        .from("prompts")
        .insert({
          text_input: textInput,
          status: "pending",
        })
        .select()
        .single();

      if (promptError) throw promptError;

      const assets = [];

      for (const uploadedFile of files) {
        const fileName = `${Date.now()}-${uploadedFile.file.name}`;
        const filePath = `${promptData.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("prompt-assets")
          .upload(filePath, uploadedFile.file);

        if (uploadError) throw uploadError;

        const { error: assetError } = await supabase.from("prompt_assets").insert({
          prompt_id: promptData.id,
          asset_type: uploadedFile.type,
          file_name: uploadedFile.file.name,
          file_path: filePath,
          file_size: uploadedFile.file.size,
          mime_type: uploadedFile.file.type,
        });

        if (assetError) throw assetError;

        assets.push({
          type: uploadedFile.type,
          fileName: uploadedFile.file.name,
        });
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/refine-prompt`;
      const headers = {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      };

      const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          promptId: promptData.id,
          textInput: textInput,
          assets: assets,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to refine prompt");
      }

      setRefinement(result.refinement);
    } catch (err) {
      console.error("Error:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setTextInput("");
    setFiles([]);
    setRefinement(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#05070e] text-white">
      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[380px] w-[900px] rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute top-40 left-1/2 -translate-x-1/2 h-[320px] w-[800px] rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[260px] w-[700px] rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-10">
        {/* HEADER (Screenshot style) */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-5 py-2 text-sm font-semibold text-cyan-200">
              <Sparkles className="w-4 h-4" />
              Multi-Modal Prompt Refinement
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-5 py-2 text-sm font-semibold text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              AI Powered
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
            Transform{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
              Any Input
            </span>{" "}
            Into
            <br />
            Structured Prompts
          </h1>

          <p className="mt-5 text-base md:text-lg text-white/55 max-w-3xl mx-auto leading-relaxed">
            Powered by Gemini AI — upload text, images, or documents and watch as they’re
            refined into a consistent, structured prompt format with extracted requirements and
            intelligent validations.
          </p>
        </header>

        {/* MAIN */}
        {!refinement ? (
          <div className="rounded-3xl border border-cyan-400/30 bg-white/5 shadow-[0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur p-7 md:p-9">
            {/* Header inside card */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-300" />
                  Prompt Refiner
                </h2>
                <p className="text-sm text-white/50 mt-1">
                  Enter your project description or upload files
                </p>
              </div>

              <div className="rounded-2xl bg-black/25 border border-white/10 p-1 flex gap-1">
                <button className="px-4 py-2 text-sm font-semibold rounded-xl bg-white/10 border border-white/10">
                  Input
                </button>
                <button className="px-4 py-2 text-sm font-semibold rounded-xl text-white/40">
                  Output
                </button>
              </div>
            </div>

            {/* Text area */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-white/80">
                Text Description
              </label>

              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Describe your project, product, or idea in detail. Include requirements, constraints, and expected outcomes..."
                className="w-full h-44 md:h-48 px-4 py-4 rounded-2xl border border-white/10 bg-black/30 text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 resize-none"
                disabled={isProcessing}
              />
            </div>

            {/* Upload */}
            <div className="mt-6 space-y-3">
              <label className="block text-sm font-semibold text-white/80">
                Upload Supporting Files (Optional)
              </label>
              <FileUpload onFilesChange={setFiles} disabled={isProcessing} />
            </div>

            {/* Error */}
            {error && (
              <div className="mt-5 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3">
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            {/* Button */}
            <div className="mt-6">
              <button
                onClick={handleSubmit}
                disabled={isProcessing || (!textInput.trim() && files.length === 0)}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-base
                bg-gradient-to-r from-cyan-500 to-blue-600
                hover:from-cyan-400 hover:to-blue-500 transition
                disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Refine Prompt
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <RefinementResults refinement={refinement} />

            <div className="flex justify-center">
              <button
                onClick={handleReset}
                className="px-8 py-3 rounded-2xl font-bold border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 transition"
              >
                Create New Refinement
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-14 text-center text-sm text-white/40">
          <p>Powered by Supabase • Built with React & TypeScript</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
