import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata = pageMetadata({
  title: "Privacy Policy · Dincharyaa Mind Wellness",
  description: "What personal data Dincharyaa collects when you book, pay or subscribe, how session confidentiality works and your rights under the DPDP Act, 2023.",
  path: "/privacy-policy",
});

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        { h: "Who we are", p: ["Dincharyaa Mind Wellness Private Limited (“Dincharyaa”, “we”, “us”) provides online counselling and therapy, guided journals and mental fitness programmes. This policy explains what personal data we collect through this website and how we use and protect it, in line with India's Digital Personal Data Protection Act, 2023."] },
        { h: "What we collect", p: ["When you book a session or contact us: your name, email address, phone number and anything you choose to write in the message or notes field.", "When you subscribe: your email address.", "When you pay: payments are handled by Razorpay. We receive a payment confirmation and reference number; we never see or store your card, UPI or bank details.", "Basic technical data (such as browser type) may be collected by our hosting provider to keep the site secure and working."] },
        { h: "How we use it", p: ["To schedule and confirm your sessions, send reminders and the Google Meet link, respond to enquiries, send the newsletter you asked for, and meet our legal and accounting obligations (for example, invoices and tax records). We do not sell your data or use it for advertising."] },
        { h: "Confidentiality of sessions", p: ["What you share in a session is confidential. We follow professional ethical standards for psychologists. Confidentiality may be broken only where there is a serious risk of harm to you or others, or where disclosure is required by law — and we will explain this to you first wherever possible. Session notes are stored securely and are never shared without your written consent."] },
        { h: "How long we keep it", p: ["Booking and payment records are kept as required by Indian tax law. You may unsubscribe from emails at any time using the link in every email."] },
        { h: "Your rights", p: ["You can ask to access, correct or delete your personal data, or withdraw consent, by emailing us. We will respond within a reasonable time."] },
      ]}
    />
  );
}
