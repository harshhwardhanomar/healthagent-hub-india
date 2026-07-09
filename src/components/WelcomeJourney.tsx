"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { driver } from "driver.js";

const WELCOME_KEY = "hah_welcome_seen_v1";
const TOUR_KEY = "hah_tour_done_v1";

const SLIDES = [
  {
    title: "Your family's health memory",
    body: "One calm place for symptoms, medicines, prescriptions, reports, and scans.",
  },
  {
    title: "Log life as it happens",
    body: "Daily symptoms, meals, habits, vitals, and small changes can be captured in seconds.",
  },
  {
    title: "Your AI Health Council",
    body: "It organizes everything, watches your health direction, and suggests precautions for optimum health.",
    disclaimer:
      "The Council never diagnoses or prescribes. It helps you reach the right type of doctor, prepared.",
  },
  {
    title: "Ready when you are",
    body: "Log your day-to-day health easily. Upload prescriptions, medicines, reports, and scans. The app helps organize the story and points you to the right doctor type when needed.",
  },
];

function startDashboardTour() {
  const steps = [
    {
      element: "[data-tour='member-selector']",
      popover: {
        title: "Family member",
        description: "Choose whose health story you are updating before logging anything.",
      },
    },
    {
      element: "[data-tour='daily-log']",
      popover: {
        title: "Daily log",
        description: "Start with symptoms and everyday changes. Small entries make doctor visits clearer.",
      },
    },
    {
      element: "[data-tour='medicines']",
      popover: {
        title: "Medicines",
        description: "Keep prescription medicines and demo educational details organized in one place.",
      },
    },
    {
      element: "[data-tour='reports-labs']",
      popover: {
        title: "Reports and labs",
        description: "Add reports, scans, and values so the health record has useful context.",
      },
    },
    {
      element: "[data-tour='ai-council-card']",
      popover: {
        title: "AI Health Council",
        description: "The mock Council organizes context and suggests doctor type only. No diagnosis or prescription.",
      },
    },
    {
      element: "[data-tour='floating-companion']",
      popover: {
        title: "Health Companion",
        description: "Meet your Health Companion — ask it anything, anytime. It helps organize, then you confirm what to save.",
      },
    },
  ].filter((step) => document.querySelector(step.element));

  if (steps.length === 0) {
    localStorage.setItem(TOUR_KEY, "true");
    return;
  }

  const tour = driver({
    showProgress: true,
    allowClose: true,
    overlayOpacity: 0.45,
    popoverClass: "hah-driver-popover",
    steps,
    onDestroyed: () => {
      localStorage.setItem(TOUR_KEY, "true");
    },
  });
  tour.drive();
}

export function resetWelcomeJourney() {
  localStorage.removeItem(WELCOME_KEY);
  localStorage.removeItem(TOUR_KEY);
}

export default function WelcomeJourney() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || pathname !== "/dashboard") return;
    setVisible(localStorage.getItem(WELCOME_KEY) !== "true");
  }, [mounted, pathname]);

  useEffect(() => {
    function replay() {
      if (pathname === "/dashboard") {
        setIndex(0);
        setVisible(true);
      }
    }
    window.addEventListener("hah:replay-welcome", replay);
    return () => window.removeEventListener("hah:replay-welcome", replay);
  }, [pathname]);

  if (!mounted || !visible || pathname !== "/dashboard") return null;

  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  function showTour() {
    localStorage.setItem(WELCOME_KEY, "true");
    setVisible(false);
    window.setTimeout(startDashboardTour, 350);
  }

  function skip() {
    localStorage.setItem(WELCOME_KEY, "true");
    localStorage.setItem(TOUR_KEY, "true");
    setVisible(false);
  }

  return (
    <div className="no-print fixed inset-0 z-[95] flex min-h-dvh items-center justify-center bg-white/80 p-4 backdrop-blur-2xl">
      <div className="relative flex min-h-[min(720px,92dvh)] w-full max-w-4xl flex-col justify-between overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-white via-calm-50 to-sand-50 p-6 shadow-[0_30px_90px_rgba(47,93,124,0.18)] md:p-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-calm-500 via-leaf to-saffron" />
        <div className="space-y-10">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-calm-800">HealthAgent Hub India</div>
            <div className="flex gap-2" aria-label="Welcome progress">
              {SLIDES.map((s, i) => (
                <span
                  key={s.title}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-8 bg-calm-700" : "w-2 bg-calm-200"}`}
                />
              ))}
            </div>
          </div>

          <div className="transition duration-300 ease-out">
            <p className="text-sm font-semibold uppercase text-calm-600">
              Welcome
            </p>
            <h2 className="mt-4 max-w-3xl text-4xl font-semibold text-calm-900 md:text-6xl">
              {slide.title}
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 md:text-xl md:leading-9">
              {slide.body}
            </p>
            {slide.disclaimer && (
              <p className="mt-6 max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium leading-6 text-amber-900">
                {slide.disclaimer}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" className="btn-secondary" onClick={skip}>
            Skip for now
          </button>
          <div className="flex gap-2">
            {index > 0 && (
              <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i - 1)}>
                Back
              </button>
            )}
            {last ? (
              <button type="button" className="btn-primary" onClick={showTour}>
                Show me around
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={() => setIndex((i) => i + 1)}>
                Continue
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
