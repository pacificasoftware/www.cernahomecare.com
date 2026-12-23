import { NextResponse } from "next/server";
import { verifyCernaLead } from "@/lib/turnstile";

export const runtime = "nodejs";

const careOptions = new Set(["Myself", "Parent", "Friend", "Family Member", "Other"]);

function clean(value: unknown): string {
    return typeof value === "string" ? value.trim() : "";
}

function fail(message: string, status: number) {
    return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
    let body: Record<string, unknown>;

    try {
        const parsed: unknown = await request.json();
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return fail("Invalid request.", 400);
        }
        body = parsed as Record<string, unknown>;
    } catch {
        return fail("Invalid request.", 400);
    }

    const name = clean(body.name);
    const phone = clean(body.phone);
    const email = clean(body.email);
    const inquiryType = clean(body.inquiryType);
    const careFor = clean(body.careFor);

    // Corporate submissions omit the slug; localized submissions supply it.
    // The Cerna API resolves and validates the active office using this slug.
    // Do not accept a browser-supplied recipient email or location ID.
    const locationSlug = body.locationSlug === undefined
        ? "orange-county"
        : clean(body.locationSlug).toLowerCase();

    if (
        locationSlug.length > 120 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(locationSlug)
    ) {
        return fail("Please select a valid Cerna Homecare location.", 400);
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (
        !name ||
        name.length > 120 ||
        /[\u0000-\u001f\u007f]/.test(name) ||
        phone.length > 30 ||
        !/^[+\d().\s-]+$/.test(phone) ||
        !/^(?:1)?\d{10}$/.test(phoneDigits) ||
        !["services", "jobs"].includes(inquiryType)
    ) {
        return fail("Please enter a valid name, phone number and inquiry type.", 400);
    }

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return fail("Please enter a valid email address.", 400);
    }

    if (inquiryType === "services" && !careOptions.has(careFor)) {
        return fail("Please select who the care is for.", 400);
    }

    // Mandatory for every request to this endpoint, even if the browser is bypassed.
    const verification = await verifyCernaLead(body.turnstileToken, body.company);
    if (!verification.ok) {
        return fail(verification.message, verification.status);
    }

    const apiKey = process.env.CERNA_API_KEY;
    const apiBase = (
        process.env.CERNA_API_URL ||
        process.env.CERNA_API_BASE_URL ||
        "https://api.cernahomecare.com"
    ).replace(/\/$/, "");

    if (!apiKey) {
        console.error("Cerna contact lead API key is missing.");
        return fail("Online submissions are temporarily unavailable. Please call us directly.", 503);
    }

    const [firstName, ...otherNames] = name.split(/\s+/);
    const isJob = inquiryType === "jobs";

    // Reuse the Cerna Comms email and location routing endpoint.
    // The Source flag must be set by this trusted server, not accepted from
    // the browser. A valid visitor email is required for this lead form.
    const payload = {
        source: "contact-lead",
        firstName,
        lastName: otherNames.join(" "),
        email,
        phone,
        zipCode: "Not provided",
        subject: isJob ? "Cerna Homecare Job Inquiry" : "Cerna Homecare Request for Information",
        message: isJob
            ? "Visitor is requesting information about employment."
            : `Visitor is requesting information about home care services. Care for: ${careFor}.`,
        purpose: inquiryType,
        locationId: null,
        locationSlug,
    };

    try {
        const backendUrl = new URL(`${apiBase}/api/Comms/SendCernaHomeCareEmail`);
        if (backendUrl.protocol !== "https:") {
            throw new Error("The Cerna API must use HTTPS.");
        }

        const response = await fetch(backendUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-API-KEY": apiKey,
            },
            body: JSON.stringify(payload),
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(30000),
        });

        let result: { success?: boolean } | null = null;
        try {
            result = await response.json();
        } catch {
            // Treat an unexpected response as an unconfirmed submission.
        }

        if (!response.ok || result?.success !== true) {
            console.error("Cerna contact lead submission was not confirmed.", { status: response.status });
            return fail("We could not confirm your request. Please try again later or call us directly.", 502);
        }

        return NextResponse.json({
            success: true,
            message: "Your request was received.",
        });
    } catch {
        console.error("Cerna contact lead backend request failed.");
        return fail("We could not confirm your request. Please try again later or call us directly.", 502);
    }
}
