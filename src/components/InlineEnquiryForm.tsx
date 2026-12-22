"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { ALL_BRANCHES, type BranchSlug } from "@/config/branches";
import { SITE_CONFIG } from "@/config/site";
import { GRADE_OPTIONS } from "@/lib/types";

interface EnquiryFormProps {
  /** If locked to a branch site, branch is displayed prominently and non-ambiguous */
  branchSlug: BranchSlug | "central";
  branchDisplayName: string;
  source: "website_modal" | "inline_form" | "central_form";
  allowBranchSelection?: boolean;
  onSuccess?: (message: string) => void;
}

export function EnquiryForm({
  branchSlug,
  branchDisplayName,
  source,
  allowBranchSelection = false,
  onSuccess,
}: EnquiryFormProps) {
  const uid = useId();
  const [selectedBranch, setSelectedBranch] = useState<BranchSlug | "central">(
    branchSlug
  );
  const [studentName, setStudentName] = useState("");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [grade, setGrade] = useState("");
  const [locality, setLocality] = useState("");
  const [message, setMessage] = useState("");
  // Honeypot field — bots fill this, humans never see it
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const activeDisplayName =
    allowBranchSelection && selectedBranch !== "central"
      ? `${SITE_CONFIG.schoolDisplayName} — ${
          ALL_BRANCHES.find((b) => b.slug === selectedBranch)?.branchName ?? ""
        }`
      : branchDisplayName;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!studentName.trim() || !parentName.trim() || !phone.trim() || !grade) {
      setError("Please fill in all required fields marked with *.");
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchSlug: allowBranchSelection ? selectedBranch : branchSlug,
          branchName: activeDisplayName,
          admissionYear: SITE_CONFIG.activeAdmissionYear,
          studentName,
          parentName,
          phone,
          email: email || undefined,
          grade,
          locality: locality || undefined,
          message: message || undefined,
          source,
          website, // honeypot
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Unable to submit enquiry. Please try again.");
        return;
      }

      const confirmMsg =
        data.message ??
        `Thank you, ${parentName}. Your AY ${SITE_CONFIG.activeAdmissionYear} enquiry for ${activeDisplayName} has been received.`;
      setConfirmation(confirmMsg);
      onSuccess?.(confirmMsg);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-teal-600/25 bg-teal-100/50 p-6 text-center"
      >
        <CheckCircle2
          className="mx-auto h-10 w-10 text-teal-700"
          aria-hidden="true"
        />
        <h3 className="mt-3 font-display text-lg font-bold text-navy-900">
          Enquiry Received — {activeDisplayName}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">{confirmation}</p>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setStudentName("");
            setParentName("");
            setPhone("");
            setEmail("");
            setGrade("");
            setLocality("");
            setMessage("");
          }}
          className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full border border-teal-600 px-5 text-sm font-semibold text-teal-700 transition hover:bg-teal-600 hover:text-white"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  const inputClass =
    "min-h-[48px] w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 text-base text-ink-900 placeholder:text-ink-600/70 transition focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";
  const labelClass = "mb-1.5 block text-sm font-medium text-navy-900";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Dynamic branch context pill */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gold-500/35 bg-gold-100/70 px-3.5 py-2 text-xs font-medium text-navy-900">
        <span className="inline-block h-2 w-2 rounded-full bg-teal-600" aria-hidden="true" />
        <span>
          Enquiring for: <strong>{activeDisplayName}</strong>
        </span>
        <span className="ml-auto rounded bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-gold-200 tabular-nums">
          AY {SITE_CONFIG.activeAdmissionYear}
        </span>
      </div>

      {/* Honeypot — hidden from real users and assistive tech */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-9999px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
      >
        <label htmlFor={`${uid}-website`}>Leave this field blank</label>
        <input
          id={`${uid}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {allowBranchSelection ? (
        <div>
          <label htmlFor={`${uid}-branch`} className={labelClass}>
            Preferred Campus <span className="text-red-700">*</span>
          </label>
          <div className="relative">
            <select
              id={`${uid}-branch`}
              name="branchSlug"
              required
              value={selectedBranch}
              onChange={(e) =>
                setSelectedBranch(e.target.value as BranchSlug | "central")
              }
              className={`${inputClass} ssr-select pr-10`}
            >
              <option value="central">Undecided — Help me choose a campus</option>
              {ALL_BRANCHES.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.schoolName} — {b.branchName}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-student`} className={labelClass}>
            Student Name <span className="text-red-700">*</span>
          </label>
          <input
            id={`${uid}-student`}
            name="studentName"
            type="text"
            required
            autoComplete="off"
            value={studentName}
            onChange={(e) => {
              setStudentName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Child's full name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-parent`} className={labelClass}>
            Parent / Guardian Name <span className="text-red-700">*</span>
          </label>
          <input
            id={`${uid}-parent`}
            name="parentName"
            type="text"
            required
            autoComplete="name"
            value={parentName}
            onChange={(e) => {
              setParentName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-phone`} className={labelClass}>
            Mobile Number (+91) <span className="text-red-700">*</span>
          </label>
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (error) setError(null);
            }}
            placeholder="10-digit mobile number"
            className={`${inputClass} tabular-nums`}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-grade`} className={labelClass}>
            Admission for Grade <span className="text-red-700">*</span>
          </label>
          <div className="relative">
            <select
              id={`${uid}-grade`}
              name="grade"
              required
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value);
                if (error) setError(null);
              }}
              className={`${inputClass} ssr-select pr-10`}
            >
              <option value="">Select grade</option>
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-email`} className={labelClass}>
            Email <span className="text-xs font-normal text-ink-600">(Optional)</span>
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="parent@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-locality`} className={labelClass}>
            Locality / Area <span className="text-xs font-normal text-ink-600">(Optional)</span>
          </label>
          <input
            id={`${uid}-locality`}
            name="locality"
            type="text"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="e.g., Jubilee Hills, Krishna Nagar"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className={labelClass}>
          Questions or Preferred Visit Time{" "}
          <span className="text-xs font-normal text-ink-600">(Optional)</span>
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Let us know if you'd like to schedule a campus visit..."
          className="w-full rounded-lg border border-[#b9c0ca] bg-surface px-3.5 py-2.5 text-base text-ink-900 placeholder:text-ink-600/70 transition focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      {error ? (
        <p
          role="alert"
          aria-live="assertive"
          className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting...
          </>
        ) : (
          `Submit Enquiry for ${
            allowBranchSelection && selectedBranch !== "central"
              ? ALL_BRANCHES.find((b) => b.slug === selectedBranch)?.shortName ??
                "Campus"
              : branchSlug === "central"
              ? "Admissions"
              : branchDisplayName.replace("Sri Sai Ram High School — ", "")
          }`
        )}
      </button>

      <p className="text-center text-xs text-ink-600">
        Protected with honeypot spam filtering and server-side rate limiting. No annoying CAPTCHA walls.
      </p>
    </form>
  );
}
