import { useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { profileUpdateSchema, type ProfileUpdateFormValues } from "@/schemas/authSchema";
import { uploadProfileImage } from "@/services/storageService";
import { updateOwnProfile } from "@/services/userService";
import { formatDateTime } from "@/utils/formatDate";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function CitizenProfile() {
  const { firebaseUser, profile, role, refreshProfile } = useAuth();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(profileUpdateSchema),
    values: { name: profile?.name || firebaseUser?.displayName || "", phone: profile?.phone || "" },
  });

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadProfileImage(firebaseUser.uid, file);
      await updateOwnProfile(firebaseUser.uid, { name: profile?.name || firebaseUser.displayName || "User", phone: profile?.phone || "", profileImage: url });
      await refreshProfile();
      toast.success("Profile photo updated.");
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Photo upload failed."));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onSubmit = async (values: ProfileUpdateFormValues) => {
    if (!firebaseUser) return;
    setSaving(true);
    try {
      await updateOwnProfile(firebaseUser.uid, values);
      await refreshProfile();
      toast.success("Profile saved successfully.");
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><h2 className="text-2xl font-bold text-slate-900">My Profile</h2><p className="text-sm text-muted-foreground">Manage your contact details and Firebase profile picture</p></div>
      <Card>
        <CardHeader className="flex flex-row items-center gap-4 border-b pb-6">
          <div className="relative">
            <Avatar src={profile?.profileImage} name={profile?.name || firebaseUser?.displayName || "User"} className="h-20 w-20 text-xl" />
            <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border bg-white text-slate-700 shadow-sm hover:bg-slate-100">
              {uploadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void handleAvatarUpload(e)} disabled={uploadingPhoto} />
            </label>
          </div>
          <div className="space-y-1">
            <CardTitle>{profile?.name || firebaseUser?.displayName || "Citizen"}</CardTitle>
            <p className="text-sm text-muted-foreground">{profile?.email || firebaseUser?.email}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1"><Badge className="capitalize">{role ?? "citizen"}</Badge><span className="text-xs text-muted-foreground">Joined {formatDateTime(profile?.createdAt)}</span></div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="prof-name">Full Name</Label><Input id="prof-name" {...register("name")} />{errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}</div>
              <div className="space-y-1.5"><Label htmlFor="prof-phone">Phone Number</Label><Input id="prof-phone" {...register("phone")} />{errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}</div>
            </div>
            <div className="space-y-1.5"><Label>Account Email (Managed via Firebase Auth)</Label><Input disabled value={profile?.email || firebaseUser?.email || ""} /></div>
            <div className="flex justify-end pt-2"><Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving..." : "Save Changes"}</Button></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
