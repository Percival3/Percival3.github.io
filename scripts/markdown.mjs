import MarkdownIt from "markdown-it";

export function markdownContent() {
  const parser = new MarkdownIt({ html: false });
  const renderImage = parser.renderer.rules.image;
  parser.renderer.rules.image = (tokens, index, options, env, renderer) => {
    const image = tokens[index];
    const source = image.attrGet("src");
    if (source && !/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(source)) {
      const assetIndex = env.images.push(source) - 1;
      image.attrSet("src", "\0" + assetIndex + "\0");
    }
    return renderImage(tokens, index, options, env, renderer);
  };

  return {
    name: "editorial-markdown",
    transform(source, id) {
      if (!id.endsWith(".md")) return;
      const images = [];
      const html = parser.render(source, { images });
      // Import pictures relative to their article so Vite can track and package them.
      const imports = images.map((path, i) => "import image" + i + " from " + JSON.stringify("./" + path + "?url") + ";");
      const parts = html.split(/\0(\d+)\0/).map((part, i) => i % 2 ? "image" + part : JSON.stringify(part));
      return { code: [...imports, "export default " + parts.join(" + ") + ";"].join("\n"), map: null };
    }
  };
}
