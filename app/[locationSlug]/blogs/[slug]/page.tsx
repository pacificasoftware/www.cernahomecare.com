
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { blogPosts } from "@/lib/blogPosts";
import { getLocationBySlug } from "@/lib/locations";

type PageProps = {
    params: Promise<{
        locationSlug: string;
        slug: string;
    }>;
};

const SITE_URL = "https://www.cernahomecare.com";

function getPost(slug: string) {
    return blogPosts.find((item) => item.slug === slug);
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locationSlug, slug } = await params;

    const location = await getLocationBySlug(locationSlug);
    const post = getPost(slug);

    if (!location || !post) {
        return {
            title: "Blog Post Not Found | Cerna Homecare",
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    const areaName = location.name;

    const title = `${post.seoTitle || post.title} | ${areaName}`;
    const description =
        `${post.seoDescription || post.excerpt} ` +
        `Learn about senior home care support for families in ${areaName}.`;

    const canonical =
        `${SITE_URL}/${locationSlug}/blogs/${slug}`;

    const imageSrc =
        post.image?.trim().startsWith("/")
            ? post.image.trim()
            : "/assets/blog/blog_header.png";

    return {
        title,
        description,
        alternates: {
            canonical,
        },
        openGraph: {
            title,
            description,
            url: canonical,
            type: "article",
            images: [
                {
                    url: new URL(imageSrc, SITE_URL).toString(),
                },
            ],
        },
    };
}

export default async function LocalBlogDetailPage({
    params,
}: PageProps) {
    const { locationSlug, slug } = await params;

    const location = await getLocationBySlug(locationSlug);
    const post = getPost(slug);

    if (!location || !post) {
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

    const imageSrc = post.image?.startsWith("/")
        ? post.image
        : "/assets/blog/cerna-blog-placeholder.png";

    const articleUrl =
        `${SITE_URL}/${locationSlug}/blogs/${slug}`;

    const description =
        `${post.seoDescription || post.excerpt} ` +
        `Helpful information for families in ${areaName}.`;

    const articleSchema = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description,
        image: new URL(imageSrc, SITE_URL).toString(),
        url: articleUrl,
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": articleUrl,
        },
        author: {
            "@type": "Organization",
            name: "Cerna Homecare",
        },
        publisher: {
            "@type": "Organization",
            name: "Cerna Homecare",
            url: SITE_URL,
        },
        about: {
            "@type": "Thing",
            name: `Senior Home Care in ${areaName}`,
        },
    };

    const localFaqs = [
        {
            question: `How can families find home care in ${areaName}?`,
            answer:
                `Families can contact ${locationBrandName} ` +
                `to discuss their loved one's needs, ` +
                `learn about available in-home care services, ` +
                `and explore suitable care options.`,
        },
        {
            question: `What types of home care are available in ${areaName}?`,
            answer:
                `${locationBrandName} can help families explore ` +
                `personal care, companionship, memory care, ` +
                `respite care, and other available home care services.`,
        },
        {
            question: `How do I get started with ${locationBrandName}?`,
            answer:
                `Contact the local Cerna team to discuss care needs, ` +
                `scheduling preferences, and available options.`,
        },
    ];

    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: localFaqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
            },
        })),
    };

    return (
        <main className="cerna-blog-page">

            {/* STRUCTURED DATA */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify([
                        articleSchema,
                        faqSchema,
                    ]).replace(/</g, "\\u003c"),
                }}
            />

            {/* ARTICLE HEADER */}
            <section className="cerna-blog-header">
                <div className="cerna-blog-container">

                    <Link
                        href={blogsPath}
                        className="cerna-blog-back"
                    >
                        ← Back to {areaName} Articles
                    </Link>

                    <div className="cerna-blog-header-content">

                        <div className="cerna-blog-category">
                            {post.categories.join(" • ")}
                            {" • "}
                            {areaName}
                        </div>

                        <h1 className="cerna-blog-title">
                            {post.title}
                        </h1>

                        <p className="mt-4 text-sm leading-7 text-slate-600">
                            Senior care guidance and resources
                            for families in {areaName}.
                        </p>

                        <div className="cerna-blog-meta">
                            By <strong>{post.author}</strong>
                            <span className="cerna-blog-meta-divider">
                                •
                            </span>
                            {post.date}
                        </div>

                    </div>
                </div>
            </section>

            {/* MAIN ARTICLE */}
            <article className="cerna-blog-article">
                <div className="cerna-blog-container">

                    {/* INTRODUCTORY SECTION */}
                    <div className="cerna-blog-intro">

                        <div className="cerna-blog-featured-image">
                            <Image
                                src={imageSrc}
                                alt={post.title}
                                width={600}
                                height={400}
                                sizes="(max-width: 900px) 100vw, 440px"
                                className="cerna-blog-image"
                                priority
                            />
                        </div>

                        <div className="cerna-blog-intro-content">

                            <div className="cerna-blog-intro-label">
                                CERNA HOME CARE {areaName.toUpperCase()}
                            </div>

                            <h2>
                                Helping {areaName} Families
                                Make Informed Care Decisions
                            </h2>

                            <p>{post.excerpt}</p>

                        </div>
                    </div>

                    {/* ARTICLE CONTENT */}
                    <div className="cerna-blog-reading-layout">

                        <div className="cerna-blog-content"> 

                            {/* LOCALIZED CONTENT */}
                            <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 md:p-8">

                                <p className="text-xs font-bold uppercase tracking-widest text-[#DD8500]">
                                    Local Senior Care Resources
                                </p>

                                <h2 className="mt-3 text-2xl font-bold text-[#00456B]">
                                    Supporting Seniors and Families
                                    in {areaName}
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-slate-700">
                                    Families in {areaName} often
                                    have questions about when to
                                    consider additional support
                                    for an aging loved one.
                                    Understanding the available
                                    care options can make these
                                    decisions easier.
                                </p>

                                <p className="mt-4 text-sm leading-7 text-slate-700">
                                    At {locationBrandName}, we
                                    help families explore personalized
                                    in-home care, memory care,
                                    companionship, and other support
                                    services based on individual needs.
                                </p>

                                <div className="mt-6 flex flex-wrap gap-3">
                                    <Link
                                        href={`${basePath}/services`}
                                        className="rounded-full bg-[#00456B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#003552]"
                                    >
                                        Explore Local Services
                                    </Link>

                                    <Link
                                        href={`${basePath}/contact-us`}
                                        className="rounded-full bg-[#DD8500] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#c67600]"
                                    >
                                        Contact Our Local Team
                                    </Link>
                                </div>
                            </section>

                            {/* LOCAL FAQ */}
                            <section className="mt-12">

                                <h2 className="text-2xl font-bold text-[#00456B]">
                                    Frequently Asked Questions
                                    About Home Care in {areaName}
                                </h2>

                                <div className="mt-6 space-y-4">
                                    {localFaqs.map((faq) => (
                                        <div
                                            key={faq.question}
                                            className="rounded-xl border border-slate-200 bg-white p-5"
                                        >
                                            <h3 className="text-base font-bold text-[#00456B]">
                                                {faq.question}
                                            </h3>

                                            <p className="mt-2 text-sm leading-7 text-slate-600">
                                                {faq.answer}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                        </div>
                    </div>

                    {/* LOCATION CTA */}
                    <div className="cerna-blog-cta">

                        <div>
                            <h3>
                                Need Home Care Support in {areaName}?
                            </h3>

                            <p>
                                {locationBrandName} provides
                                personalized in-home care services
                                to help seniors maintain comfort,
                                dignity, and independence.

                                Speak with our local team about
                                your family's care needs.
                            </p>

                            <p className="mt-3">
                                <a
                                    href={primaryPhoneHref}
                                    className="font-bold underline"
                                >
                                    Call {primaryPhoneNumber}
                                </a>
                            </p>
                        </div>

                        <Link
                            href={`${basePath}/contact-us`}
                            className="cerna-blog-cta-button"
                        >
                            Contact {locationBrandName}
                        </Link>
                    </div>

                    {/* BACK LINK */}
                    <div className="cerna-blog-footer">
                        <Link href={blogsPath}>
                            ← View All {areaName} Articles
                        </Link>
                    </div>

                </div>
            </article>
        </main>
    );
}
