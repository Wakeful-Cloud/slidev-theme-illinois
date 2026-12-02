/**
 * @file Errors of the citation pipeline. Problems are shown on the slides, and decks are often
 * published, so a slide may only show what the deck already contains (configured names and public
 * URLs). Local paths and file contents stay in the `cause`, which is only logged in the terminal.
 */

/**
 * Error thrown by Node's file system functions
 */
interface FileSystemError {
  /**
   * Error code such as `ENOENT`
   */
  code?: string;
}

/**
 * Suffix of slide messages whose details are only logged
 */
const SEE_TERMINAL = "(see the Slidev terminal for details)";

/**
 * An error whose message is safe to show on the slides
 */
export class CitationError extends Error {
  /**
   * Whether the slides should point to the terminal for the underlying error
   */
  public readonly detailed: boolean;

  /**
   * Create an error
   * @param message Message shown on the slides (no local paths or file contents)
   * @param cause Underlying error, logged in the terminal only
   * @param detailed Whether the slides should point to the terminal for the underlying error
   */
  public constructor(message: string, cause?: unknown, detailed = false) {
    super(message, {cause});
    this.detailed = detailed;
    this.name = "CitationError";
  }
}

/**
 * Whether a thrown value is a "file not found" error
 * @param error Thrown value
 * @returns Whether the file does not exist
 */
export const isNotFound = (error: unknown) => (error as FileSystemError | null)?.code === "ENOENT";

/**
 * Message of a thrown value
 * @param error Thrown value
 * @returns Message
 */
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Message shown on the slides for a thrown value. Anything but a `CitationError` may name local
 * paths or quote file contents, so it is replaced with a generic message.
 * @param error Thrown value
 * @returns Message without local paths or file contents
 */
export const slideMessage = (error: unknown) => {
  if (!(error instanceof CitationError)) {
    return `Loading citations failed ${SEE_TERMINAL}`;
  }
  return error.detailed ? `${error.message} ${SEE_TERMINAL}` : error.message;
};

/**
 * Message logged in the terminal for a thrown value, including the underlying error
 * @param error Thrown value
 * @returns Detailed message
 */
export const terminalMessage = (error: unknown) => {
  const cause = error instanceof Error ? error.cause : undefined;
  return cause === undefined ? messageOf(error) : `${messageOf(error)}: ${messageOf(cause)}`;
};
