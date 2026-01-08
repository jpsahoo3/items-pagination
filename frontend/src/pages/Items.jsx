import { useEffect, useRef, useState } from "react";

const PAGE_SIZE = 10;
const ROW_HEIGHT = 40;
const VIEWPORT_HEIGHT = 400;

export default function Items() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);

  const containerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchItems() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/items?page=${page}&q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        const data = await res.json();

        setItems(data.items || []);
        setTotal(data.total || 0);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchItems();
    return () => controller.abort();
  }, [page, query]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // --- Manual virtualization logic ---
  const startIndex = Math.floor(scrollTop / ROW_HEIGHT);
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + 2;
  const visibleItems = items.slice(
    startIndex,
    startIndex + visibleCount
  );

  return (
    <div style={{ padding: "20px" }}>
      <h1>Items</h1>

      <input
        type="text"
        placeholder="Search items..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(1);
        }}
        style={{ padding: "8px", width: "250px", marginBottom: "15px" }}
      />

      {loading && <p>Loading...</p>}

      {!loading && (
        <div
          ref={containerRef}
          onScroll={(e) => setScrollTop(e.target.scrollTop)}
          style={{
            height: VIEWPORT_HEIGHT,
            overflowY: "auto",
            border: "1px solid #ccc",
            position: "relative"
          }}
        >
          <div
            style={{
              height: items.length * ROW_HEIGHT,
              position: "relative"
            }}
          >
            {visibleItems.map((item, index) => (
              <div
                key={item.id}
                style={{
                  position: "absolute",
                  top: (startIndex + index) * ROW_HEIGHT,
                  height: ROW_HEIGHT,
                  lineHeight: `${ROW_HEIGHT}px`,
                  padding: "0 10px",
                  boxSizing: "border-box",
                  width: "100%",
                  borderBottom: "1px solid #eee"
                }}
              >
                {item.name} — ${item.price}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: "15px" }}>
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>

        <span style={{ margin: "0 10px" }}>
          Page {page} of {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
