import { Upload, X, FileText, Image as ImageIcon, File, Sparkles } from "lucide-react";
import { useState } from "react";

interface UploadedFile {
  file: File;
  preview?: string;
  type: "image" | "pdf" | "document" | "other";
}

interface FileUploadProps {
  onFilesChange: (files: UploadedFile[]) => void;
  disabled?: boolean;
}

export function FileUpload({ onFilesChange, disabled }: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const getFileType = (file: File): UploadedFile["type"] => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type === "application/pdf") return "pdf";
    if (file.type.includes("document") || file.type.includes("word") || file.type.includes("text"))
      return "document";
    return "other";
  };

  const handleFiles = async (newFiles: FileList | null) => {
    if (!newFiles || disabled) return;

    const uploadedFiles: UploadedFile[] = [];

    for (let i = 0; i < newFiles.length; i++) {
      const file = newFiles[i];
      const type = getFileType(file);

      let preview: string | undefined;
      if (type === "image") preview = URL.createObjectURL(file);

      uploadedFiles.push({ file, preview, type });
    }

    const updatedFiles = [...files, ...uploadedFiles];
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const removeFile = (index: number) => {
    const file = files[index];
    if (file?.preview) URL.revokeObjectURL(file.preview);

    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case "image":
        return <ImageIcon className="w-8 h-8 text-cyan-300" />;
      case "pdf":
        return <FileText className="w-8 h-8 text-red-300" />;
      case "document":
        return <FileText className="w-8 h-8 text-emerald-300" />;
      default:
        return <File className="w-8 h-8 text-slate-300" />;
    }
  };

  const getBadge = (type: string) => {
    const base =
      "text-[11px] px-2 py-1 rounded-full border backdrop-blur font-semibold tracking-wide";
    switch (type) {
      case "image":
        return `${base} bg-cyan-500/10 text-cyan-200 border-cyan-500/20`;
      case "pdf":
        return `${base} bg-red-500/10 text-red-200 border-red-500/20`;
      case "document":
        return `${base} bg-emerald-500/10 text-emerald-200 border-emerald-500/20`;
      default:
        return `${base} bg-slate-500/10 text-slate-200 border-slate-500/20`;
    }
  };

  return (
    <div className="space-y-5">
      {/* Upload Card */}
      <div
        className={[
          "relative overflow-hidden rounded-2xl border transition-all",
          "bg-gradient-to-b from-[#0b1020] via-[#070b14] to-[#05070e]",
          "border-white/10 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]",
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
          isDragging ? "ring-2 ring-cyan-400/50 border-cyan-400/30" : "hover:border-white/20",
        ].join(" ")}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && document.getElementById("file-input")?.click()}
      >
        {/* Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-[520px] rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 h-48 w-[520px] rounded-full bg-blue-500/10 blur-3xl" />

        {/* Content */}
        <div className="relative p-8 text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-cyan-200">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-semibold">AI Powered Upload Zone</span>
          </div>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-inner">
            <Upload className="w-7 h-7 text-cyan-200" />
          </div>

          <h3 className="mt-4 text-xl font-bold text-white">
            Drop files here or click to upload
          </h3>

          <p className="mt-2 text-sm text-white/60">
            Supports Images, PDFs & Documents (DOC, DOCX, TXT)
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-white/70">
              Drag & Drop
            </span>
            <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-white/70">
              Multiple Files
            </span>
            <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-white/70">
              Preview Images
            </span>
          </div>

          <input
            id="file-input"
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.txt"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
            disabled={disabled}
          />
        </div>
      </div>

      {/* File Grid */}
      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-white/80">
            Uploaded Files ({files.length})
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map((uploadedFile, index) => (
              <div
                key={index}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur hover:border-white/20 transition-all"
              >
                {/* remove */}
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-2 right-2 z-10 rounded-full bg-black/30 border border-white/10 p-1.5 text-white/80 hover:text-white hover:bg-red-500/30 hover:border-red-500/30 transition"
                  disabled={disabled}
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* preview */}
                <div className="p-3">
                  {uploadedFile.preview ? (
                    <div className="overflow-hidden rounded-xl border border-white/10">
                      <img
                        src={uploadedFile.preview}
                        alt={uploadedFile.file.name}
                        className="w-full h-28 object-cover hover:scale-[1.03] transition-transform"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-28 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
                      {getFileIcon(uploadedFile.type)}
                    </div>
                  )}

                  {/* details */}
                  <div className="mt-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-white/80 font-semibold truncate">
                        {uploadedFile.file.name}
                      </p>
                      <span className={getBadge(uploadedFile.type)}>
                        {uploadedFile.type.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-[11px] text-white/50">
                      {(uploadedFile.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
