"use client";
 
import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import clsx from "clsx";
import {
  UploadCloud,
  File as FileIcon,
  Trash2,
  Loader,
  CheckCircle,
  BrainCircuit,
  Zap,
  TrendingUp,
  ChevronRight
} from "lucide-react";
import { supabase } from "../../lib/supabase";
 
interface FileWithPreview {
  id: string;
  preview: string;
  progress: number;
  name: string;
  size: number;
  type: string;
  lastModified?: number;
  file?: File;
  error?: string;
  url?: string;
  analysis?: {
    food_type: string;
    food_category: string;
    logistics_feasibility: string;
    logistics_cost_est: string;
    redistribution_priority: string;
    spoilage_risk: string;
    confidence: number;
  };
  isAnalyzing?: boolean;
}
 
export default function FileUpload({ onSuccess }: { onSuccess?: () => void }) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
 
  // Process dropped or selected files
  const handleFiles = (fileList: FileList) => {
    const newFiles = Array.from(fileList).map((file) => ({
      id: `${URL.createObjectURL(file)}-${Date.now()}`,
      preview: URL.createObjectURL(file),
      progress: 0,
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      file,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
    newFiles.forEach((f) => uploadToSupabase(f));
  };
 
  // Real upload to Supabase
  const uploadToSupabase = async (fileObj: FileWithPreview) => {
    if (!fileObj.file) return;

    try {
      const fileExt = fileObj.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { data, error } = await supabase.storage
        .from('food-assets')
        .upload(filePath, fileObj.file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileObj.id ? { ...f, progress: 100, url: data.path } : f
        )
      );

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('food_listings').insert([{
          seller_id: user.id,
          image_url: data.path,
          status: 'pending',
          food_type: 'Unknown',
          title: 'AI Analysis Pending'
        }]);
      }

      if (navigator.vibrate) navigator.vibrate(100);

      // Trigger AI Analysis
      await analyzeWaste(fileObj, data.path);
    } catch (error: any) {
      console.error('Error uploading file:', error.message);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileObj.id ? { ...f, error: error.message, progress: 0 } : f
        )
      );
    }
  };

  const analyzeWaste = async (fileObj: FileWithPreview, storagePath: string) => {
    if (!fileObj.file) return;

    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileObj.id ? { ...f, isAnalyzing: true } : f
      )
    );

    try {
      // Read file as base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.readAsDataURL(fileObj.file!);
      });

      const base64Data = await base64Promise;

      const response = await fetch('http://localhost:3001/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: base64Data,
          mimeType: fileObj.type
        })
      });

      if (!response.ok) throw new Error('AI Analysis failed');

      const analysisResult = await response.json();
      
      // Null-safe handling for analysis result
      const analysis = {
        food_type: analysisResult?.food_type || 'Unknown Food',
        food_category: analysisResult?.food_category || 'Perishable',
        logistics_feasibility: analysisResult?.logistics_feasibility || 'High',
        logistics_cost_est: analysisResult?.logistics_cost_est || '0.00',
        redistribution_priority: analysisResult?.redistribution_priority || 'Standard',
        spoilage_risk: analysisResult?.spoilage_risk || 'Low',
        confidence: analysisResult?.confidence || 0
      };

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileObj.id ? { ...f, isAnalyzing: false, analysis } : f
        )
      );

      // Update Supabase with structured result
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const servings = parseInt((analysis.logistics_cost_est || '0').replace(/[^0-9.]/g, '')) || 0;
        
        await supabase
          .from('food_listings')
          .update({
            status: 'Available',
            food_type: analysis.food_type,
            category: analysis.food_category,
            estimated_servings: servings,
            description: `Priority: ${analysis.redistribution_priority}. Risk: ${analysis.spoilage_risk}. Feasibility: ${analysis.logistics_feasibility}.`,
          })
          .eq('image_url', storagePath);
          
        if (onSuccess) onSuccess();
      }
    } catch (error: any) {
      console.error('Analysis Error:', error);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileObj.id ? { ...f, isAnalyzing: false, error: 'AI Analysis failed' } : f
        )
      );
    }
  };
 
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };
 
  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
 
  const onDragLeave = () => setIsDragging(false);
 
  const onSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
  };
 
  const formatFileSize = (bytes: number): string => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };
 
  return (
    <div className="w-full max-w-3xl mx-auto p-4 md:p-6 text-black">
      {/* Drop zone */}
      <motion.div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        initial={false}
        animate={{
          borderColor: isDragging ? "#3b82f6" : "#00000010",
          scale: isDragging ? 1.02 : 1,
        }}
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className={clsx(
          "relative rounded-2xl p-8 md:p-12 text-center cursor-pointer bg-gray-50/50 border border-black/5 shadow-sm hover:shadow-md backdrop-blur group",
          isDragging && "ring-4 ring-blue-400/30 border-blue-500",
        )}
      >
        <div className="flex flex-col items-center gap-5">
          <motion.div
            animate={{ y: isDragging ? [-5, 0, -5] : 0 }}
            transition={{
              duration: 1.5,
              repeat: isDragging ? Infinity : 0,
              ease: "easeInOut",
            }}
            className="relative"
          >
            <motion.div
              animate={{
                opacity: isDragging ? [0.5, 1, 0.5] : 1,
                scale: isDragging ? [0.95, 1.05, 0.95] : 1,
              }}
              transition={{
                duration: 2,
                repeat: isDragging ? Infinity : 0,
                ease: "easeInOut",
              }}
              className="absolute -inset-4 bg-blue-400/10 rounded-full blur-md"
              style={{ display: isDragging ? "block" : "none" }}
            />
            <UploadCloud
              className={clsx(
                "w-16 h-16 md:w-20 md:h-20 drop-shadow-sm",
                isDragging
                  ? "text-blue-500"
                  : "text-zinc-700 group-hover:text-blue-500 transition-colors duration-300",
              )}
            />
          </motion.div>
 
          <div className="space-y-2">
            <h3 className="text-xl md:text-2xl font-semibold text-zinc-800">
              {isDragging
                ? "Drop files here"
                : files.length
                  ? "Add more files"
                  : "Upload your files"}
            </h3>
            <p className="text-zinc-600 md:text-lg max-w-md mx-auto">
              {isDragging ? (
                <span className="font-medium text-blue-500">
                  Release to upload
                </span>
              ) : (
                <>
                  Drag & drop files here, or{" "}
                  <span className="text-blue-500 font-medium">browse</span>
                </>
              )}
            </p>
            <p className="text-sm text-zinc-500">
              Supports images, documents, videos, and more
            </p>
          </div>
 
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            onChange={onSelect}
            accept="image/*,application/pdf,video/*,audio/*,text/*,application/zip"
          />
        </div>
      </motion.div>
 
      {/* Uploaded files list */}
      <div className="mt-8">
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-between items-center mb-3 px-2"
            >
              <h3 className="font-semibold text-lg md:text-xl text-zinc-800">
                Uploaded files ({files.length})
              </h3>
              {files.length > 1 && (
                <button
                  onClick={() => setFiles([])}
                  className="text-sm font-medium px-3 py-1 bg-zinc-100 hover:bg-zinc-200 rounded-md text-zinc-700 hover:text-red-600 transition-colors duration-200"
                >
                  Clear all
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
 
        <div
          className={clsx(
            "flex flex-col gap-3 overflow-y-auto pr-2",
            files.length > 3 &&
              "max-h-96",
          )}
        >
          <AnimatePresence>
            {files.map((file) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="px-4 py-4 flex items-start gap-4 rounded-xl bg-zinc-50 shadow hover:shadow-md transition-all duration-200"
              >
                {/* Thumbnail */}
                <div className="relative flex-shrink-0">
                  {file.type.startsWith("image/") ? (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-16 h-16 md:w-20 md:h-20 rounded-lg object-cover border shadow-sm"
                    />
                  ) : file.type.startsWith("video/") ? (
                    <video
                      src={file.preview}
                      className="w-16 h-16 md:w-20 md:h-20 rounded-lg object-cover border shadow-sm"
                      controls={false}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      poster="" 
                    />
                  ) : (
                    <FileIcon className="w-16 h-16 md:w-20 md:h-20 text-zinc-400" />
                  )}
                  {file.progress === 100 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute -right-2 -bottom-2 bg-white rounded-full shadow-sm"
                    >
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    </motion.div>
                  )}
                </div>
 
                {/* File info & progress */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col gap-1 w-full">
                    {/* Filename */}
                    <div className="flex items-center gap-2 min-w-0">
                      <FileIcon className="w-5 h-5 flex-shrink-0 text-blue-500" />
                      <h4
                        className="font-medium text-base md:text-lg truncate text-zinc-800"
                        title={file.name}
                      >
                        {file.name}
                      </h4>
                    </div>
 
                    {/* Details & remove/loading */}
                    <div className="flex items-center justify-between gap-3 text-sm text-zinc-500">
                      <span className="text-xs md:text-sm">
                        {formatFileSize(file.size)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="font-medium">
                          {Math.round(file.progress)}%
                        </span>
                        {file.progress < 100 ? (
                          <Loader className="w-4 h-4 animate-spin text-blue-500" />
                        ) : (
                          <Trash2
                            className="w-4 h-4 cursor-pointer text-zinc-400 hover:text-red-500 transition-colors duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFiles((prev) =>
                                prev.filter((f) => f.id !== file.id),
                              );
                            }}
                            aria-label="Remove file"
                          />
                        )}
                      </span>
                    </div>
                  </div>
 
                  {/* Progress bar */}
                  <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden mt-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${file.progress}%` }}
                      transition={{
                        duration: 0.4,
                        type: "spring",
                        stiffness: 100,
                        ease: "easeOut",
                      }}
                      className={clsx(
                        "h-full rounded-full shadow-inner",
                        file.progress < 100 ? "bg-blue-500" : "bg-emerald-500",
                      )}
                    />
                  </div>

                  {/* AI Analysis Result Display */}
                  <AnimatePresence>
                    {file.isAnalyzing && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl"
                      >
                        <div className="flex items-center gap-3">
                          <Loader className="w-4 h-4 animate-spin text-emerald-600" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">AI Food Logistics Analysis in Progress...</span>
                        </div>
                      </motion.div>
                    )}

                    {file.analysis && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 space-y-4"
                      >
                        <div className="p-6 bg-white border border-gray-100 rounded-[32px] shadow-sm">
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-black rounded-2xl flex items-center justify-center">
                                <Soup className="text-white w-5 h-5" />
                              </div>
                              <div>
                                <h5 className="font-black text-lg tracking-tight">{file.analysis.food_type}</h5>
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">AI ANALYZED</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Confidence</span>
                              <span className="text-lg font-black text-black">{file.analysis.confidence}%</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                             <div className="p-4 bg-gray-50 rounded-2xl">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Category</p>
                              <p className="text-sm font-black">{file.analysis.food_category}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-2xl">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Feasibility</p>
                              <p className="text-sm font-black text-emerald-600">{file.analysis.logistics_feasibility}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-2xl">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Logistics Est.</p>
                              <p className="text-sm font-black">{file.analysis.logistics_cost_est}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-2xl">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Priority</p>
                              <p className="text-sm font-black text-blue-600">{file.analysis.redistribution_priority}</p>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <button className="flex-1 bg-black text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition-colors flex items-center justify-center gap-2">
                              List for Redistribution <ChevronRight size={14} />
                            </button>
                            <button className="px-6 border border-gray-100 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-50 transition-colors">
                              Details
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
