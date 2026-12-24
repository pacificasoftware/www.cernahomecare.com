import { notFound } from "next/navigation";
import SeniorCareLandingClient from "./SeniorCareLandingClient";
import type { SeniorCareLocation } from "./SeniorCareLandingClient";
import { getLocationBySlug, type LocationData } from "@/lib/locations";

type PageProps = {
    params: Promise<{ locationSlug: string }>;
};

// Use the local number first, not the corporate/toll-free number.
// Fall back only to another number supplied by this location's own record.
function resolveLocationPhone(location: LocationData): { phone: string; phoneLink: string } {
    const local = location.phones?.find(
        (item) => item.label?.trim().toLowerCase() === "local"
    );

    const candidates = [
        { number: location.phone, href: location.phoneHref },
        local,
        ...(location.phones ?? []),
        { number: location.tollFreePhone, href: location.tollFreePhoneHref },
    ];

    for (const candidate of candidates) {
        const number = candidate?.number?.trim() ?? "";
        const href = candidate?.href?.trim() ?? "";

        // Accept a telephone link only (never an arbitrary URL).
        if (/^tel:\+?[\d().\s-]+(?:;ext=\d+)?$/i.test(href)) {
            return { phone: number || href.slice(4), phoneLink: href };
        }

        const digits = number.replace(/[^\d+]/g, "");
        if (/^\+?\d{7,15}$/.test(digits)) {
            return { phone: number, phoneLink: `tel:${digits}` };
        }
    }

    // The form remains available if an office has no configured number.
    return { phone: "", phoneLink: "" };
}

function resolveCoverageAreas(location: LocationData): string[] {
    const areas: string[] = [];

    // The existing locations.ts supports both string[] and CoverageGroup[].
    for (const entry of location.coverageAreas ?? []) {
        if (typeof entry === "string") {
            if (entry.trim()) areas.push(entry.trim());
        } else if (entry && Array.isArray(entry.areas)) {
            for (const area of entry.areas) {
                if (typeof area === "string" && area.trim()) {
                    areas.push(area.trim());
                }
            }
        }
    }

    return Array.from(new Set(areas));
}

export default async function SeniorCareLandingPage({ params }: PageProps) {
    const { locationSlug } = await params;
    const location = await getLocationBySlug(locationSlug);

    if (!location) notFound();

    const phone = resolveLocationPhone(location);

    // Send only the serializable public fields needed by the landing page.
    // Both ID and slug are included in the lead, so /api/sendemail routes it
    // to the correct office.
    const landingLocation: SeniorCareLocation = {
        name: location.name?.trim() || location.city?.trim() || locationSlug,
        locationId: location.locationId,
        slug: location.slug?.trim() || locationSlug,
        phone: phone.phone,
        phoneLink: phone.phoneLink,
        areas: resolveCoverageAreas(location),
        address: [location.addressLine1, location.addressLine2]
            .filter(Boolean)
            .join(", "),
    };

    return <SeniorCareLandingClient location={landingLocation} />;
}
