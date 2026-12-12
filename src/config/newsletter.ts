/**
 * Release-news signup. While `endpoint` is null the site offers the GitHub
 * releases feed instead of an email form, so no address is ever collected
 * without somewhere real to send it. Set it to a URL that accepts
 * POST {"email": "..."} (JSON) and answers 2xx to switch the form on.
 */
export const newsletter = {
  endpoint: null as string | null,
};
