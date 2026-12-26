import { blogs, postHeads } from "@shared/content/blogs";
import { Contact } from "@/components/site/Contact";
import { PostCards } from "@/components/site/PostList";
import { Container } from "@/components/site/parts";

export default function BlogsPage() {
  return (
    <>
      <Container className="pb-16 pt-10 md:pb-24 md:pt-14">
        <p className="text-small text-accent">{blogs.heading.replace(/\.$/, "")}</p>
        <h1 className="mt-3 text-h1">{blogs.title}</h1>
        <p className="mt-5 text-lead text-quiet">{blogs.text}</p>
        <PostCards posts={postHeads} />
      </Container>
      <Contact />
    </>
  );
}
