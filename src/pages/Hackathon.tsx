import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

import * as amplitude from '@amplitude/analytics-browser';
import { sessionReplayPlugin } from '@amplitude/plugin-session-replay-browser';

// Create and Install Session Replay Plugin
const sessionReplayTracking = sessionReplayPlugin();
amplitude.add(sessionReplayTracking);
amplitude.init('367cde3fdffdda095fd5224e90020801', {"autocapture":{"attribution":true,"fileDownloads":true,"formInteractions":true,"pageViews":true,"sessions":true,"elementInteractions":true,"networkTracking":true,"webVitals":true,"frustrationInteractions":true}});

const Hackathon: React.FC = () => {
  useEffect(() => {
    amplitude.logEvent('page_view', { page: 'Hackathon' });
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-slate-800 hover:opacity-80"
        >
          <img src="/favicon.ico" alt="CodePup" className="w-8 h-8" />
          <span className="text-lg font-semibold">CodePup</span>
        </Link>
        <Link
          to="/"
          className="px-3 py-2 rounded-lg border border-slate-300 text-slate-800 hover:bg-slate-100 transition-colors"
        >
          Back to Home
        </Link>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-16">Main</main>
    </div>
  );
};

export default Hackathon;
