# Provider boundary

Design contract only. The YAML provider section is a proposal pending Spring binding and runner registration. The application must work without inference. Credentials belong in external secrets.

| Capability      | Initial provider                                         | Optional adapter                                                  |
| --------------- | -------------------------------------------------------- | ----------------------------------------------------------------- |
| media.inspect   | FFprobe process, structured JSON                         | MediaInfo CLI or Python runner using PyMediaInfo and libmediainfo |
| title.suggest   | Local parsing and external catalogue matching if allowed | Spring AI with Ollama                                             |
| speech.identify | Disabled until a speech provider passes its probe        | Independent of text inference                                     |

The web client interacts only with MovieRecord. GET /api/v1/capabilities lists scoped actions. POST /api/v1/jobs accepts action and asset ID, returns a job ID. Use the same job status and WebSocket progress contract for each provider. Never send host paths to the client or take arbitrary tool arguments.

Each runner advertises capability, provider, version, supported inputs, root IDs, concurrency and health. Verify a sample inspection before advertising support. For PyMediaInfo check import and MediaInfo.can_parse() in the runner. Treat CLI and bindings as alternatives backed by MediaInfo, not independent evidence. Avoid simultaneous conflicting libmediainfo options within a process. Return normalized tracks, provenance, warnings and unknowns. Keep real file I/O local to the runner. Do not mount personal media into inference services.

Use Ollama directly for the initial local provider. Only advertise model suggestions when enabled, reachable and the configured model is installed. No automatic downloads. Verify structured output and tool compatibility. No remote fallback without opt-in. Reject out-of-schema output. Never execute suggested instructions.

References: [Ollama](https://docs.ollama.com/api/introduction), [Spring AI](https://docs.spring.io/spring-ai/reference/api/chat/ollama-chat.html), [PyMediaInfo](https://pymediainfo.readthedocs.io/en/stable/).
