import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCreateListingStore } from "../../src/store/createListing";
import { useCreateListing, usePublishListing } from "../../src/hooks/useListings";
import { useImageUpload } from "../../src/hooks/useImageUpload";
import { useContractUpload } from "../../src/hooks/useContractUpload";
import { Button, Input } from "../../src/components/common";
import { PROPERTY_TYPES, PROPERTY_CONDITIONS } from "../../src/types";
import { getStateDisclaimer } from "../../src/lib/stateDisclaimers";
import { StateDisclaimer } from "../../src/components/legal/StateDisclaimer";

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <View className="flex-row px-6 py-4">
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          className={`flex-1 h-1 rounded-full mx-1 ${
            i <= current ? "bg-primary-600" : "bg-dark-200"
          }`}
        />
      ))}
    </View>
  );
}

// ─── Step 0: Photos ──────────────────────────────────────────────────────────

function PhotosStep() {
  const { photos, addPhoto, removePhoto } = useCreateListingStore();
  const { pickImages } = useImageUpload();

  const handlePick = async () => {
    const uris = await pickImages(photos.length);
    if (uris) {
      uris.forEach(addPhoto);
    }
  };

  return (
    <ScrollView className="flex-1 px-6">
      <Text className="text-2xl font-bold text-dark-900 mb-2">
        Add Photos
      </Text>
      <Text className="text-dark-500 mb-2">
        Upload your own property photos (up to 20)
      </Text>
      <Text className="text-dark-400 text-sm mb-6">
        Street view, satellite, and map images are generated automatically from the address.
      </Text>

      <View className="flex-row flex-wrap">
        {photos.map((uri, index) => (
          <View key={index} className="w-1/3 p-1">
            <View className="relative">
              <Image
                source={{ uri }}
                className="w-full aspect-square rounded-xl"
                contentFit="cover"
              />
              <TouchableOpacity
                onPress={() => removePhoto(index)}
                className="absolute top-1 right-1 bg-dark-900/60 rounded-full w-6 h-6 items-center justify-center"
              >
                <Text className="text-white text-xs">✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <TouchableOpacity
          onPress={handlePick}
          className="w-1/3 p-1"
        >
          <View className="w-full aspect-square rounded-xl bg-dark-100 items-center justify-center border-2 border-dashed border-dark-300">
            <Text className="text-3xl text-dark-400">+</Text>
            <Text className="text-dark-400 text-xs mt-1">Add Photos</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ─── Step 1: Contract Document ───────────────────────────────────────────────

function ContractDocStep() {
  const { contractPdfUri, contractPdfName, setContractPdf, clearContractPdf } =
    useCreateListingStore();
  const { pickContract } = useContractUpload();

  const handlePick = async () => {
    const result = await pickContract();
    if (result) {
      setContractPdf(result.uri, result.name);
    }
  };

  return (
    <ScrollView className="flex-1 px-6">
      <Text className="text-2xl font-bold text-dark-900 mb-2">
        Contract Document
      </Text>
      <Text className="text-dark-500 mb-6">
        Upload your wholesale purchase agreement (PDF). This proves you have a
        legitimate contract to assign.
      </Text>

      {contractPdfUri ? (
        <View className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
          <View className="flex-row items-center">
            <Text className="text-green-700 text-lg mr-2">&#10003;</Text>
            <View className="flex-1">
              <Text className="text-green-800 font-semibold" numberOfLines={1}>
                {contractPdfName}
              </Text>
              <Text className="text-green-600 text-xs">
                Contract uploaded successfully
              </Text>
            </View>
            <TouchableOpacity onPress={clearContractPdf}>
              <Text className="text-red-500 text-sm font-medium">Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity onPress={handlePick}>
          <View className="bg-dark-50 border-2 border-dashed border-dark-300 rounded-xl p-8 items-center">
            <Text className="text-4xl mb-2">&#128196;</Text>
            <Text className="text-dark-700 font-semibold mb-1">
              Select PDF Document
            </Text>
            <Text className="text-dark-400 text-sm text-center">
              Tap to browse for your wholesale purchase agreement
            </Text>
          </View>
        </TouchableOpacity>
      )}

      <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
        <Text className="text-blue-800 font-semibold mb-1">
          Why upload a contract?
        </Text>
        <Text className="text-blue-700 text-sm">
          Uploading your purchase agreement builds trust with buyers and
          verifies you have a legitimate deal to assign. The document is
          kept private and only shared with accepted buyers.
        </Text>
      </View>
    </ScrollView>
  );
}

// ─── Step 2: Property Details ────────────────────────────────────────────────

function PropertyDetailsStep() {
  const store = useCreateListingStore();

  return (
    <ScrollView className="flex-1 px-6">
      <Text className="text-2xl font-bold text-dark-900 mb-2">
        Property Details
      </Text>
      <Text className="text-dark-500 mb-6">
        Tell buyers about the property
      </Text>

      <Input
        label="Street Address"
        placeholder="123 Main St"
        value={store.propertyAddress.street}
        onChangeText={(v) => store.setPropertyAddress({ street: v })}
      />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input
            label="City"
            placeholder="Miami"
            value={store.propertyAddress.city}
            onChangeText={(v) => store.setPropertyAddress({ city: v })}
          />
        </View>
        <View className="w-20">
          <Input
            label="State"
            placeholder="FL"
            value={store.propertyAddress.state}
            onChangeText={(v) => store.setPropertyAddress({ state: v.toUpperCase() })}
            maxLength={2}
            autoCapitalize="characters"
          />
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input
            label="Zip"
            placeholder="33101"
            value={store.propertyAddress.zip}
            onChangeText={(v) => store.setPropertyAddress({ zip: v })}
            keyboardType="number-pad"
            maxLength={5}
          />
        </View>
        <View className="flex-1">
          <Input
            label="County"
            placeholder="Miami-Dade"
            value={store.propertyAddress.county}
            onChangeText={(v) => store.setPropertyAddress({ county: v })}
          />
        </View>
      </View>

      {/* State Disclaimer */}
      {store.propertyAddress.state.length === 2 && (() => {
        const disclaimer = getStateDisclaimer(store.propertyAddress.state);
        return disclaimer ? <StateDisclaimer disclaimer={disclaimer} /> : null;
      })()}

      {/* Property Type */}
      <Text className="text-dark-700 font-medium mb-2 text-sm">
        Property Type
      </Text>
      <View className="flex-row flex-wrap mb-4">
        {PROPERTY_TYPES.map((pt) => (
          <TouchableOpacity
            key={pt.value}
            onPress={() => store.setPropertyType(pt.value)}
            className={`px-3 py-2 rounded-lg mr-2 mb-2 ${
              store.propertyType === pt.value
                ? "bg-primary-600"
                : "bg-dark-100"
            }`}
          >
            <Text
              className={`text-sm ${
                store.propertyType === pt.value
                  ? "text-white font-semibold"
                  : "text-dark-600"
              }`}
            >
              {pt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input
            label="Bedrooms"
            placeholder="3"
            value={store.bedrooms ? String(store.bedrooms) : ""}
            onChangeText={(v) => store.setBedrooms(Number(v) || 0)}
            keyboardType="number-pad"
          />
        </View>
        <View className="flex-1">
          <Input
            label="Bathrooms"
            placeholder="2"
            value={store.bathrooms ? String(store.bathrooms) : ""}
            onChangeText={(v) => store.setBathrooms(Number(v) || 0)}
            keyboardType="number-pad"
          />
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input
            label="Sqft"
            placeholder="1500"
            value={store.sqft ? String(store.sqft) : ""}
            onChangeText={(v) => store.setSqft(Number(v) || 0)}
            keyboardType="number-pad"
          />
        </View>
        <View className="flex-1">
          <Input
            label="Lot Size (sqft)"
            placeholder="5000"
            value={store.lotSizeSqft ? String(store.lotSizeSqft) : ""}
            onChangeText={(v) => store.setLotSizeSqft(Number(v) || 0)}
            keyboardType="number-pad"
          />
        </View>
      </View>
      <Input
        label="Year Built"
        placeholder="1990"
        value={store.yearBuilt ? String(store.yearBuilt) : ""}
        onChangeText={(v) => store.setYearBuilt(Number(v) || 0)}
        keyboardType="number-pad"
        maxLength={4}
      />

      {/* Condition */}
      <Text className="text-dark-700 font-medium mb-2 text-sm">
        Property Condition
      </Text>
      <View className="flex-row flex-wrap mb-4">
        {PROPERTY_CONDITIONS.map((pc) => (
          <TouchableOpacity
            key={pc.value}
            onPress={() => store.setPropertyCondition(pc.value)}
            className={`px-3 py-2 rounded-lg mr-2 mb-2 ${
              store.propertyCondition === pc.value
                ? "bg-primary-600"
                : "bg-dark-100"
            }`}
          >
            <Text
              className={`text-sm ${
                store.propertyCondition === pc.value
                  ? "text-white font-semibold"
                  : "text-dark-600"
              }`}
            >
              {pc.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

// ─── Step 2: Contract Terms ──────────────────────────────────────────────────

function ContractTermsStep() {
  const store = useCreateListingStore();

  return (
    <ScrollView className="flex-1 px-6">
      <Text className="text-2xl font-bold text-dark-900 mb-2">
        Contract Terms
      </Text>
      <Text className="text-dark-500 mb-6">
        Set your pricing and contract details
      </Text>

      <Input
        label="Listing Title"
        placeholder="Great wholesale deal in Miami..."
        value={store.title}
        onChangeText={store.setTitle}
      />
      <Input
        label="Description"
        placeholder="Describe the deal, neighborhood, potential..."
        value={store.description}
        onChangeText={store.setDescription}
        multiline
        numberOfLines={4}
        className="h-28"
      />
      <Input
        label="Contract Price ($)"
        placeholder="150000"
        value={store.contractPrice ? String(store.contractPrice) : ""}
        onChangeText={(v) => store.setContractPrice(Number(v) || 0)}
        keyboardType="number-pad"
      />
      <Input
        label="Assignment Fee ($)"
        placeholder="10000"
        value={store.assignmentFee ? String(store.assignmentFee) : ""}
        onChangeText={(v) => store.setAssignmentFee(Number(v) || 0)}
        keyboardType="number-pad"
      />

      {store.contractPrice > 0 && store.assignmentFee > 0 && (
        <View className="bg-primary-50 rounded-xl p-4 mb-4">
          <Text className="text-primary-700 font-semibold">
            Total Price: ${(store.contractPrice + store.assignmentFee).toLocaleString()}
          </Text>
        </View>
      )}

      <Input
        label="Estimated ARV ($)"
        placeholder="250000"
        value={store.estimatedArv ? String(store.estimatedArv) : ""}
        onChangeText={(v) => store.setEstimatedArv(Number(v) || 0)}
        keyboardType="number-pad"
      />
      <Input
        label="Estimated Repair Cost ($)"
        placeholder="30000"
        value={store.estimatedRepairCost ? String(store.estimatedRepairCost) : ""}
        onChangeText={(v) => store.setEstimatedRepairCost(Number(v) || 0)}
        keyboardType="number-pad"
      />
      <Input
        label="Earnest Money Deposit ($)"
        placeholder="5000"
        value={store.earnestMoneyDeposit ? String(store.earnestMoneyDeposit) : ""}
        onChangeText={(v) => store.setEarnestMoneyDeposit(Number(v) || 0)}
        keyboardType="number-pad"
      />
      <Input
        label="Contract Expiration (YYYY-MM-DD)"
        placeholder="2025-06-30"
        value={store.contractExpirationDate}
        onChangeText={store.setContractExpirationDate}
      />
      <Input
        label="Closing Deadline (YYYY-MM-DD)"
        placeholder="2025-07-30"
        value={store.closingDeadline}
        onChangeText={store.setClosingDeadline}
      />
    </ScrollView>
  );
}

// ─── Step 3: Review & Publish ────────────────────────────────────────────────

function ReviewStep() {
  const store = useCreateListingStore();
  const router = useRouter();
  const stateDisclaimer = store.propertyAddress.state.length === 2
    ? getStateDisclaimer(store.propertyAddress.state)
    : undefined;

  return (
    <ScrollView className="flex-1 px-6">
      <Text className="text-2xl font-bold text-dark-900 mb-6">
        Review & Publish
      </Text>

      {/* Photos preview */}
      {store.photos.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-4"
        >
          {store.photos.map((uri, i) => (
            <Image
              key={i}
              source={{ uri }}
              className="w-24 h-24 rounded-xl mr-2"
              contentFit="cover"
            />
          ))}
        </ScrollView>
      )}

      <View className="bg-dark-50 rounded-xl p-4 mb-4">
        <Text className="text-dark-900 font-bold text-lg mb-2">
          {store.title || "Untitled Listing"}
        </Text>
        <Text className="text-dark-500 mb-3">
          {store.propertyAddress.street}, {store.propertyAddress.city},{" "}
          {store.propertyAddress.state} {store.propertyAddress.zip}
        </Text>

        <View className="flex-row justify-between mb-2">
          <Text className="text-dark-600">Contract Price</Text>
          <Text className="text-dark-900 font-semibold">
            ${store.contractPrice.toLocaleString()}
          </Text>
        </View>
        <View className="flex-row justify-between mb-2">
          <Text className="text-dark-600">Assignment Fee</Text>
          <Text className="text-green-600 font-semibold">
            ${store.assignmentFee.toLocaleString()}
          </Text>
        </View>
        <View className="flex-row justify-between mb-2 pt-2 border-t border-dark-200">
          <Text className="text-dark-900 font-bold">Total Price</Text>
          <Text className="text-dark-900 font-bold">
            ${(store.contractPrice + store.assignmentFee).toLocaleString()}
          </Text>
        </View>

        {store.estimatedArv > 0 && (
          <View className="flex-row justify-between mb-1 mt-2">
            <Text className="text-dark-600">Est. ARV</Text>
            <Text className="text-dark-900">
              ${store.estimatedArv.toLocaleString()}
            </Text>
          </View>
        )}
        {store.estimatedRepairCost > 0 && (
          <View className="flex-row justify-between mb-1">
            <Text className="text-dark-600">Est. Repairs</Text>
            <Text className="text-dark-900">
              ${store.estimatedRepairCost.toLocaleString()}
            </Text>
          </View>
        )}
      </View>

      {store.description ? (
        <View className="mb-4">
          <Text className="text-dark-700 font-semibold mb-1">Description</Text>
          <Text className="text-dark-600">{store.description}</Text>
        </View>
      ) : null}

      {/* State Disclaimer Summary */}
      {stateDisclaimer && <StateDisclaimer disclaimer={stateDisclaimer} />}

      {/* Legal Acknowledgment */}
      <View className="bg-dark-50 rounded-xl p-4 mb-4">
        <TouchableOpacity
          onPress={() =>
            store.setStateDisclosureAcknowledged(!store.stateDisclosureAcknowledged)
          }
          className="flex-row items-start"
        >
          <View
            className={`w-5 h-5 rounded border-2 mr-3 mt-0.5 items-center justify-center ${
              store.stateDisclosureAcknowledged
                ? "bg-primary-600 border-primary-600"
                : "border-dark-300"
            }`}
          >
            {store.stateDisclosureAcknowledged && (
              <Text className="text-white text-xs font-bold">&#10003;</Text>
            )}
          </View>
          <Text className="text-dark-700 text-sm flex-1 leading-5">
            I acknowledge that I have reviewed the state-specific wholesale
            regulations{stateDisclaimer ? ` for ${stateDisclaimer.stateName}` : ""}, understand the legal requirements for contract
            assignment in this jurisdiction, and agree to the{" "}
            <Text
              className="text-primary-600 font-semibold"
              onPress={() => router.push("/legal/terms" as any)}
            >
              Terms of Service
            </Text>{" "}
            and{" "}
            <Text
              className="text-primary-600 font-semibold"
              onPress={() => router.push("/legal/privacy" as any)}
            >
              Privacy Policy
            </Text>
            .
          </Text>
        </TouchableOpacity>
      </View>

      <View className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <Text className="text-amber-800 text-xs leading-4">
          DISCLAIMER: This platform facilitates contract assignment marketing.
          It does not provide legal advice. You are solely responsible for
          compliance with all applicable federal, state, and local laws.
          Consult a licensed attorney in your jurisdiction before proceeding.
        </Text>
      </View>
    </ScrollView>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

const STEPS = [PropertyDetailsStep, ContractDocStep, ContractTermsStep, PhotosStep, ReviewStep];
const TOTAL_STEPS = STEPS.length;

export default function CreateListingScreen() {
  const router = useRouter();
  const store = useCreateListingStore();
  const createListingMutation = useCreateListing();
  const publishListingMutation = usePublishListing();
  const { uploadContract } = useContractUpload();
  const [publishing, setPublishing] = useState(false);

  const CurrentStep = STEPS[store.currentStep];

  const canProceed = () => {
    switch (store.currentStep) {
      case 0: // Property Details
        return (
          store.propertyAddress.street &&
          store.propertyAddress.city &&
          store.propertyAddress.state
        );
      case 1: // Contract Document
        return true; // Optional but recommended
      case 2: // Contract Terms
        return store.title && store.contractPrice > 0 && store.assignmentFee > 0;
      case 3: // Photos
        return true; // Optional — auto-generated photos fill in on publish
      case 4: // Review & Publish
        return store.stateDisclosureAcknowledged;
      default:
        return true;
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const result = await createListingMutation.mutateAsync({
        photos: store.photos,
        propertyAddress: store.propertyAddress,
        propertyType: store.propertyType,
        bedrooms: store.bedrooms,
        bathrooms: store.bathrooms,
        sqft: store.sqft,
        lotSizeSqft: store.lotSizeSqft,
        yearBuilt: store.yearBuilt,
        propertyCondition: store.propertyCondition,
        contractPrice: store.contractPrice,
        assignmentFee: store.assignmentFee,
        estimatedArv: store.estimatedArv,
        estimatedRepairCost: store.estimatedRepairCost,
        contractExpirationDate: store.contractExpirationDate,
        closingDeadline: store.closingDeadline,
        earnestMoneyDeposit: store.earnestMoneyDeposit,
        title: store.title,
        description: store.description,
        stateDisclosureAcknowledged: store.stateDisclosureAcknowledged,
      });

      const listingId = (result.data as { listingId: string }).listingId;

      // Upload contract PDF if selected
      if (store.contractPdfUri) {
        await uploadContract(store.contractPdfUri, store.contractPdfName, listingId);
      }

      await publishListingMutation.mutateAsync({ listingId });

      store.reset();
      Alert.alert("Success", "Your listing is now live!", [
        { text: "View", onPress: () => router.push(`/listing/${listingId}`) },
        { text: "OK" },
      ]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to create listing");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <StepIndicator current={store.currentStep} total={TOTAL_STEPS} />
      <CurrentStep />
      <View className="flex-row px-6 py-4 border-t border-dark-100 gap-3">
        {store.currentStep > 0 && (
          <Button
            title="Back"
            variant="outline"
            onPress={() => store.setCurrentStep(store.currentStep - 1)}
            className="flex-1"
          />
        )}
        {store.currentStep < TOTAL_STEPS - 1 ? (
          <Button
            title="Next"
            onPress={() => store.setCurrentStep(store.currentStep + 1)}
            disabled={!canProceed()}
            className="flex-1"
          />
        ) : (
          <Button
            title="Publish Listing"
            onPress={handlePublish}
            loading={publishing}
            disabled={!canProceed()}
            className="flex-1"
          />
        )}
      </View>
    </View>
  );
}
