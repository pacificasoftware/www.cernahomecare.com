"use client";

import { useState, type FormEvent } from "react";
import TurnstileWidget from "@/components/TurnstileWidget";

const fieldClass =
    "w-full min-w-0 border border-slate-300 px-4 py-3 text-lg text-slate-700 outline-none focus:border-[#00456B]";

const careOptions = ["Myself", "Parent", "Friend", "Family Member", "Other"] as const;

function clean(value: FormDataEntryValue | null) {
    return typeof value === "string" ? value.trim() : "";
}

export default function ContactForm() {
    const [inquiryType, setInquiryType] = useState("");
    const [turnstileToken, setTurnstileToken] = useState("");
    const [challengeVersion, setChallengeVersion] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (isSubmitting) return;

        const form = e.currentTarget;
        const formData = new FormData(form);
        const name = clean(formData.get("name"));
        const phone = clean(formData.get("phone"));
        const email = clean(formData.get("email"));
        const selectedPurpose = clean(formData.get("purpose"));
        const careFor = selectedPurpose === "services"
            ? clean(formData.get("careFor"))
            : "";
        const company = clean(formData.get("company"));
        const phoneDigits = phone.replace(/\D/g, "");

        function showError(message: string) {
            setIsError(true);
            setStatusMessage(message);
        }

        if (!name || !phone || !email || !["services", "jobs"].includes(selectedPurpose)) {
            showError("Please complete all required fields.");
            return;
        }

        if (!/^(?:1)?\d{10}$/.test(phoneDigits)) {
            showError("Please enter a valid phone number.");
            return;
        }

        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showError("Please enter a valid email address.");
            return;
        }

        if (selectedPurpose === "services" &&
            !careOptions.some((option) => option === careFor)) {
            showError("Please select who the care is for.");
            return;
        }

        if (!turnstileToken || company) {
            showError("Please complete the security check before submitting.");
            return;
        }

        // The protected server route validates the fields, verifies Turnstile,
        // and builds the Cerna API payload with the appropriate routing.
        const payload = {
            name,
            phone,
            email,
            inquiryType: selectedPurpose,
            careFor,
            company,
            turnstileToken,
        };

        setIsSubmitting(true);
        setIsError(false);
        setStatusMessage("");

        try {
            const response = await fetch("/api/contact-lead", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            let result: { message?: unknown } | null = null;
            try {
                result = await response.json();
            } catch {
                // A non-JSON response is handled with a generic message.
            }

            if (!response.ok) {
                showError(
                    typeof result?.message === "string"
                        ? result.message
                        : "We could not send your request. Please try again or call us directly."
                );
                return;
            }

            setIsError(false);
            setStatusMessage(
                "Thank you for contacting Cerna Homecare. A member of our team will be in touch shortly."
            );
            form.reset();
            setInquiryType("");
        } catch {
            showError("We could not send your request. Please try again or call us directly.");
        } finally {
            // Turnstile tokens can only be used once. Get a fresh challenge
            // even if the email/lead submission failed or timed out.
            setTurnstileToken("");
            setChallengeVersion((previous) => previous + 1);
            setIsSubmitting(false);
        }
    }

    return (
        <form className="contact-form-mobile grid min-w-0 gap-5" onSubmit={handleSubmit}>
            <div>
                <label htmlFor="contact-name" className="mb-2 block font-semibold text-[#00456B]">
                    Name
                </label>
                <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    maxLength={120}
                    required
                    className={fieldClass}
                />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
                <div>
                    <label htmlFor="contact-phone" className="mb-2 block font-semibold text-[#00456B]">
                        Phone
                    </label>
                    <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Phone Number"
                        maxLength={30}
                        required
                        className={fieldClass}
                    />
                </div>
                <div>
                    <label htmlFor="contact-email" className="mb-2 block font-semibold text-[#00456B]">
                        Email
                    </label>
                    <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="Email Address"
                        maxLength={254}
                        required
                        className={fieldClass}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="contact-purpose" className="mb-2 block font-semibold text-[#00456B]">
                    How can we help?
                </label>
                <select
                    id="contact-purpose"
                    name="purpose"
                    required
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className={fieldClass}
                >
                    <option value="" disabled>Please Select</option>
                    <option value="jobs">Jobs</option>
                    <option value="services">Services</option>
                </select>
            </div>

            {inquiryType === "services" && (
                <div>
                    <label htmlFor="contact-care-for" className="mb-2 block font-semibold text-[#00456B]">
                        Who is the care for?
                    </label>
                    <select
                        id="contact-care-for"
                        name="careFor"
                        required
                        defaultValue=""
                        className={fieldClass}
                    >
                        <option value="" disabled>Please Select</option>
                        {careOptions.map((option) => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Honeypot: keep out of the visible and keyboard-accessible form. */}
            <input
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                hidden
            />

            <TurnstileWidget
                key={challengeVersion}
                onToken={setTurnstileToken}
            />

            <div className="pt-2 text-center">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center bg-[#DD8500] px-10 py-4 text-xl font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? "SENDING..." : "REQUEST INFORMATION"}
                </button>
            </div>

            {statusMessage && (
                <p
                    role={isError ? "alert" : "status"}
                    className={`text-center text-lg ${isError ? "text-red-700" : "text-green-700"}`}
                >
                    {statusMessage}
                </p>
            )}
        </form>
    );
}
