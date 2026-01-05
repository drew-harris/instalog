import { Cause, Data, Schema } from "effect";

// Interface that all Elysia-compatible errors must implement
export interface ElysiaError {
  readonly _tag: string;
  readonly status: number;
  readonly message: string;
  toResponse(): { error: string; message: string; [key: string]: unknown };
}

// Type guard for ElysiaError
export const isElysiaError = (e: unknown): e is ElysiaError =>
  typeof e === "object" &&
  e !== null &&
  "status" in e &&
  "toResponse" in e &&
  typeof (e as ElysiaError).toResponse === "function";

// Extract the underlying error from Effect's FiberFailure
// When Effect's runPromise rejects, errors are wrapped in FiberFailure
export const extractEffectError = (error: unknown): unknown => {
  // Check if this is an Effect FiberFailure (name starts with "(FiberFailure)")
  if (
    error &&
    typeof error === "object" &&
    "name" in error &&
    typeof (error as Error).name === "string" &&
    (error as Error).name.startsWith("(FiberFailure)")
  ) {
    // Access the cause - FiberFailure stores it via a symbol
    // We need to get the first failure from the cause
    const symbols = Object.getOwnPropertySymbols(error);
    for (const sym of symbols) {
      const cause = (error as Record<symbol, unknown>)[sym];
      if (cause && Cause.isCause(cause)) {
        // Extract the first failure from the cause
        const failures = Cause.failures(cause);
        const first = failures[Symbol.iterator]().next();
        if (!first.done) {
          return first.value;
        }
      }
    }
  }
  return error;
};

// Common errors with built-in HTTP status mapping

export class NotFoundError extends Schema.TaggedError<NotFoundError>()(
  "NotFoundError",
  {
    resource: Schema.String,
    id: Schema.String,
  },
) {
  readonly status = 404;
  override get message() {
    return `${this.resource} with id ${this.id} not found`;
  }
  toResponse() {
    return {
      error: "NOT_FOUND",
      message: this.message,
      resource: this.resource,
      id: this.id,
    };
  }
}

export class UnauthorizedError extends Schema.TaggedError<UnauthorizedError>()(
  "UnauthorizedError",
  {
    reason: Schema.optionalWith(Schema.String, {
      default: () => "Unauthorized",
    }),
  },
) {
  readonly status = 401;
  override get message() {
    return this.reason;
  }
  toResponse() {
    return {
      error: "UNAUTHORIZED",
      message: this.message,
    };
  }
}

export class ForbiddenError extends Schema.TaggedError<ForbiddenError>()(
  "ForbiddenError",
  {
    reason: Schema.optionalWith(Schema.String, { default: () => "Forbidden" }),
  },
) {
  readonly status = 403;
  override get message() {
    return this.reason;
  }
  toResponse() {
    return {
      error: "FORBIDDEN",
      message: this.message,
    };
  }
}

export class BadRequestError extends Schema.TaggedError<BadRequestError>()(
  "BadRequestError",
  {
    message: Schema.String,
  },
) {
  readonly status = 400;
  toResponse() {
    return {
      error: "BAD_REQUEST",
      message: this.message,
    };
  }
}

export class InternalError extends Schema.TaggedError<InternalError>()(
  "InternalError",
  {
    message: Schema.String,
  },
) {
  readonly status = 500;
  toResponse() {
    return {
      error: "INTERNAL_SERVER_ERROR",
      message: this.message,
    };
  }
}

// Eden client errors (for frontend API calls)

export class EdenApiError extends Data.TaggedError("EdenApiError")<{
  readonly status: number | unknown;
  readonly value: unknown;
}> {
  override get message(): string {
    const val = this.value;
    if (val && typeof val === "object" && "message" in val) {
      return String(val.message);
    }
    return `API error (status ${this.status})`;
  }
}

export class EdenFetchError extends Data.TaggedError("EdenFetchError")<{
  readonly cause: unknown;
}> {
  override get message(): string {
    if (this.cause instanceof Error) {
      return `Network error: ${this.cause.message}`;
    }
    return "Network error: Failed to fetch";
  }
}
