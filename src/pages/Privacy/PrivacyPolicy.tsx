import { motion } from "motion/react";
import { Link } from "react-router-dom";
import Footer from "../../components/ui/footer";

const PrivacyPolicy = () => {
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
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground mb-10">
            Last Updated: October 22, 2025
          </p>

          <p className="mb-6 text-muted-foreground">
            CodePup AI (“CodePup AI,” “we,” “us,” or “our”) operates an
            AI-driven platform that helps developers and creators build, deploy,
            and share websites or applications using natural language prompts.
            This Privacy Policy explains how we collect, use, share, and protect
            personal information when you use our website, platform, and related
            services (“Services”).
          </p>

          <p className="mb-6 text-muted-foreground">
            Your privacy is important to us. We process personal data in
            accordance with the data protection laws applicable to your region,
            including the EU General Data Protection Regulation (GDPR), the UK
            Data Protection Act 2018, the California Consumer Privacy Act
            (CCPA/CPRA), and other global privacy regulations.
          </p>

          <p className="mb-6 text-muted-foreground">
            By accessing or using CodePup AI’s Services, you agree to this
            Privacy Policy. If you do not agree, please discontinue using our
            Services.
          </p>

          <section className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                1. Information We Collect
              </h2>

              <h3 className="text-base font-medium text-foreground/80 mb-2">
                Information You Provide
              </h3>
              <p className="mb-2 text-muted-foreground">
                When you register for an account, use our Services, contact support, or upgrade to a paid plan, you may provide:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>Name, email address.</li>
                <li>
                  Payment data (processed by our payment provider; we do not
                  store full payment card details).
                </li>
                <li>
                  Project files, prompts, code, deployment configurations, or
                  other content you upload.
                </li>
                <li>Support communications or feedback you provide.</li>
              </ul>

              <h3 className="text-base font-medium text-foreground/80 mb-2">
                Information Collected Automatically
              </h3>
              <p className="mb-2 text-muted-foreground">
                When you use CodePup AI, we collect certain technical and usage information automatically, including:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>
                  Browser type, device information, IP address, and approximate
                  location.
                </li>
                <li>
                  Logs of actions taken within our platform (e.g., feature
                  usage, build events, errors).
                </li>
                <li>
                  Usage metrics such as API calls, prompt volume, and deployment
                  activity for billing and analytics.
                </li>
              </ul>

              <h3 className="text-base font-medium text-foreground/80 mb-2">
                Integration Data
              </h3>
              <p className="text-muted-foreground">
                When you connect third-party tools (for example, GitHub,
                Supabase, or AI providers like OpenAI, Google Gemini, or
                Anthropic), we access only the minimal data needed for
                functionality and process it under this Policy.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. How We Use Information
              </h2>
              <p className="text-muted-foreground mb-3">
                We use personal data for the following purposes:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>Operating and maintaining the CodePup AI platform.</li>
                <li>Authenticating users and managing accounts.</li>
                <li>Providing AI-assisted code and deployment features.</li>
                <li>
                  Generating analytics to improve performance, reliability, and
                  usability.
                </li>
                <li>Preventing fraud, abuse, or unauthorized access.</li>
                <li>
                  Sending notifications, security alerts, and optional product
                  updates.
                </li>
                <li>Complying with legal and regulatory obligations.</li>
              </ul>

              <p className="text-muted-foreground">
                We process your data only for lawful purposes, based on one or
                more of the following legal bases:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  <strong>Performance of a contract</strong> – to provide or
                  support Services you request.
                </li>
                <li>
                  <strong>Legitimate interests</strong> – for platform security,
                  analytics, and feature improvement.
                </li>
                <li>
                  <strong>Consent</strong> – for marketing communications or
                  non-essential cookies.
                </li>
                <li>
                  <strong>Legal obligations</strong> – to meet recordkeeping and
                  compliance duties.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Data Hosting and Subprocessors
              </h2>
              <p className="text-muted-foreground">
                CodePup AI stores and processes your Customer Data within
                trusted cloud infrastructure providers (e.g., Supabase, Neon DB)
                for compute, authentication, and database services. Data
                transmitted through our AI Gateway may be shared with
                third-party AI providers—including OpenAI, Google Gemini, and
                Anthropic— solely for prompt processing and response generation.
              </p>
              <p className="text-muted-foreground mt-2">
                We maintain contracts with all subprocessors to ensure they meet
                equivalent data protection and security standards.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. International Data Transfers
              </h2>
              <p className="text-muted-foreground">
                If you are located outside the United States, your information
                may be transferred to our systems hosted in the U.S. and other
                jurisdictions. We safeguard these transfers using recognized
                legal mechanisms such as:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>EU Standard Contractual Clauses (SCCs)</li>
                <li>The EU–U.S. Data Privacy Framework</li>
                <li>UK and Swiss Addenda where applicable</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Cookies and Tracking
              </h2>
              <p className="text-muted-foreground">
                We use cookies and similar technologies for the following
                purposes:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  Essential site functionality (session management,
                  authentication).
                </li>
                <li>
                  Performance and analytics (using services like Amplitude or
                  Google Analytics).
                </li>
                <li>Preference storage (language, theme).</li>
                <li>
                  Optional marketing measurement (with your consent only).
                </li>
              </ul>
              <p className="text-muted-foreground mt-2">
                You can manage cookie settings via your browser or our
                in-product Cookie Preferences panel at any time.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                6. Security
              </h2>
              <p className="text-muted-foreground">
                We implement industry-standard security controls, including:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  Role-based access controls and mandatory multi-factor
                  authentication for staff.
                </li>
                <li>
                  Security audits, intrusion monitoring, and incident response
                  procedures.
                </li>
              </ul>
              <p className="text-muted-foreground mt-2">
                No system is completely secure; however, we take commercially
                reasonable measures to protect your information.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                7. Data Retention and Deletion
              </h2>
              <p className="text-muted-foreground">
                We retain personal and project data only as long as necessary
                for operational, legal, or security reasons:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>
                  Project and account data are deleted within 30 days after
                  account termination.
                </li>
                <li>Backups may persist for up to 90 days.</li>
              </ul>
              <p className="text-muted-foreground mt-2">
                You may request deletion of your data at any time by emailing{" "}
                <a href="mailto:ask@codepup.ai" className="underline">
                  ask@codepup.ai
                </a>
                .
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                8. Your Privacy Rights
              </h2>
              <p className="text-muted-foreground mb-2">
                Depending on your location, you may have the right to:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>Access or receive a copy of your data.</li>
                <li>Request correction or deletion of personal data.</li>
                <li>Withdraw consent to certain processing.</li>
                <li>Opt out of marketing communications.</li>
                <li>Lodge a complaint with a data protection authority.</li>
              </ul>
              <p className="text-muted-foreground">
                We will respond to verified requests within 30 days (or longer
                where permitted by law).
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                9. Children’s Data
              </h2>
              <p className="text-muted-foreground">
                CodePup AI’s Services are not directed to individuals under 18
                years of age. We do not knowingly collect data from minors. If
                you believe we have done so inadvertently, contact us for prompt
                deletion.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                10. Communications
              </h2>
              <p className="text-muted-foreground">
                We may send essential transactional emails (for example,
                security notices, account updates). You can unsubscribe from
                non-essential marketing emails at any time via a link in the
                message or from your account settings.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                11. Policy Updates
              </h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy periodically to reflect
                product, legal, or security changes. Updates will be posted on
                this page, and material changes will be communicated via email
                or in-app notice at least 30 days in advance.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3 ">
                12. Contact Us
              </h2>
              <p className="text-muted-foreground">
                For privacy-related questions or data rights requests:
              </p>
              <p className="text-muted-foreground mt-2">
                Email:{" "}
                <a href="mailto:ask@codepup.ai" className="underline">
                  ask@codepup.ai
                </a>
              </p>
            </div>
          </section>

          <p className="mt-12 text-muted-foreground text-sm">
            This Policy constitutes the entire agreement between you and CodePup
            AI regarding privacy and supersedes prior statements or versions.
            Your continued use of our Services after updates take effect means
            you accept the revised terms.
          </p>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </motion.div>
  );
};

export default PrivacyPolicy;
