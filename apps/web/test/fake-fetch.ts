// A fetch stand-in that records each Request and answers from a list, in order.
export type FakeFetch = typeof fetch & { requests: Request[] }

export function jsonResponse(status: number, body: unknown): Response {
  return Response.json(body, { status })
}

export function fakeFetch(...answers: (Response | Error)[]): FakeFetch {
  const requests: Request[] = []
  const fetchFn = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    requests.push(new Request(input, init))
    const answer = answers.shift()
    if (answer === undefined) return Promise.reject(new Error("no answer left"))
    return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer)
  }
  return Object.assign(fetchFn, { requests })
}
