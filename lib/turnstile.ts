import "server-only";

type VerificationResult =
    | { ok: true }
    | { ok: false; status: 400 | 503; message: string };

type SiteverifyResponse = {
    success?: boolean;
    hostname?: string;
    action?: string;
    "error-codes"?: string[];
};

const rejected: VerificationResult = {
    ok: false,
    status: 400,
    message: "The security check could not be verified. Please try again.",
};

const unavailable: VerificationResult = {
    ok: false,
    status: 503,
    message: "Online submissions are temporarily unavailable. Please try again later or call us directly.",
};

/**
 * Call before creating a lead, sending email, or forwarding to Cerna API.
 * Never trust a client-supplied boolean such as captchaPassed.
 */
export async function verifyCernaLead(
    token: unknown,
    company: unknown
): Promise<VerificationResult> {
    if (company != null && (typeof company !== "string" || company.trim())) {
        return rejected;
    }

    if (typeof token !== "string" || !token.trim() || token.length > 2048) {
        return rejected;
    }

    const secret = process.env.TURNSTILE_SECRET_KEY;
    const allowedHosts = (process.env.TURNSTILE_ALLOWED_HOSTNAMES ?? "")
        .split(",")
        .map((hostname) => hostname.trim().toLowerCase())
        .filter(Boolean);

    if (!secret || allowedHosts.length === 0) {
        console.error("Turnstile server configuration is missing.");
        return unavailable;
    }

    try {
        const response = await fetch(
            "https://challenges.cloudflare.com/turnstile/v0/siteverify",
            {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ secret, response: token }),
                cache: "no-store",
                signal: AbortSignal.timeout(8000),
            }
        );

        if (!response.ok) return unavailable;
        const result: SiteverifyResponse = await response.json();

        if (!result.success) {
            if (result["error-codes"]?.some((code) =>
                ["invalid-input-secret", "missing-input-secret", "internal-error"].includes(code)
            )) {
                return unavailable;
            }
            return rejected;
        }

        if (
            typeof result.hostname !== "string" ||
            !allowedHosts.includes(result.hostname.toLowerCase()) ||
            result.action !== "cerna_lead"
        ) {
            return rejected;
        }

        return { ok: true };
    } catch {
        // Fail closed; do not send email if verification is unavailable.
        return unavailable;
    }
}
