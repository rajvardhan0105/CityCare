import { isLocalDemoMode } from "@/config/app.config";
import { getDownloadURL, ref, storage, uploadBytesResumable } from "@/firebase/storage";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES, MAX_UPLOAD_IMAGES } from "@/utils/constants";

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return `${file.name}: Only JPEG, PNG, and WebP images are permitted.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${file.name}: File exceeds the 5 MB upload limit.`;
  }
  return null;
}

export function validateComplaintImages(files: File[]): string | null {
  if (files.length > MAX_UPLOAD_IMAGES) {
    return `You can upload up to ${MAX_UPLOAD_IMAGES} images per complaint.`;
  }
  for (const file of files) {
    const err = validateImageFile(file);
    if (err) return err;
  }
  return null;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 60);
}

function fileToDataUrl(file: File, onProgress?: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    onProgress?.(35);
    const reader = new FileReader();
    reader.onload = () => {
      onProgress?.(100);
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => reject(new Error(`Unable to read image ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export function uploadSingleImage(path: string, file: File, onProgress?: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      reject(new Error(validationError));
      return;
    }

    if (isLocalDemoMode()) {
      void fileToDataUrl(file, onProgress).then(resolve, reject);
      return;
    }

    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file, { contentType: file.type });

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          onProgress?.(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          resolve(await getDownloadURL(uploadTask.snapshot.ref));
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function uploadComplaintImages(
  userId: string,
  draftId: string,
  files: File[],
  onProgress?: (percent: number) => void
): Promise<string[]> {
  if (files.length === 0) return [];
  const validationError = validateComplaintImages(files);
  if (validationError) throw new Error(validationError);

  const perFileProgress = new Array<number>(files.length).fill(0);
  return Promise.all(
    files.map((file, index) => {
      const filePath = `complaints/${userId}/${draftId}/${Date.now()}-${index}-${sanitizeFileName(file.name)}`;
      return uploadSingleImage(filePath, file, (pct) => {
        perFileProgress[index] = pct;
        onProgress?.(Math.round(perFileProgress.reduce((sum, v) => sum + v, 0) / files.length));
      });
    })
  );
}

export async function uploadProfileImage(userId: string, file: File, onProgress?: (percent: number) => void): Promise<string> {
  const filePath = `profiles/${userId}/avatar-${Date.now()}-${sanitizeFileName(file.name)}`;
  return uploadSingleImage(filePath, file, onProgress);
}
