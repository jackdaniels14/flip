import { onObjectFinalized } from "firebase-functions/v2/storage";
import * as admin from "firebase-admin";

export const onFileFinalized = onObjectFinalized(async (event) => {
  const filePath = event.data.name;
  if (!filePath) return;

  const db = admin.firestore();
  const bucket = admin.storage().bucket();

  // Handle listing photos
  const photoMatch = filePath.match(/^listings\/([^/]+)\/photos\/(.+)$/);
  if (photoMatch) {
    const listingId = photoMatch[1];
    const file = bucket.file(filePath);
    await file.makePublic();
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    await db.collection("listings").doc(listingId).update({
      photos: admin.firestore.FieldValue.arrayUnion(publicUrl),
      photoThumbnails: admin.firestore.FieldValue.arrayUnion(publicUrl),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return;
  }

  // Handle contract PDFs
  const contractMatch = filePath.match(/^listings\/([^/]+)\/contracts\/(.+)$/);
  if (contractMatch) {
    const listingId = contractMatch[1];
    await db.collection("listings").doc(listingId).update({
      contractDocPath: filePath,
      contractDocName: contractMatch[2],
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return;
  }
});
