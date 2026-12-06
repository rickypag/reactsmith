/**
 * What a folder holds: a place of the tree (the app folder, the features), the units of the structure (views,
 * components, layouts, each in its own folder), plain code files, files the check leaves alone, or the pages of
 * Next.js (its app folder), where only the next-app rule looks.
 */
export type FolderContent = 'app' | 'features' | 'views' | 'components' | 'layouts' | 'code' | 'free' | 'next';

/** A folder allowed directly inside a place. */
export interface TreeFolder {
  /** Its role, the key in the config's folder maps: "views". */
  role: string;
  /** Its name on disk: the role, unless the config renames it. */
  name: string;
  holds: FolderContent;
}

export type TreeFileRole = 'router' | 'publicApi' | 'routes';

/** A file that belongs to a place, e.g. the app's router file. */
export interface TreeFile {
  role: TreeFileRole;
  /** Path inside the place: "router.tsx", or "routes/index.tsx", whose folder is then allowed too. */
  path: string;
  /** Whether the file must exist when the project has a router. */
  requiredWithRouter: boolean;
}

/** A level of the tree: the folders and files allowed directly inside it. */
export interface TreePlace {
  folders: TreeFolder[];
  files: TreeFile[];
}

/** The folder structure of a project, with every path relative to the project root. */
export interface FolderTree {
  srcDir: string;
  /** The top of srcDir. Loose files (main.tsx, index.css…) are allowed there. */
  src: TreePlace;
  /** The app folder, holding the app shell. Undefined when the config disables it. */
  app?: TreePlace & { path: string };
  /** Next.js's app folder, in a Next app: its pages and layouts, routed by Next. */
  next?: { path: string };
  /** The features folder: it holds only feature folders, each one shaped like `feature`. */
  features: { path: string; feature: TreePlace };
}

export type UnitKind = 'component' | 'view' | 'layout';

/** The place a view belongs to: a feature or the app. */
export type ViewHost = { feature: string } | { app: true };

/** Whose a unit is: a feature's, the app's, a type of shared components', or one view's (private to it). */
export type UnitOwner = ViewHost | { type: string } | { view: string; in: ViewHost };

/** A unit folder of the project: a component, view or layout, in its own folder. */
export interface TreeUnit {
  kind: UnitKind;
  /** The folder's name: "UserCard". */
  name: string;
  /** The folder, relative to the project root: "src/features/docs/components/UserCard". */
  folderRel: string;
  owner: UnitOwner;
}
