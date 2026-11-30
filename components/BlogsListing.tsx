
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface WordPressBlog {
  id: number;
  slug: string;
  title: {
    rendered: string;
  };
  excerpt?: {
    rendered: string;
  };
  _embedded?: {
    "wp:featuredmedia"?: {
      source_url: string;
      alt_text?: string;
    }[];
  };
}

interface BlogsListingProps {
  initialBlogs: WordPressBlog[];
}

function cleanText(value: string = ""): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export default function BlogsListing({
  initialBlogs,
}: BlogsListingProps) {
  const [blogs, setBlogs] = useState(initialBlogs);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(
    initialBlogs.length === 9
  );
  const [error, setError] = useState("");

  const loadMoreBlogs = async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);
      setError("");

      const nextPage = page + 1;

      const response = await fetch(
        `/api/blogs?page=${nextPage}`
      );

      if (!response.ok) {
        throw new Error("Failed to load blogs.");
      }

      const newBlogs: WordPressBlog[] = await response.json();

      setBlogs((previousBlogs) => [
        ...previousBlogs,
        ...newBlogs,
      ]);

      setPage(nextPage);

      if (newBlogs.length < 9) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading blogs:", error);
      setError("Unable to load blogs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="row">
        {blogs.map((blog) => {
          const featuredMedia =
            blog._embedded?.["wp:featuredmedia"]?.[0];

          const image = featuredMedia?.source_url;

          return (
            <div
              className="col-lg-4 col-md-6"
              key={blog.id}
            >
              <article className="case-study-card">

                {image && (
                  <Link
                    href={`/blogs/${blog.slug}`}
                    className="case-study-image"
                  >
                    <Image
                      src={image}
                      width={800}
                      height={500}
                      alt={
                        featuredMedia?.alt_text ||
                        cleanText(blog.title.rendered)
                      }
                    />
                  </Link>
                )}

                <div className="case-study-card-content">

                  <h2>
                    <Link
                      href={`/blogs/${blog.slug}`}
                      dangerouslySetInnerHTML={{
                        __html: blog.title.rendered,
                      }}
                    />
                  </h2>

                  <div
                    className="case-study-excerpt"
                    dangerouslySetInnerHTML={{
                      __html: blog.excerpt?.rendered || "",
                    }}
                  />

                  <Link
                    href={`/blogs/${blog.slug}`}
                    className="case-study-link"
                  >
                    Read More
                    <span>→</span>
                  </Link>

                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* Error Message */}
      {error && (
        <p className="load-more-error" role="alert">
          {error}
        </p>
      )}

      {/* Load More Button */}
      {hasMore && (
        <div className="load-more-wrapper">
          <button
            type="button"
            className="site-button site-button--primary"
            onClick={loadMoreBlogs}
            disabled={loading}
          >
            {loading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
    </>
  );
}
