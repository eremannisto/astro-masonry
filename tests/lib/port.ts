import { createServer, type Server } from "node:net"

/**
 * Returns free TCP ports and keeps them in `process.env[name]`. Playwright loads the configuration
 * again in each worker, and the workers then read the same ports from the environment.
 * All servers listen before the first one closes, so the ports are different.
 *
 * @param name - The name of the environment variable that keeps the ports.
 * @param count - The number of ports.
 */
export async function freePorts(name: string, count: number): Promise<number[]> {
  const existing = process.env[name]

  if (existing) {
    return existing.split(",").map(Number)
  }

  const servers = await Promise.all(
    Array.from({ length: count }, () => {
      return new Promise<Server>((resolve, reject) => {
        const server = createServer()
        server.once("error", reject)
        server.listen(0, () => resolve(server))
      })
    })
  )
  const ports = servers.map((server) => {
    const address = server.address()
    if (address && typeof address === "object") return address.port
    throw new Error("The server has no port")
  })
  await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))))

  process.env[name] = ports.join(",")
  return ports
}

/**
 * Returns a free TCP port and keeps it in `process.env[name]`.
 *
 * @param name - The name of the environment variable that keeps the port.
 */
export async function freePort(name: string): Promise<number> {
  const [port] = await freePorts(name, 1)
  return port
}
