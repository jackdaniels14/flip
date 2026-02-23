import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { getUploadUrl } from "../services/functions";
import { MAX_LISTING_PHOTOS } from "../lib/constants";

interface UploadResult {
  url: string;
  thumbnailUrl: string;
}

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);

  const pickImages = async (
    existingCount: number
  ): Promise<string[] | null> => {
    const remaining = MAX_LISTING_PHOTOS - existingCount;
    if (remaining <= 0) return null;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
    });

    if (result.canceled) return null;
    return result.assets.map((a) => a.uri);
  };

  const uploadImage = async (
    uri: string,
    listingId: string
  ): Promise<UploadResult | null> => {
    try {
      setUploading(true);

      // Get signed upload URL from Cloud Function
      const response = await getUploadUrl({
        listingId,
        contentType: "image/jpeg",
      });
      const { uploadUrl, filePath } = response.data as {
        uploadUrl: string;
        filePath: string;
      };

      // Read the file and upload
      const resp = await fetch(uri);
      const blob = await resp.blob();

      await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "image/jpeg" },
        body: blob,
      });

      // The onFileFinalized trigger will process the image
      // Return the expected URL pattern
      return {
        url: filePath,
        thumbnailUrl: filePath.replace("/photos/", "/thumbnails/"),
      };
    } catch (error) {
      console.error("Upload failed:", error);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const uploadMultiple = async (
    uris: string[],
    listingId: string
  ): Promise<UploadResult[]> => {
    const results: UploadResult[] = [];
    for (const uri of uris) {
      const result = await uploadImage(uri, listingId);
      if (result) results.push(result);
    }
    return results;
  };

  return { pickImages, uploadImage, uploadMultiple, uploading };
}
