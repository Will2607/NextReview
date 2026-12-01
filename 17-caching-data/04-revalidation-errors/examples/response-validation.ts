// Runtime Post guards. No Next.js. Runnable with Node/tsx.
// TypeScript types are not a runtime check.

export type Post = {
  id: number;
  title: string;
  body: string;
};

export function isPost(value: unknown): value is Post {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "number" &&
    typeof record.title === "string" &&
    typeof record.body === "string"
  );
}

export function isPostArray(value: unknown): value is Post[] {
  return Array.isArray(value) && value.every(isPost);
}

export function parsePosts(value: unknown): Post[] {
  if (!isPostArray(value)) {
    throw new Error("Invalid posts payload");
  }

  return value;
}

// Valid: parsePosts([{ id: 1, title: "A", body: "B" }]);
// Valid empty success: parsePosts([]);
// Invalid: parsePosts({ unexpected: true });
// Invalid: parsePosts([{ id: "1", title: "A", body: "B" }]);
