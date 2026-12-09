"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  Phone,
  Plus,
  UserPlus,
  X,
} from "lucide-react";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called after a student is saved so the dashboard can refetch its data. */
  onStudentAdded: () => void;
}

/** Remembers the leader between visits so Step 1 is skipped. */
const LEADER_STORAGE_KEY = "activeLeader";

const EMPTY_FORM = {
  name: "",
  phone: "",
  class: "",
  degree: "",
  status: "100%" as "100%" | "50/50",
};

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0F766E] focus:bg-white focus:ring-2 focus:ring-[#0F766E]/30";

const LABEL_CLASS = "text-sm font-semibold text-slate-700";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function readStoredLeader(): string {
  try {
    return window.localStorage.getItem(LEADER_STORAGE_KEY)?.trim() ?? "";
  } catch {
    return "";
  }
}

function storeLeader(name: string) {
  try {
    window.localStorage.setItem(LEADER_STORAGE_KEY, name);
  } catch {
    /* private mode — the flow still works, it just forgets next time */
  }
}

function clearStoredLeader() {
  try {
    window.localStorage.removeItem(LEADER_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export default function AddStudentDrawer({
  isOpen,
  onClose,
  onStudentAdded,
}: DrawerProps) {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = Select Leader, 2 = Add Student
  const [leader, setLeader] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(EMPTY_FORM);
  /** Referred friends need a name only — no phone number. */
  const [referrals, setReferrals] = useState([{ name: "" }]);
  const [leaders, setLeaders] = useState<{ id: string; name: string }[]>([]);
  const [leadersLoading, setLeadersLoading] = useState(true);

  // Reset the form whenever the modal opens. A remembered leader skips Step 1.
  useEffect(() => {
    if (!isOpen) return;
    const remembered = readStoredLeader();
    setError("");
    setFormData(EMPTY_FORM);
    setReferrals([{ name: "" }]);
    setLeader(remembered);
    setStep(remembered ? 2 : 1);
  }, [isOpen]);

  // Leaders come from the database, so a newly added team member shows up here
  // without a code change.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/leaders", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.success && Array.isArray(data.data)) {
          setLeaders(data.data);
        }
      } catch (error) {
        if (!cancelled) console.error("Failed to load leaders", error);
      } finally {
        if (!cancelled) setLeadersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // A remembered leader may have been renamed or deleted since last time.
  // Fall back to Step 1 instead of saving under a name that no longer exists.
  useEffect(() => {
    if (!isOpen || leadersLoading || leaders.length === 0 || !leader) return;
    const stillExists = leaders.some((l) => l.name === leader);
    if (!stillExists) {
      clearStoredLeader();
      setLeader("");
      setStep(1);
    }
  }, [isOpen, leadersLoading, leaders, leader]);

  // Lock background scroll + close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const chooseLeader = (name: string) => {
    setLeader(name);
    storeLeader(name);
    setStep(2);
  };

  const changeLeader = () => {
    clearStoredLeader();
    setLeader("");
    setError("");
    setStep(1);
  };

  const updateReferral = (index: number, name: string) => {
    setReferrals((current) =>
      current.map((entry, i) => (i === index ? { name } : entry))
    );
  };

  const addReferral = () => {
    setReferrals((current) => [...current, { name: "" }]);
  };

  const removeReferral = (index: number) => {
    setReferrals((current) => current.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const cleanReferrals = referrals
      .map((entry) => ({ name: entry.name.trim() }))
      .filter((entry) => entry.name.length > 0);

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          addedByLeader: leader,
          referrals: cleanReferrals,
        }),
      });

      const data = await res.json();

      if (data.success) {
        // Keep the leader remembered: the next student is usually added by
        // the same person.
        setFormData(EMPTY_FORM);
        setReferrals([{ name: "" }]);
        setStep(2);
        onClose();
        onStudentAdded(); // Update the dashboard state immediately
        router.refresh(); // Also invalidate the App Router cache
      } else {
        setError(data.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error — could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-md animate-modal-in flex-col overflow-y-auto rounded-[26px] bg-white p-5 shadow-2xl thin-scrollbar md:max-h-[90vh] md:rounded-3xl md:p-8"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Add student"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[21px] font-bold tracking-[-0.02em] text-[#141428] md:text-2xl md:tracking-tight md:text-[#0F172A]">
              Add New Student
            </h2>
            <p className="mt-1 text-[12.5px] text-[#141428]/45 md:text-sm md:text-slate-500">
              Register a student for the Dec 13 event
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="-mr-1 -mt-1 shrink-0 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* STEP INDICATOR */}
        <div className="mt-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
          <span className={step === 1 ? "text-[#0F766E]" : "text-slate-300"}>
            1 · Leader
          </span>
          <span className="h-px flex-1 bg-slate-200" />
          <span className={step === 2 ? "text-[#0F766E]" : "text-slate-300"}>
            2 · Student
          </span>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-600">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1 — SELECT LEADER */}
        {step === 1 && (
          <div className="mt-5">
            <p className="text-[12.5px] leading-snug text-[#141428]/45 md:text-sm md:text-slate-500">
              Who is adding this student? Their name is stored with every record.
            </p>

            <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-2.5">
              {leadersLoading ? (
                <p className="col-span-full py-6 text-center text-sm text-slate-400">
                  Loading leaders…
                </p>
              ) : leaders.length === 0 ? (
                <p className="col-span-full py-6 text-center text-sm text-slate-500">
                  No leaders yet. Add one from the Team Leaders page.
                </p>
              ) : (
                leaders.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => chooseLeader(l.name)}
                    className="group flex items-center gap-2.5 rounded-[18px] border border-[#141428]/[0.07] bg-[#F6F5F2] p-2.5 text-left transition-all hover:-translate-y-px hover:border-[#0F766E] hover:bg-[#0F766E]/5 hover:shadow-sm md:rounded-2xl md:border-slate-200 md:bg-slate-50 md:p-3"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0F766E]/10 text-[11px] font-bold text-[#0F766E] md:h-9 md:w-9 md:text-xs">
                      {initials(l.name)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-[#141428] group-hover:text-[#0F766E] md:text-[13px] md:text-slate-700">
                      {l.name}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* STEP 2 — STUDENT DETAILS */}
        {step === 2 && (
          <form onSubmit={handleSave} className="mt-5">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
              <span className="flex min-w-0 items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-[#0F766E]" />
                <span className="truncate">
                  Adding as <strong className="font-semibold text-slate-900">{leader}</strong>
                </span>
              </span>
              <button
                type="button"
                onClick={changeLeader}
                className="shrink-0 text-xs font-semibold uppercase tracking-wide text-[#0F766E] hover:underline"
              >
                Change Leader
              </button>
            </div>

            <div className="mt-4">
              <label htmlFor="student-name" className={LABEL_CLASS}>
                Student name
              </label>
              <input
                id="student-name"
                required
                autoFocus
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={INPUT_CLASS}
                placeholder="e.g. Rahul Sharma"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="student-phone" className={LABEL_CLASS}>
                Phone number <span className="font-normal text-slate-400">(unique)</span>
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 mt-[3px] -translate-y-1/2 text-slate-400"
                />
                <input
                  id="student-phone"
                  required
                  type="tel"
                  inputMode="numeric"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`${INPUT_CLASS} pl-10`}
                  placeholder="e.g. 9876543210"
                />
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
                <Check size={12} /> The same number cannot be registered twice.
              </p>
            </div>

            <div className="mt-4 flex gap-3">
              <div className="flex-1">
                <label htmlFor="student-class" className={LABEL_CLASS}>
                  Class
                </label>
                <input
                  id="student-class"
                  required
                  placeholder="e.g. 2nd PUC"
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex-1">
                <label htmlFor="student-degree" className={LABEL_CLASS}>
                  Degree
                </label>
                <input
                  id="student-degree"
                  required
                  placeholder="e.g. B.Com"
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-4">
              <span className={LABEL_CLASS}>Attendance confirmation</span>
              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  aria-pressed={formData.status === "100%"}
                  onClick={() => setFormData({ ...formData, status: "100%" })}
                  className={`flex-1 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
                    formData.status === "100%"
                      ? "border-green-600 bg-green-600 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-green-500/60 hover:bg-green-50"
                  }`}
                >
                  100% Coming
                </button>
                <button
                  type="button"
                  aria-pressed={formData.status === "50/50"}
                  onClick={() => setFormData({ ...formData, status: "50/50" })}
                  className={`flex-1 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
                    formData.status === "50/50"
                      ? "border-orange-500 bg-orange-500 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-orange-400/60 hover:bg-orange-50"
                  }`}
                >
                  50/50 Chance
                </button>
              </div>
            </div>

            {/* REFERRED FRIENDS — names only, saved inside this student's record */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <span className={LABEL_CLASS}>Referred friends</span>
                <button
                  type="button"
                  onClick={addReferral}
                  className="flex items-center gap-1 rounded-full bg-[#0F766E]/10 px-2.5 py-1 text-[11.5px] font-semibold text-[#0F766E] transition hover:bg-[#0F766E]/15"
                >
                  <Plus size={13} /> Add
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#141428]/40 md:text-slate-400">
                Names only. No phone number needed.
              </p>
              <div className="mt-2 flex flex-col gap-2">
                {referrals.map((entry, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      value={entry.name}
                      onChange={(e) => updateReferral(index, e.target.value)}
                      aria-label={`Referred friend ${index + 1} name`}
                      className={`${INPUT_CLASS} mt-0 flex-1`}
                      placeholder="e.g. Amit"
                    />
                    {referrals.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeReferral(index)}
                        aria-label={`Remove referred friend ${index + 1}`}
                        className="shrink-0 rounded-xl bg-slate-100 p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* FOOTER */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={changeLeader}
                className="flex w-1/3 items-center justify-center gap-1 rounded-xl bg-slate-100 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                <ChevronLeft size={16} /> Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex w-2/3 items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#0d635c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    Save Student <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
