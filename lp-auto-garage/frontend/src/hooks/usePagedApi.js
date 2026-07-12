import { useEffect, useState, useCallback } from "react";

const PAGE_SIZE = 5;

/**
 * Hook dùng chung: gọi API có search + phân trang, tự tải lại khi đổi trang/từ khóa,
 * và cung cấp hàm reload() để gọi lại sau khi thêm/xóa dữ liệu.
 *
 * fetchFn(params) phải trả về { data, total }.
 */
export function usePagedApi(fetchFn, extraParams = {}) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const extraKey = JSON.stringify(extraParams);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchFn({ search, page, limit: PAGE_SIZE, ...extraParams });
      setItems(res.data || []);
      setTotal(res.total ?? (res.data ? res.data.length : 0));
    } catch (err) {
      setError(err.message || "Không tải được dữ liệu.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, page, extraKey]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const changeSearch = (v) => {
    setSearch(v);
    setPage(1);
  };

  return { items, total, totalPages, page, setPage, search, setSearch: changeSearch, loading, error, reload: load };
}
