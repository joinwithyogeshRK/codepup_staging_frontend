import { motion } from "motion/react";
import { Link } from "react-router-dom";
import Footer from "../../components/ui/footer";

const PlatformRules = () => {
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
            CodePup AI Platform Rules for Creators
          </h1>
          <p className="text-sm text-muted-foreground mb-10">
            Last Updated: October 2025
          </p>

          <p className="text-muted-foreground mb-6">
            Welcome to CodePup AI! Our mission is to help builders, designers,
            and entrepreneurs create amazing web applications using natural
            language prompts. To maintain a safe, ethical, and reliable
            ecosystem for everyone, all users must follow these platform
            guidelines.
          </p>

          <p className="text-muted-foreground mb-6">
            If a project created or shared through CodePup AI violates these
            rules, it may be removed without notice. Repeated or severe
            violations may lead to suspension or permanent account termination
            without refund of any credits or subscriptions.
          </p>

          <p className="text-muted-foreground mb-6">
            If you believe your project was suspended in error or would like to
            report prohibited content, please contact us at{" "}
            <a href="mailto:report@codepup.ai" className="underline">
              report@codepup.ai
            </a>
            .
          </p>

          <section className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                What You May Not Create or Publish through CodePup AI
              </h2>

              <div className="space-y-6 text-muted-foreground">
                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    1. Violence and Harm
                  </h3>
                  <p>
                    Projects that promote, encourage, or glorify violence,
                    threats, or physical harm to individuals or groups are
                    strictly prohibited. This includes celebrating violent
                    events or organizations involved in violent acts.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    2. Child Safety
                  </h3>
                  <p>
                    Any material that depicts, promotes, or exploits the abuse
                    or endangerment of children is strictly forbidden. Reports
                    of child harm are escalated to relevant authorities as
                    required by law.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    3. Abuse or Harassment
                  </h3>
                  <p>
                    Content that harasses, bullies, or targets any individual or
                    community is not permitted. This includes both text and
                    generated outputs designed to insult or demean someone.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    4. Hate and Discrimination
                  </h3>
                  <p>
                    Do not publish or generate content that attacks, excludes,
                    or stereotypes based on attributes including but not limited
                    to race, religion, nationality, gender, sexual orientation,
                    disability, or health condition.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    5. Self-Harm or Suicide
                  </h3>
                  <p>
                    Material that promotes, idealizes, or instructs self-harm,
                    suicide, or related dangerous behavior is not allowed
                    anywhere on the platform.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    6. Adult and Explicit Content
                  </h3>
                  <p className="mb-2">
                    Pornography, sex work promotion, or sexually explicit
                    pay-per-view material is prohibited.
                  </p>
                  <p className="mb-2">Permitted with conditions:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      Educational or artistic content about adult wellness or
                      intimacy.
                    </li>
                    <li>
                      AI companions or stories that avoid nudity, solicitation,
                      or harassment.
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    7. Misinformation and Deepfakes
                  </h3>
                  <p>
                    Projects that intentionally generate or spread false
                    information, impersonate individuals, or use deepfake
                    technology to deceive are not allowed. This includes fake
                    news, government impersonations, or misleading product
                    claims.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    8. Illegal or Regulated Goods and Services
                  </h3>
                  <p className="mb-2">
                    You may not create or publish material that promotes or
                    facilitates:
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      Illegal drugs, counterfeit goods, stolen property, or
                      unlicensed weapons.
                    </li>
                    <li>
                      Unregulated financial services, gambling, or pyramid/ponzi
                      schemes.
                    </li>
                    <li>Scams, phishing, or fraudulent “get-rich” promises.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    9. Privacy Violations
                  </h3>
                  <p>
                    Never post, share, or request someone’s personal information
                    without explicit consent. This includes addresses, contact
                    numbers, documents, or private communications.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    10. Non-Consensual or Invasive Media
                  </h3>
                  <p>
                    You may not upload or generate content depicting real people
                    in private or explicit contexts without consent, including
                    images, videos, or likeness-based AI creations.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    11. Security and Technical Abuse
                  </h3>
                  <p className="mb-2">The following are strictly prohibited:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      Spreading or publishing malicious code, malware, or
                      phishing content.
                    </li>
                    <li>Sharing stolen credentials or data leaks.</li>
                    <li>Attempting to exploit or disrupt system security.</li>
                    <li>Impersonating CodePup AI staff or other users.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-base font-medium text-foreground/80 mb-1">
                    12. Copyright and Trademark Infringement
                  </h3>
                  <p className="mb-2">
                    Do not use or reproduce content owned by others without
                    permission. This includes:
                  </p>
                  <ul className="list-disc list-inside space-y-1 mb-2">
                    <li>
                      Copying or rebranding other companies’ products or
                      trademarks.
                    </li>
                    <li>
                      Generating near-clone versions of commercial sites or
                      applications.
                    </li>
                  </ul>
                  <p>
                    Projects found impersonating or misusing brand assets will
                    be taken down immediately.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Enforcement
              </h2>
              <p className="text-muted-foreground mb-2">
                Violations may result in:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                <li>Project removal</li>
                <li>Suspension of platform access</li>
                <li>Permanent account termination (without refunds)</li>
              </ul>
              <p className="text-muted-foreground">
                We reserve the right to assess each case and take appropriate
                action based on the severity of the violation and potential risk
                to the community.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Reporting Issues
              </h2>
              <p className="text-muted-foreground mb-2">
                If you encounter a site, project, or output created on CodePup
                AI that violates these rules:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-2">
                <li>
                  Send an email to{" "}
                  <a href="mailto:report@codepup.ai" className="underline">
                    report@codepup.ai
                  </a>
                </li>
                <li>Include the URL and a short description of the issue.</li>
              </ul>
              <p className="text-muted-foreground">
                Please include “Violation Report” in your subject line for
                faster review.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                Our Commitment
              </h2>
              <p className="text-muted-foreground">
                We aim to foster a secure, inclusive, and creative space for
                developers and creators. By following these rules, you help
                ensure CodePup AI remains a trusted platform for innovation and
                collaboration.
              </p>
            </div>
          </section>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </motion.div>
  );
};

export default PlatformRules;
