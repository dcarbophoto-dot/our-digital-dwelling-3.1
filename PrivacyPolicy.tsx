import React from 'react';

interface PrivacyPolicyProps {
  onClose: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[200] bg-white dark:bg-slate-950 overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Privacy &amp; Listing Photo Data Policy</h2>
          <button
            onClick={onClose}
            className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-600 dark:text-slate-400"
            aria-label="Close Privacy Policy"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div className="space-y-10 text-slate-600 dark:text-slate-400 leading-relaxed">
          <section className="bg-slate-50 dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white mb-3">Plain-English Summary</h3>
            <ul className="list-disc ml-5 space-y-2 text-sm">
              <li>You retain ownership of every original listing photo you upload.</li>
              <li>Originals and staged results are stored privately in your account by property project so you can pull untouched originals for MLS disclosures.</li>
              <li>You can permanently delete any photo, property folder, or your entire account at any time.</li>
              <li>Payments are handled by Stripe — card numbers never touch Our Digital Dwelling servers.</li>
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-widest">1. Listing Photos &amp; Ownership</h3>
            <p>
              When you upload interior or exterior property photos, you keep ownership of your original images. You grant Our Digital Dwelling Inc. permission solely to store, process, and return your requested edits (virtual staging, decluttering, sky/lawn adjustments, twilight conversions, and 4K upscaling). Photos are stored under your private user account in Google Cloud / Firebase Storage and are never published or shared with other agents.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-widest">2. AI Image Processing</h3>
            <p>
              To generate staged versions, refinements, and 4K exports, your uploaded photo and selected edit instructions are sent securely to our image-processing providers (Google Gemini API and Replicate for 4K upscaling) strictly to return your requested output.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-widest">3. Account, Billing &amp; Email Data</h3>
            <ul className="list-disc ml-6 space-y-2">
              <li><strong>Authentication:</strong> Account sign-in (email/password or Google Sign-In) is managed through Firebase Authentication.</li>
              <li><strong>Stripe Payments:</strong> Subscriptions and credit packs are processed by Stripe. We store only your plan status and credit balance, never your card number. Manage or cancel subscriptions anytime in the Stripe customer portal.</li>
              <li><strong>Emails:</strong> Verification emails and optional updates are sent through Resend. Marketing emails include a one-click unsubscribe link.</li>
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-widest">4. Deleting Photos or Your Account</h3>
            <p>
              Deleting a property project removes both original and staged files for that project from cloud storage and Firestore. Deleting your account permanently deletes your profile, account credentials, and stored projects. For manual removal or privacy questions, email <a href="mailto:support@ourdigitaldwelling.com" className="font-bold text-indigo-600 dark:text-indigo-400 underline">support@ourdigitaldwelling.com</a> or <a href="mailto:legal@ourdigitaldwelling.com" className="font-bold text-indigo-600 dark:text-indigo-400 underline">legal@ourdigitaldwelling.com</a>.
            </p>
          </section>

          <section className="pt-10 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={onClose}
              className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20"
            >
              Close
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
