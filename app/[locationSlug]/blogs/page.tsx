
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { blogPosts } from "@/lib/blogPosts";
import { getLocationBySlug } from "@/lib/locations";

const POSTS_PER_PAGE = 6;

type PageProps = {
    params: Promise<{
        locationSlug: string;
    }>;
    searchParams?: Promise<{
        page?: string;
    }>;
};

function getPageNumber(value?: string) {
    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed < 1) {
        return 1;
    }

    return Math.floor(parsed);
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locationSlug } = await params;
    const location = await getLocationBySlug(locationSlug);

    if (!location) {
        return {
            title: "Blogs | Cerna Homecare",
        };
    }

    const areaName = location.name;

    return {
        title: `Senior Home Care Blogs in ${areaName} | Cerna Homecare`,
        description:
            `Read senior care tips, dementia care advice, ` +
            `family caregiver resources, and aging-in-place ` +
            `guidance from Cerna Homecare ${areaName}.`,
        alternates: {
            canonical: `https://www.cernahomecare.com/${locationSlug}/blogs`,
        },
        openGraph: {
            title: `Senior Care Resources in ${areaName} | Cerna Homecare`,
            description:
                `Explore helpful senior care information ` +
                `and resources for families in ${areaName}.`,
            url: `https://www.cernahomecare.com/${locationSlug}/blogs`,
            type: "website",
        },
    };
}

export default async function LocalBlogsPage({
    params,
    searchParams,
}: PageProps) {
    const { locationSlug } = await params;
    const query = (await searchParams) ?? {};

    const location = await getLocationBySlug(locationSlug);

    if (!location) {
        notFound();
    }

    const areaName = location.name;
    const locationBrandName = `Cerna Homecare ${areaName}`;

    const basePath = `/${locationSlug}`;
    const blogsPath = `${basePath}/blogs`;

    const primaryPhoneHref =
        location.phones?.[0]?.href ??
        location.phoneHref;

    const primaryPhoneNumber =
        location.phones?.[0]?.number ??
        location.phone;

    const totalPosts = blogPosts.length;
    const totalPages = Math.max(
        1,
        Math.ceil(totalPosts / POSTS_PER_PAGE)
    );

    const currentPage = Math.max(
        1,
        Math.min(getPageNumber(query.page), totalPages)
    );

    const startIndex =
        (currentPage - 1) * POSTS_PER_PAGE;

    const paginatedPosts = blogPosts.slice(
        startIndex,
        startIndex + POSTS_PER_PAGE
    );

    const pageHref = (page: number) =>
        page === 1
            ? blogsPath
            : `${blogsPath}?page=${page}`;

    return (
        <main className="bg-gradient-to-b from-slate-50 to-white">

            {/* HERO */}
            <section className="border-b border-slate-200 bg-[#d9f1f7]">
                <div className="mx-auto max-w-7xl px-6 py-8 text-center lg:px-8">

                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#DD8500]">
                        {locationBrandName}
                    </p>

                    <h1 className="mx-auto max-w-4xl text-3xl font-bold tracking-tight text-[#00456B] md:text-4xl">
                        Senior Home Care Tips & Resources
                        in {areaName}
                    </h1>

                    <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-700 md:text-base">
                        Explore helpful articles about senior
                        home care, dementia care, fall prevention,
                        caregiver support, and aging safely at home.

                        Our {areaName} team shares resources to
                        help local families make informed decisions
                        about caring for their loved ones.
                    </p>

                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <Link
                            href={`${basePath}/contact-us`}
                            className="rounded-full bg-[#DD8500] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#c67600]"
                        >
                            Speak With Our Local Team
                        </Link>

                        <a
                            href={primaryPhoneHref}
                            className="rounded-full bg-white px-6 py-2.5 text-xs font-bold text-[#00456B] ring-1 ring-slate-200 transition hover:text-[#DD8500]"
                        >
                            Call {primaryPhoneNumber}
                        </a>
                    </div>
                </div>
            </section>

            {/* BLOG LIST */}
            <section className="mx-auto max-w-7xl px-6 py-6 lg:px-8">

                <div className="mb-4">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DD8500]">
                        Caregiver Resources
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-[#00456B] md:text-3xl">
                        Helpful Articles for {areaName} Families
                    </h2>

                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                        Whether you are exploring home care for
                        the first time or supporting an aging parent,
                        these resources can help you understand
                        your options and plan for changing care needs.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    {paginatedPosts.map((post) => (
                        <article
                            key={post.slug}
                            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                        >

                            <Link
                                href={`/${locationSlug}/blogs/${post.slug}`}
                                className="block"
                            >
                                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                                    <Image
                                        src={
                                            post.image?.trim().startsWith("/")
                                                ? post.image.trim()
                                                : "/assets/blog/cerna-blog-placeholder.png"
                                        }
                                        alt={post.title}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className="object-cover transition duration-300 group-hover:scale-105"
                                    />
                                </div>
                            </Link>

                            <div className="p-5">
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#DD8500]">
                                    Senior Care Resources
                                </p>

                                <h3 className="text-base font-bold leading-6 text-[#00456B]">
                                    <Link
                                        href={`/${locationSlug}/blogs/${post.slug}`}
                                        className="transition hover:text-[#DD8500]"
                                    >
                                        {post.title}
                                    </Link>
                                </h3>

                                <p className="mt-3 text-xs leading-5 text-slate-600">
                                    Helpful guidance for families
                                    exploring senior care and
                                    aging-in-place options in {areaName}.
                                </p>

                                <Link
                                    href={`/${locationSlug}/blogs/${post.slug}`}
                                    className="mt-4 inline-flex text-xs font-bold text-[#DD8500] transition hover:text-[#00456B]"
                                >
                                    Read Article →
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>

                {/* PAGINATION */}
                {totalPages > 1 && (
                    <nav
                        aria-label="Blog pagination"
                        className="mt-12 flex flex-wrap items-center justify-center gap-2"
                    >
                        {currentPage > 1 && (
                            <Link
                                href={pageHref(currentPage - 1)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#00456B] hover:bg-slate-50"
                            >
                                Previous
                            </Link>
                        )}

                        {Array.from(
                            { length: totalPages },
                            (_, index) => index + 1
                        ).map((page) => (
                            <Link
                                key={page}
                                href={pageHref(page)}
                                aria-current={
                                    page === currentPage
                                        ? "page"
                                        : undefined
                                }
                                className={
                                    page === currentPage
                                        ? "rounded-lg bg-[#00456B] px-4 py-2 text-xs font-bold text-white"
                                        : "rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#00456B] hover:bg-slate-50"
                                }
                            >
                                {page}
                            </Link>
                        ))}

                        {currentPage < totalPages && (
                            <Link
                                href={pageHref(currentPage + 1)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#00456B] hover:bg-slate-50"
                            >
                                Next
                            </Link>
                        )}
                    </nav>
                )}
            </section>

            {/* LOCAL CARE SECTION */}
            <section className="bg-white px-6 py-14 lg:px-8">
                <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-2">

                    <div className="rounded-3xl bg-[#00456B] p-8 text-white">
                        <p className="text-xs font-bold uppercase tracking-widest text-[#F5B041]">
                            Local Home Care Support
                        </p>

                        <h2 className="mt-3 text-2xl font-bold">
                            Caring for a Loved One in {areaName}?
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-white/85">
                            Every family's care situation is different.
                            Whether your loved one needs companionship,
                            help with daily routines, or specialized
                            memory care, our local Cerna team can help
                            you explore appropriate options.
                        </p>

                        <Link
                            href={`${basePath}/services`}
                            className="mt-6 inline-flex rounded-full bg-[#DD8500] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#c67600]"
                        >
                            Explore Local Services
                        </Link>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
                        <p className="text-xs font-bold uppercase tracking-widest text-[#DD8500]">
                            We're Here to Help
                        </p>

                        <h2 className="mt-3 text-2xl font-bold text-[#00456B]">
                            Questions About Home Care?
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-slate-600">
                            Contact {locationBrandName} to discuss
                            your family's needs, available care
                            options, and the next steps toward
                            getting support at home.
                        </p>

                        <Link
                            href={`${basePath}/contact-us`}
                            className="mt-6 inline-flex rounded-full bg-[#00456B] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#003552]"
                        >
                            Contact Our Team
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
