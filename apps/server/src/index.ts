import { assetFile, isAssetPath } from "./asset-file"
import { handleApi } from "./http"

export { Directory } from "./directory"
export { Room } from "./room"

export default {
  fetch: (request, env) =>
    isAssetPath(request.url) ? assetFile(request, env.ASSETS) : handleApi(request, env),
} satisfies ExportedHandler<Env>
