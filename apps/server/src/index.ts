import { handleApi } from "./http"

export { Directory } from "./directory"
export { Room } from "./room"

export default {
  fetch: (request, env) => handleApi(request, env),
} satisfies ExportedHandler<Env>
