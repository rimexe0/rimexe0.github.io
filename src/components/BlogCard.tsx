"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import ItemsCard, {
  ItemsCardContent,
  ItemsCardTech,
} from "@/components/ItemsCard";
import type { Post } from "@/lib/posts";
import { blurBehindMorph, morphsIntoCard } from "@/lib/morph-blur";

export default function BlogCard({
  posts,
  home = false,
}: {
  posts: Post[];
  home?: boolean;
}) {
  return (
    <ItemsCard
      title="Blog"
      titleAs={home ? "h2" : "h1"}
      className={home ? "" : "w-auto"}
      action={
        home && (
          <Link
            href="/blog"
            aria-label="All posts"
            className="group bg-black text-white rounded-tr-md rounded-bl-md px-2 py-1"
          >
            {/* Bootstrap Icons arrow-right (MIT), inlined. */}
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              className="inline-block size-[1em] align-[-0.125em] transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-1"
            >
              <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8" />
            </svg>
          </Link>
        )
      }
    >
      <div className="flex flex-wrap">
        {posts.map((post) => (
          <ViewTransition
            key={post.slug}
            name={`post-${post.slug}`}
            share="morph-entry"
            default="none"
            onShare={(instance) => {
              // Only blur when the entry grows into a post card.
              if (morphsIntoCard(instance)) blurBehindMorph(instance, "in");
            }}
          >
            <Link
              href={`/blog/${post.slug}`}
              className="block flex-[1_1_20rem]"
              data-vt={`post-${post.slug}`}
            >
              <ItemsCardContent title={post.title} desc={post.excerpt}>
                <div className="flex">
                  {post.tags?.map((tag) => (
                    <ItemsCardTech
                      key={tag}
                      title={tag}
                      className="border-[1.5px] border-black bg-black text-white rounded-none"
                    />
                  ))}
                </div>
                <span className="text-xs">{post.date}</span>
              </ItemsCardContent>
            </Link>
          </ViewTransition>
        ))}
      </div>
    </ItemsCard>
  );
}
