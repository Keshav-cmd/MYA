import { Icon } from "@/components/ui/icon";

export function BookCoverPlaceholder({ title, author }: { title?: string; author?: string }) {
  return (
    <div className="cover-placeholder" role="img" aria-label={title ? `Cover unavailable for ${title}` : "Book cover unavailable"}>
      <span className="cover-placeholder-spine" />
      <Icon name="book" size={34} />
      <span className="cover-placeholder-title">{title ?? "Cover unavailable"}</span>
      {author && <span className="cover-placeholder-author">{author}</span>}
      <span className="cover-placeholder-brand">MYA</span>
    </div>
  );
}
