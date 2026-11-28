import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { eventDetails } from "@/lib/rsvp";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("uses the updated celebration date", () => {
    expect(eventDetails.startUtc).toBe(Date.UTC(2027, 0, 24, 3, 30));
    expect(eventDetails.dateLabel).toBe("Sunday, 24 January 2027");
  });

  it("uses the updated celebration venue", () => {
    expect(eventDetails.venue).toBe("Sri Subrahmanya Matha, Mallikarjuna Temple Street, Near APS College, N R Colony, Basavanagudi, Bangalore 560 004");
    expect(eventDetails.title).toBe("Shashthi Purthi Sambhrama — S Srinivas");
  });
});
