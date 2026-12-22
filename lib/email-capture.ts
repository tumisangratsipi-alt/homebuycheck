export const CAPTURE_SITE = "homebuycheck";

export interface CapturePayload {
  email: string;
  site: string;
  pagePath: string;
}

export function normalizeCapturePayload(input: {
  email?: string;
  site?: string;
  pagePath?: string;
}): CapturePayload | { error: string } {
  const email = (input.email ?? "").trim().toLowerCase();
  if (!email || !email.includes("@") || email.length > 254) {
    return { error: "Invalid email" };
  }
  const pagePath =
    input.pagePath && input.pagePath.startsWith("/")
      ? input.pagePath.slice(0, 200)
      : "/";
  return {
    email,
    site: CAPTURE_SITE,
    pagePath,
  };
}

export function captureEndpoint(): string | null {
  const endpoint = process.env.EMAIL_CAPTURE_ENDPOINT?.trim();
  return endpoint ? endpoint : null;
}
