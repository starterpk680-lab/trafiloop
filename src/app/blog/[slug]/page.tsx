import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog-posts';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Sparkles,
  Calendar,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return {
      title: 'Guide Not Found | TrafiLoop',
    };
  }

  return {
    title: post.metaTitle,
    description: post.metaDescription,
    alternates: {
      canonical: `https://trafiloop.org/blog/${post.slug}`,
    },
    openGraph: {
      type: 'article',
      title: post.metaTitle,
      description: post.metaDescription,
      url: `https://trafiloop.org/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Organization',
      name: 'TrafiLoop Editorial Team',
      url: 'https://trafiloop.org/',
    },
    publisher: {
      '@type': 'Organization',
      name: 'TrafiLoop',
      logo: {
        '@type': 'ImageObject',
        url: 'https://trafiloop.org/icon-512.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://trafiloop.org/blog/${post.slug}`,
    },
    keywords: post.keywords.join(', '),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://trafiloop.org/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Growth & SEO Blog',
        item: 'https://trafiloop.org/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `https://trafiloop.org/blog/${post.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 w-full">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          <Link href="/" className="hover:text-brand transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-brand transition-colors">
            Growth Blog
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white truncate">{post.category}</span>
        </nav>

        {/* Article Header */}
        <header className="space-y-4 pb-8 border-b border-slate-200 dark:border-obsidian-border">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-brand/10 text-brand border border-brand/20">
              {post.category}
            </span>
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              Updated {post.updatedAt}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {post.excerpt}
          </p>

          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <div className="mt-4 p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2.5 shadow-xs">
              <span className="text-[11px] font-black uppercase tracking-wider text-brand">
                Key Takeaways
              </span>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {post.keyTakeaways.map((item, kIdx) => (
                  <li key={kIdx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </header>

        {/* Article Body */}
        <article className="space-y-10">
          {post.sections.map((section, idx) => (
            <section key={idx} className="space-y-4">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 pt-1">
                  {section.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.proTip && (
                <div className="p-4 rounded-2xl bg-brand/5 border border-brand/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong className="text-brand font-extrabold">Practical Implementation Tip: </strong>
                  {section.proTip}
                </div>
              )}
            </section>
          ))}

          {post.relatedTools && post.relatedTools.length > 0 && (
            <section className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Recommended Free Tools for This Workflow
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {post.relatedTools.map((tool, tIdx) => (
                  <Link
                    key={tIdx}
                    href={tool.href}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 hover:border-brand/50 transition-colors flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white block">{tool.label}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{tool.summary}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-brand shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Article FAQ Section */}
          {post.faqs.length > 0 && (
            <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-obsidian-border">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {post.faqs.map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2"
                  >
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                      <span>{faq.question}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Conversion CTA */}
        <div className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand/10 via-white to-indigo-50/40 dark:from-brand/15 dark:via-obsidian-card dark:to-obsidian-canvas p-8 text-center space-y-4 shadow-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/15 text-brand text-xs font-black">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Start Receiving Real Human Visitors Today</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Ready to Exchange Dwell-Verified Website Traffic?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Sign up for free, verify your email, and instantly unlock +100 Free Starter Credits to promote your website or blog without paid ads.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href={post.ctaHref}
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/25 transition-all flex items-center justify-center gap-2"
            >
              <span>{post.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/blog"
              className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Growth Guides</span>
            </Link>
          </div>
        </div>

        {/* Related Guides */}
        <section className="space-y-5 pt-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Related Traffic &amp; SEO Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedPosts.map((related) => (
              <Link
                key={related.slug}
                href={`/blog/${related.slug}`}
                className="p-4 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card hover:border-brand/50 transition-all space-y-2"
              >
                <span className="text-[10px] font-bold text-brand uppercase tracking-wider">
                  {related.category}
                </span>
                <h3 className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2">
                  {related.title}
                </h3>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                  Read guide <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
