// Adds loading="lazy" to every image in blog posts. Links to posts prefetch
// them, and React tells the browser to preload every eager image in a
// prefetched page, so without this the home page downloads all post images.
// An image that already sets `loading` keeps it.
export default function rehypeLazyImages() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === "element" && node.tagName === "img") {
        node.properties ??= {};
        node.properties.loading ??= "lazy";
      } else if (
        (node.type === "mdxJsxFlowElement" ||
          node.type === "mdxJsxTextElement") &&
        node.name === "img" &&
        !node.attributes.some((attribute) => attribute.name === "loading")
      ) {
        node.attributes.push({
          type: "mdxJsxAttribute",
          name: "loading",
          value: "lazy",
        });
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
