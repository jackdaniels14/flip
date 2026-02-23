export function generateAssignmentHtml(params: {
  propertyAddress: string;
  contractPrice: number;
  assignmentFee: number;
  assignorName: string;
  assignorUsername: string;
  assigneeName: string;
  assigneeUsername: string;
  caseNumber?: string;
  stateCode: string;
  date: string;
}): string {
  const {
    propertyAddress,
    contractPrice,
    assignmentFee,
    assignorName,
    assignorUsername,
    assigneeName,
    assigneeUsername,
    stateCode,
    date,
  } = params;

  const totalPrice = contractPrice + assignmentFee;

  return `
<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: Georgia, serif; max-width: 700px; margin: 40px auto; padding: 20px; color: #1a1a1a; line-height: 1.6; }
  h1 { text-align: center; font-size: 22px; margin-bottom: 4px; }
  h2 { text-align: center; font-size: 14px; font-weight: normal; color: #666; margin-top: 0; }
  .section { margin: 24px 0; }
  .section-title { font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-bottom: 12px; }
  .field { margin: 8px 0; }
  .label { font-weight: bold; display: inline; }
  .value { display: inline; }
  .signature-block { margin-top: 48px; display: flex; justify-content: space-between; }
  .signature-line { border-top: 1px solid #000; width: 280px; margin-top: 60px; padding-top: 4px; }
  .disclaimer { font-size: 11px; color: #666; margin-top: 32px; padding-top: 16px; border-top: 1px solid #eee; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  td { padding: 6px 12px; border: 1px solid #ddd; }
  td:first-child { font-weight: bold; width: 200px; background: #f9f9f9; }
</style>
</head>
<body>
  <h1>ASSIGNMENT AND ASSUMPTION OF CONTRACT</h1>
  <h2>For the Purchase and Sale of Real Property</h2>

  <div class="section">
    <div class="section-title">Effective Date</div>
    <p>${date}</p>
  </div>

  <div class="section">
    <div class="section-title">Parties</div>
    <table>
      <tr><td>Assignor (Seller)</td><td>${assignorName} (@${assignorUsername})</td></tr>
      <tr><td>Assignee (Buyer)</td><td>${assigneeName} (@${assigneeUsername})</td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Property</div>
    <table>
      <tr><td>Property Address</td><td>${propertyAddress}</td></tr>
      <tr><td>State</td><td>${stateCode}</td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Financial Terms</div>
    <table>
      <tr><td>Original Contract Price</td><td>$${contractPrice.toLocaleString()}</td></tr>
      <tr><td>Assignment Fee</td><td>$${assignmentFee.toLocaleString()}</td></tr>
      <tr><td>Total Price to Assignee</td><td>$${totalPrice.toLocaleString()}</td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Terms and Conditions</div>
    <p>1. <strong>Assignment.</strong> The Assignor hereby assigns, transfers, and conveys to the Assignee all of the Assignor's right, title, and interest in and to the Purchase and Sale Agreement ("Original Contract") for the above-referenced property.</p>
    <p>2. <strong>Assumption.</strong> The Assignee hereby assumes all of the Assignor's obligations under the Original Contract, including but not limited to the obligation to close the purchase of the property at the original contract price.</p>
    <p>3. <strong>Assignment Fee.</strong> In consideration of this assignment, the Assignee agrees to pay the Assignor the Assignment Fee specified above. This fee has been processed through the Flip platform.</p>
    <p>4. <strong>Representations.</strong> The Assignor represents that: (a) the Original Contract is valid and in full force; (b) the Assignor has the right to assign the contract; (c) there are no other assignments of the contract; (d) all information provided about the property is accurate to the best of the Assignor's knowledge.</p>
    <p>5. <strong>No Warranty.</strong> The Assignor makes no warranty regarding the condition of the property, its value, or the outcome of the closing. The Assignee is responsible for conducting their own due diligence.</p>
    <p>6. <strong>Governing Law.</strong> This agreement shall be governed by the laws of the State of ${stateCode}.</p>
  </div>

  <div class="section">
    <div class="section-title">Digital Acknowledgment</div>
    <p>By signing below (via digital acknowledgment on the Flip platform), both parties agree to the terms of this Assignment and Assumption of Contract.</p>

    <table>
      <tr><td>Assignor Signature</td><td>______________________________</td></tr>
      <tr><td>Assignor Name</td><td>${assignorName}</td></tr>
      <tr><td>Date</td><td>____________________</td></tr>
    </table>
    <br/>
    <table>
      <tr><td>Assignee Signature</td><td>______________________________</td></tr>
      <tr><td>Assignee Name</td><td>${assigneeName}</td></tr>
      <tr><td>Date</td><td>____________________</td></tr>
    </table>
  </div>

  <div class="disclaimer">
    <p><strong>DISCLAIMER:</strong> This document is generated by the Flip platform as a convenience and does not constitute legal advice. Both parties are strongly advised to consult with a licensed real estate attorney in the State of ${stateCode} before executing this assignment. Flip is not a party to this agreement and bears no responsibility for the underlying real estate transaction.</p>
    <p>Generated via Flip Platform — ${date}</p>
  </div>
</body>
</html>`;
}
