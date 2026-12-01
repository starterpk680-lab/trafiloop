import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { BLOG_POSTS } from '@/lib/blog-posts';
import {
  BookOpen,
  ArrowRight,
  Clock,
  Sparkles,
  TrendingUp,
  Search,
  Globe,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Website Traffic, SEO & Free Promotion Guides — TrafiLoop Growth Blog',
  description:
    'Learn how to get more website traffic, promote a website for free, use the best free SEO tools, and grow your blog with beginner-friendly digital marketing guides.',
  keywords: [
    'how to get more website traffic',
    'free traffic exchange',
    'SEO tips for beginners',
    'best free SEO tools',
    'how to promote a website for free',
    'digital marketing tips',
    'how to grow a blog',
    'how to increase online visibility',
    'free marketing tools for small businesses',
    'best website promotion strategies',
  ],
  alternates: {
    canonical: 'https://trafiloop.org/blog',
  },
  openGraph: {
    title: 'Website Traffic, SEO & Free Promotion Guides — TrafiLoop Blog',
    description:
      'Step-by-step guides on free traffic exchange platforms, getting website visitors without ads, beginner SEO tips, and free online marketing tools.',
    url: 'https://trafiloop.org/blog',
    type: 'website',
  },
};

export default function BlogIndexPage() {
  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'TrafiLoop Growth, Traffic Exchange & SEO Blog',
    url: 'https://trafiloop.org/blog',
    description:
      'Practical guides on free website traffic exchange, beginner SEO tips, free marketing tools, and organic website promotion strategies.',
    publisher: {
      '@type': 'Organization',
      name: 'TrafiLoop',
      url: 'https://trafiloop.org/',
    },
    blogPost: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `https://trafiloop.org/blog/${post.slug}`,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      description: post.excerpt,
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12 w-full">
        {/* Hero */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold">
            <BookOpen className="w-4 h-4" />
            <span>TrafiLoop Growth &amp; SEO Knowledge Hub</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Free Website Traffic, SEO &amp; Promotion Guides
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Actionable strategies on how to get more website traffic, compare the best free traffic exchange sites, promote a website without paying, and master beginner SEO tools.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
            <Link
              href="/free-website-traffic"
              className="px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-brand transition-colors flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-sky-500" />
              <span>Free Website Traffic Guide</span>
            </Link>
            <Link
              href="/website-traffic-exchange"
              className="px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-brand transition-colors flex items-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              <span>Website Traffic Exchange</span>
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Claim 100 Free Credits</span>
            </Link>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="group rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 flex flex-col justify-between space-y-5 shadow-sm hover:border-brand/50 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="px-2.5 py-1 rounded-full bg-brand/10 text-brand border border-brand/20">
                    {post.category}
                  </span>
                  <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-brand transition-colors">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1">
                  <Search className="w-3 h-3 text-indigo-500" />
                  {post.targetKeywordsSummary}
                </span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-xs font-extrabold text-brand hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <span>Read</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
