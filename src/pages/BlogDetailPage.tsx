import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { BlogPost } from '../types/safari';
import { ResilientImage } from '../components/ResilientImage';
import { STATIC_BLOG_POSTS } from '../data/staticCatalog';

export function BlogDetailPage() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    let active = true;
    const staticPost = STATIC_BLOG_POSTS.find((p) => p.slug === (slug || '')) || null;
    if (staticPost) {
      setPost(staticPost);
      if (staticPost.seoTitle) document.title = staticPost.seoTitle;
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetch(`/api/blog/${encodeURIComponent(slug || '')}`)
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return Promise.reject(new Error('Static fallback'));
        }
        return res.json();
      })
      .then((data) => {
        if (active && data.post) {
          setPost(data.post);
          if (data.post?.seoTitle) {
            document.title = data.post.seoTitle;
          }
        }
      })
      .catch(() => {
        if (active && !staticPost) setPost(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-28 pb-20 max-w-3xl mx-auto px-4">
        <div className="h-72 rounded-xl bg-[#E8E3D5] animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="pt-28 pb-20 max-w-xl mx-auto px-4 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#102D22]">Article Not Found</h1>
        <Link to="/blog" className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Travel Guides
        </Link>
      </div>
    );
  }

  const paragraphs = post.content.split(/\n\n+/);

  return (
    <article className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183D2E] hover:text-[#102D22] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Travel Guides
        </Link>

        <div className="flex items-center gap-2 text-xs text-[#183D2E] font-medium mb-3">
          <span>{post.category}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTimeMinutes} min read</span>
          <span aria-hidden="true">·</span>
          <span>{post.authorName}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#102D22] leading-tight text-balance">
          {post.title}
        </h1>

        <p className="mt-4 text-lg text-[#1B2921]/80 leading-relaxed">{post.excerpt}</p>

        <div className="mt-8 aspect-[16/10] rounded-xl overflow-hidden bg-[#E8E3D5]">
          <ResilientImage
            src={post.featuredImage}
            alt={post.title}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-10 bg-white rounded-xl p-6 sm:p-10 border border-[#102D22]/10 space-y-5 text-base leading-relaxed text-[#1B2921]/90">
          {paragraphs.map((para, i) => (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        <div className="mt-10 bg-[#102D22] text-[#F5F2E9] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold">Ready to Explore Uganda?</h2>
            <p className="text-sm text-[#F5F2E9]/80 mt-1">
              Turn this guide into a custom itinerary with our Uganda specialists.
            </p>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#D6A84E] text-[#102D22] text-sm font-semibold whitespace-nowrap shrink-0"
          >
            Plan Your Safari
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
