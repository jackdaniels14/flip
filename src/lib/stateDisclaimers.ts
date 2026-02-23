/**
 * Wholesale Real Estate Assignment Regulations by State
 *
 * Comprehensive data for all 50 US states + District of Columbia.
 * Researched February 2026. Laws in this space are evolving rapidly.
 *
 * DISCLAIMER: This data is for informational purposes only and does not
 * constitute legal advice. Users should consult a licensed attorney in
 * their jurisdiction before engaging in wholesale real estate transactions.
 * Laws change frequently — verify current statutes before relying on this data.
 *
 * Key sources:
 * - Individual state statutes cited per entry
 * - Leonine Public Affairs: "New State Laws for Real Estate Wholesaling in 2025"
 *   https://leoninepublicaffairs.com/new-state-laws-for-real-estate-wholesaling-in-2025/
 * - REsimpli: "Wholesaling Laws by State: 2025 Guide"
 *   https://resimpli.com/blog/wholesaling-laws-and-regulations/
 * - RealEstateSkills: "Is Wholesaling Real Estate Legal in Your State?"
 *   https://www.realestateskills.com/blog/wholesaling-real-estate-legal
 */

export interface StateDisclaimer {
  stateCode: string;
  stateName: string;
  licenseRequired: boolean;
  licenseDetails: string;
  disclosureRequired: boolean;
  disclosureText: string;
  restrictions: string[];
  warnings: string[];
  riskLevel: "low" | "medium" | "high";
}

export const wholesaleStateDisclaimers: Record<string, StateDisclaimer> = {
  AL: {
    stateCode: "AL",
    stateName: "Alabama",
    licenseRequired: false,
    licenseDetails:
      "No license required to assign contracts. However, marketing a property you do not own may constitute brokerage activity under Alabama Real Estate License Law (Title 34, Chapter 27). Alabama Code §§ 8-42-1 to 8-42-3 (effective August 2023) imposes disclosure requirements on wholesalers.",
    disclosureRequired: true,
    disclosureText:
      "The buyer must disclose their intent to market the seller's equitable interest in the property before any marketing occurs. The seller must be informed of any agreement to assign the buyer's interest to a subsequent purchaser at least 3 business days prior to the effective date of the assignment.",
    restrictions: [
      "Must disclose limited interest, marketing intent, and assignment of equitable interest to seller",
      "Seller must be notified at least 3 business days before assignment",
      "Cannot market property as if you are the owner",
      "Long-term (40-year) right-to-list agreements are restricted under same law",
    ],
    warnings: [
      "Alabama enacted wholesaling disclosure requirements in 2023 under §§ 8-42-1 to 8-42-3",
      "Failure to disclose may expose you to liability under the Alabama Deceptive Trade Practices Act",
    ],
    riskLevel: "medium",
  },

  AK: {
    stateCode: "AK",
    stateName: "Alaska",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Alaska Statute Title 8, Chapter 88 governs real estate licensing. Assigning contracts is permitted as long as you do not engage in activities that constitute brokerage (representing others for compensation in real estate transactions).",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and that you are not the property owner.",
    restrictions: [
      "Cannot market property as your own — only market your contractual interest",
      "Cannot represent buyers or sellers for compensation without a license",
    ],
    warnings: [
      "Alaska has minimal wholesale-specific regulation, but general real estate licensing laws still apply",
      "Consult a local attorney to ensure compliance with Alaska real estate commission rules",
    ],
    riskLevel: "low",
  },

  AZ: {
    stateCode: "AZ",
    stateName: "Arizona",
    licenseRequired: false,
    licenseDetails:
      "No license required to assign contracts. ARS § 32-2101 et seq. governs real estate licensing. Arizona strengthened advertising laws in 2025 (ADRE rule revisions effective December 13, 2025). You may not advertise a property you do not own; instead market your contractual right to purchase.",
    disclosureRequired: true,
    disclosureText:
      "You must disclose your intent as a contract assignor. You cannot present yourself as the property owner or a licensed agent. All advertising must clearly indicate you are marketing a contractual interest, not the property itself.",
    restrictions: [
      "Cannot advertise a property you do not own — only your contractual right to purchase",
      "Presenting yourself as the property owner or licensed agent is a violation of state law",
      "Written consent of the property owner required before placing signs or publishing advertisements",
      "ADRE rule revisions (Dec 2025) extend advertising rules to electronic media and AI-generated content",
    ],
    warnings: [
      "Arizona has strict advertising restrictions — fines and penalties apply for violations",
      "The designated broker is responsible for all real estate advertising activity",
      "Rule revisions effective December 13, 2025 expand oversight to digital marketing",
    ],
    riskLevel: "medium",
  },

  AR: {
    stateCode: "AR",
    stateName: "Arkansas",
    licenseRequired: true,
    licenseDetails:
      "Arkansas has implemented regulations requiring wholesalers to obtain a real estate license to publicly market properties. Arkansas Code Title 17, Chapter 42 governs real estate licensing. Regulators have cracked down on wholesaling as 'net listing' without a license.",
    disclosureRequired: true,
    disclosureText:
      "You must disclose your role as a wholesaler and that you hold only an equitable interest, not ownership of the property. Full transparency about the assignment and any fees is required.",
    restrictions: [
      "Real estate license required to publicly market wholesale deals",
      "Cannot market a property without proper licensing",
      "Regulators actively enforce against unlicensed 'net listing' activity",
      "Must adhere to strict marketing practices",
    ],
    warnings: [
      "Arkansas actively enforces licensing requirements for wholesaling activity",
      "Operating without a license may result in enforcement action by the Arkansas Real Estate Commission",
      "Consult an Arkansas real estate attorney before wholesaling",
    ],
    riskLevel: "high",
  },

  CA: {
    stateCode: "CA",
    stateName: "California",
    licenseRequired: false,
    licenseDetails:
      "No license required to assign contracts as long as you transfer your contractual rights rather than marketing the property. California Business and Professions Code § 10130-10131.2 defines real estate broker activities. Marketing properties or representing others for a commission without a license is prohibited.",
    disclosureRequired: true,
    disclosureText:
      "The seller must explicitly agree to the contract being assigned to another buyer, and this agreement should be clearly stated in the original purchase agreement. Disclose your role and intent to assign.",
    restrictions: [
      "Cannot represent buyers or sellers in exchange for a commission without a license",
      "Cannot negotiate on behalf of another party without a license",
      "Only market your contractual rights — never market the property itself",
      "Seller must explicitly consent to assignment in the purchase agreement",
    ],
    warnings: [
      "California strictly prohibits unlicensed brokerage — marketing a property you do not own can trigger enforcement",
      "Many full-time wholesalers in California obtain a license for MLS access and credibility",
      "Consult the California Department of Real Estate (DRE) rules before operating",
    ],
    riskLevel: "medium",
  },

  CO: {
    stateCode: "CO",
    stateName: "Colorado",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Colorado Revised Statutes § 12-10-201 et seq. governs real estate licensing. Any person who negotiates or attempts to negotiate the listing, sale, exchange, or lease of real estate for others for compensation must hold a Colorado real estate license, but assigning your own contract is permitted.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to clearly disclose your role as a contract assignor and intent to assign for a fee.",
    restrictions: [
      "Cannot negotiate real estate transactions for others for compensation without a license",
      "Must only market your contractual interest, not the property",
    ],
    warnings: [
      "Colorado has minimal wholesale-specific thresholds but general licensing laws apply",
      "Verify current requirements with the Colorado Division of Real Estate",
    ],
    riskLevel: "low",
  },

  CT: {
    stateCode: "CT",
    stateName: "Connecticut",
    licenseRequired: true,
    licenseDetails:
      "Connecticut enacted wholesale real estate requirements via the budget bill HB 7287/Public Act 25-168, effective July 1, 2026. Additionally, HB 5572 defines a 'real estate wholesaler' and requires a license unless conducting only one wholesale contract per calendar year.",
    disclosureRequired: true,
    disclosureText:
      "Wholesale contracts must include the wholesaler's name and license number, a ten-day attorney review period for sellers, and a prominent warning statement advising the seller to consult legal and real estate professionals before signing.",
    restrictions: [
      "License required unless conducting only one wholesale contract per calendar year",
      "Contract must include wholesaler name and license number",
      "Ten-day attorney review period required for sellers",
      "Contracts limited to maximum 70 days before closing (written extensions allowed)",
      "Prominent warning statement required in contract",
    ],
    warnings: [
      "New regulations take effect July 1, 2026 — prepare for compliance",
      "One-transaction-per-year exemption from licensing is narrow",
      "Contracts missing required elements may be voidable",
    ],
    riskLevel: "high",
  },

  DE: {
    stateCode: "DE",
    stateName: "Delaware",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Delaware Code Title 24, Chapter 29 governs real estate licensing. Assigning contracts is permitted as long as you do not engage in brokerage activity (representing others in real estate transactions for compensation).",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor, your intent to assign, and any assignment fees.",
    restrictions: [
      "Cannot market property as your own — only market your contractual interest",
      "Cannot act as a broker without a license",
    ],
    warnings: [
      "Delaware has minimal wholesale-specific regulation but general real estate laws apply",
      "Consult a Delaware real estate attorney for current compliance requirements",
    ],
    riskLevel: "low",
  },

  DC: {
    stateCode: "DC",
    stateName: "District of Columbia",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Title 17, Chapter 26 of DC Municipal Regulations governs real estate licensing. Only licensed real estate agents may market another person's property. Wholesalers must market only their contractual interest.",
    disclosureRequired: true,
    disclosureText:
      "Disclose your role as a contract assignor and that you hold only an equitable interest in the property. You may not represent yourself as the property owner.",
    restrictions: [
      "Only licensed agents can market another person's property as a service",
      "Must market only your contractual interest, not the property itself",
      "Cannot misrepresent yourself as the property owner",
    ],
    warnings: [
      "DC Real Estate Commission actively regulates marketing of properties",
      "Improper advertising without a license carries penalties",
      "Consult the DC Real Estate Commission for current requirements",
    ],
    riskLevel: "medium",
  },

  FL: {
    stateCode: "FL",
    stateName: "Florida",
    licenseRequired: false,
    licenseDetails:
      "No license required to assign contracts. Florida Statute Chapter 475 governs real estate licensing. Only a licensed realtor can market real property and collect a commission (§ 475.41). Wholesalers may assign their equitable interest under the doctrine of equitable conversion.",
    disclosureRequired: true,
    disclosureText:
      "Disclose your role as an assignor of contract rights. You are selling your equitable interest in the contract, not the property itself. The contract must not contain language prohibiting assignment.",
    restrictions: [
      "Cannot market the property itself — only your contractual right to purchase (§ 475.41)",
      "Contract must not contain language prohibiting assignment",
      "Assignment must not violate public policy or state/federal law",
      "Marketing the property on social media or listing sites without a license is a second-degree misdemeanor",
    ],
    warnings: [
      "Florida strictly enforces against unlicensed marketing of properties — it is a second-degree misdemeanor under § 475.41",
      "Review Florida Statute Chapter 475 before operating",
      "Only market your contractual interest, never the property address with claims of ownership",
    ],
    riskLevel: "medium",
  },

  GA: {
    stateCode: "GA",
    stateName: "Georgia",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Georgia Code Title 43, Chapter 40 governs real estate brokers and salespersons. The Georgia Real Estate Commission can issue cease-and-desist orders (§ 43-40-30) and block recording of deeds for unlicensed brokerage activity.",
    disclosureRequired: true,
    disclosureText:
      "Disclose your role as a contract assignor, your intent to assign for profit, and that you are not the property owner. Transparency with all parties is required.",
    restrictions: [
      "Georgia Real Estate Commission can issue cease-and-desist orders for unlicensed brokerage",
      "Commission can block recording of deeds if wholesaling violations occur",
      "Cannot market properties without proper licensing",
      "Must only market your equitable interest in the contract",
    ],
    warnings: [
      "Georgia actively enforces against unlicensed brokerage — the commission has enforcement powers including cease orders",
      "Violations can result in blocked deed recordings, effectively killing your deal",
      "Consult a Georgia real estate attorney before operating",
    ],
    riskLevel: "medium",
  },

  HI: {
    stateCode: "HI",
    stateName: "Hawaii",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Hawaii Revised Statutes Chapter 467 governs real estate brokers and salespersons. Assigning contracts is permitted as long as you do not engage in brokerage activity for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and intent to assign.",
    restrictions: [
      "Cannot act as a broker or salesperson without a license",
      "Must only market your equitable interest, not the property itself",
    ],
    warnings: [
      "Hawaii has minimal wholesale-specific regulation but standard real estate licensing laws apply",
      "Consult the Hawaii Real Estate Commission for current requirements",
    ],
    riskLevel: "low",
  },

  ID: {
    stateCode: "ID",
    stateName: "Idaho",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Idaho Code Title 54, Chapter 20 governs real estate licensing. Assigning your own purchase contracts is permitted. Marketing property owned by others for compensation requires a license.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign the contract.",
    restrictions: [
      "Cannot market property owned by others for compensation without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "Idaho has passed legislation related to long-term listing agreements — stay current on evolving regulations",
      "Consult an Idaho real estate attorney for current compliance requirements",
    ],
    riskLevel: "low",
  },

  IL: {
    stateCode: "IL",
    stateName: "Illinois",
    licenseRequired: true,
    licenseDetails:
      "Illinois is the strictest state for wholesaling. Under the Real Estate License Act (225 ILCS 454), unlicensed individuals are limited to exactly one contract assignment per 12-month period. Performing more than one wholesale transaction constitutes unlicensed brokerage and carries fines up to $25,000 per violation.",
    disclosureRequired: true,
    disclosureText:
      "You must disclose that you are assigning your equitable interest in the contract, not selling the property. If unlicensed, you must stay within the one-transaction-per-year limit.",
    restrictions: [
      "Maximum one wholesale transaction per 12-month period without a license (225 ILCS 454)",
      "Exceeding one transaction constitutes unlicensed brokerage",
      "Fines up to $25,000 per violation",
      "Marketing equitable interest in a property may require a license",
      "IDFPR (Illinois Dept. of Financial and Professional Regulation) actively enforces these limits",
    ],
    warnings: [
      "HIGHEST RISK STATE: Illinois has the strictest wholesaling regulations in the nation",
      "More than one assignment in 12 months without a license can result in fines up to $25,000 per violation",
      "The IDFPR actively investigates and enforces against unlicensed wholesale activity",
      "Strongly recommend obtaining a real estate license before wholesaling in Illinois",
    ],
    riskLevel: "high",
  },

  IN: {
    stateCode: "IN",
    stateName: "Indiana",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required to assign contracts. However, Indiana House Enrolled Act 1068 (effective July 1, 2024) labels it a deceptive act for unlicensed real estate solicitors to solicit the sale or purchase of real estate without making required disclosures. Indiana Code Article 9 (IC 24-5) governs.",
    disclosureRequired: true,
    disclosureText:
      "Unlicensed real estate solicitors must include a specific disclosure on all solicitations promoting their intent to purchase a residential, single-family home. The disclosure must inform the homeowner of their rights.",
    restrictions: [
      "HEA 1068 (eff. July 1, 2024) requires specific disclosures on all solicitations",
      "Failure to disclose is a deceptive act enforceable by the Attorney General",
      "Law provides remedies to homeowners who enter agreements with unlicensed solicitors",
      "Must only market your contractual interest, not the property",
    ],
    warnings: [
      "Indiana's HEA 1068 classifies undisclosed wholesaling solicitation as a deceptive act",
      "The Attorney General can bring enforcement actions against violators",
      "Ensure all solicitation materials include the required disclosure language",
    ],
    riskLevel: "medium",
  },

  IA: {
    stateCode: "IA",
    stateName: "Iowa",
    licenseRequired: true,
    licenseDetails:
      "Iowa HF 2394, the Real Estate Wholesaling Consumer Protection Act (effective July 1, 2024), requires that a wholesaler either be a real estate licensee OR be represented by a real estate licensee. Iowa Code Chapter 543B governs real estate licensing.",
    disclosureRequired: true,
    disclosureText:
      "Wholesalers must provide comprehensive disclosure to all parties before executing a contract, including: legal identities of all parties (titleholder, wholesaler, purchaser, and any licensee), an explanation that the wholesaler holds equitable interest but not legal title, and that the wholesaler may earn a profit from selling their equitable interest.",
    restrictions: [
      "Wholesaler must be a licensee or represented by a licensee (HF 2394)",
      "Comprehensive disclosures required to all parties before contract execution",
      "Must disclose identities of all parties including licensees involved",
      "Must explain wholesaling process including equitable interest vs. legal title",
      "Civil penalties up to $10,000 or 10% of sale price for violations",
      "Seller or buyer may cancel contract without penalty if disclosures not provided",
    ],
    warnings: [
      "Iowa requires licensee involvement in all wholesale transactions since July 2024",
      "Civil penalties are severe: up to $10,000 or 10% of the sale price",
      "Non-compliant contracts can be cancelled by either party without penalty",
    ],
    riskLevel: "high",
  },

  KS: {
    stateCode: "KS",
    stateName: "Kansas",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Kansas Statutes Chapter 58, Article 30 governs real estate brokers and salespersons. Assigning your own purchase contracts is permitted as long as you do not engage in brokerage activity for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor, intent to assign, and any assignment fees.",
    restrictions: [
      "Cannot act as a broker or negotiate for others without a license",
      "Must only market your contractual interest, not the property itself",
    ],
    warnings: [
      "Kansas has minimal wholesale-specific regulation but general licensing laws apply",
      "Consult a Kansas real estate attorney for current compliance requirements",
    ],
    riskLevel: "low",
  },

  KY: {
    stateCode: "KY",
    stateName: "Kentucky",
    licenseRequired: true,
    licenseDetails:
      "Kentucky House Bill 62 (signed March 23, 2023) amended the definition of 'real estate brokerage' under KRS Chapter 324 to include 'advertising for sale an equitable interest in a contract for the purchase of real property.' A real estate license is required to publicly market wholesale deals. KRS § 324.020.",
    disclosureRequired: true,
    disclosureText:
      "If advertising a wholesale contract, you must hold a real estate sales associate or broker license, or engage a licensed broker company to advertise on your behalf. Disclose your role and equitable interest status.",
    restrictions: [
      "Real estate license required to publicly advertise wholesale deals (HB 62, KRS 324.020)",
      "Must either obtain a license or engage a licensed broker to market deals",
      "Advertising equitable interest without a license is unlicensed brokerage",
      "Kentucky Real Estate Commission enforces these requirements",
    ],
    warnings: [
      "Kentucky effectively requires a license to market any wholesale deal publicly",
      "HB 62 (2023) specifically targeted wholesaling by expanding the definition of brokerage",
      "Operating without a license can result in enforcement action by the Kentucky Real Estate Commission",
    ],
    riskLevel: "high",
  },

  LA: {
    stateCode: "LA",
    stateName: "Louisiana",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Louisiana Revised Statutes Title 37, Chapter 16 governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not engage in brokerage activity.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and intent to assign.",
    restrictions: [
      "Cannot act as a broker without a license",
      "Must only market your equitable interest, not the property",
      "Louisiana is a civil law state — contract assignment rules may differ from common law states",
    ],
    warnings: [
      "Louisiana operates under civil law (not common law) which may affect contract assignment procedures",
      "Consult a Louisiana attorney familiar with civil law real estate transactions",
    ],
    riskLevel: "low",
  },

  ME: {
    stateCode: "ME",
    stateName: "Maine",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Maine Revised Statutes Title 32, Chapter 114 governs real estate brokerage. Assigning your own contracts is permitted as long as you do not engage in brokerage for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "Maine has minimal wholesale-specific regulation but general licensing laws apply",
      "Consult a Maine real estate attorney for current compliance requirements",
    ],
    riskLevel: "low",
  },

  MD: {
    stateCode: "MD",
    stateName: "Maryland",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. However, Maryland HB 124/Chapter 508 and SB 160/Chapter 509 (effective October 1, 2025) establish significant disclosure requirements for 'Wholesale Buyers' assigning residential property contracts. Maryland Code, Real Property Article.",
    disclosureRequired: true,
    disclosureText:
      "Wholesale Buyers must provide a specific written disclosure to the seller stating they may assign or sell their equitable interest in the contract. The disclosure must clearly communicate the wholesaler's intent. If this disclosure is not provided, the property owner has the right to cancel the contract without penalty prior to settlement.",
    restrictions: [
      "Written disclosure of intent to assign required to seller (HB 124/SB 160, eff. Oct 1, 2025)",
      "Seller may cancel contract without penalty if disclosure is not provided",
      "Applies to residential property transactions",
      "Disclosure must be provided to both seller and prospective buyer",
    ],
    warnings: [
      "Maryland's new disclosure law took effect October 1, 2025",
      "Failure to disclose gives the seller unconditional cancellation rights before settlement",
      "Ensure all contracts include the required disclosure language",
    ],
    riskLevel: "medium",
  },

  MA: {
    stateCode: "MA",
    stateName: "Massachusetts",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Massachusetts General Laws Chapter 112, §§ 87PP-87DDD and Code of Massachusetts Regulations Title 254 govern real estate licensing. Assigning purchase contracts is permitted, but engaging in brokerage activity (facilitating sales for others) without a license is illegal.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and that you are not the property owner.",
    restrictions: [
      "Cannot broker sales for others without a license",
      "Must only assign your own contractual interest",
      "Marketing properties on behalf of others requires a license",
    ],
    warnings: [
      "Massachusetts does not have specific wholesaling legislation but strictly enforces general brokerage licensing laws",
      "The line between assigning contracts and unlicensed brokerage is closely scrutinized",
      "Consult a Massachusetts real estate attorney for compliance guidance",
    ],
    riskLevel: "medium",
  },

  MI: {
    stateCode: "MI",
    stateName: "Michigan",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Michigan Compiled Laws Chapter 339, Article 25 governs real estate licensing. However, you are limited to no more than five real estate sales in any 12-month period without a license. Only licensed agents and property owners may advertise a property.",
    disclosureRequired: true,
    disclosureText:
      "Disclose your role as a contract assignor and that you hold equitable interest only. You are selling your contractual rights, not the property itself.",
    restrictions: [
      "Maximum five real estate transactions per 12-month period without a license",
      "Only licensed Michigan agents or property owners may advertise a property",
      "Must market only your equitable interest, not the property itself",
    ],
    warnings: [
      "Michigan limits unlicensed individuals to five transactions per year",
      "Exceeding the transaction limit without a license constitutes unlicensed brokerage",
      "Advertising restrictions apply — only licensed agents or owners can market properties",
    ],
    riskLevel: "medium",
  },

  MN: {
    stateCode: "MN",
    stateName: "Minnesota",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Minnesota Statutes Chapter 82 governs real estate licensing. Assigning contracts is legal as long as you market only the rights and obligations of your contract, not the property. Minnesota may impose limits on transaction frequency.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role, intent to assign, and that you are marketing contract rights, not the property.",
    restrictions: [
      "Must market only the contract rights, not the property itself",
      "Potential limits on number/frequency of transactions before a license is required",
      "Cannot act as a broker for others without a license",
    ],
    warnings: [
      "Minnesota may require a license if transaction volume suggests brokerage activity",
      "Consult a Minnesota real estate attorney for current transaction limits",
    ],
    riskLevel: "low",
  },

  MS: {
    stateCode: "MS",
    stateName: "Mississippi",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Mississippi Code Title 73, Chapter 35 governs real estate licensing. Wholesaling is legal when investors assign their equitable interest rather than the property. Marketing or negotiating property sales for others without a license is prohibited.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as an assignor of equitable interest.",
    restrictions: [
      "Cannot market or negotiate property sales for others without a license",
      "Must only assign your equitable interest in the contract",
      "Unlicensed brokerage activity is prohibited",
    ],
    warnings: [
      "Mississippi does not have specific wholesaling legislation but enforces general brokerage licensing",
      "Consult the Mississippi Real Estate Commission for current guidance",
    ],
    riskLevel: "low",
  },

  MO: {
    stateCode: "MO",
    stateName: "Missouri",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling legislation. Missouri Revised Statutes Chapter 339 governs real estate licensing. Wholesaling exists in a legal grey area — performing acts of real estate brokerage without a license is illegal, but assigning your own contracts is generally permitted.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and that you are marketing your equitable interest.",
    restrictions: [
      "Cannot perform real estate brokerage acts without a license",
      "Must only market your equitable interest",
      "Grey area — no specific wholesaling statute",
    ],
    warnings: [
      "Missouri does not have specific wholesaling legislation — it is a legal grey area",
      "The Missouri Real Estate Commission may interpret aggressive wholesaling as unlicensed brokerage",
      "Consult a Missouri real estate attorney for compliance guidance",
    ],
    riskLevel: "low",
  },

  MT: {
    stateCode: "MT",
    stateName: "Montana",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Montana Code Annotated Title 37, Chapter 51 governs real estate licensing. Assigning your own contracts is permitted as long as you do not engage in brokerage for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must market only your contractual interest",
    ],
    warnings: [
      "Montana has minimal wholesale-specific regulation",
      "General real estate licensing laws still apply",
    ],
    riskLevel: "low",
  },

  NE: {
    stateCode: "NE",
    stateName: "Nebraska",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Nebraska Revised Statutes Chapter 76, Article 22 governs real estate licensing. Assigning your own purchase contracts is permitted. Acting as a broker for others requires a license.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "Nebraska has minimal wholesale-specific regulation",
      "Consult a Nebraska real estate attorney for current compliance requirements",
    ],
    riskLevel: "low",
  },

  NV: {
    stateCode: "NV",
    stateName: "Nevada",
    licenseRequired: false,
    licenseDetails:
      "No license required to assign contracts. Nevada Revised Statutes Chapter 645 governs real estate brokers and salespersons. Wholesaling is permitted provided the wholesaler does not engage in activities that require a license, such as representing a buyer or seller.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and that you are not representing any party.",
    restrictions: [
      "Cannot represent a buyer or seller without a license (NRS 645)",
      "Must only market your equitable interest in the contract",
    ],
    warnings: [
      "Nevada has minimal wholesale-specific regulation under NRS 645",
      "Ensure you do not cross into activities that constitute licensed brokerage",
    ],
    riskLevel: "low",
  },

  NH: {
    stateCode: "NH",
    stateName: "New Hampshire",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. New Hampshire RSA 331-A governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not engage in brokerage activity.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "New Hampshire has minimal wholesale-specific regulation",
      "Consult the New Hampshire Real Estate Commission for current requirements",
    ],
    riskLevel: "low",
  },

  NJ: {
    stateCode: "NJ",
    stateName: "New Jersey",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. New Jersey Statutes Title 45, Chapter 15 governs real estate licensing. Wholesaling is legal, but New Jersey has proposed legislation aimed at tightening regulations. Assigning your own contracts is permitted.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as an assignor and intent to assign for profit.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
      "Proposed legislation may tighten regulations in the near future",
    ],
    warnings: [
      "New Jersey has proposed legislation to increase oversight of wholesaling",
      "Monitor legislative developments — regulations may change",
      "Consult a New Jersey real estate attorney for current compliance requirements",
    ],
    riskLevel: "low",
  },

  NM: {
    stateCode: "NM",
    stateName: "New Mexico",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. New Mexico Statutes Chapter 61, Article 29 governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not act as a broker for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "New Mexico has minimal wholesale-specific regulation",
      "General real estate licensing laws still apply",
    ],
    riskLevel: "low",
  },

  NY: {
    stateCode: "NY",
    stateName: "New York",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required, but New York has strict enforcement. New York Real Property Law Article 12-A, § 440-a requires licensing for real estate brokers and salespersons. Marketing a property you do not own can be classified as brokering without a license. Wholesalers have been fined for marketing properties they did not own.",
    disclosureRequired: true,
    disclosureText:
      "Fully disclose your intent to assign the contract so sellers and buyers understand you are not the final purchaser and are transferring your rights for a fee. You must market only the contract, not the property.",
    restrictions: [
      "Cannot advertise a property without ownership — this constitutes unlicensed brokering (RPL § 440-a)",
      "Must market only the contract/equitable interest, never the property",
      "Must fully disclose intent to assign and your role as assignor",
      "Wholesalers have been fined for marketing properties they did not own",
    ],
    warnings: [
      "New York has strict real estate laws and actively enforces against improper wholesaling",
      "Wholesalers have been fined for marketing properties without ownership",
      "The rules are stricter than many states — consult a New York real estate attorney",
      "Pending legislation may further restrict predatory real estate agreements",
    ],
    riskLevel: "medium",
  },

  NC: {
    stateCode: "NC",
    stateName: "North Carolina",
    licenseRequired: true,
    licenseDetails:
      "North Carolina HB 797 (effective October 1, 2025) amends General Statutes Chapter 93A to classify residential property wholesaling as real estate broker activity requiring a license. This includes soliciting homeowners, marketing contracts, and buying/selling/negotiating contracts or options.",
    disclosureRequired: true,
    disclosureText:
      "Purchase contracts must include a statement in 14-point font about the homeowner's right to cancel the contract within 30 days. The contract must include specific provisions for how to exercise the cancellation right. Refund must be paid within 10 business days after cancellation.",
    restrictions: [
      "Real estate broker license required for wholesaling residential properties (HB 797, eff. Oct 1, 2025)",
      "Wholesaling classified as brokerage activity under Chapter 93A",
      "Homeowner has 30-day right to cancel purchase contracts in wholesale transactions",
      "Cancellation statement must appear in 14-point font",
      "Refund required within 10 business days of cancellation",
    ],
    warnings: [
      "HB 797 effective October 1, 2025 — license now required for residential wholesaling",
      "Broad definition of wholesaling includes soliciting, marketing, and negotiating contracts",
      "30-day cancellation right significantly impacts deal certainty",
      "Applies to contracts entered into on or after October 1, 2025",
    ],
    riskLevel: "high",
  },

  ND: {
    stateCode: "ND",
    stateName: "North Dakota",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required but significant disclosure obligations exist. North Dakota Century Code §§ 43-23-06.1, 43-23-08, 43-23-13.1, 43-23-24 govern. HB 1125 (effective August 1, 2025) expanded wholesaling requirements from residential-only to ALL real estate transactions.",
    disclosureRequired: true,
    disclosureText:
      "Wholesalers must provide written disclosure of their role, equitable interest, and intent to assign. The 2025 expansion applies to all property types, not just residential.",
    restrictions: [
      "HB 1125 (eff. Aug 1, 2025) expanded wholesale requirements to all real estate, not just residential",
      "Disclosure requirements apply to all wholesale transactions",
      "Must comply with North Dakota Real Estate Commission registration requirements",
    ],
    warnings: [
      "North Dakota significantly expanded its wholesaling laws in 2025 to cover ALL property types",
      "Previously residential-only requirements now apply to commercial, agricultural, etc.",
      "Verify current requirements with the North Dakota Real Estate Commission",
    ],
    riskLevel: "medium",
  },

  OH: {
    stateCode: "OH",
    stateName: "Ohio",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required, but Ohio SB 155 (enacted November 2025) established comprehensive wholesale regulation. Ohio Revised Code § 5301.95 governs. Extensive disclosure requirements before contract execution.",
    disclosureRequired: true,
    disclosureText:
      "Wholesalers must provide a written disclosure form (boldface, 12-point font minimum) signed by the property owner before entering a contract. The disclosure must state: (1) the wholesaler is purchasing with intent to resell for profit, (2) the wholesaler may not have funds to close without assigning, (3) the wholesaler intends to assign the purchase agreement, (4) the owner should obtain an independent appraisal for fair market value, and (5) the owner is advised to seek legal counsel.",
    restrictions: [
      "Written disclosure required in boldface 12-point font before contract execution (SB 155, ORC § 5301.95)",
      "Disclosure must be signed by the property owner",
      "Owner can cancel contract at any time before closing if disclosure not provided",
      "Failure to obtain signed disclosure is an unfair/deceptive practice under Consumer Sales Practices Act",
      "Attorney General enforces compliance",
    ],
    warnings: [
      "Ohio SB 155 is one of the most comprehensive wholesale regulation laws in the country",
      "Missing disclosure gives the seller unconditional cancellation rights before closing",
      "Violations are enforceable as deceptive practices by the Ohio Attorney General",
      "Ensure all five required disclosure elements are included in every transaction",
    ],
    riskLevel: "medium",
  },

  OK: {
    stateCode: "OK",
    stateName: "Oklahoma",
    licenseRequired: true,
    licenseDetails:
      "Oklahoma enacted the Predatory Real Estate Wholesaler Prohibition Act (effective November 1, 2021), folding wholesaling into the Oklahoma Real Estate License Code. SB 1075 (effective November 1, 2025) added extensive consumer protections. A license is required if you publicly market your equitable interest. Double closing is also now regulated.",
    disclosureRequired: true,
    disclosureText:
      "Wholesalers must provide plain-English disclosures including: (1) they do not intend to buy the property themselves, (2) the homeowner has the right to seek legal counsel, and (3) the homeowner has a 48-hour cancellation period without penalty. All disclosures must be provided before contracts are signed.",
    restrictions: [
      "License required to publicly market equitable interest (Predatory Real Estate Wholesaler Prohibition Act)",
      "SB 1075 (eff. Nov 1, 2025) requires written disclosures before signing",
      "48-hour cancellation period for homeowners without penalty",
      "Earnest money must be held in Oklahoma FDIC-insured banks",
      "Double closing now regulated — cannot use it to avoid licensing",
      "Contracts missing required elements are invalid and unenforceable",
      "Homeowner keeps earnest money if contract is invalidated",
      "Cannot misrepresent yourself as a licensed professional",
      "Cannot place liens or cloud property titles",
    ],
    warnings: [
      "Oklahoma has some of the most restrictive wholesaling laws in the country",
      "SB 1075 (2025) significantly expanded consumer protections beyond the 2021 Act",
      "Invalid contracts mean the homeowner keeps your earnest money",
      "Double closing is no longer a viable workaround to avoid licensing",
      "The Oklahoma Real Estate Commission (OREC) actively enforces these requirements",
    ],
    riskLevel: "high",
  },

  OR: {
    stateCode: "OR",
    stateName: "Oregon",
    licenseRequired: true,
    licenseDetails:
      "Oregon HB 4058 (effective July 1, 2025) requires registration as a residential property wholesaler with the Oregon Real Estate Agency (OREA). Registration requires a background check (including fingerprinting) and annual $300 fee. Licensed brokers and principal brokers are exempt from the registration requirement.",
    disclosureRequired: true,
    disclosureText:
      "Written disclosure in at least 10-point bold type must be provided to potential buyers and sellers before entering a contract, to any broker assisting in marketing or listing, to any broker assisting a potential buyer, and in any advertising related to the property.",
    restrictions: [
      "Must register with OREA as a residential property wholesaler (HB 4058, eff. July 1, 2025)",
      "Annual registration fee of $300",
      "Background check and fingerprinting required",
      "Written disclosure required in 10-point bold type to all parties and in all advertising",
      "Wholesaling defined as marketing property with equitable interest held <90 days and <$10,000 invested",
      "Annual registration renewal required by June 30",
      "Licensed brokers/principal brokers exempt from registration",
    ],
    warnings: [
      "Oregon requires formal registration with the state real estate agency",
      "The $300 annual fee and background check are mandatory",
      "Disclosure must appear in all advertising materials — not just contracts",
      "Failure to register and comply can result in enforcement action by OREA",
    ],
    riskLevel: "high",
  },

  PA: {
    stateCode: "PA",
    stateName: "Pennsylvania",
    licenseRequired: true,
    licenseDetails:
      "Pennsylvania Act 52 of 2024 (effective January 8, 2025) amends the Real Estate Licensing and Registration Act to expand the definitions of 'broker' and 'salesperson' to include individuals who engage in wholesale transactions. Registration with the state and a real estate license are required.",
    disclosureRequired: true,
    disclosureText:
      "Required disclosures must appear prominently in the agreement of sale: (1) the agreement is a wholesale transaction where the wholesaler intends to assign for a fee without taking title, (2) the consumer has the right to obtain an appraisal, (3) the consumer has 30 days after signing (or until conveyance, whichever is first) to cancel the contract, and (4) the consumer shall receive a refund within 10 days of cancellation notice.",
    restrictions: [
      "Real estate license and state registration required (Act 52, eff. Jan 8, 2025)",
      "Definitions of broker/salesperson expanded to include wholesale transactions",
      "30-day cancellation right for consumers (or until conveyance, whichever is first)",
      "Refund within 10 days of cancellation notice",
      "Consumer right to obtain an appraisal must be disclosed",
      "Wholesalers cannot cause consumers to waive cancellation rights",
      "Non-compliant agreements may be freely cancelled at any time before conveyance",
      "Disclosure format prescribed by the State Real Estate Commission",
    ],
    warnings: [
      "Act 52 is one of the strictest wholesale laws — license and registration required since January 2025",
      "30-day consumer cancellation right significantly impacts deal certainty",
      "Consumers cannot waive their cancellation rights",
      "Non-compliant contracts are voidable at any time before property conveyance",
      "The State Real Estate Commission prescribes the exact disclosure format",
    ],
    riskLevel: "high",
  },

  RI: {
    stateCode: "RI",
    stateName: "Rhode Island",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Rhode Island General Laws Title 5, Chapter 20.5 governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not engage in brokerage for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor and your intent to assign.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "Rhode Island has minimal wholesale-specific regulation",
      "General real estate licensing laws still apply",
    ],
    riskLevel: "low",
  },

  SC: {
    stateCode: "SC",
    stateName: "South Carolina",
    licenseRequired: true,
    licenseDetails:
      "South Carolina HB 4754 (signed May 21, 2024) updated SC Code § 40-57-30 to require a real estate broker's license for wholesaling. Wholesaling is defined as having a contractual interest in purchasing residential real estate, then marketing for sale to a different buyer prior to taking ownership. Brokerage firms and subagents are prohibited from engaging in wholesaling.",
    disclosureRequired: true,
    disclosureText:
      "Full disclosure of your role, equitable interest, and intent to market the property to a third party is required. Compliance with SC Real Estate Commission regulations is mandatory.",
    restrictions: [
      "Real estate broker license required for wholesaling (HB 4754, SC Code § 40-57-30)",
      "Wholesaling = marketing property with contractual interest before taking ownership",
      "Brokerage firms and subagents are PROHIBITED from engaging in wholesaling",
      "SC Real Estate Commission began enforcement in late 2024",
      "Advertising property owned by another with expectation of compensation = brokerage requiring licensure",
    ],
    warnings: [
      "South Carolina requires a broker license for wholesaling and actively enforces",
      "Unique restriction: brokerage firms themselves are prohibited from wholesaling",
      "The SC Real Estate Commission began enforcement actions in October 2024",
      "The definition of wholesaling is broad — covers marketing before taking ownership",
    ],
    riskLevel: "high",
  },

  SD: {
    stateCode: "SD",
    stateName: "South Dakota",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. South Dakota Codified Laws Title 36, Chapter 21A governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not act as a broker for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "South Dakota has minimal wholesale-specific regulation",
      "General real estate licensing laws still apply",
    ],
    riskLevel: "low",
  },

  TN: {
    stateCode: "TN",
    stateName: "Tennessee",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. However, Tennessee SB 909/Pub. Ch. 72 (signed March 25, 2025, effective immediately) establishes mandatory disclosure requirements for wholesalers. Amends TCA Title 47 and Title 66.",
    disclosureRequired: true,
    disclosureText:
      "Disclosures must be in bold, large font and include: (1) the nature of the buyer's equitable interest disclosed to the subsequent purchaser, (2) the buyer's intent to market their interest and the assignment date disclosed to the original seller, with at least three business days' notice prior to assignment.",
    restrictions: [
      "Written disclosure required in bold, large font (SB 909, eff. March 25, 2025)",
      "Must disclose equitable interest nature to subsequent purchaser",
      "Must disclose intent to market and assignment date to original seller",
      "At least 3 business days' notice to seller before assignment",
      "Two-year statute of limitations for violation actions",
      "Applies only to real property transactions",
    ],
    warnings: [
      "Tennessee's SB 909 went into effect immediately upon signing (March 25, 2025)",
      "Three-business-day notice requirement to seller before assignment is mandatory",
      "Two-year statute of limitations means sellers can pursue violations retroactively",
      "Disclosure must be in bold and large font — formatting matters",
    ],
    riskLevel: "medium",
  },

  TX: {
    stateCode: "TX",
    stateName: "Texas",
    licenseRequired: false,
    licenseDetails:
      "No license required to assign contracts. Texas Occupations Code § 1101.0045 allows individuals to acquire and assign equitable interests in real estate contracts. However, Texas Property Code §§ 5.0205 and 5.086 and Texas Administrative Code Rule 535.6 mandate written disclosure of equitable interest (effective January 1, 2024).",
    disclosureRequired: true,
    disclosureText:
      "Individuals selling or assigning a real estate contract must provide written disclosure of the nature of their equitable interest to potential buyers and property owners, regardless of licensing status. Use '[Your Name] and/or assigns' as buyer to signal assignment intent.",
    restrictions: [
      "Written disclosure of equitable interest required (TX Property Code §§ 5.0205, 5.086, eff. Jan 1, 2024)",
      "TAC Rule 535.6 reinforces disclosure requirements for unlicensed assignors",
      "Assignment generally permitted unless expressly prohibited in the underlying contract",
      "Assignor must notify seller of intent to assign (no consent required)",
      "Separate written agreement required for the assignment itself",
    ],
    warnings: [
      "Texas mandates written disclosure of equitable interest since January 1, 2024",
      "Disclosure is required regardless of whether you hold a real estate license",
      "Ensure the original contract does not contain anti-assignment language",
      "A separate written assignment agreement is needed beyond the purchase contract",
    ],
    riskLevel: "medium",
  },

  UT: {
    stateCode: "UT",
    stateName: "Utah",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Utah Code Title 61, Chapter 2f governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not engage in brokerage activity for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign the contract.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "Utah has minimal wholesale-specific regulation",
      "General real estate licensing laws still apply",
      "Consult the Utah Division of Real Estate for current requirements",
    ],
    riskLevel: "low",
  },

  VT: {
    stateCode: "VT",
    stateName: "Vermont",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Vermont Statutes Title 26, Chapter 41 governs real estate licensing. Assigning your own purchase contracts is permitted. Vermont requires sellers to inform buyers in writing about any known problems with the home.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. General property disclosure laws require seller to disclose known issues. Best practice is to disclose your role as a contract assignor.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
      "General seller disclosure obligations apply",
    ],
    warnings: [
      "Vermont has minimal wholesale-specific regulation",
      "General property disclosure laws and licensing requirements still apply",
    ],
    riskLevel: "low",
  },

  VA: {
    stateCode: "VA",
    stateName: "Virginia",
    licenseRequired: true,
    licenseDetails:
      "Virginia HB 917/SB 358 (effective July 1, 2024) broadened the definition of 'real estate broker' to include any individual or business entity who deals in real estate contracts, including assignable contracts, on two or more occasions in any 12-month period for compensation. Virginia Code § 54.1-2100 et seq. governs. One assignment per year is allowed without a license.",
    disclosureRequired: true,
    disclosureText:
      "Clearly disclose your role in the transaction, your intent to assign the contract for profit, and that you are not the property owner. Misrepresentation is strictly prohibited. Assignment language must be included in the purchase agreement.",
    restrictions: [
      "License required if conducting 2+ assignable contract transactions per 12 months for compensation (HB 917/SB 358)",
      "One assignment per year permitted without a license",
      "Must include assignment language in purchase agreement",
      "Cannot misrepresent yourself as the property owner",
      "Virginia Residential Property Disclosure Act (§ 55.1-700 et seq.) applies",
    ],
    warnings: [
      "Virginia redefined 'broker' to capture wholesalers doing 2+ deals per year since July 2024",
      "This is a significant change — previously wholesalers could operate without a license",
      "Misrepresentation as the property owner carries penalties",
      "Consult the Virginia DPOR (Department of Professional and Occupational Regulation) for guidance",
    ],
    riskLevel: "high",
  },

  WA: {
    stateCode: "WA",
    stateName: "Washington",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Revised Code of Washington Title 18, Chapter 85 governs real estate licensing. Assigning your own contracts is permitted as long as you do not engage in brokerage activity for others.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role as a contract assignor, intent to assign, and any assignment fees.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "Washington has minimal wholesale-specific regulation",
      "Consult the Washington Department of Licensing for current real estate requirements",
    ],
    riskLevel: "low",
  },

  WV: {
    stateCode: "WV",
    stateName: "West Virginia",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. West Virginia Code Chapter 30, Article 40 governs real estate licensing. Assigning your own purchase contracts is permitted as long as you do not engage in brokerage activity.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. Best practice is to disclose your role and intent to assign.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
    ],
    warnings: [
      "West Virginia has minimal wholesale-specific regulation",
      "General real estate licensing laws still apply",
    ],
    riskLevel: "low",
  },

  WI: {
    stateCode: "WI",
    stateName: "Wisconsin",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesale license required. Wisconsin Act 208 (effective March 2024) codified wholesale-specific regulations. Wisconsin Statutes Chapter 452 governs real estate practice. Wholesalers must provide specific disclosures to third-party buyers.",
    disclosureRequired: true,
    disclosureText:
      "If selling your interest in a purchase agreement to a third party, you must provide written notice (no later than contract execution) that: (1) you are a real property wholesaler holding an equitable interest as buyer under the purchase agreement, and (2) you are conveying your interest in the purchase agreement, not title to the property. Failure to provide notice gives the third party rescission rights and entitlement to return of deposits/option fees.",
    restrictions: [
      "Written disclosure required to third-party buyer no later than contract execution (Act 208, eff. March 2024)",
      "Must disclose that you hold equitable interest, not title",
      "Must disclose that you are conveying contract interest, not property",
      "Third party can rescind before closing and recover all deposits if disclosure not provided",
    ],
    warnings: [
      "Wisconsin Act 208 (2024) formalized disclosure requirements for wholesalers",
      "Failure to disclose gives the buyer unconditional rescission rights before closing",
      "Deposits and option fees must be returned if disclosure was not provided",
    ],
    riskLevel: "medium",
  },

  WY: {
    stateCode: "WY",
    stateName: "Wyoming",
    licenseRequired: false,
    licenseDetails:
      "No specific wholesaling license required. Wyoming Statutes Title 33, Chapter 28 governs real estate licensing. Assigning your own purchase contracts is permitted. Sellers must disclose known material defects on the property.",
    disclosureRequired: false,
    disclosureText:
      "No state-mandated wholesale-specific disclosure. General property disclosure requirements apply (seller must disclose known material defects). Best practice is to disclose your role as a contract assignor.",
    restrictions: [
      "Cannot act as a broker for others without a license",
      "Must only market your contractual interest",
      "General seller disclosure of material defects applies",
    ],
    warnings: [
      "Wyoming has minimal wholesale-specific regulation",
      "General real estate licensing and disclosure laws still apply",
    ],
    riskLevel: "low",
  },
};

/**
 * Helper: Get disclaimer by state code
 */
export const getStateDisclaimer = (
  stateCode: string
): StateDisclaimer | undefined => {
  return wholesaleStateDisclaimers[stateCode.toUpperCase()];
};

/**
 * Helper: Get all high-risk states
 */
export const getHighRiskStates = (): StateDisclaimer[] => {
  return Object.values(wholesaleStateDisclaimers).filter(
    (s) => s.riskLevel === "high"
  );
};

/**
 * Helper: Get all states requiring a license
 */
export const getLicenseRequiredStates = (): StateDisclaimer[] => {
  return Object.values(wholesaleStateDisclaimers).filter(
    (s) => s.licenseRequired
  );
};

/**
 * Helper: Get all states requiring disclosure
 */
export const getDisclosureRequiredStates = (): StateDisclaimer[] => {
  return Object.values(wholesaleStateDisclaimers).filter(
    (s) => s.disclosureRequired
  );
};

/**
 * Helper: Get states grouped by risk level
 */
export const getStatesByRiskLevel = (): Record<string, StateDisclaimer[]> => {
  return {
    high: Object.values(wholesaleStateDisclaimers).filter(
      (s) => s.riskLevel === "high"
    ),
    medium: Object.values(wholesaleStateDisclaimers).filter(
      (s) => s.riskLevel === "medium"
    ),
    low: Object.values(wholesaleStateDisclaimers).filter(
      (s) => s.riskLevel === "low"
    ),
  };
};
