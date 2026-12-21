/** The address of the app, set as PUBLIC_APP_URL. Until it is set, the buttons lead to the waitlist. */
export const appUrl: string | undefined = import.meta.env.PUBLIC_APP_URL?.replace(/\/$/, "") || undefined;
export const getStarted = appUrl ? `${appUrl}/sign-up` : "#early-access";
