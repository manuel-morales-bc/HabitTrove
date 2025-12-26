import { z } from "zod"

const zodEnv = z.object({
  AUTH_SECRET: z.string(),
  DEMO: z.string().optional(),
  HABITTROVE_DATA_BACKEND: z.enum(["file", "mongo"]).optional(),
  MONGODB_URI: z.string().optional(),
  MONGODB_DB: z.string().optional(),
  MONGODB_COLLECTION: z.string().optional(),
})
  .superRefine((env, ctx) => {
    if (env.HABITTROVE_DATA_BACKEND === "mongo") {
      if (!env.MONGODB_URI) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["MONGODB_URI"],
          message: "Required when HABITTROVE_DATA_BACKEND=mongo",
        });
      }
      if (!env.MONGODB_DB) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["MONGODB_DB"],
          message: "Required when HABITTROVE_DATA_BACKEND=mongo",
        });
      }
    }
  })

declare global {
  interface ProcessEnv extends z.TypeOf<typeof zodEnv> {
    AUTH_SECRET: string;
    DEMO?: string;
    HABITTROVE_DATA_BACKEND?: "file" | "mongo";
    MONGODB_URI?: string;
    MONGODB_DB?: string;
    MONGODB_COLLECTION?: string;
  }
}

export function init() {
  try {
    zodEnv.parse(process.env)
  } catch (err) {
    if (err instanceof z.ZodError) {
      const { fieldErrors } = err.flatten()
      const errorMessage = Object.entries(fieldErrors)
        .map(([field, errors]) =>
          errors ? `${field}: ${errors.join(", ")}` : field,
        )
        .join("\n ")

      throw new Error(
        `Missing environment variables:\n ${errorMessage}`,
      )
    }
  }
}