import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPost } from "@/lib/public.functions";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Article not found — Centerbolt" }, { name: "robots", content: "noindex" }] };
    const { post } = loaderData;
    return {
      meta: [
        { title: `${post.title} — Centerbolt Insights` },
        { name: "description", content: post.excerpt },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.excerpt },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => <p className="p-12 text-center">Couldn't load this article.</p>,
  notFoundComponent: PostNotFound,
  component: Post,
});

function PostNotFound() {
  return (
    <div className="p-20 text-center">
      <h1 className="display text-4xl">Article not found</h1>
      <Link to="/blog" className="mt-6 inline-block text-primary">← Back to insights</Link>
    </div>
  );
}

function Post() {
  const { post } = Route.useLoaderData();
  return (
    <article className="max-w-[760px] mx-auto px-6 py-20">
      <Link to="/blog" className="font-mono text-xs text-muted-foreground hover:text-primary">← Insights</Link>
      <h1 className="display text-4xl md:text-6xl leading-[0.95] mt-6">{post.title}</h1>
      <p className="mt-4 font-mono text-xs text-muted-foreground">
        {post.author} · {new Date(post.published_at).toLocaleDateString("en-KE", { dateStyle: "long" })}
      </p>
      <div className="mt-10 space-y-5 text-lg leading-relaxed">
        {post.content.split("\n").filter(Boolean).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  );
}
