import React from "react";
import { Coins } from "lucide-react";
import { useAuth, useUser } from "@clerk/clerk-react";

type CreditProps = {
  value?: number | null;
  className?: string;
};

const Credit: React.FC<CreditProps> = ({ value, className }) => {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [localValue, setLocalValue] = React.useState<number | null>(value ?? null);
  const [isLoading, setIsLoading] = React.useState<boolean>(value === undefined);
  const [error, setError] = React.useState<string>("");

  // Animated display value (casino-style roll up/down)
  const [displayedValue, setDisplayedValue] = React.useState<number>(0);
  const rafRef = React.useRef<number | null>(null);
  const prevTargetRef = React.useRef<number>(0);
  const hasAnimatedOnceRef = React.useRef<boolean>(false);
  const prefersReducedMotion =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  // Self-fetch only when value is not provided via props
  React.useEffect(() => {
    let isMounted = true;
    const fetchCredits = async () => {
      try {
        setIsLoading(true);
        setError("");
        const token = await getToken();
        const baseUrl = import.meta.env.VITE_BASE_URL;
        const resp = await fetch(`${baseUrl}/api/credits/getUserCredits`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ clerkId: user?.id }),
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const total = typeof data === "object" && data !== null ? (data.total as number | undefined) : undefined;
        if (isMounted) {
          setLocalValue(typeof total === "number" ? total : 0);
        }
      } catch (e) {
        if (isMounted) setError("Failed to fetch credits");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    if (value === undefined) {
      fetchCredits();
    } else {
      setLocalValue(value ?? null);
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [value, getToken]);

  // Animate when the target credit value changes (either via prop or self-fetch)
  React.useEffect(() => {
    if (isLoading) return;
    const target = typeof localValue === "number" ? localValue : 0;

    // Skip animation if reduced motion preferred or no change
    if (prefersReducedMotion) {
      setDisplayedValue(target);
      prevTargetRef.current = target;
      return;
    }

    // Cancel any in-flight animation
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const startValue = hasAnimatedOnceRef.current ? displayedValue : 0;
    const delta = target - startValue;
    const absDelta = Math.abs(delta);
    // Duration scales with change magnitude, within bounds
    const duration = Math.min(1800, Math.max(600, absDelta * 25));
    const startTime = performance.now();

    // Ease-out cubic for a satisfying snap at the end
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(t);

      // Optional slight jitter early on to mimic casino roll
      const jitter = absDelta > 5 && t < 0.7 ? Math.sin(now / 25) * 0.5 : 0;
      const next = Math.round(startValue + delta * (eased + jitter * (1 - t)));

      setDisplayedValue(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayedValue(target);
        prevTargetRef.current = target;
        hasAnimatedOnceRef.current = true;
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [localValue, isLoading, prefersReducedMotion]);

  return (
    <div
      className={
        `flex items-center gap-2 px-3 h-8 rounded-md bg-green-50 text-strong  transition-colors ${
          className || ""
        }`
      }
      title={error || "Available credits"}
    >
      <Coins className="w-5 h-5 text-yellow-500 " />
      {isLoading ? (
        <span className="text-xs text-muted">Loading...</span>
      ) : (
        <span className="text-xl font-medium " aria-live="polite" aria-atomic="true">
          {displayedValue}
        </span>
      )}
    </div>
  );
};

export default Credit;

