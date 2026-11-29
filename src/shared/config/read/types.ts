/** The config file as read: not validated yet. */
export interface ConfigFile {
  /** The file as it is on disk, so it can be edited without reading it again. */
  content: string;

  /** What the file sets, without the defaults, wrong values included. */
  values: Record<string, unknown>;
}
