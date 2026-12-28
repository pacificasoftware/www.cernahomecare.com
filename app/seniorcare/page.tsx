"use client";

/**
 * Cerna Homecare - conversion-focused Google Ads / Meta landing page.
 *
 * Drop-in replacement for app/seniorcare/page.tsx.
 * Localized pages use app/[locationSlug]/seniorcare/SeniorCareLandingClient.tsx.
 *
 * The Las Vegas configuration is populated. The corporate route uses the
 * existing toll-free number. For other locations, add verified local details
 * to LOCATIONS (or use the site's existing location resolver).
 *
 * Asset: public/assets/lady_caretaker.png
 * Existing dependencies: Next.js App Router, Tailwind CSS,
 * /api/sendemail, and @/lib/google-ads.
 */

import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useParams } from "next/navigation";
import { trackConsultationConversion } from "@/lib/google-ads";
import { getSeniorCareHero } from "@/lib/seniorcare-hero";

type Testimonial = {
    quote: string;
    attribution: string;
};

type LocationConfig = {
    name: string;
    phone: string;
    phoneLink: string;
    areas?: string[];
    address?: string;
    locationId?: number;
    testimonials?: Testimonial[];
};

const CORPORATE: LocationConfig = {
    name: "Cerna Homecare",
    phone: "(877) 577-6782",
    phoneLink: "tel:+18775776782",
};

const LOCATIONS: Record<string, LocationConfig> = {
    "las-vegas": {
        name: "Las Vegas",
        phone: "(702) 673-1900",
        phoneLink: "tel:+17026731900",
        areas: [
            "Las Vegas",
            "Henderson",
            "Summerlin",
            "Spring Valley",
            "Enterprise",
            "Paradise",
        ],
        address: "8180 Rafael Rivera Way #305, Las Vegas, NV 89113",
        // Populate only with genuine, approved local client reviews.
        testimonials: [],
    },
};

const DEFAULT_HERO_IMAGE = "/seniorcare/locations/orange-county.webp";
const PRIVACY_URL = "/privacy-policy";

// The existing /api/sendemail route requires a valid email address.
// Set this to false ONLY after both the Next.js route and the .NET
// SendCernaHomeCareEmail endpoint support phone-only inquiries.
const REQUIRE_EMAIL: boolean = true;

const CARE_FOR_OPTIONS = [
    "Myself",
    "Parent",
    "Spouse or partner",
    "Family member",
    "Friend",
    "Other / not sure",
];

const SERVICES = [
    {
        name: "Personal Care",
        description:
            "Respectful help with bathing, dressing, grooming and everyday routines.",
        icon: "heart",
    },
    {
        name: "Memory & Dementia Care",
        description:
            "Individualized support for people living with memory loss and their families.",
        icon: "brain",
    },
    {
        name: "Companion Care",
        description:
            "Friendly conversation, meal support, errands and help staying engaged.",
        icon: "people",
    },
    {
        name: "Post-Hospital Care",
        description:
            "Practical support with daily activities during the transition back home.",
        icon: "home",
    },
    {
        name: "Respite Care",
        description:
            "Flexible support for family caregivers who need time to rest or attend to other responsibilities.",
        icon: "clock",
    },
    {
        name: "Extended & 24-Hour Care",
        description:
            "Discuss longer shifts, overnight support and care availability with our team.",
        icon: "shield",
    },
] as const;

type IconName =
    | "phone"
    | "check"
    | "heart"
    | "brain"
    | "people"
    | "home"
    | "clock"
    | "shield"
    | "pin"
    | "arrow";

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
    const paths: Record<IconName, ReactNode> = {
        phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 2.1L7.7 9.9a16 16 0 0 0 6.4 6.4l1.3-1.3a2 2 0 0 1 2.1-.6l2.8.5a2 2 0 0 1 1.7 2Z" />,
        check: <path d="m5 12 4 4L19 6" />,
        heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />,
        brain: <><path d="M12 4.5A4 4 0 0 0 5 7a4 4 0 0 0-3 4 4 4 0 0 0 2 3.5A4.5 4.5 0 0 0 12 19.5Z" /><path d="M12 4.5A4 4 0 0 1 19 7a4 4 0 0 1 3 4 4 4 0 0 1-2 3.5 4.5 4.5 0 0 1-8 5M7 9c2 0 3 1 3 3m7-3c-2 0-3 1-3 3" /></>,
        people: <><circle cx="9" cy="7" r="3" /><path d="M3 21v-3a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v3" /></>,
        home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M9 21v-7h6v7" /></>,
        clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
        shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
        pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
        arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    };

    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            {paths[name]}
        </svg>
    );
}

function clean(value: unknown): string {
    return String(value ?? "").trim();
}

function formatPhone(value: string): string {
    let digits = value.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
    digits = digits.slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

// Do not put names, email addresses, phone numbers or care details in analytics.
function pushEvent(event: string, locationSlug: string | null, extra: Record<string, string> = {}) {
    if (typeof window === "undefined") return;
    const win = window as Window & { dataLayer?: Record<string, unknown>[] };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
        event,
        location_slug: locationSlug || "corporate",
        landing_page: "seniorcare",
        ...extra,
    });
}

function trackCall(locationSlug: string | null, placement: string) {
    pushEvent("cerna_seniorcare_call_click", locationSlug, { placement });
}

type SendEmailResponse = {
    success?: boolean;
    message?: string;
};

const INPUT_CLASS =
    "w-full min-h-12 rounded-lg border border-[#C8D7E2] bg-white px-3.5 py-2.5 text-base text-[#203A55] placeholder:text-[#788B9B] outline-none transition focus:border-[#245A85] focus:ring-2 focus:ring-[#245A85]/20";
const CTA_CLASS =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#245A85] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#19486F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245A85]";

function LeadForm({
    location,
    locationSlug,
    isLocal,
}: {
    location: LocationConfig;
    locationSlug: string | null;
    isLocal: boolean;
}) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const submittingRef = useRef(false);
    const startedRef = useRef(false);
    const submittedRef = useRef(false);

    function trackFormStart() {
        if (startedRef.current) return;
        startedRef.current = true;
        pushEvent("cerna_seniorcare_form_start", locationSlug);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submittingRef.current || submittedRef.current) return;

        const form = event.currentTarget;
        const data = new FormData(form);
        const fullName = clean(data.get("name"));
        const phone = clean(data.get("phone"));
        const email = clean(data.get("email"));
        const careFor = clean(data.get("careFor"));
        const company = clean(data.get("company"));

        setErrorMessage("");

        if (!fullName || !phone || !careFor || (REQUIRE_EMAIL && !email)) {
            setErrorMessage("Please complete all required fields.");
            return;
        }

        if (phone.replace(/\D/g, "").length !== 10) {
            setErrorMessage("Please enter a valid 10-digit phone number.");
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setErrorMessage("Please enter a valid email address.");
            return;
        }

        if (!CARE_FOR_OPTIONS.includes(careFor)) {
            setErrorMessage("Please select who needs care.");
            return;
        }

        const [firstName, ...lastNames] = fullName.split(/\s+/);
        const lastName = lastNames.join(" ") || "N/A";

        // Matches the current Cerna /api/sendemail contract.
        // Keep the campaign service-only; job inquiries belong on Careers.
        const payload = {
            purpose: "services",
            inquiryType: "services",
            name: fullName,
            firstName,
            lastName,
            phone,
            email,
            zipCode: "",
            subject: `Senior Care Consultation - ${location.name}`,
            message: [
                "New inquiry from the senior care advertising landing page.",
                `Care for: ${careFor}`,
                `Location: ${location.name}`,
                `Location slug: ${locationSlug || "corporate"}`,
                "The visitor requests a home care consultation.",
            ].join("\n"),
            company, // Existing server-side honeypot.
            locationId: location.locationId ?? null,
            locationSlug,
        };

        submittingRef.current = true;
        setIsSubmitting(true);

        try {
            const response = await fetch("/api/sendemail", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(payload),
            });
            const result = (await response.json().catch(() => null)) as SendEmailResponse | null;

            // Your current API route returns { success: true } after success.
            // Never count an HTTP error, failed response or malformed response.
            if (!response.ok || result?.success !== true) {
                setErrorMessage(
                    response.status === 400
                        ? "Please check your details and try again, or call our team directly."
                        : "We could not confirm your request. Please try again or call our team directly."
                );
                return;
            }

            submittedRef.current = true;
            setSubmitted(true);

            // Use the existing Google Ads helper. Configure GTM to use the
            // custom success event for GA4/Meta Lead, not a second Ads conversion
            // for the same submission. No personal information is included.
            try {
                trackConsultationConversion();
            } catch (trackingError) {
                console.warn("Google Ads consultation tracking failed:", trackingError);
            }
            try {
                pushEvent("cerna_seniorcare_lead_success", locationSlug);
            } catch (trackingError) {
                console.warn("Senior care lead tracking failed:", trackingError);
            }
        } catch {
            setErrorMessage(
                "We could not confirm your request. Please try again or call our team directly."
            );
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    }

    return (
        <div
            id="request-consultation"
            className="scroll-mt-6 rounded-3xl border border-[#D6E3EC] bg-white p-5 shadow-[0_20px_60px_rgba(31,74,112,0.10)] sm:p-7 lg:p-8"
        >
            <h2 className="text-2xl font-bold tracking-tight text-[#203A55] sm:text-[1.75rem]">
                Request a Free Consultation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#566B7F] sm:text-base">
                {isLocal
                    ? `Speak with our local ${location.name} care team.`
                    : "Speak with our care team about your needs."}{" "}
                No obligation.
            </p>

            {submitted ? (
                <div role="status" aria-live="polite" className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                    <Icon name="check" className="mb-3 h-8 w-8" />
                    <h3 className="text-xl font-bold">Thank you for reaching out.</h3>
                    <p className="mt-2 leading-relaxed">Your request has been received. A member of our care team will be in touch.</p>
                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="mt-5 space-y-3.5"
                >
                    <div>
                        <label htmlFor="seniorcare-name" className="mb-1 block text-sm font-semibold">Full name</label>
                        <input id="seniorcare-name" name="name" onFocus={trackFormStart} autoComplete="name" required maxLength={120} placeholder="Your full name" className={INPUT_CLASS} />
                    </div>
                    <div>
                        <label htmlFor="seniorcare-phone" className="mb-1 block text-sm font-semibold">Phone number</label>
                        <input
                            id="seniorcare-phone"
                            name="phone"
                            onFocus={trackFormStart}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            required
                            placeholder="(555) 123-4567"
                            className={INPUT_CLASS}
                            onChange={(event) => { event.target.value = formatPhone(event.target.value); }}
                        />
                    </div>
                    <div>
                        <label htmlFor="seniorcare-email" className="mb-1 block text-sm font-semibold">
                            Email{!REQUIRE_EMAIL && <span className="ml-1 font-normal text-[#61778A]">(optional)</span>}
                        </label>
                        <input
                            id="seniorcare-email"
                            name="email"
                            onFocus={trackFormStart}
                            type="email"
                            autoComplete="email"
                            required={REQUIRE_EMAIL}
                            maxLength={254}
                            placeholder="you@example.com"
                            className={INPUT_CLASS}
                        />
                    </div>
                    <div>
                        <label htmlFor="seniorcare-care-for" className="mb-1 block text-sm font-semibold">Who needs care?</label>
                        <select id="seniorcare-care-for" name="careFor" onFocus={trackFormStart} required defaultValue="" className={INPUT_CLASS}>
                            <option value="" disabled>Please select</option>
                            {CARE_FOR_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </div>

                    {/* Honeypot: retained for compatibility with /api/sendemail.
                        Keep server-side rate limiting / verified anti-bot controls. */}
                    <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                        <label htmlFor="seniorcare-company">Leave this field empty</label>
                        <input id="seniorcare-company" name="company" tabIndex={-1} autoComplete="off" />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        aria-busy={isSubmitting}
                        className={`${CTA_CLASS} w-full !min-h-14 !text-base shadow-[0_9px_24px_rgba(36,90,133,0.18)] disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                        {isSubmitting ? "Sending your request..." : "Request My Free Consultation"}
                        {!isSubmitting && <Icon name="arrow" />}
                    </button>

                    {errorMessage && (
                        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{errorMessage}</p>
                    )}

                    <p className="text-xs leading-relaxed text-[#61778A]">
                        By submitting, you agree that Cerna Homecare may contact you about this inquiry.{" "}
                        <a href={PRIVACY_URL} className="font-medium underline underline-offset-2">Privacy policy</a>.
                    </p>
                </form>
            )}

            <div className="mt-5 border-t border-[#E0E9EF] pt-4 text-center">
                <p className="text-sm text-[#61778A]">Prefer to speak with someone now?</p>
                <a
                    href={location.phoneLink}
                    onClick={() => trackCall(locationSlug, "form")}
                    className="mt-1 inline-flex items-center gap-2 text-lg font-bold text-[#245A85] hover:underline"
                >
                    <Icon name="phone" /> {location.phone}
                </a>
            </div>
        </div>
    );
}

export default function SeniorCareLandingPage() {
    const params = useParams<{ locationSlug?: string }>();
    const locationSlug = typeof params?.locationSlug === "string" ? params.locationSlug.toLowerCase() : null;
    const localConfig = locationSlug && Object.prototype.hasOwnProperty.call(LOCATIONS, locationSlug)
        ? LOCATIONS[locationSlug]
        : undefined;
    const location = localConfig ?? CORPORATE;
    const isLocal = Boolean(localConfig);
    const hero = getSeniorCareHero(locationSlug, isLocal ? location.name : null, DEFAULT_HERO_IMAGE);

    const faq = [
        {
            question: "How much does home care cost?",
            answer: "Costs depend on the hours, schedule and type of care needed. During your free consultation, we can talk through your needs and explain available options and pricing before you make a decision.",
        },
        {
            question: "How soon can care begin?",
            answer: "Availability depends on your location and care needs. Call us to discuss your situation and we will help you understand the next steps.",
        },
        {
            question: "Can insurance or benefits help pay for care?",
            answer: "Some long-term care insurance policies, veteran benefits and qualifying programs may help cover care. Eligibility and coverage vary, so our team can help you explore your options.",
        },
        {
            question: "What happens during a free consultation?",
            answer: "We listen to your needs, answer your questions and discuss which services, schedule and care options may be appropriate for your family. There is no obligation.",
        },
        {
            question: "Can I arrange care for a parent who lives alone?",
            answer: "Yes. You can contact us on behalf of a loved one. We can discuss their preferences, daily routines and support needs with you and help plan next steps.",
        },
    ];

    return (
        <>
            {/* Scope this to the landing route and leave its own header and
                footer visible. If SiteChrome uses nonsemantic wrappers, add
                data-site-header / data-site-footer to those wrappers. */}
            <style jsx global>{`
                body:has(#cerna-seniorcare-landing)
                    :is(header, nav, footer, [data-site-header], [data-site-footer], .site-header, .site-footer, .navbar):not(#cerna-seniorcare-landing *) {
                    display: none !important;
                }
                body:has(#cerna-seniorcare-landing) { margin: 0; }
            `}</style>

            <main id="cerna-seniorcare-landing" className="min-h-screen overflow-x-clip bg-[#F4F7FA] pb-[calc(80px+env(safe-area-inset-bottom))] font-sans text-[#203A55] md:pb-0">
                {/* Minimal branding and direct contact, no site navigation. */}
                <header className="border-b border-[#DCE6EE] bg-white">
                    <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-4 sm:px-8 lg:px-12">
                        <div>
                            <p className="text-base font-bold tracking-[0.06em] text-[#245A85] sm:text-lg">CERNA HOMECARE</p>
                            {isLocal && <p className="mt-0.5 text-xs font-medium text-[#61778A]">{location.name}</p>}
                        </div>
                        <a
                            href={location.phoneLink}
                            onClick={() => trackCall(locationSlug, "header")}
                            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#245A85] hover:underline sm:text-lg"
                        >
                            <Icon name="phone" className="h-4 w-4 sm:h-5 sm:w-5" />
                            {location.phone}
                        </a>
                    </div>
                </header>

                <section className="mx-auto grid max-w-[1240px] items-start gap-x-10 gap-y-6 px-4 pb-8 pt-7 sm:px-8 sm:pt-10 lg:grid-cols-[1.08fr_0.92fr] lg:px-12 lg:pb-12 lg:pt-12">
                    <div className="min-w-0 [container-type:inline-size] lg:col-start-1 lg:row-start-1">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#517BA1]">
                            {isLocal && location.areas?.length
                                ? `Serving ${location.areas.slice(0, 3).join(" · ")}`
                                : "Personalized care for your family"}
                        </p>
                        <h1 className="font-serif leading-[1.08] tracking-[-0.04em] text-[#203A55]">
                            <span className="block text-[clamp(1rem,5.4cqw,2.375rem)] sm:whitespace-nowrap">
                                Compassionate In-Home Senior Care
                            </span>
                            {isLocal && <span className="mt-1 block text-[clamp(1.9rem,7.2cqw,3rem)] leading-[1.08]">in {location.name}</span>}
                        </h1>
                        <p className="mt-4 max-w-[580px] text-base leading-relaxed text-[#566B7F] sm:text-lg">
                            Helping your loved ones remain safe, comfortable and independent in the comfort of their own home.
                        </p>
                        <ul className="mt-5 hidden gap-2.5 text-sm font-medium sm:grid text-[#344F63] sm:text-base">
                            {["Over 20 years of home care experience", "Personalized care plans", "Flexible care options and dedicated support"].map((item) => (
                                <li key={item} className="flex items-center gap-2.5">
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCEFE9] text-[#24785F]">
                                        <Icon name="check" className="h-3.5 w-3.5" />
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* On phones, the form precedes the hero photo. */}
                    <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                        <LeadForm key={locationSlug ?? "corporate"} location={location} locationSlug={locationSlug} isLocal={isLocal} />
                    </div>

                    <div className="relative min-w-0 overflow-hidden rounded-[28px_8px_28px_8px] bg-[#D8E8F1] lg:col-start-1 lg:row-start-2">
                        <img
                            src={hero.src}
                            alt={hero.alt}
                            onError={(event) => {
                                const image = event.currentTarget;
                                if (image.dataset.fallbackApplied === "true") return;
                                image.dataset.fallbackApplied = "true";
                                image.alt = "Caregiver sharing a warm moment with an older adult at home";
                                image.style.objectPosition = "center 42%";
                                image.src = DEFAULT_HERO_IMAGE;
                            }}
                            className="h-[220px] w-full object-cover sm:h-[270px] lg:h-[250px]"
                            style={{ objectPosition: hero.src === DEFAULT_HERO_IMAGE ? "center 42%" : "center 20%" }}
                            width={hero.src === DEFAULT_HERO_IMAGE ? 900 : 1200}
                            height={hero.src === DEFAULT_HERO_IMAGE ? 500 : 800}
                            fetchPriority="high"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#173C60]/85 to-transparent px-5 pb-4 pt-10 text-white">
                            <p className="font-serif text-lg italic sm:text-xl">Care that feels like family.</p>
                        </div>
                    </div>
                </section>

                <div className="border-y border-[#DCE6EE] bg-white">
                    <div className="mx-auto grid max-w-[1240px] grid-cols-1 divide-y divide-[#E0E9EF] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-12">
                        {[
                            { icon: "heart", text: "Free consultation" },
                            { icon: "shield", text: "Over 20 years of experience" },
                            { icon: "clock", text: "Flexible scheduling" },
                        ].map((item) => (
                            <div key={item.text} className="flex items-center justify-center gap-3 py-4 text-sm font-semibold text-[#245A85] sm:py-5">
                                <Icon name={item.icon as IconName} className="h-6 w-6" />
                                {item.text}
                            </div>
                        ))}
                    </div>
                </div>

                <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
                    <div className="max-w-[680px]">
                        <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Home care tailored to your family</h2>
                        <p className="mt-3 leading-relaxed text-[#566B7F]">Whether you need a few hours of help or more ongoing support, our team can help you find the right level of care.</p>
                    </div>
                    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {SERVICES.map((service) => (
                            <article key={service.name} className="rounded-2xl border border-[#DCE6EE] bg-white p-5 sm:p-6">
                                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F1F7] text-[#245A85]">
                                    <Icon name={service.icon} className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-bold">{service.name}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#566B7F]">{service.description}</p>
                            </article>
                        ))}
                    </div>
                    <p className="mt-4 text-sm text-[#61778A]">Services and availability may vary by location and individual care needs.</p>
                    <a href="#request-consultation" className={`${CTA_CLASS} mt-6`}>Discuss Your Care Needs <Icon name="arrow" /></a>
                </section>

                <section className="bg-white">
                    <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_0.85fr] lg:gap-12 lg:px-12">
                        <div>
                            <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">
                                {isLocal ? `Why ${location.name} families choose Cerna` : "Why families choose Cerna"}
                            </h2>
                            <p className="mt-3 max-w-[650px] leading-relaxed text-[#566B7F]">
                                Finding the right care can feel overwhelming. We take the time to listen and create a plan around your loved one’s needs, preferences and daily routine.
                            </p>
                            <div className="mt-6 space-y-5">
                                {[
                                    ["Experienced home care", "Over 20 years of assisting families with home care needs."],
                                    ["Personalized support", "Discuss your loved one’s routines, preferences and care goals with our team."],
                                    ["Help at every step", "We will explain available care options and help you plan the next step."],
                                ].map(([title, detail]) => (
                                    <div key={title} className="flex gap-3">
                                        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DCEFE9] text-[#24785F]"><Icon name="check" className="h-4 w-4" /></span>
                                        <div>
                                            <h3 className="font-semibold">{title}</h3>
                                            <p className="mt-1 text-sm leading-relaxed text-[#566B7F]">{detail}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="rounded-2xl bg-[#EAF2F7] p-6 sm:p-8">
                            <Icon name="pin" className="mb-4 h-7 w-7 text-[#245A85]" />
                            <h3 className="text-xl font-bold">
                                {isLocal ? `Your local ${location.name} team` : "Speak with our home care team"}
                            </h3>
                            {location.areas && <p className="mt-3 leading-relaxed text-[#566B7F]">Serving {location.areas.join(", ")}.</p>}
                            {location.address && <p className="mt-4 text-sm leading-relaxed text-[#566B7F]">{location.address}</p>}
                            <a href={location.phoneLink} onClick={() => trackCall(locationSlug, "local_team")} className="mt-5 inline-flex items-center gap-2 text-xl font-bold text-[#245A85] hover:underline">
                                <Icon name="phone" /> {location.phone}
                            </a>
                            <div className="mt-5"><a href="#request-consultation" className={CTA_CLASS}>Request Information</a></div>
                        </div>
                    </div>
                </section>

                {/* No invented ratings, testimonials or endorsements.
                    Add approved reviews to the corresponding LOCATIONS entry. */}
                {location.testimonials && location.testimonials.length > 0 && (
                    <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-8 lg:px-12">
                        <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">What families say about Cerna</h2>
                        <div className="mt-7 grid gap-4 sm:grid-cols-2">
                            {location.testimonials.map((review, index) => (
                                <figure key={index} className="rounded-2xl border border-[#DCE6EE] bg-white p-6">
                                    <blockquote className="leading-relaxed text-[#344F63]">“{review.quote}”</blockquote>
                                    <figcaption className="mt-4 text-sm font-semibold">{review.attribution}</figcaption>
                                </figure>
                            ))}
                        </div>
                    </section>
                )}

                <section className="mx-auto max-w-[900px] px-4 py-12 sm:px-8 sm:py-16">
                    <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Frequently asked questions</h2>
                    <div className="mt-7 space-y-3">
                        {faq.map((item) => (
                            <details key={item.question} className="group rounded-xl border border-[#DCE6EE] bg-white p-4 sm:p-5">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#203A55] [&::-webkit-details-marker]:hidden">
                                    {item.question}
                                    <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#245A85] group-open:rotate-45">+</span>
                                </summary>
                                <p className="mt-3 text-sm leading-relaxed text-[#566B7F] sm:text-base">{item.answer}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section className="bg-[#203A55] px-4 py-12 text-center text-white sm:px-8 sm:py-16">
                    <div className="mx-auto max-w-[720px]">
                        <h2 className="font-serif text-3xl leading-tight sm:text-4xl">Let’s find the right care for your loved one.</h2>
                        <p className="mt-3 text-base leading-relaxed text-[#D8E8F1]">Talk to our care team and get answers to your questions with a free, no-obligation consultation.</p>
                        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                            <a href="#request-consultation" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-[#245A85] hover:bg-[#EAF2F7]">Request My Free Consultation <Icon name="arrow" /></a>
                            <a href={location.phoneLink} onClick={() => trackCall(locationSlug, "final_cta")} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/60 px-6 py-3 font-semibold hover:bg-white/10"><Icon name="phone" /> {location.phone}</a>
                        </div>
                    </div>
                </section>

                <footer className="border-t border-[#DCE6EE] bg-white">
                    <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[#61778A] sm:px-8 lg:px-12">
                        <span>© {new Date().getFullYear()} Cerna Homecare</span>
                        <div className="flex flex-wrap gap-4">
                            <a href={PRIVACY_URL} className="hover:underline">Privacy policy</a>
                            <a href="/website-terms" className="hover:underline">Website terms</a>
                        </div>
                    </div>
                </footer>

                <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-[1fr_1.25fr] gap-2 border-t border-[#DCE6EE] bg-white px-3 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(31,74,112,0.09)] md:hidden">
                    <a href={location.phoneLink} onClick={() => trackCall(locationSlug, "mobile_sticky")} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#245A85] px-2 text-sm font-semibold text-[#245A85]"><Icon name="phone" className="h-4 w-4" /> Call Now</a>
                    <a href="#request-consultation" className={CTA_CLASS}>Request Information</a>
                </div>
            </main>
        </>
    );
}
