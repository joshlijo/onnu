import { DurableObject } from "cloudflare:workers"

// A stub until Task 7: it only remembers its host.
export class Room extends DurableObject<Env> {
  async create(hostId: string): Promise<{ ok: boolean }> {
    await this.ctx.storage.put("host", hostId)
    return { ok: true }
  }
}
