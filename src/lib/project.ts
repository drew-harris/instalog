import { Context, Effect, Layer, Schema } from "effect";
import { Instant } from "./instant";

// Project data from the database
export interface ProjectData {
  readonly id: string;
  readonly name: string;
  readonly apiKey: string;
  readonly createdAt: number;
}

// Error when project is not found
export class ProjectNotFoundError extends Schema.TaggedError<ProjectNotFoundError>(
  "ProjectNotFoundError",
)("ProjectNotFoundError", {
  apiKey: Schema.String,
}) {
  readonly status = 401;
  override get message() {
    return "Invalid API key";
  }
  toResponse() {
    return {
      error: "UNAUTHORIZED",
      message: this.message,
    };
  }
}

// Project service - yielding this in Effect.gen provides the project context
export class Project extends Context.Tag("instalog/Project")<
  Project,
  ProjectData
>() {}

// Look up a project by API key
const lookupProject = (apiKey: string) =>
  Effect.gen(function* () {
    const { projects } = yield* Instant.use((db) =>
      db.query({ projects: { $: { where: { apiKey } } } }),
    );

    const project = projects[0];
    if (!project) {
      return yield* new ProjectNotFoundError({ apiKey });
    }

    return {
      id: project.id,
      name: project.name,
      apiKey: project.apiKey,
      createdAt: project.createdAt,
    } satisfies ProjectData;
  });

// Create Project layer from API key header
// The lookup happens lazily when the Project tag is yielded
export const makeProjectLayer = (
  apiKey: string | undefined,
): Layer.Layer<
  Project,
  ProjectNotFoundError | Instant.InstantError,
  Instant.Client
> =>
  Layer.effect(
    Project,
    apiKey
      ? lookupProject(apiKey)
      : Effect.fail(new ProjectNotFoundError({ apiKey: "" })),
  );
