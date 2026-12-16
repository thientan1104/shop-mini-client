import { useEffect, useRef } from "react";
import type { SortOrder } from "../utils/product";

type Props = {
  keyword: string;
  category: string;
  sort: SortOrder | "";
  categories: string[];
  inStockOnly: boolean;
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
  onInStockChange: (value: boolean) => void;
};

export default function SearchBar(props: Props) {
  // Trình duyệt giữ chuỗi đang gõ trong lúc router cập nhật URL.
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current && document.activeElement !== input.current)
      input.current.value = props.keyword;
  }, [props.keyword]);
  return (
    <div className="search-bar">
      <label className="search-field">
        <span>Tìm sản phẩm</span>
        <input
          type="search"
          placeholder="Tìm sản phẩm..."
          ref={input}
          defaultValue={props.keyword}
          onChange={(event) => props.onKeywordChange(event.target.value)}
        />
      </label>
      <label className="search-field">
        <span>Danh mục</span>
        <select
          value={props.category}
          onChange={(event) => props.onCategoryChange(event.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {props.categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>
      <label className="search-field">
        <span>Sắp xếp</span>
        <select
          value={props.sort}
          onChange={(event) =>
            props.onSortChange(event.target.value as SortOrder | "")
          }
        >
          <option value="">Sắp xếp mặc định</option>
          <option value="asc">Giá tăng dần</option>
          <option value="desc">Giá giảm dần</option>
        </select>
      </label>
      <label className="stock-filter">
        <input
          type="checkbox"
          checked={props.inStockOnly}
          onChange={(event) => props.onInStockChange(event.target.checked)}
        />
        Chỉ hiện sản phẩm còn hàng
      </label>
    </div>
  );
}
