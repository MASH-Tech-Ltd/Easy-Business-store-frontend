export type PolicyKey = 'aboutUs' | 'privacyPolicy' | 'termsAndConditions' | 'returnPolicy';

export interface PolicyTemplateParams {
  storeName: string;
  email?: string;
  phone?: string;
  address?: string;
  currency?: string;
  customContent?: string;
}

/**
 * Extracts custom return period from merchant input (e.g., "14 days", "10 days", "30 days").
 * Defaults to 7 days if not explicitly specified.
 */
function extractReturnPeriod(text?: string): string {
  if (!text) return '7 days';
  const match = text.match(/(\d+)\s*(days?|business days?|working days?)/i);
  if (match) {
    return `${match[1]} days`;
  }
  return '7 days';
}

export function getStandardPolicyContent(
  key: PolicyKey,
  params: PolicyTemplateParams
): string {
  const {
    storeName,
    email = '',
    phone = '',
    address = '',
    currency = 'BDT',
    customContent = '',
  } = params;

  const trimmedCustom = customContent?.trim() || '';

  switch (key) {
    case 'aboutUs': {
      return `
<div class="space-y-7 text-gray-700 leading-relaxed text-[15px]">
  <section class="space-y-3">
    <p class="text-base text-gray-800 leading-relaxed">
      Welcome to <strong class="text-gray-900 font-semibold">${storeName}</strong>, your trusted destination for genuine and dependable retail shopping in Bangladesh.
    </p>
    <p>
      <strong>${storeName}</strong> is committed to straightforward pricing, reliable product quality, secure checkout, and timely doorstep delivery across all 64 districts of Bangladesh.
    </p>
  </section>

  ${trimmedCustom ? `
  <section class="bg-gray-50 border border-gray-200 p-5 rounded-xl space-y-2 not-prose">
    <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">From ${storeName}</h3>
    <div class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">${trimmedCustom}</div>
  </section>` : ''}

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      Our Mission &amp; Standards
    </h3>
    <p>
      At <strong>${storeName}</strong>, our focus is built on authenticity, fair pricing, and responsive customer support. Every product listed in our store is checked before dispatch so what you receive matches the description and quality shown online.
    </p>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      What We Offer
    </h3>
    <ul class="list-disc pl-5 space-y-2 text-gray-700">
      <li><strong>Authentic Products:</strong> Sourced from verified suppliers and distributors with pre-dispatch quality checks.</li>
      <li><strong>Cash on Delivery (COD):</strong> Pay in cash at your doorstep upon receiving your parcel anywhere in Bangladesh.</li>
      <li><strong>Digital Payments:</strong> Supports bKash, Nagad, Rocket, Upay, Visa, and Mastercard through encrypted payment channels.</li>
      <li><strong>Easy Returns &amp; Support:</strong> Clear return guidelines for damaged, defective, or incorrect items.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      Store &amp; Contact Information
    </h3>
    <div class="bg-gray-50 p-5 rounded-xl border border-gray-200 text-sm not-prose">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span class="text-gray-500 block text-xs uppercase font-medium tracking-wider mb-0.5">Store Name</span>
          <span class="text-gray-900 font-semibold">${storeName}</span>
        </div>
        <div>
          <span class="text-gray-500 block text-xs uppercase font-medium tracking-wider mb-0.5">Customer Helpline</span>
          ${phone ? `<a href="tel:${phone}" class="text-gray-900 hover:underline font-medium">${phone}</a>` : '<span class="text-gray-500">Available on order dispatch</span>'}
        </div>
        <div>
          <span class="text-gray-500 block text-xs uppercase font-medium tracking-wider mb-0.5">Support Email</span>
          ${email ? `<a href="mailto:${email}" class="text-gray-900 hover:underline font-medium">${email}</a>` : '<span class="text-gray-500">Contact store helpline</span>'}
        </div>
        <div>
          <span class="text-gray-500 block text-xs uppercase font-medium tracking-wider mb-0.5">Location</span>
          <span class="text-gray-800">${address || 'Dhaka, Bangladesh'}</span>
        </div>
      </div>
    </div>
  </section>
</div>
`;
    }

    case 'privacyPolicy': {
      return `
<div class="space-y-7 text-gray-700 leading-relaxed text-[15px]">
  <section class="space-y-3">
    <p class="text-base text-gray-800 leading-relaxed">
      At <strong class="text-gray-900 font-semibold">${storeName}</strong>, we respect your privacy and are committed to protecting the personal information you share with us.
    </p>
    <p>
      This Privacy Policy explains what information we collect, how we use it to fulfill your orders, and how we keep your data secure. By using <strong>${storeName}</strong> or placing an order, you agree to the practices described below.
    </p>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      1. Information We Collect
    </h3>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>Contact &amp; Delivery Details:</strong> Your name, mobile number, delivery address (district, area, and street details), and email address.</li>
      <li><strong>Order Information:</strong> Items ordered, quantities, order value, timestamps, and courier tracking references.</li>
      <li><strong>Payment References:</strong> Selected payment method (Cash on Delivery or mobile/card transaction reference). We never collect or store your bKash/Nagad/Rocket PINs or card CVV codes.</li>
      <li><strong>Technical Data:</strong> Basic browser, device, and IP diagnostics used to keep the website fast and prevent fraudulent orders.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      2. How We Use Your Information
    </h3>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>Order Fulfillment:</strong> Sharing accurate delivery details with our courier partners to deliver your parcel.</li>
      <li><strong>Order Updates:</strong> Sending order confirmation, verification, and delivery status updates via SMS or phone.</li>
      <li><strong>Returns &amp; Refunds:</strong> Verifying your order and processing refunds or replacements when requested.</li>
      <li><strong>Security:</strong> Protecting buyers and the store from unauthorized or fraudulent activity.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      3. Data Sharing &amp; Protection
    </h3>
    <p>
      <strong>${storeName}</strong> does not sell, rent, or trade your personal information to third-party marketers. Your details are only shared with authorized courier and payment partners strictly as required to complete your order.
    </p>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      4. Payment Security
    </h3>
    <p>
      Online payments (bKash, Nagad, Rocket, Upay, Visa, and Mastercard) are processed through encrypted payment gateways. Cash on Delivery orders are paid directly to the delivery rider upon receiving your parcel.
    </p>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      5. Your Rights &amp; Contact
    </h3>
    <p>
      You may request to review, update, or delete your saved contact information at any time by reaching out to us:
    </p>
    <div class="bg-gray-50 p-5 rounded-xl border border-gray-200 text-sm not-prose space-y-1">
      <p><strong>Store:</strong> ${storeName}</p>
      ${email ? `<p><strong>Email:</strong> <a href="mailto:${email}" class="text-gray-900 hover:underline font-medium">${email}</a></p>` : ''}
      ${phone ? `<p><strong>Helpline:</strong> <a href="tel:${phone}" class="text-gray-900 hover:underline font-medium">${phone}</a></p>` : ''}
    </div>
  </section>
</div>
`;
    }

    case 'termsAndConditions': {
      return `
<div class="space-y-7 text-gray-700 leading-relaxed text-[15px]">
  <section class="space-y-3">
    <p class="text-base text-gray-800 leading-relaxed">
      Welcome to <strong class="text-gray-900 font-semibold">${storeName}</strong>. Please read these Terms &amp; Conditions carefully before browsing or placing an order.
    </p>
    <p>
      By placing an order on <strong>${storeName}</strong>, you agree to the terms outlined below governing order confirmation, pricing, payment, and delivery.
    </p>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      1. Order Placement &amp; Confirmation
    </h3>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>Order Submission:</strong> Submitting an order at checkout constitutes a request to purchase the selected items.</li>
      <li><strong>Verification:</strong> Our team may confirm your order via phone call or SMS prior to dispatch to ensure accurate delivery details.</li>
      <li><strong>Availability:</strong> <strong>${storeName}</strong> reserves the right to cancel or hold an order if an item becomes out of stock, has a pricing error, or cannot be verified.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      2. Pricing &amp; Delivery Charges
    </h3>
    <p>
      All prices on <strong>${storeName}</strong> are listed in <strong>${currency}</strong>. Delivery fees (Inside Dhaka and Outside Dhaka) are shown clearly at checkout before you confirm your order, with no hidden charges.
    </p>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      3. Accepted Payment Methods
    </h3>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>Cash on Delivery (COD):</strong> Available nationwide; pay in cash when the parcel arrives at your address.</li>
      <li><strong>Mobile Banking (MFS):</strong> bKash, Nagad, Rocket, and Upay.</li>
      <li><strong>Cards:</strong> Visa and Mastercard through encrypted payment gateways.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      4. Delivery Timelines
    </h3>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>Inside Dhaka:</strong> Typically delivered within <strong>24 to 48 hours</strong> of confirmation.</li>
      <li><strong>Suburbs &amp; Surrounding Areas:</strong> Typically delivered within <strong>48 to 72 hours</strong>.</li>
      <li><strong>Outside Dhaka:</strong> Typically delivered within <strong>2 to 4 business days</strong>.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      5. Buyer Responsibilities
    </h3>
    <p>
      Please keep your phone reachable during delivery hours and verify the outer package condition at handover. Repeated false orders or unjustified refusals may result in Cash on Delivery restrictions.
    </p>
  </section>
</div>
`;
    }

    case 'returnPolicy': {
      const returnWindow = extractReturnPeriod(trimmedCustom);

      return `
<div class="space-y-7 text-gray-700 leading-relaxed text-[15px]">
  <section class="space-y-3">
    <p class="text-base text-gray-800 leading-relaxed">
      At <strong class="text-gray-900 font-semibold">${storeName}</strong>, we want you to shop with confidence. If an item arrives damaged, defective, or different from what you ordered, our Return &amp; Refund Policy protects your purchase.
    </p>
  </section>

  ${trimmedCustom ? `
  <section class="bg-gray-50 border border-gray-200 p-5 rounded-xl space-y-2 not-prose">
    <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wide">Store Return Guidelines</h3>
    <div class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">${trimmedCustom}</div>
  </section>` : ''}

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      1. Return Window &amp; Eligibility
    </h3>
    <p>
      You may request a return, exchange, or refund within <strong class="text-gray-900 font-semibold">${returnWindow}</strong> of delivery under the following conditions:
    </p>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>Damaged or Defective Item:</strong> The product arrived broken, damaged in transit, or not working properly.</li>
      <li><strong>Wrong Item Delivered:</strong> The delivered item differs from your order in size, color, or specification.</li>
      <li><strong>Original Packaging:</strong> The product must be unused, unwashed, and returned with its original box, tags, invoice, and accessories.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      2. How to Request a Return
    </h3>
    <ol class="list-decimal pl-5 space-y-2">
      <li><strong>Contact Support within ${returnWindow}:</strong> Reach us at ${phone || 'our helpline'} or ${email || 'our support email'} with your <strong>Order ID</strong> and a clear photo or video of the issue.</li>
      <li><strong>Return Pickup / Drop-Off:</strong> Our team will arrange a reverse pickup or provide a return drop-off instruction via our courier partner.</li>
      <li><strong>Inspection &amp; Resolution:</strong> Once received and checked (usually within 24–48 hours), we will ship a replacement or issue your refund.</li>
    </ol>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      3. Refund Methods &amp; Timeline
    </h3>
    <ul class="list-disc pl-5 space-y-2">
      <li><strong>bKash / Nagad / Rocket / Upay:</strong> Processed within <strong>3 to 5 business days</strong> after inspection.</li>
      <li><strong>Cash on Delivery Orders:</strong> Refunded to your preferred bKash, Nagad, Rocket, or bank account.</li>
      <li><strong>Card Payments:</strong> Refunded back to your card within 5 to 7 business days depending on your bank.</li>
      <li><strong>Replacement Option:</strong> If you prefer an exchange, a replacement item is sent with no extra delivery charge for eligible claims.</li>
    </ul>
  </section>

  <section class="space-y-3">
    <h3 class="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
      4. Return Support Contact
    </h3>
    <div class="bg-gray-50 p-5 rounded-xl border border-gray-200 text-sm not-prose space-y-1">
      <p><strong>Store:</strong> ${storeName}</p>
      ${phone ? `<p><strong>Helpline:</strong> <a href="tel:${phone}" class="text-gray-900 hover:underline font-medium">${phone}</a></p>` : ''}
      ${email ? `<p><strong>Email:</strong> <a href="mailto:${email}" class="text-gray-900 hover:underline font-medium">${email}</a></p>` : ''}
    </div>
  </section>
</div>
`;
    }
  }
}
