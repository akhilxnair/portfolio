import type { NextApiRequest, NextApiResponse } from "next";
export default function daily(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ message: "Hello from the Daily route" });
}
