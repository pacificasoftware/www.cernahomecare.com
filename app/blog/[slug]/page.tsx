
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts } from "@/lib/blogPosts";

export function generateStaticParams() {
    return blogPosts.map((post) => ({
        slug: post.slug,
    }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const post = blogPosts.find((item) => item.slug === slug);

    if (!post) {
        return {
            title: "Blog Post Not Found",
        };
    }

    return {
        title: post.seoTitle || `${post.title} | Cerna Blog`,
        description: post.seoDescription || post.excerpt,
    };
}

export default async function BlogDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    const post = blogPosts.find(
        (item) => item.slug === slug
    );

    if (!post) {
        notFound();
    }

    const imageSrc =
        post.image?.startsWith("/")
            ? post.image
            : "/assets/blog/cerna-blog-placeholder.png";

    return (
        <main className="cerna-blog-page">

            {/* ARTICLE HEADER */}

            <section className="cerna-blog-header">
                <div className="cerna-blog-container">

                    <Link
                        href="/blog"
                        className="cerna-blog-back"
                    >
                        ← Back to Articles
                    </Link>

                    <div className="cerna-blog-header-content">

                        <div className="cerna-blog-category">
                            {post.categories.join(" • ")}
                        </div>

                        <h1 className="cerna-blog-title">
                            {post.title}
                        </h1>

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
                                CERNA HOME CARE INSIGHTS
                            </div>

                            <h2>
                                Helping Families Make
                                Informed Care Decisions
                            </h2>

                            <p>
                                {post.excerpt}
                            </p>

                        </div>
                    </div>

                    {/* ARTICLE CONTENT */}

                    <div className="cerna-blog-reading-layout">

                        <div className="cerna-blog-content">

                            <div
                                className="cerna-blog-html"
                                dangerouslySetInnerHTML={{
                                    __html: post.html
                                        .replace(/\\n/g, "")
                                        .replace(/<img\b[^>]*>/gi, (imgTag) => {
                                            const srcMatch = imgTag.match(
                                                /\bsrc\s*=\s*["']([^"']*)["']/i
                                            );

                                            if (!srcMatch || !srcMatch[1].trim()) {
                                                return "";
                                            }

                                            return imgTag.replace(
                                                /<img\b/i,
                                                '<img onerror="this.style.display=\'none\';this.removeAttribute(\'width\');this.removeAttribute(\'height\')"'
                                            );
                                        }),
                                }}
                            />

                        </div>
                    </div>

                    {/* CALL TO ACTION */}

                    <div className="cerna-blog-cta">

                        <div>
                            <h3>
                                Need Support for Your Loved One?
                            </h3>

                            <p>
                                Cerna Home Care provides personalized
                                in-home care services to help seniors
                                maintain comfort, dignity, and
                                independence.
                            </p>
                        </div>

                        <Link
                            href="/contact"
                            className="cerna-blog-cta-button"
                        >
                            Contact Cerna Home Care
                        </Link>

                    </div>

                    {/* BACK LINK */}

                    <div className="cerna-blog-footer">
                        <Link href="/blog">
                            ← View All Articles
                        </Link>
                    </div>

                </div>
            </article>

        </main>
    );
}
