import { Link } from "react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  getProducts,
  getCategories,
  type Category,
} from "../services/productService";
import type { Product } from "../data/products";
import { api } from "../services/api";
import { formatPrice } from "../utils/format";
export default function AdminProducts() {
  const [cats, setCats] = useState<Category[]>([]),
    [items, setItems] = useState<Product[]>(),
    [edit, select] = useState<Product>(),
    [error, fail] = useState(""),
    [saving, busy] = useState(false),
    [notice, notify] = useState("");
  useEffect(() => {
    Promise.all([getCategories(), getProducts()])
      .then(([c, p]) => {
        setCats(c);
        setItems(p);
      })
      .catch((e) => fail(e.message));
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      body = Object.fromEntries(new FormData(form));
    busy(true);
    fail("");
    notify("");
    try {
      const { data } = edit
        ? await api.put<Product>("/products/" + edit.id, body)
        : await api.post<Product>("/products", body);
      setItems((old) =>
        edit
          ? old?.map((p) => (p.id === data.id ? data : p))
          : [data, ...(old || [])],
      );
      notify((edit ? "Đã cập nhật " : "Đã thêm ") + data.name);
      select(undefined);
      drawer.current?.close(); setSearch(""); setStock("all"); setCategory("");
    } catch (e) {
      fail((e as Error).message);
    } finally {
      busy(false);
    }
  }
  async function remove(p: Product) {
    if (!confirm("Xóa " + p.name + " " + p.details + "?")) return;
    busy(true);
    fail("");
    notify("");
    try {
      await api.delete("/products/" + p.id);
      setItems((old) => old?.filter((v) => v.id !== p.id));

      notify("Đã xóa " + p.name);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      busy(false);
      window.scrollTo(0, 0);
    }
  }
  const [search, setSearch] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("all");
  const [revision, reset] = useState(0);
  const [editing, setEditing] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const query = search.trim().toLowerCase();
  const filters = [
    {id:"all", title:"Tất cả", match: () => true},
    {id:"ready", title:"Sẵn hàng", match: (p:Product) => p.stock > 3},
    {id:"low", title:"Sắp hết", match: (p:Product) => p.stock > 0 && p.stock <= 3},
    {id:"empty", title:"Hết hàng", match: (p:Product) => p.stock === 0},
  ];
  const active = filters.find(f => f.id === stock) ?? filters[0];
  const matching = (items ?? []).filter(p =>
    (!category || category === p.category) &&
    [p.name, p.details, p.category, "#"+p.id].join(" ").toLowerCase().includes(query)
  );
  // Xen kẽ các danh mục để thấy nhiều dòng thiết bị ngay ở hàng đầu.
  const ranks = new Map<string, number>();
  const visible = matching.filter(active.match).map(p => {
    const rank = ranks.get(p.category) ?? 0;
    ranks.set(p.category, rank + 1);
    return {p, rank};
  }).sort((a,b) => a.rank - b.rank);

  function startEdit(p?: Product) {
    setEditing(true);
    select(p);
    setImage(p?.image || "");
    reset(n => n + 1);
    fail("");
    notify("");
    drawer.current?.showModal();
  }

  return (
    <section className="inventory">
      <div className="inv-head">
        <div><small>iMeoShop / Quản trị</small><h1>Kho sản phẩm</h1></div>
        <button className="inv-save" disabled={!items || saving} onClick={()=>startEdit()}>＋ Thêm sản phẩm</button>
      </div>
      <div className="inv-tools">
        <div className="inv-tabs">
          {filters.map(f=><button key={f.id} aria-pressed={stock===f.id} onClick={()=>setStock(f.id)}>
            {f.title} <b>{matching.filter(f.match).length}</b>
          </button>)}
        </div>
        <input type="search" aria-label="Tìm sản phẩm" placeholder="Tìm tên, mã, phiên bản…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select aria-label="Lọc danh mục" value={category} onChange={e=>setCategory(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {cats.map(c=><option key={c.id}>{c.name}</option>)}
        </select>
      </div>
      {notice && <p role="status">{notice}</p>}
      {error && !editing && <p role="alert">{error}</p>}
      {!items && !error && <p>Đang tải sản phẩm…</p>}
      {items && !visible.length && <p>Không có sản phẩm phù hợp.</p>}
      <div className="inv-list">
        {visible.map(({p})=>(
          <article key={p.id}>
            <Link to={"/products/"+p.id} className="inv-info">
              <div className="inv-visual">
                <span>#{String(p.id).padStart(3,"0")}</span>
                <span className={p.stock===0?"sold":p.stock<=3?"low":"ready"}>{p.stock ? "Còn "+p.stock : "Hết hàng"}</span>
                <Thumb key={p.image} src={p.image}/>
              </div>
              <h2>{p.name}</h2>
              <small>{p.category} · {p.details || "Tiêu chuẩn"}</small>
            </Link>
            <div className="inv-actions">
              <strong>{formatPrice(p.price)}</strong>
              <button disabled={saving} onClick={()=>startEdit(p)}>Sửa</button>
              <button aria-label={"Xóa "+p.name+" "+p.details} title="Xóa" disabled={saving} onClick={()=>remove(p)}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>
              </button>
            </div>
          </article>
        ))}
      </div>
      <dialog ref={drawer} aria-label="Thông tin sản phẩm" onCancel={e=>{if(saving)e.preventDefault()}} onClose={()=>{setEditing(false);fail("")}}>
        <form key={revision} onSubmit={submit}>
          <h2>{edit ? "Chỉnh sửa sản phẩm #" + edit.id : "Thêm sản phẩm mới"}</h2>
          <label>Tên sản phẩm
            <input required name="name" minLength={2} maxLength={200} placeholder="Ví dụ: iPhone 16" defaultValue={edit?.name}/>
          </label>
          <div className="inv-pair">
            <label>Giá bán (đ)
              <input required name="price" type="number" min="0" placeholder="0" defaultValue={edit?.price}/>
            </label>
            <label>Tồn kho
              <input required name="stock" type="number" min="0" placeholder="0" defaultValue={edit?.stock}/>
            </label>
          </div>
          <label>Danh mục
            <select required name="categoryId" defaultValue={edit?.categoryId || ""}>
              <option value="">Chọn danh mục</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Phiên bản
            <input name="details" maxLength={200} defaultValue={edit?.details} placeholder="Ví dụ: 128 GB"/>
          </label>
          <label>Đường dẫn ảnh
            <input name="image" maxLength={500} value={image} onChange={e=>setImage(e.target.value)} placeholder="/images/apple/… hoặc https://…"/>
          </label>
          <div className="inv-preview">
            <Thumb key={image} src={image.trim()}/>
            Xem trước ảnh sản phẩm
          </div>
          <label>Mô tả
            <textarea name="description" rows={3} maxLength={2000} defaultValue={edit?.description} placeholder="Thông số kỹ thuật, đặc điểm nổi bật…"/>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="inv-save" disabled={saving || !items}>
            {saving ? "Đang xử lý…" : edit ? "Lưu thay đổi" : "＋ Thêm sản phẩm"}
          </button>

          <button type="button" disabled={saving} onClick={()=>drawer.current?.close()}>Hủy</button>
        </form>
      </dialog>
    </section>
  );
}
function Thumb({src}: {src:string}) {
  const [broken, setBroken] = useState(false);
  return <span className="inv-thumb">
    {src && !broken
      ? <img src={src} alt="" onError={()=>setBroken(true)}/>
      : <svg aria-label={broken ? "Ảnh lỗi" : "Chưa có ảnh"} role="img" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/>
        </svg>}
  </span>
}
