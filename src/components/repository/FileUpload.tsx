import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Upload, File, Folder, X, Check, Loader2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
    repositoryId: string;
    repositoryName: string;
    ownerUsername: string;
    onUploadComplete?: () => void;
}

interface UploadingFile {
    file: File;
    progress: number;
    status: "pending" | "uploading" | "complete" | "error";
    error?: string;
}

export function FileUpload({
    repositoryId,
    repositoryName,
    ownerUsername,
    onUploadComplete,
}: FileUploadProps) {
    const [open, setOpen] = useState(false);
    const [files, setFiles] = useState<UploadingFile[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const newFiles = acceptedFiles.map((file) => ({
            file,
            progress: 0,
            status: "pending" as const,
        }));
        setFiles((prev) => [...prev, ...newFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: true,
    });

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const uploadFiles = async () => {
        if (files.length === 0) return;

        setIsUploading(true);

        for (let i = 0; i < files.length; i++) {
            const uploadFile = files[i];

            // Update status to uploading
            setFiles((prev) =>
                prev.map((f, idx) =>
                    idx === i ? { ...f, status: "uploading" as const } : f
                )
            );

            try {
                // Create storage path: owner/repo/filename
                const storagePath = `${ownerUsername}/${repositoryName}/${uploadFile.file.name}`;

                // Upload to Supabase Storage
                const { data: storageData, error: storageError } = await supabase.storage
                    .from("repository-files")
                    .upload(storagePath, uploadFile.file, {
                        cacheControl: "3600",
                        upsert: true,
                    });

                if (storageError) throw storageError;

                // Get file type
                const fileType = uploadFile.file.type || "application/octet-stream";
                const isFolder = false; // For now, we only support file uploads

                // Save metadata to database
                const { error: dbError } = await supabase
                    .from("repository_files")
                    .upsert({
                        repository_id: repositoryId,
                        file_path: uploadFile.file.name,
                        file_name: uploadFile.file.name,
                        file_type: isFolder ? "folder" : "file",
                        file_size: uploadFile.file.size,
                        storage_path: storagePath,
                        uploaded_by: ownerUsername,
                    }, {
                        onConflict: "repository_id,file_path",
                    });

                if (dbError) throw dbError;

                // Update progress
                setFiles((prev) =>
                    prev.map((f, idx) =>
                        idx === i
                            ? { ...f, progress: 100, status: "complete" as const }
                            : f
                    )
                );
            } catch (error: any) {
                console.error("Upload error:", error);
                setFiles((prev) =>
                    prev.map((f, idx) =>
                        idx === i
                            ? {
                                ...f,
                                status: "error" as const,
                                error: error.message || "Upload failed",
                            }
                            : f
                    )
                );
            }
        }

        setIsUploading(false);

        const successCount = files.filter((f) => f.status === "complete").length;
        if (successCount > 0) {
            toast({
                title: "Upload complete",
                description: `Successfully uploaded ${successCount} file(s)`,
            });
            onUploadComplete?.();
        }
    };

    const handleClose = () => {
        if (!isUploading) {
            setOpen(false);
            setFiles([]);
        }
    };

    const getFileIcon = (file: File) => {
        if (file.type.startsWith("image/")) return "🖼️";
        if (file.type.includes("javascript") || file.type.includes("typescript")) return "📜";
        if (file.type.includes("json")) return "📋";
        if (file.type.includes("html")) return "🌐";
        if (file.type.includes("css")) return "🎨";
        if (file.name.endsWith(".md")) return "📝";
        return "📄";
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => setOpen(true)}
                >
                    <Plus className="h-4 w-4" />
                    Add file
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Upload files to {repositoryName}</DialogTitle>
                    <DialogDescription>
                        Drag and drop files or click to browse. Files will be uploaded to the
                        root of your repository.
                    </DialogDescription>
                </DialogHeader>

                {/* Dropzone */}
                <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                >
                    <input {...getInputProps()} />
                    <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                    {isDragActive ? (
                        <p className="text-primary font-medium">Drop files here...</p>
                    ) : (
                        <>
                            <p className="font-medium mb-1">Drag & drop files here</p>
                            <p className="text-sm text-muted-foreground">
                                or click to browse from your computer
                            </p>
                        </>
                    )}
                </div>

                {/* File List */}
                {files.length > 0 && (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                        {files.map((uploadFile, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50"
                            >
                                <span className="text-lg">{getFileIcon(uploadFile.file)}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">
                                        {uploadFile.file.name}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">
                                            {formatSize(uploadFile.file.size)}
                                        </span>
                                        {uploadFile.status === "uploading" && (
                                            <Progress value={uploadFile.progress} className="h-1 flex-1" />
                                        )}
                                        {uploadFile.status === "complete" && (
                                            <span className="text-xs text-success flex items-center gap-1">
                                                <Check className="h-3 w-3" /> Uploaded
                                            </span>
                                        )}
                                        {uploadFile.status === "error" && (
                                            <span className="text-xs text-destructive">
                                                {uploadFile.error}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {uploadFile.status === "pending" && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => removeFile(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                                {uploadFile.status === "uploading" && (
                                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                )}
                                {uploadFile.status === "complete" && (
                                    <Check className="h-4 w-4 text-success" />
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={handleClose} disabled={isUploading}>
                        Cancel
                    </Button>
                    <Button
                        variant="hero"
                        onClick={uploadFiles}
                        disabled={files.length === 0 || isUploading}
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <Upload className="h-4 w-4 mr-2" />
                                Upload {files.length > 0 && `(${files.length})`}
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
