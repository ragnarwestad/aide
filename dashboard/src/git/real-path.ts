import { realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";

export function realPathOrOriginal(path: string): string {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
}

export function realPathOrAbsolute(path: string): string {
  try {
    return realpathSync(path);
  } catch {
    return resolve(path);
  }
}

export function sameRepositoryPath(left: string, right: string): boolean {
  return realPathOrAbsolute(left) === realPathOrAbsolute(right);
}

export function isPathInside(path: string, root: string): boolean {
  return relInside(relative(realPathOrAbsolute(root), realPathOrAbsolute(path)));
}

/** Whether `rel`, an answer from `path.relative(root, path)`, stays inside
 *  `root`: `""` (root itself) and every path below it. Only `..` as a
 *  whole first segment climbs out; a name that merely begins with two
 *  dots, such as `..drafts`, is a child of `root`. An absolute answer is
 *  another drive, outside. Each caller resolves its own two paths first. */
export function relInside(rel: string): boolean {
  return rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}
