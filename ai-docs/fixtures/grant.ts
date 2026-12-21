import { Grant } from "@namera-ai/sdk"

import { account } from "./account.ts"
import { session } from "./session.ts"

export const grant = await Grant.create({ account, session })
