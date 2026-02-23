import { create } from "zustand";
import { PropertyType, PropertyCondition, PropertyAddress } from "../types";

interface CreateListingState {
  // Step 1: Photos
  photos: string[];
  // Step 2: Contract Document
  contractPdfUri: string;
  contractPdfName: string;
  // Step 3: Property Details
  propertyAddress: PropertyAddress;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotSizeSqft: number;
  yearBuilt: number;
  propertyCondition: PropertyCondition;
  // Step 3: Contract Terms
  contractPrice: number;
  assignmentFee: number;
  estimatedArv: number;
  estimatedRepairCost: number;
  contractExpirationDate: string;
  closingDeadline: string;
  earnestMoneyDeposit: number;
  title: string;
  description: string;
  // Legal
  stateDisclosureAcknowledged: boolean;
  // UI state
  currentStep: number;
}

interface CreateListingActions {
  setPhotos: (photos: string[]) => void;
  addPhoto: (uri: string) => void;
  removePhoto: (index: number) => void;
  setContractPdf: (uri: string, name: string) => void;
  clearContractPdf: () => void;
  setStateDisclosureAcknowledged: (v: boolean) => void;
  setPropertyAddress: (address: Partial<PropertyAddress>) => void;
  setPropertyType: (type: PropertyType) => void;
  setBedrooms: (n: number) => void;
  setBathrooms: (n: number) => void;
  setSqft: (n: number) => void;
  setLotSizeSqft: (n: number) => void;
  setYearBuilt: (n: number) => void;
  setPropertyCondition: (condition: PropertyCondition) => void;
  setContractPrice: (n: number) => void;
  setAssignmentFee: (n: number) => void;
  setEstimatedArv: (n: number) => void;
  setEstimatedRepairCost: (n: number) => void;
  setContractExpirationDate: (date: string) => void;
  setClosingDeadline: (date: string) => void;
  setEarnestMoneyDeposit: (n: number) => void;
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  setCurrentStep: (step: number) => void;
  reset: () => void;
}

const initialAddress: PropertyAddress = {
  street: "",
  city: "",
  state: "",
  zip: "",
  county: "",
};

const initialState: CreateListingState = {
  photos: [],
  contractPdfUri: "",
  contractPdfName: "",
  propertyAddress: { ...initialAddress },
  propertyType: "single_family",
  bedrooms: 0,
  bathrooms: 0,
  sqft: 0,
  lotSizeSqft: 0,
  yearBuilt: 0,
  propertyCondition: "good",
  contractPrice: 0,
  assignmentFee: 0,
  estimatedArv: 0,
  estimatedRepairCost: 0,
  contractExpirationDate: "",
  closingDeadline: "",
  earnestMoneyDeposit: 0,
  title: "",
  description: "",
  stateDisclosureAcknowledged: false,
  currentStep: 0,
};

export const useCreateListingStore = create<CreateListingState & CreateListingActions>(
  (set) => ({
    ...initialState,
    setPhotos: (photos) => set({ photos }),
    addPhoto: (uri) => set((s) => ({ photos: [...s.photos, uri] })),
    removePhoto: (index) =>
      set((s) => ({ photos: s.photos.filter((_, i) => i !== index) })),
    setContractPdf: (uri, name) => set({ contractPdfUri: uri, contractPdfName: name }),
    clearContractPdf: () => set({ contractPdfUri: "", contractPdfName: "" }),
    setStateDisclosureAcknowledged: (v) => set({ stateDisclosureAcknowledged: v }),
    setPropertyAddress: (address) =>
      set((s) => ({
        propertyAddress: { ...s.propertyAddress, ...address },
      })),
    setPropertyType: (propertyType) => set({ propertyType }),
    setBedrooms: (bedrooms) => set({ bedrooms }),
    setBathrooms: (bathrooms) => set({ bathrooms }),
    setSqft: (sqft) => set({ sqft }),
    setLotSizeSqft: (lotSizeSqft) => set({ lotSizeSqft }),
    setYearBuilt: (yearBuilt) => set({ yearBuilt }),
    setPropertyCondition: (propertyCondition) => set({ propertyCondition }),
    setContractPrice: (contractPrice) => set({ contractPrice }),
    setAssignmentFee: (assignmentFee) => set({ assignmentFee }),
    setEstimatedArv: (estimatedArv) => set({ estimatedArv }),
    setEstimatedRepairCost: (estimatedRepairCost) => set({ estimatedRepairCost }),
    setContractExpirationDate: (contractExpirationDate) =>
      set({ contractExpirationDate }),
    setClosingDeadline: (closingDeadline) => set({ closingDeadline }),
    setEarnestMoneyDeposit: (earnestMoneyDeposit) => set({ earnestMoneyDeposit }),
    setTitle: (title) => set({ title }),
    setDescription: (description) => set({ description }),
    setCurrentStep: (currentStep) => set({ currentStep }),
    reset: () => set(initialState),
  })
);
