import { blogs, postHeads } from "@shared/content/blogs";
import { PostList } from "@/components/site/PostList";
import { Container } from "@/components/site/parts";

export default function BlogsPage() {
  return (
    <Container className="pb-20 pt-10 md:pb-28 md:pt-14">
      <h1 className="text-h1">{blogs.title}</h1>
      <p className="mt-5 text-lead">{blogs.text}</p>
      <PostList posts={postHeads} heading="h2" className="mt-12" />
    </Container>
  );
}
