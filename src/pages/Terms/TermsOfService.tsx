import { motion } from "motion/react";
import { Link } from "react-router-dom";
import Footer from "../../components/ui/footer";

const TermsOfService = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5, delay: 0.3 }}
      style={{ pointerEvents: "auto" }}
    >
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-background">
          <div className="mx-auto max-w-7xl px-4 py-4 md:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center space-x-2">
                <img
                  src="/favicon.ico"
                  alt="CodePup Logo"
                  className="h-8 w-8"
                />
                <span className="text-lg font-semibold">CodePup</span>
              </Link>
              <Link
                to="/"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to Home
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-4xl px-4 py-12 md:px-6 lg:px-8 text-foreground">
          <h1 className="text-3xl font-bold mb-2 text-foreground">
            Terms of Service
          </h1>
          <p className="text-sm text-muted-foreground mb-1">
            Last Updated: October 21, 2025
          </p>
          <p className="text-sm text-muted-foreground mb-10">
            Effective Date: October 23, 2025
          </p>

          <section className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Introduction
              </h2>
              <p className="text-muted-foreground mb-4">
                These Terms of Service (“Terms”) constitute a legal agreement
                between you and CodePup AI (“CodePup AI,” “we,” “us,” or “our”),
                governing your use of the codepup.ai website (the “Site”) and
                all related tools, API services, features, and applications
                (collectively, the “Services”).
              </p>
              <p className="text-muted-foreground mb-4">
                By using our Services, you confirm that you have read,
                understood, and agree to be bound by these Terms, as well as our
                Privacy Policy, which is incorporated by reference.
              </p>
              <p className="text-muted-foreground mb-4">
                If you are acting on behalf of a company or legal entity, you
                represent that you have authority to bind that entity to these
                Terms. If you do not agree, you must stop using our Services.
              </p>
              <p className="text-muted-foreground">
                We may update these Terms occasionally by posting an updated
                version on our Site. Your continued use of the Services after
                any update constitutes acceptance of the revised Terms.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Definitions
              </h2>
              <p className="text-muted-foreground mb-4">For clarity:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  <strong>Platform</strong> – The CodePup AI software that
                  enables users to build, deploy, and manage web or AI
                  applications using natural language prompts.
                </li>
                <li>
                  <strong>Customer Data</strong> – Any code, files,
                  configurations, text, prompts, or project content you upload
                  or generate through the Services.
                </li>
                <li>
                  <strong>Usage Data</strong> – Telemetry, logs, feature usage
                  statistics, or performance data that we collect to operate and
                  improve the platform.
                </li>
                <li>
                  <strong>AI Gateway</strong> – Our managed service that routes
                  your requests to third-party AI model providers such as
                  OpenAI, Google Gemini, or Anthropic.
                </li>
                <li>
                  <strong>Credits</strong> – Prepaid, non-transferable usage
                  units purchased or granted for CodePup Application Generation
                  Platform hosting or the AI Gateway.
                </li>
                <li>
                  <strong>Infrastructure Providers</strong> – Third-party
                  vendors (such as Supabase, Stripe, or Vercel) used to host and
                  process Service functions.
                </li>
                <li>
                  <strong>Third-Party AI Providers</strong> – External companies
                  providing AI or ML models through the AI Gateway.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                License to Use Services
              </h2>
              <p className="text-muted-foreground mb-4">
                We grant you a limited, personal, non-exclusive,
                non-transferable license to access and use the Services for your
                personal or internal business purposes, consistent with your
                plan type. All rights not expressly granted are reserved by
                CodePup AI. We own all technology, models, and intellectual
                property underlying the Services. Misuse terminates this license
                immediately.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                License Restrictions
              </h2>
              <p className="text-muted-foreground mb-2">
                You agree that you will not:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>
                  Copy, distribute, or sell the Services or underlying materials
                  except as permitted.
                </li>
                <li>
                  Share or resell access to your account or use it for
                  third-party services.
                </li>
                <li>
                  Attempt to decompile, reverse-engineer, or extract source code
                  or model logic.
                </li>
                <li>
                  Interfere with or overload platform operations, APIs, or
                  networks.
                </li>
                <li>
                  Use the Services to transmit malware, illegal content, or
                  misleading outputs.
                </li>
                <li>
                  Generate or distribute harmful, deceptive, or discriminatory
                  AI content.
                </li>
                <li>
                  Use generated content without validation in high-risk areas
                  (e.g., medical, legal, or financial).
                </li>
                <li>
                  Upload sensitive or regulated data (e.g., health, financial,
                  or governmental identifiers).
                </li>
              </ul>
              <p className="text-muted-foreground">
                Violations may result in immediate suspension or termination.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Accounts and Eligibility
              </h2>
              <p className="text-muted-foreground mb-4">
                To use the Services, you must be at least eighteen (18) years
                old or the legal age of majority in your country. If you are
                registering on behalf of an organization, you must have the
                authority to bind it.
              </p>
              <p className="text-muted-foreground">
                You are responsible for maintaining account security, including
                safeguarding your credentials. We are not liable for
                unauthorized usage resulting from your negligence.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Billing and Payment
              </h2>
              <h3 className="text-base font-medium text-foreground/80 mb-2">
                Subscriptions and Credits
              </h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>
                  Certain Services are free; others require a paid subscription
                  or Credits.
                </li>
                <li>
                  Paid plans renew automatically unless canceled before the
                  renewal date.
                </li>
                <li>
                  “Credits” are consumed for usage in services such as CodePup
                  Application Generation Platform and the AI Gateway.
                </li>
              </ul>

              <h3 className="text-base font-medium text-foreground/80 mb-2">
                Payments
              </h3>
              <p className="text-muted-foreground mb-4">
                All payments are processed through third-party providers such as
                Stripe or Razorpay. Fees are non-refundable unless required by
                law. Paid Credits expire 2 months after purchase; free Credits
                expire at the end of their allocation.
              </p>

              <h3 className="text-base font-medium text-foreground/80 mb-2">
                Taxes
              </h3>
              <p className="text-muted-foreground">
                You are responsible for any applicable taxes other than those
                based on CodePup AI’s income.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Service Dependencies and Availability
              </h2>
              <p className="text-muted-foreground">
                Our Services rely on third-party infrastructure and AI
                providers. While we use reliable vendors, we cannot guarantee
                uninterrupted uptime or performance. Delays, outages, or data
                loss arising from third-party system failures or force majeure
                events are not our responsibility.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                AI-Powered Features Disclaimer
              </h2>
              <p className="text-muted-foreground">
                The Services generate output using artificial intelligence (“AI
                Output”). AI Output may contain inaccuracies or infringe
                third-party rights. You must review and validate all
                AI-generated code or content before use. CodePup AI is not
                liable for damages or losses caused by reliance on AI Output.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Data Rights and Privacy
              </h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>
                  Your privacy rights are governed by the CodePup AI Privacy
                  Policy.
                </li>
                <li>
                  <strong>Ownership of Data:</strong> You retain ownership of
                  your Customer Data and AI Output.
                </li>
                <li>
                  <strong>Our Use:</strong> We may use your Customer Data
                  (excluding personal data) for limited internal business
                  purposes, such as improving the platform or training
                  CodePup-specific models.
                </li>
                <li>
                  <strong>Opt-out:</strong> Business plan users may request
                  exclusion from model training at any time by contacting{" "}
                  <a href="mailto:ask@codepup.ai" className="underline">
                    ask@codepup.ai
                  </a>
                  .
                </li>
                <li>
                  <strong>PII:</strong> We do not sell or share identifiable
                  personal data and process it only as detailed in our Privacy
                  Policy.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Suspension and Termination
              </h2>
              <p className="text-muted-foreground mb-3">
                We may suspend or terminate your account immediately if:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>You violate these Terms or applicable laws.</li>
                <li>
                  Your activity disrupts the platform or infringes rights.
                </li>
                <li>Required by law, regulation, or security necessity.</li>
              </ul>
              <p className="text-muted-foreground mb-2">Upon termination:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Your access will be revoked.</li>
                <li>All unused Credits expire.</li>
                <li>
                  Ongoing obligations such as payment and indemnity survive
                  termination.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Intellectual Property
              </h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  <strong>Our Rights:</strong> CodePup AI retains all ownership
                  in the Services, software, models, and related materials.
                </li>
                <li>
                  <strong>Your Rights:</strong> You own Customer Data and AI
                  Output you generate, subject to third-party model terms.
                </li>
                <li>
                  <strong>Usage Data:</strong> We retain and use aggregated or
                  anonymized telemetry data to operate and improve our systems.
                </li>
                <li>
                  <strong>Feedback:</strong> You grant us a perpetual,
                  royalty-free license to use suggestions or feedback for any
                  purpose.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Indemnification
              </h2>
              <p className="text-muted-foreground">
                You agree to indemnify and hold CodePup AI, its officers,
                employees, and affiliates harmless from any claims, damages, or
                legal costs resulting from your use or misuse of the Services,
                violation of laws or third-party rights, or uploaded content
                that breaches others’ IP rights.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Limitation of Liability
              </h2>
              <p className="text-muted-foreground">
                To the fullest extent permitted by law, CodePup AI will not be
                liable for any indirect, consequential, or special damages,
                including lost profits or data. Our total liability in any
                12-month period will not exceed the amount you paid us for
                Services during that period. We are not responsible for
                downtime, third-party provider issues, or errors in AI Output.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Disclaimers
              </h2>
              <p className="text-muted-foreground">
                All Services and AI Outputs are provided “as is” and “as
                available.” We make no warranties, express or implied, including
                those of merchantability, fitness for purpose, or
                non-infringement.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Governing Law and Jurisdiction
              </h2>
              <p className="text-muted-foreground">
                These Terms are governed by the laws of Delaware, USA, without
                regard to conflict-of-law principles. Disputes shall be resolved
                exclusively in the state or federal courts located in
                Wilmington, Delaware, unless local law mandates otherwise.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Notices
              </h2>
              <p className="text-muted-foreground mb-2">
                You agree to receive relevant communications from us
                electronically—via email or in-app notification.
              </p>
              <p className="text-muted-foreground">
                For formal notices, contact:
                <br />
                Email:{" "}
                <a href="mailto:ask@codepup.ai" className="underline">
                  ask@codepup.ai
                </a>
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Miscellaneous
              </h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  <strong>Entire Agreement:</strong> These Terms, along with our
                  Privacy Policy and any applicable Data Processing Addendum,
                  constitute the entire agreement between you and CodePup AI.
                </li>
                <li>
                  <strong>Assignment:</strong> You may not assign rights under
                  these Terms without our consent.
                </li>
                <li>
                  <strong>Severability:</strong> If any term is found invalid,
                  the remainder remains enforceable.
                </li>
                <li>
                  <strong>Waiver:</strong> Failure to enforce a right does not
                  constitute a waiver of it.
                </li>
                <li>
                  <strong>Export Controls:</strong> You may not use the Services
                  if you are based in a sanctioned country or subject to U.S.
                  export restrictions.
                </li>
              </ul>
            </div>
          </section>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </motion.div>
  );
};

export default TermsOfService;
