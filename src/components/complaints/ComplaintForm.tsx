import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertTriangle, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { LocationPickerMap } from "@/components/complaints/LocationPickerMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { isLocalDemoMode } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { complaintSchema, type ComplaintFormValues } from "@/schemas/complaintSchema";
import { createComplaint, subscribeAllComplaints } from "@/services/complaintService";
import { uploadComplaintImages, validateComplaintImages } from "@/services/storageService";
import type { Complaint } from "@/types/complaint.types";
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES, DEFAULT_MAP_CENTER, MAX_UPLOAD_IMAGES } from "@/utils/constants";
import { generateDraftUploadId } from "@/utils/generateComplaintId";
import { extractFirebaseErrorMessage } from "@/utils/helpers";
import { findNearbySimilarComplaints } from "@/utils/mapHelpers";

export function ComplaintForm({ onSuccess }: { onSuccess?: (complaintId: string) => void }) {
  const { firebaseUser } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [existingComplaints, setExistingComplaints] = useState<Complaint[]>([]);
  const localMode = isLocalDemoMode();

  useEffect(() => {
    if (!localMode) return;
    return subscribeAllComplaints(setExistingComplaints);
  }, [localMode]);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "Road Damage and Potholes",
      priority: "Medium",
      location: "",
      latitude: DEFAULT_MAP_CENTER[0],
      longitude: DEFAULT_MAP_CENTER[1],
    },
  });

  const lat = watch("latitude");
  const lng = watch("longitude");
  const selectedCategory = watch("category");

  const nearbyMatches = useMemo(
    () => findNearbySimilarComplaints(existingComplaints, selectedCategory, lat, lng, 1200).slice(0, 2),
    [existingComplaints, selectedCategory, lat, lng]
  );

  const handleFileSelection = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    const merged = [...files, ...selected];
    const validationErr = validateComplaintImages(merged);
    if (validationErr) { toast.error(validationErr); return; }
    setFiles(merged);
    setPreviews(merged.map((file) => URL.createObjectURL(file)));
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setFiles(files.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const onSubmit = async (values: ComplaintFormValues) => {
    if (!firebaseUser) { toast.error("Please sign in to submit a complaint."); return; }
    setSubmitting(true);
    setUploadProgress(0);
    try {
      const draftId = generateDraftUploadId();
      const imageUrls = files.length > 0 ? await uploadComplaintImages(firebaseUser.uid, draftId, files, setUploadProgress) : [];
      const result = await createComplaint({ ...values, imageUrls });
      toast.success(`Complaint ${result.complaintId} submitted successfully.`);
      previews.forEach((url) => URL.revokeObjectURL(url));
      setFiles([]);
      setPreviews([]);
      reset();
      onSuccess?.(result.complaintId);
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Could not submit complaint."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Submit Civic Issue Report</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Issue Title</Label>
              <Input id="title" placeholder="e.g., Large pothole causing waterlogging near Main Gate" {...register("title")} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Issue Category</Label>
              <Select id="category" {...register("category")}>
                {COMPLAINT_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </Select>
              {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority Severity</Label>
              <Select id="priority" {...register("priority")}>
                {COMPLAINT_PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </Select>
              {errors.priority && <p className="text-xs text-destructive">{errors.priority.message}</p>}
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Detailed Description</Label>
              <Textarea id="description" rows={4} placeholder="Describe the exact problem, safety hazard, and duration..." {...register("description")} />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="location">Street Address / Ward / Landmark</Label>
              <Input id="location" placeholder="e.g., Sector 14 Market Road, opposite City Hospital" {...register("location")} />
              {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Pin Exact Location on Map</Label>
            <LocationPickerMap
              latitude={lat}
              longitude={lng}
              interactive
              onChange={(nextLat, nextLng) => {
                setValue("latitude", nextLat, { shouldValidate: true });
                setValue("longitude", nextLng, { shouldValidate: true });
              }}
            />
            {nearbyMatches.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Similar active {selectedCategory} issue detected nearby
                    </p>
                    <p className="text-amber-800">
                      You can still submit a new report, or view & upvote an existing report to boost priority:
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {nearbyMatches.map(({ complaint, distanceMeters }) => (
                        <Link
                          key={complaint.complaintId}
                          to={`/track?id=${complaint.complaintId}`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-900 hover:bg-amber-100"
                        >
                          <span className="font-mono font-bold text-primary">{complaint.complaintId}</span>
                          <span>· {distanceMeters}m away</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <Label>Photo Evidence (Up to {MAX_UPLOAD_IMAGES} images, max 5 MB each)</Label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-sky-300 bg-sky-50/70 px-4 py-2.5 text-sm font-medium text-sky-800 hover:bg-sky-100">
                <ImagePlus className="h-4 w-4" /><span>Select Images</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleFileSelection} />
              </label>
              <span className="text-xs text-muted-foreground">{files.length} / {MAX_UPLOAD_IMAGES} selected</span>
            </div>
            {previews.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {previews.map((src, idx) => (
                  <div key={src} className="group relative overflow-hidden rounded-lg border">
                    <img src={src} alt={`Evidence ${idx + 1}`} className="h-24 w-full object-cover" />
                    <button type="button" onClick={() => removeFile(idx)} aria-label="Remove image" className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white hover:bg-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
            {submitting && files.length > 0 && uploadProgress > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground"><span>Uploading media to Firebase Cloud Storage...</span><span>{uploadProgress}%</span></div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress}%` }} /></div>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={submitting} size="lg">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Submitting Report..." : "Submit Complaint"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
