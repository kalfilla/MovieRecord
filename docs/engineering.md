# Engineering conventions

Project choices adapt the guides below. They do not imply that Spring mandates Google formatting or Angular mandates Prettier.

| Area                                                 | Policy                                                                                            | Enforcement                                                             |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Java                                                 | Google style, two spaces, 100-column target with style exceptions, explicit imports               | google-java-format 1.35.0 on JDK 25, plus wildcard import check         |
| TypeScript, JavaScript, Angular templates, CSS, SCSS | Two spaces, 100-column print target, single quotes for JS/TS, semicolons, trailing commas         | Prettier 3.6.2 in the pnpm lockfile. Angular parser for src/app HTML    |
| JSON, YAML and Markdown                              | Two spaces, preserve prose wrapping, keep valid Mermaid                                           | Prettier, except generated and third-party files                        |
| Kotlin and SQL                                       | Four spaces. Kotlin target 120. SQL uppercase keywords, snake_case identifiers and explicit joins | EditorConfig and review. Dedicated linters pending                      |
| Repository                                           | UTF-8, LF, final newline, no trailing spaces except meaningful Markdown breaks                    | EditorConfig and Git attributes, with Windows command script exceptions |

Run commands from README.md in the MovieRecord container. Java uses Bash, curl, a verified SHA-256 digest and a per-user cache. Avoid a second Java formatter on save. VS Code tasks expose check and write modes. Use the locked local Prettier in the pnpm workspace. Formatting is separate from semantic linting. Add angular-eslint and strict compiler checks with the Angular workspace. Add Maven verification, module checks and integration tests when Spring is bootstrapped. Before V1, consolidate changes into the initial Flyway migration and verify against a disposable database. Start forward-only migrations at V1.

Use Lombok for suitable repetitive Java code while keeping the generated behavior clear. Prefer records for immutable boundary data and constructor injection for dependencies. Configure and verify Lombok's Maven annotation processor and editor support with Java 25 before introducing annotations.

## References

- [Google Java Style](https://google.github.io/styleguide/javaguide.html) and [google-java-format](https://github.com/google/google-java-format)
- [Spring Boot dependency injection](https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html), [code structure](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html) and [Modulith checks](https://docs.spring.io/spring-modulith/reference/verification.html)
- [Angular style guide](https://angular.dev/style-guide) and [Prettier options](https://prettier.io/docs/options)
- [Kotlin conventions](https://kotlinlang.org/docs/coding-conventions.html)

## Structured files and editor setup

Use two spaces for XML, JSON, JSON with comments, YAML and Markdown. Use the root
Prettier configuration for reproducible checks. The pinned XML plugin formats
Maven POMs and Android XML. Preserve significant whitespace in mixed content.
Red Hat XML provides XML validation and navigation. Use **Format Document** to
apply the configured formatter to an existing POM. Treat SVG brand masters as
artwork and edit them through the brand workflow.

Use standard JSON for tools and manifests that require it. VS Code settings and
other tools that support JSON with comments can use their native JSONC format.
Use YAML for human-authored configurations when supported. Keep lockfiles and
other tool-generated files in the native format.

- [XML formatter options](https://github.com/prettier/plugin-xml)
- [Red Hat XML extension](https://github.com/redhat-developer/vscode-xml)
- [JSON in VS Code](https://code.visualstudio.com/docs/languages/json)
