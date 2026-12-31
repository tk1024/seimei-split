type IconName = "book" | "mail" | "list" | "search" | "clear" | "copy" | "shield" | "code" | "check";

// Refers to the symbols defined in Layout.
export function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  );
}
