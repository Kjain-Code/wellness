import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata = pageMetadata({
  title: "Refund & Cancellation Policy · Dincharyaa Mind Wellness",
  description: "How rescheduling, cancellations and refunds work for paid counselling and therapy sessions booked with Dincharyaa.",
  path: "/refund-policy",
});

export default function Page() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      updated="December 2026"
      sections={[
        { h: "Rescheduling", p: ["You can reschedule a session free of charge up to 24 hours before the start time by writing to us on WhatsApp or email. Each booking can be rescheduled up to two times."] },
        { h: "Cancellation by you", p: ["Cancelled 24 hours or more before the session: full refund to the original payment method.", "Cancelled less than 24 hours before the session, or not attended: no refund, as the time was reserved for you. In genuine emergencies, please write to us — we will always try to help."] },
        { h: "Cancellation by us", p: ["If we need to cancel or cannot hold your session because of a problem on our side, you can choose a full refund or a free reschedule."] },
        { h: "Technical problems", p: ["If a session cannot go ahead or is cut short because of a technical problem on our side, we will reschedule it at no cost."] },
        { h: "How refunds are paid", p: ["Approved refunds are processed within 5–7 working days to the original payment method through Razorpay. Your bank may take a few more days to show the credit."] },
        { h: "Free introductory call", p: ["The introductory call is free, so no payment or refund applies. Please let us know if you cannot attend so we can offer the slot to someone else."] },
        { h: "Journals and products", p: ["When the journals launch, their return and replacement terms will be listed on the product page and added to this policy."] },
      ]}
    />
  );
}
