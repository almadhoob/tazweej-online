import { Session } from "@auth/core/types";
import type { dbD1 } from "./database/drizzle/db";

declare module "@auth/core/types" {
  interface Session {
    user?: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "telefunc" {
  namespace Telefunc {
    interface Context {
      db: ReturnType<typeof dbD1>;
      session?: Session | null;
    }
  }
}

declare global {
  namespace Vike {
    interface PageContext {
      session?: Session | null;
    }
  }
}

declare global {
  namespace Vike {
    interface PageContextServer {
      db: ReturnType<typeof dbD1>;
    }
  }
}

declare global {
  namespace Vike {
    interface PageContextServer {
      env: Env;
    }
  }
}

export {};
