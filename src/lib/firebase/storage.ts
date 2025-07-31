
import { storage } from './firebase';
import { ref, deleteObject } from 'firebase/storage';

/**
 * Deletes an image from Firebase Storage using its download URL.
 * @param imageUrl The public download URL of the image to delete.
 */
export async function deleteImageByUrl(imageUrl: string): Promise<void> {
  try {
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
  } catch (error: any) {
    // It's possible the user is trying to delete a file that doesn't exist,
    // or they don't have permission. We can inspect the error code.
    if (error.code === 'storage/object-not-found') {
      console.warn("Tried to delete a file that doesn't exist:", imageUrl);
      // We can choose to not re-throw the error here if we consider this a "success"
      // from the user's perspective (the file is gone).
      return;
    }
    // For other errors (like permission denied), we should probably re-throw
    // so the calling function knows something went wrong.
    console.error("Error deleting image:", error);
    throw error;
  }
}
