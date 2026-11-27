export function PrivacyPolicyPage() {
  return (
    <div className="pt-28 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white rounded-xl p-8 sm:p-10 border border-[#102D22]/10 space-y-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22]">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          Trek Uganda Wildlife Safaris collects only the personal contact and trip preference information you voluntarily submit when requesting a safari quote, submitting an enquiry, or completing a booking.
        </p>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          Booking and customer records are stored securely with strict access controls and are never exposed publicly. Online payment transactions are processed via hosted payment provider checkout and verified server-side; card or mobile money credentials are never stored on our application servers.
        </p>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          Interactive safari destination maps on this website integrate Google Maps features and are subject to the{' '}
          <a
            href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[#102D22] hover:text-[#D6A84E]"
          >
            Google Privacy Policy
          </a>
          .
        </p>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          For privacy requests or data corrections, contact us on +256 779 026325.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="pt-28 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white rounded-xl p-8 sm:p-10 border border-[#102D22]/10 space-y-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#102D22]">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          Sample safari itineraries and indicative rates displayed on this website serve as planning benchmarks until confirmed in writing by Trek Uganda Wildlife Safaris based on Uganda Wildlife Authority permit availability and seasonal lodge rates.
        </p>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          Online payments are confirmed only once verified directly with our payment gateway. Enquiries submitted without payment carry zero obligation until you approve a formal itinerary and quotation.
        </p>
        <p className="text-sm text-[#1B2921]/80 leading-relaxed">
          This website integrates Google Maps features for destination exploration; by using the interactive map, you agree to be bound by the{' '}
          <a
            href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[#102D22] hover:text-[#D6A84E]"
          >
            Google Maps/Google Earth Additional Terms of Service
          </a>
          .
        </p>
      </div>
    </div>
  );
}
