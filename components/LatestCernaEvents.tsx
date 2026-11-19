
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { blogPosts } from "@/lib/blogPosts";

const PLACEHOLDER_IMAGE = "/assets/blog/cerna-blog-placeholder.png";

function EventImage({
    image,
    title,
}: {
    image?: string | null;
    title: string;
}) {
    const [hasError, setHasError] = useState(false);

    const src =
        !image?.trim() || hasError
            ? PLACEHOLDER_IMAGE
            : image;

    return (
        <div className="events-card-image-wrap">
            <Image
                src={src}
                alt={src === PLACEHOLDER_IMAGE
                    ? "Cerna Home Care"
                    : title}
                width={210}
                height={118}
                className="events-card-image"
                onError={() => setHasError(true)}
            />
        </div>
    );
}

export default function LatestCernaEvents() {
    const latestPosts = blogPosts.slice(0, 110);

    return (
        <section className="events-carousel-section">
            <div className="events-carousel-container">
                <div className="events-carousel-heading">
                    <span className="events-carousel-line" />

                    <h2 className="events-carousel-title">
                        Latest Cerna Events
                    </h2>

                    <span className="events-carousel-line" />
                </div>

                <div className="events-carousel-track">
                    {latestPosts.map((post) => (
                        <Link
                            key={post.slug}
                            href={
                                post.slug === "7-signs-parent-living-alone"
                                    ? `/blogs/${post.slug}`
                                    : `/blog/${post.slug}`
                            }
                            className="events-card"
                        >
                            <EventImage
                                image={post.image}
                                title={post.title}
                            />

                            <div className="events-card-body">
                                <h3 className="events-card-title">
                                    {post.title}
                                </h3>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
