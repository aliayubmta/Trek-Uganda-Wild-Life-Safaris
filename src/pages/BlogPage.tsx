import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ResilientImage } from '../components/ResilientImage';

export function BlogPage() {
  const { blogPosts } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(blogPosts.map((p) => p.category)))];
  const filtered =
    selectedCategory === 'All'
      ? blogPosts
      : blogPosts.filter((p) => p.category === selectedCategory);

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Blog &amp; Travel Guides
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22]">
            Uganda Safari Planning &amp; Field Insights
          </h1>
          <p className="mt-4 text-base text-[#1B2921]/80">
            In-depth guides on gorilla trekking permits, national parks, packing checklists, and seasonal wildlife viewing across Uganda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#102D22] text-[#F5F2E9]'
                  : 'bg-white text-[#1B2921] border border-[#102D22]/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-xl overflow-hidden border border-[#102D22]/10 flex flex-col justify-between"
            >
              <div>
                <Link to={`/blog/${post.slug}`} className="block aspect-[4/3] bg-[#E8E3D5] overflow-hidden">
                  <ResilientImage
                    src={post.featuredImage}
                    alt={post.title}
                    fallbackTitle={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-[#183D2E] font-medium mb-2">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTimeMinutes} min read</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#102D22] leading-snug">
                    <Link to={`/blog/${post.slug}`} className="hover:text-[#183D2E]">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2.5 text-sm text-[#1B2921]/80 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-[#102D22]/10">
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102D22] hover:text-[#D6A84E]"
                >
                  Read Full Guide
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
