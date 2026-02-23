import { useState } from "react";
import * as DocumentPicker from "expo-document-picker";
import { getContractUploadUrl } from "../services/functions";

export function useContractUpload() {
  const [uploading, setUploading] = useState(false);

  const pickContract = async (): Promise<{
    uri: string;
    name: string;
  } | null> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.[0]) return null;
    const asset = result.assets[0];
    return { uri: asset.uri, name: asset.name };
  };

  const uploadContract = async (
    uri: string,
    fileName: string,
    listingId: string
  ): Promise<boolean> => {
    try {
      setUploading(true);

      const response = await getContractUploadUrl({ listingId, fileName });
      const { uploadUrl } = response.data as {
        uploadUrl: string;
        filePath: string;
      };

      const resp = await fetch(uri);
      const blob = await resp.blob();

      await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/pdf" },
        body: blob,
      });

      return true;
    } catch (error) {
      console.error("Contract upload failed:", error);
      return false;
    } finally {
      setUploading(false);
    }
  };

  return { pickContract, uploadContract, uploading };
}
