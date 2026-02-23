import { useState, useEffect } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useListing, useUpdateListing } from "../../../src/hooks/useListings";
import { Button, Input, Loading } from "../../../src/components/common";

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: listing, isLoading } = useListing(id);
  const updateListing = useUpdateListing();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignmentFee, setAssignmentFee] = useState("");

  useEffect(() => {
    if (listing) {
      setTitle(listing.title);
      setDescription(listing.description);
      setAssignmentFee(String(listing.assignmentFee));
    }
  }, [listing]);

  if (isLoading || !listing) return <Loading fullScreen />;

  const handleSave = async () => {
    try {
      await updateListing.mutateAsync({
        listingId: id,
        title: title.trim(),
        description: description.trim(),
        assignmentFee: Number(assignmentFee) || listing.assignmentFee,
      });
      Alert.alert("Success", "Listing updated!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to update listing");
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Edit Listing", headerShown: true }} />
      <ScrollView className="flex-1 bg-white px-6 py-6">
        <Input
          label="Title"
          value={title}
          onChangeText={setTitle}
        />
        <Input
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          className="h-28"
        />
        <Input
          label="Assignment Fee ($)"
          value={assignmentFee}
          onChangeText={setAssignmentFee}
          keyboardType="number-pad"
        />

        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={updateListing.isPending}
          fullWidth
          size="lg"
          className="mt-4"
        />
      </ScrollView>
    </>
  );
}
