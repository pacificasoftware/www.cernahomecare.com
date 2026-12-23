import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { locationServices } from "@/lib/locationServices"; 

import {
    Brain,
    BadgeCheck,
    ShieldCheck,
    HeartHandshake,
    Briefcase,
    Lightbulb,
    Activity,
    HeartPulse,
    ShowerHead,
    Sparkles,
    ShoppingCart,
    Dumbbell,
    Pill,
    Car,
    House,
    Stethoscope,
    Apple,
    CalendarDays,
} from "lucide-react";

const serviceIcons = {
    Brain,
    BadgeCheck,
    ShieldCheck,
    HeartHandshake,
    Briefcase,
    Lightbulb,
    Activity,
    HeartPulse,
    ShowerHead,
    Sparkles,
    ShoppingCart,
    Dumbbell,
    Pill,
    Car,
    House,
    Stethoscope,
    Apple,
    CalendarDays,
};

type Props = {
    params: Promise<{
        serviceSlug: string;
    }>;
};

export async function generateMetadata({ params }: Props) {
    const { serviceSlug } = await params;

    const service =
        locationServices[serviceSlug as keyof typeof locationServices];

    if (!service) {
        return {};
    }

    return {
        title: `${service.seoTitle} | Cerna Homecare`,
        description: `${service.shortDescription} Learn more about ${service.title.toLowerCase()} services from Cerna Homecare.`,
    };
}

export function generateStaticParams() {
    return Object.keys(locationServices).map((serviceSlug) => ({
        serviceSlug,
    }));
}

export default async function CorporateServicePage({ params }: Props) {
    const { serviceSlug } = await params;

    const service =
        locationServices[serviceSlug as keyof typeof locationServices];

    if (!service) {
        notFound();
    }

    return (
        <main className="bg-white">
            {/* HERO */}
            <section className="bg-[#d9f1f7] px-6 py-12 md:py-16">
                <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
                    <div>
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-[#DD8500]">
                            Cerna Homecare Services
                        </p>

                        <h1 className="text-4xl font-extrabold tracking-tight text-[#00456B] md:text-6xl">
                            {service.heroTitle}
                        </h1>

                        <p className="mt-6 text-lg leading-8 text-slate-700">
                            {service.intro}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link
                                href="/contact-us"
                                className="rounded-full bg-[#DD8500] px-6 py-3 font-bold text-white shadow-sm transition hover:bg-[#c67600]"
                            >
                                Request a Consultation
                            </Link>

                            <Link
                                href="/services"
                                className="rounded-full border border-[#00456B] px-6 py-3 font-bold text-[#00456B] transition hover:bg-[#00456B] hover:text-white"
                            >
                                View All Services
                            </Link>
                        </div>
                    </div>

                    <div className="relative h-[260px] overflow-hidden rounded-[36px] bg-white shadow-xl md:h-[360px]">
                        <Image
                            src={service.image}
                            alt={`${service.title} services from Cerna Homecare`}
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 560px"
                            className="object-cover"
                        />
                    </div>
                </div>
            </section>

            {/* SERVICE CONTENT */}
            <section className="px-6 py-16">
                <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_380px]">
                    <div>
                        <h2 className="text-3xl font-extrabold text-[#00456B] md:text-4xl">
                             {service.title}
                        </h2>
                        {/* COVERED CARE PROGRAM CARDS */}
                        {"coveredPrograms" in service && (
                            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                {service.coveredPrograms.map((program) => {
                                    const Icon =
                                        serviceIcons[
                                        program.icon as keyof typeof serviceIcons
                                        ];

                                    return (
                                        <div
                                            key={program.title}
                                            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf5f8]">
                                                <Icon
                                                    className="h-6 w-6 text-[#00456B]"
                                                    strokeWidth={1.8}
                                                />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-extrabold text-[#00456B]">
                                                    {program.title}
                                                </h3>

                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {program.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* SPECIALIZED CARE PROGRAM CARDS */}
                        {"specializedPrograms" in service && (
                            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                {service.specializedPrograms.map((program) => {
                                    const Icon =
                                        serviceIcons[
                                        program.icon as keyof typeof serviceIcons
                                        ];

                                    return (
                                        <div
                                            key={program.title}
                                            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf5f8]">
                                                <Icon
                                                    className="h-6 w-6 text-[#00456B]"
                                                    strokeWidth={1.8}
                                                />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-extrabold text-[#00456B]">
                                                    {program.title}
                                                </h3>

                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {program.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}


                        {/* MEMORY CARE PROGRAM CARDS */}
                        {"memoryPrograms" in service && (
                            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                {service.memoryPrograms.map((program) => {
                                    const Icon =
                                        serviceIcons[
                                        program.icon as keyof typeof serviceIcons
                                        ];

                                    const href =
                                        "href" in program &&
                                            typeof program.href === "string"
                                            ? program.href
                                            : undefined;

                                    const cardContent = (
                                        <>
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf5f8]">
                                                <Icon
                                                    className="h-6 w-6 text-[#00456B]"
                                                    strokeWidth={1.8}
                                                />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-extrabold text-[#00456B]">
                                                    {program.title}
                                                </h3>

                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {program.subtitle}
                                                </p>

                                                {href && (
                                                    <span className="mt-2 inline-block text-sm font-bold text-[#00456B] underline underline-offset-4">
                                                        Learn More →
                                                    </span>
                                                )}
                                            </div>
                                        </>
                                    );

                                    const cardClassName =
                                        "flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

                                    return href ? (
                                        <Link
                                            key={program.title}
                                            href={href}
                                            className={`${cardClassName} transition-all duration-200 hover:border-[#00456B] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00456B]`}
                                        >
                                            {cardContent}
                                        </Link>
                                    ) : (
                                        <div
                                            key={program.title}
                                            className={cardClassName}
                                        >
                                            {cardContent}
                                        </div>
                                    );
                                })}
                            </div>
                        )}


                        {/* COMPANION CARE PROGRAM CARDS */}
                        {"companionPrograms" in service && (
                            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                {service.companionPrograms.map((program) => {
                                    const Icon =
                                        serviceIcons[
                                        program.icon as keyof typeof serviceIcons
                                        ];

                                    return (
                                        <div
                                            key={program.title}
                                            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf5f8]">
                                                <Icon
                                                    className="h-6 w-6 text-[#00456B]"
                                                    strokeWidth={1.8}
                                                />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-extrabold text-[#00456B]">
                                                    {program.title}
                                                </h3>

                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {program.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* CARE MANAGEMENT PROGRAM CARDS */}
                        {"careManagementPrograms" in service && (
                            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                {service.careManagementPrograms.map((program) => {
                                    const Icon =
                                        serviceIcons[
                                        program.icon as keyof typeof serviceIcons
                                        ];

                                    return (
                                        <div
                                            key={program.title}
                                            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf5f8]">
                                                <Icon
                                                    className="h-6 w-6 text-[#00456B]"
                                                    strokeWidth={1.8}
                                                />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-extrabold text-[#00456B]">
                                                    {program.title}
                                                </h3>

                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {program.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* STANDARD SERVICE SECTIONS */}
                        <div className="mt-10 space-y-10">
                            {service.sections.map((section) => (
                                <div key={section.heading}>
                                    <h3 className="text-2xl font-extrabold text-[#00456B]">
                                        {section.heading}
                                    </h3>

                                    <p className="mt-3 text-lg leading-8 text-slate-700">
                                        {section.body}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/*<div className="mt-12 rounded-[28px] bg-slate-50 p-8 ring-1 ring-slate-200">*/}
                        {/*    <h3 className="text-2xl font-extrabold text-[#00456B]">*/}
                        {/*        Need help choosing the right type of care?*/}
                        {/*    </h3>*/}

                        {/*    <p className="mt-4 text-lg leading-8 text-slate-700">*/}
                        {/*        Contact Cerna Homecare to discuss your family&apos;s*/}
                        {/*        needs and learn whether{" "}*/}
                        {/*        {service.title.toLowerCase()} is the right fit.*/}
                        {/*    </p>*/}

                        {/*    <Link*/}
                        {/*        href="/contact-us"*/}
                        {/*        className="mt-6 inline-flex rounded-full bg-[#DD8500] px-6 py-3 font-bold text-white"*/}
                        {/*    >*/}
                        {/*        Contact Cerna Homecare*/}
                        {/*    </Link>*/}
                        {/*</div>*/}
                    </div>

                    {/* SIDEBAR */}
                    <aside className="h-fit rounded-[32px] bg-white p-8 shadow-xl ring-1 ring-slate-200">
                        <h2 className="text-2xl font-extrabold text-[#00456B]">
                            Find your local Cerna team
                        </h2>

                        <p className="mt-3 leading-7 text-slate-600">
                            Browse our locations to find care services and contact
                            information for the Cerna Homecare office serving your
                            area.
                        </p>

                        <Link
                            href="/locations"
                            className="mt-6 inline-flex rounded-full bg-[#00456B] px-6 py-3 font-bold text-white transition hover:bg-[#003653]"
                        >
                            View Locations
                        </Link>
                    </aside>
                </div>
            </section>

            {/* MORE SERVICES */}
            <section className="bg-slate-50 px-6 py-16">
                <div className="mx-auto max-w-7xl">
                    <h2 className="text-center text-3xl font-extrabold text-[#00456B]">
                        More Homecare Services
                    </h2>

                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(locationServices)
                            .filter(([slug]) => slug !== serviceSlug)
                            .map(([slug, item]) => (
                                <Link
                                    key={slug}
                                    href={`/services/${slug}`}
                                    className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <h3 className="text-xl font-extrabold text-[#00456B]">
                                        {item.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-6 text-slate-600">
                                        {item.shortDescription}
                                    </p>
                                </Link>
                            ))}
                    </div>
                </div>
            </section>
        </main>
    );
}