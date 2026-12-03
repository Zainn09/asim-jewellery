"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import type { Category, Collection, Product } from "@/lib/store-types";
import type { MediaOption } from "@/lib/media/format";
import { ImagePicker } from "./image-picker";
import { deleteProduct, saveProduct } from "@/lib/admin/actions";

const MATERIALS = ["Sterling Silver", "Sterling Silver, Gold Vermeil", "Gold Vermeil", "Brass, Gold Plated"];
const GEMSTONES = ["", "Freshwater Pearl", "Rainbow Moonstone", "Black Onyx", "Smoky Quartz", "Green Onyx", "No stone"];
const OCCASIONS = ["", "everyday", "gift", "wedding", "engagement", "anniversary", "birthday", "valentines", "festive"];

export function ProductForm({
  product,
  categories,
  collections,
  media = [],
}: {
  product?: Product;
  categories: Category[];
  collections: Collection[];
  media?: MediaOption[];
}) {
  const [state, formAction, pending] = useActionState(
    async (_previous: { error?: string } | null, formData: FormData) => {
      await saveProduct(formData);
      return null;
    },
    null as { error?: string } | null,
  );

  const [imageText, setImageText] = useState(
    product?.images.map((image) => `${image.url} | ${image.alt}`).join("\n") ?? "",
  );
  const variantText =
    product?.variants.map((variant) => `${variant.group}: ${variant.name} | ${variant.stock}`).join("\n") ?? "";

  return (
    <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
      <form action={formAction} className="space-y-6">
        {product && <input type="hidden" name="id" value={product.id} />}

        <Section title="The piece">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="name" defaultValue={product?.name} required />
            <Field label="SKU / reference" name="sku" defaultValue={product?.sku} placeholder="AJS-RG-101" />
          </div>
          <Field label="Subtitle" name="subtitle" defaultValue={product?.subtitle} placeholder="Pearl, held like a drop of water" />
          <Area label="Description" name="description" defaultValue={product?.description} rows={4} required />
          <Area label="Story / craftsmanship note" name="story" defaultValue={product?.story} rows={3} />
        </Section>

        <Section title="Pricing & stock">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price (PKR)" name="price" type="number" defaultValue={product?.price ?? 0} required />
            <Field label="Compare-at price" name="comparePrice" type="number" defaultValue={product?.comparePrice ?? ""} placeholder="Optional" />
            <Field label="Stock" name="stock" type="number" defaultValue={product?.stock ?? 0} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Status" name="status" defaultValue={product?.status ?? "DRAFT"}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
            <Field label="Badge" name="badge" defaultValue={product?.badge ?? ""} placeholder="Bestseller / Limited" />
          </div>
          <div className="flex flex-wrap gap-4 text-[0.78rem]">
            <Check label="Featured" name="featured" defaultChecked={product?.featured} />
            <Check label="New in" name="isNew" defaultChecked={product?.isNew} />
            <Check label="Best seller" name="bestSeller" defaultChecked={product?.bestSeller} />
          </div>
        </Section>

        <Section title="Attributes">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Category" name="categoryId" defaultValue={product?.categoryId ?? ""}>
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            <Select label="Collection" name="collectionId" defaultValue={product?.collectionId ?? ""}>
              <option value="">No collection</option>
              {collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </Select>
            <Select label="Material" name="material" defaultValue={product?.material ?? ""}>
              <option value="">Not specified</option>
              {MATERIALS.map((material) => (
                <option key={material} value={material}>
                  {material}
                </option>
              ))}
            </Select>
            <Select label="Gemstone" name="gemstone" defaultValue={product?.gemstone ?? ""}>
              {GEMSTONES.map((stone) => (
                <option key={stone || "none"} value={stone}>
                  {stone || "Not specified"}
                </option>
              ))}
            </Select>
            <Field label="Colour" name="colour" defaultValue={product?.colour ?? ""} placeholder="Silver / Ivory" />
            <Select label="Occasion" name="occasion" defaultValue={product?.occasion ?? ""}>
              {OCCASIONS.map((occasion) => (
                <option key={occasion || "none"} value={occasion}>
                  {occasion || "Not specified"}
                </option>
              ))}
            </Select>
            <Field label="Dimensions" name="dimensions" defaultValue={product?.dimensions} />
            <Field label="Weight" name="weight" defaultValue={product?.weight} placeholder="4.8 g" />
          </div>
          <Area label="Care notes" name="care" defaultValue={product?.care} rows={2} />
        </Section>

        <Section title="Media & variants">
          {/* The picker's textarea carries name="imageUrls" itself, so there is
              exactly one value in the submitted form. */}
          <ImagePicker assets={media} value={imageText} onChange={setImageText} />
          <Area
            label="Variants — one per line: Group: Value | stock"
            name="variantLines"
            defaultValue={variantText}
            rows={3}
            hint="Example — Size: Size 14 | 3. Leave empty for a piece with no options."
          />
        </Section>

        {state?.error && (
          <p className="border px-4 py-2.5 text-[0.8rem]" style={{ borderColor: "#b45b52", color: "#b45b52" }} role="alert">
            {state.error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-solid" disabled={pending}>
            {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            {pending ? "Saving" : "Save product"}
          </button>
          <Link href="/admin/products" className="btn btn-ghost">
            Cancel
          </Link>
        </div>
      </form>

      <aside className="space-y-4">
        {product && (
          <div className="border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <p className="eyebrow mb-3">Preview</p>
            <div className="grid grid-cols-2 gap-2">
              {product.images.slice(0, 4).map((image) => (
                <img key={image.id} src={image.url} alt={image.alt} className="aspect-[4/5] w-full object-cover" />
              ))}
            </div>
            <Link href={`/products/${product.slug}`} target="_blank" className="link-line mt-4 text-[0.6rem] text-[var(--accent)]">
              Open on storefront
            </Link>
          </div>
        )}
        <div className="border p-4 text-[0.76rem] leading-relaxed text-[var(--muted)]" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          <p className="eyebrow mb-2">Honesty check</p>
          <p>
            Only record materials, stones, dimensions and weights you can verify. Never invent purity, certification or
            vintage. Customers trust this page more than any badge.
          </p>
        </div>
        {product && (
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={product.id} />
            <button type="submit" className="btn btn-block border-[#b45b52] text-[#b45b52] hover:bg-[#b45b52] hover:text-white">
              <Trash2 className="size-3.5" />
              Delete product
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border p-4 sm:p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
      <h2 className="mb-4 text-[0.66rem] uppercase tracking-[0.18em] text-[var(--muted)]">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue ?? ""}
        className="field"
      />
    </div>
  );
}

function Area({
  label,
  name,
  defaultValue,
  rows = 3,
  required,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <textarea id={name} name={name} rows={rows} required={required} defaultValue={defaultValue ?? ""} className="field resize-y font-mono text-[0.8rem]" />
      {hint && <p className="mt-1.5 text-[0.66rem] text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

function Select({
  label,
  name,
  defaultValue,
  children,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <select id={name} name={name} defaultValue={defaultValue ?? ""} className="field">
        {children}
      </select>
    </div>
  );
}

function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-3.5 accent-[var(--accent)]" />
      {label}
    </label>
  );
}
