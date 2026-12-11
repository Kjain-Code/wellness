import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata = pageMetadata({
  title: "Terms & Conditions · Dincharyaa Mind Wellness",
  description: "Terms for booking online counselling and therapy sessions, payments and use of the Dincharyaa Mind Wellness website.",
  path: "/terms",
});

export default function Page() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="December 2026"
      sections={[
        { h: "Our services", p: ["Dincharyaa offers online counselling and therapy with a qualified counselling psychologist, a free introductory call, guided journals and mental fitness programmes. Sessions are held over video by appointment, in English or Hindi."] },
        { h: "Not an emergency service", p: ["Our services are not suitable for emergencies or crisis situations. If you are at risk of harming yourself or others, please call Tele-MANAS on 14416 (free, 24×7), call 112, or go to your nearest hospital."] },
        { h: "Bookings and payment", p: ["Paid sessions must be paid in full at the time of booking through our payment partner, Razorpay. Fees are shown on the website; applicable taxes, if any, are included in the amount shown at checkout. Student rates require a valid student ID, which may be requested at the start of the session.", "A booking is confirmed once you receive a confirmation email."] },
        { h: "During sessions", p: ["Please join from a private, quiet place with a stable internet connection. Sessions are not recorded by either party without mutual written consent. Sessions start and end on time; joining late does not extend the session."] },
        { h: "Eligibility", p: ["Clients under 18 need the consent of a parent or legal guardian, who may be asked to join part of the first session."] },
        { h: "Changes", p: ["We may update these terms from time to time. The version on this page applies to bookings made after the date shown above."] },
      ]}
    />
  );
}
