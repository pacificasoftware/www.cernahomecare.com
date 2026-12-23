"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
    render: (
        container: HTMLElement,
        options: {
            sitekey: string;
            action: string;
            appearance: "interaction-only";
            theme: "auto";
            size: "flexible";
            callback: (token: string) => void;
            "expired-callback": () => void;
            "error-callback": () => void;
            "timeout-callback": () => void;
            "refresh-expired": "auto";
            retry: "auto";
            "response-field": false;
        }
    ) => string;
    remove: (widgetId: string) => void;
};

function getTurnstile(): TurnstileApi | undefined {
    return (window as Window & { turnstile?: TurnstileApi }).turnstile;
}

type Props = {
    onToken: (token: string) => void;
};

export default function TurnstileWidget({ onToken }: Props) {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    const containerRef = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState("");

    // The caller should pass a stable callback (e.g. a useState setter).
    useEffect(() => {
        if (!ready || !siteKey || !containerRef.current) return;
        const turnstile = getTurnstile();
        if (!turnstile) {
            setError("The security check could not load. Please reload or call us directly.");
            return;
        }

        let active = true;
        let widgetId: string;

        try {
            widgetId = turnstile.render(containerRef.current, {
                sitekey: siteKey,
                action: "cerna_lead",
                appearance: "interaction-only",
                theme: "auto",
                size: "flexible",
                "response-field": false,
                "refresh-expired": "auto",
                retry: "auto",
                callback: (token) => {
                    if (!active) return;
                    setError("");
                    onToken(token);
                },
                "expired-callback": () => {
                    if (!active) return;
                    onToken("");
                    setError("The security check expired and is refreshing.");
                },
                "error-callback": () => {
                    if (!active) return;
                    onToken("");
                    setError("The security check could not complete. Please try again or reload.");
                },
                "timeout-callback": () => {
                    if (!active) return;
                    onToken("");
                    setError("Please complete the security check to continue.");
                },
            });
        } catch {
            onToken("");
            setError("The security check could not load. Please reload or call us directly.");
            return;
        }

        return () => {
            active = false;
            turnstile.remove(widgetId);
        };
    }, [ready, siteKey, onToken]);

    if (!siteKey) {
        return (
            <p role="alert" className="text-sm text-red-700">
                Online submissions are temporarily unavailable. Please call us directly.
            </p>
        );
    }

    return (
        <div>
            <Script
                id="cerna-turnstile"
                src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                strategy="afterInteractive"
                onReady={() => setReady(true)}
                onError={() => {
                    onToken("");
                    setError("The security check could not load. Please reload or call us directly.");
                }}
            />
            <div ref={containerRef} />
            {error && <p role="status" className="mt-2 text-sm text-red-700">{error}</p>}
        </div>
    );
}
