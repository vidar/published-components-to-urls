export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
      <h1>Published Components to URLs</h1>
      <p>
        Resolves published Contentstack entry references to their page URLs for
        cache invalidation.
      </p>
      <h2>Endpoints</h2>
      <ul>
        <li>
          <code>POST /api/webhook</code> — Contentstack webhook receiver
        </li>
        <li>
          <code>POST /api/find-urls</code> — Direct API (accepts entry
          references)
        </li>
      </ul>
    </main>
  );
}
