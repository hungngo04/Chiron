import type { NextApiRequest, NextApiResponse } from "next";
import { apiUrl } from "@/app/RootLayout";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const referer = req.headers.referer || "";

  // Allow only requests coming from your own domain
  if (!referer.includes("https://chiron-ta.com")) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const response = await fetch(`${apiUrl}/auth/me`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Cookie: req.headers.cookie || "",
    },
  });

  if (response.ok) {
    const user = await response.json();
    return res.status(200).json(user);
  } else {
    return res.status(401).json({ message: "Not authenticated" });
  }
}
